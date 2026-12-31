/**
 * The versioned scenario schema — the single source of truth for what the API
 * accepts.
 *
 * Everything here is pure: it inspects a parsed JSON value and returns
 * structured issues. It never touches the filesystem, never spawns Python and
 * never rewrites physics inputs. A scenario that validates is handed to the
 * engine byte-for-byte as it arrived, with one exception: `plugins` entries are
 * mapped from allow-listed IDs onto their bundled paths, so a client cannot
 * name an arbitrary file or module.
 *
 * The limits are guards, not physics: they bound the work a single request can
 * ask for (steps, unit counts, output size) so a malicious or accidental
 * payload cannot pin the CPU for hours.
 */

export const SCENARIO_SCHEMA_VERSION = 1;

export interface Issue {
  /** JSON path to the offending value, e.g. `scenario.platforms[1].pos[0]`. */
  path: string;
  /** Stable machine-readable reason. */
  code: string;
  message: string;
}

export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; issues: Issue[] };

export const LIMITS = {
  maxNameLength: 64,
  maxTextLength: 200,
  maxPlatforms: 200,
  maxTemplates: 200,
  maxSpaceObjects: 200,
  maxStations: 100,
  maxTargets: 100,
  maxConstellations: 50,
  maxWaypoints: 100,
  maxSequenceSteps: 100,
  maxSensors: 12,
  maxWeapons: 12,
  maxJammers: 12,
  maxBehaviors: 20,
  maxHills: 100,
  maxOutputs: 10,
  maxPlugins: 4,
  maxCoordinate: 100_000,
  maxSpeedKms: 10,
  maxDvKms: 100,
  maxEndTimeS: 30 * 24 * 3600,
  minDtS: 0.1,
  maxDtS: 3600,
  /** end_time / dt — the engine allocates per step, so cap the count. */
  maxSteps: 200_000,
} as const;

export interface BundledPlugin {
  id: string;
  /** Path relative to `minisim_pkg/scenarios`, which is where runs are staged. */
  ref: string;
  behaviors: readonly string[];
  outputs: readonly string[];
}

/**
 * The only plug-ins a scenario may name. The engine's loader executes whatever
 * it is given (`scenario.py` -> `plugins.load_plugin`), so this list is the
 * boundary that keeps `/run` from executing arbitrary code.
 */
export const BUNDLED_PLUGINS: readonly BundledPlugin[] = [
  {
    id: "escort_mission",
    ref: "../plugins/escort.py",
    behaviors: ["escort"],
    outputs: ["kill_log"],
  },
];

const CORE_BEHAVIORS = [
  "engage",
  "orders",
  "retreat",
  "pursue",
  "patrol",
  "one_way_attack",
  "hold",
] as const;

const CORE_OUTPUTS = ["replay", "events_csv", "positions_csv"] as const;

const MISSION_STEPS = [
  "burn",
  "burn_vec",
  "tangent",
  "circularize",
  "change_inclination",
  "hohmann",
  "rendezvous",
  "match",
  "note",
  "sequence",
] as const;

const WHEN = ["now", "periapsis", "apoapsis", "ascending_node", "descending_node"] as const;

const SIDES = ["blue", "red", "none"] as const;
const SENSOR_KINDS = ["radar", "optical", "space"] as const;

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

interface NumRule {
  min?: number;
  max?: number;
  integer?: boolean;
}

class Checker {
  readonly issues: Issue[] = [];
  readonly root: string;

  constructor(root: string) {
    this.root = root;
  }

  add(path: string, code: string, message: string): void {
    this.issues.push({ path, code, message });
  }

  /** Required object. */
  object(value: unknown, path: string): Obj | null {
    if (!isObj(value)) {
      this.add(path, "type", "must be an object");
      return null;
    }
    return value;
  }

  /** Optional object: `undefined`/`null` are fine, anything else must be an object. */
  optionalObject(value: unknown, path: string): Obj | null {
    if (value === undefined || value === null) return null;
    return this.object(value, path);
  }

  array(value: unknown, path: string, max: number, required = true): unknown[] | null {
    if (value === undefined || value === null) {
      if (required) this.add(path, "missing", "is required");
      return null;
    }
    if (!Array.isArray(value)) {
      this.add(path, "type", "must be an array");
      return null;
    }
    if (value.length > max) {
      this.add(path, "too_many", `must contain at most ${max} entries (got ${value.length})`);
      return null;
    }
    return value;
  }

  number(parent: Obj, key: string, path: string, rule: NumRule = {}): number | undefined {
    const value = parent[key];
    if (value === undefined || value === null) return undefined;
    return this.checkNumber(value, `${path}.${key}`, rule);
  }

  requiredNumber(parent: Obj, key: string, path: string, rule: NumRule = {}): number | undefined {
    const value = parent[key];
    if (value === undefined || value === null) {
      this.add(`${path}.${key}`, "missing", "is required");
      return undefined;
    }
    return this.checkNumber(value, `${path}.${key}`, rule);
  }

  checkNumber(value: unknown, path: string, rule: NumRule = {}): number | undefined {
    if (!isNum(value)) {
      this.add(path, "type", "must be a finite number");
      return undefined;
    }
    if (rule.integer && !Number.isInteger(value)) {
      this.add(path, "not_integer", "must be an integer");
      return undefined;
    }
    if (rule.min !== undefined && value < rule.min) {
      this.add(path, "out_of_range", `must be >= ${rule.min} (got ${value})`);
      return undefined;
    }
    if (rule.max !== undefined && value > rule.max) {
      this.add(path, "out_of_range", `must be <= ${rule.max} (got ${value})`);
      return undefined;
    }
    return value;
  }

  text(
    parent: Obj,
    key: string,
    path: string,
    opts: { max?: number; required?: boolean; allowEmpty?: boolean } = {},
  ): string | undefined {
    const value = parent[key];
    const at = path ? `${path}.${key}` : key;
    if (value === undefined || value === null) {
      if (opts.required) this.add(at, "missing", "is required");
      return undefined;
    }
    if (typeof value !== "string") {
      this.add(at, "type", "must be a string");
      return undefined;
    }
    if (!opts.allowEmpty && value.trim() === "") {
      this.add(at, "empty", "must not be empty");
      return undefined;
    }
    const max = opts.max ?? LIMITS.maxTextLength;
    if (value.length > max) {
      this.add(at, "too_long", `must be at most ${max} characters`);
      return undefined;
    }
    return value;
  }

  enumValue<T extends string>(
    parent: Obj,
    key: string,
    path: string,
    allowed: readonly T[],
    opts: { required?: boolean } = {},
  ): T | undefined {
    const value = parent[key];
    const at = path ? `${path}.${key}` : key;
    if (value === undefined || value === null) {
      if (opts.required) this.add(at, "missing", "is required");
      return undefined;
    }
    if (typeof value !== "string" || !allowed.includes(value as T)) {
      this.add(at, "unknown_value", `must be one of ${allowed.join(", ")}`);
      return undefined;
    }
    return value as T;
  }

  bool(parent: Obj, key: string, path: string): boolean | undefined {
    const value = parent[key];
    if (value === undefined || value === null) return undefined;
    if (typeof value !== "boolean") {
      this.add(`${path}.${key}`, "type", "must be a boolean");
      return undefined;
    }
    return value;
  }

  pair(value: unknown, path: string): [number, number] | undefined {
    if (!Array.isArray(value) || value.length !== 2) {
      this.add(path, "type", "must be a [x, y] pair");
      return undefined;
    }
    const x = this.checkNumber(value[0], `${path}[0]`, { min: -LIMITS.maxCoordinate, max: LIMITS.maxCoordinate });
    const y = this.checkNumber(value[1], `${path}[1]`, { min: -LIMITS.maxCoordinate, max: LIMITS.maxCoordinate });
    if (x === undefined || y === undefined) return undefined;
    return [x, y];
  }
}

// ---- plugin allow-list -------------------------------------------------------

function resolvePlugins(
  c: Checker,
  scenario: Obj,
  path: string,
): void {
  const raw = scenario.plugins;
  if (raw === undefined || raw === null) return;

  const list = c.array(raw, path, LIMITS.maxPlugins, false);
  if (!list) return;

  const resolved: string[] = [];
  list.forEach((entry, i) => {
    const at = `${path}[${i}]`;
    if (typeof entry !== "string") {
      c.add(at, "type", "must be a string");
      return;
    }
    // Accept the bundled ID ("escort_mission") or its exact canonical ref
    // ("../plugins/escort.py"). Anything else — absolute paths, traversal,
    // other module names — is refused.
    const plugin = BUNDLED_PLUGINS.find((p) => p.id === entry || p.ref === entry);
    if (!plugin) {
      c.add(
        at,
        "unknown_plugin",
        `"${entry}" is not a bundled plug-in; allowed: ${BUNDLED_PLUGINS.map((p) => p.id).join(", ")}`,
      );
      return;
    }
    if (!resolved.includes(plugin.ref)) resolved.push(plugin.ref);
  });

  // Rewrite in place so the engine only ever sees canonical bundled refs.
  scenario.plugins = resolved;
}

function enabledBehaviors(scenario: Obj): Set<string> {
  const enabled = new Set<string>(CORE_BEHAVIORS);
  const refs = Array.isArray(scenario.plugins) ? (scenario.plugins as string[]) : [];
  for (const plugin of BUNDLED_PLUGINS) {
    if (refs.includes(plugin.ref)) for (const b of plugin.behaviors) enabled.add(b);
  }
  return enabled;
}

function enabledOutputs(scenario: Obj): Set<string> {
  const enabled = new Set<string>(CORE_OUTPUTS);
  const refs = Array.isArray(scenario.plugins) ? (scenario.plugins as string[]) : [];
  for (const plugin of BUNDLED_PLUGINS) {
    if (refs.includes(plugin.ref)) for (const o of plugin.outputs) enabled.add(o);
  }
  return enabled;
}

// ---- unit specs (platforms and their templates) ------------------------------

const UNIT_NUMBERS: Record<string, NumRule> = {
  max_speed: { min: 0, max: LIMITS.maxSpeedKms },
  hp: { min: 0, max: 1000 },
  fuel: { min: 0, max: 1e6 },
  burn_per_km: { min: 0, max: 1000 },
  comms_km: { min: 0, max: 100_000 },
  climb_rate: { min: 0, max: 100 },
  turnaround_s: { min: 0, max: 7 * 24 * 3600 },
  signature: { min: 0, max: 1000 },
  altitude: { min: -10, max: 100_000 },
  heading: { min: -720, max: 720 },
  heading_deg: { min: -720, max: 720 },
  speed_kms: { min: 0, max: LIMITS.maxSpeedKms },
  guard_km: { min: 0, max: 1000 },
  radius: { min: 0, max: 1000 },
};

function validateSensor(c: Checker, value: unknown, path: string): void {
  const s = c.object(value, path);
  if (!s) return;
  c.text(s, "name", path, { max: LIMITS.maxTextLength });
  c.number(s, "range_km", path, { min: 0, max: 100_000 });
  c.number(s, "fov_deg", path, { min: 0, max: 360 });
  c.number(s, "p_detect", path, { min: 0, max: 1 });
  c.number(s, "scan_s", path, { min: 0, max: 24 * 3600 });
  c.number(s, "min_elev_deg", path, { min: -90, max: 90 });
  c.number(s, "sigma_km", path, { min: 0, max: 10_000 });
  c.enumValue(s, "kind", path, SENSOR_KINDS);
  const domains = c.array(s.domains, `${path}.domains`, 4, false);
  domains?.forEach((d, i) => {
    if (d !== "air" && d !== "ground") {
      c.add(`${path}.domains[${i}]`, "unknown_value", 'must be "air" or "ground"');
    }
  });
}

function validateWeapon(c: Checker, value: unknown, path: string): void {
  const w = c.object(value, path);
  if (!w) return;
  c.text(w, "name", path, { max: LIMITS.maxTextLength });
  c.number(w, "range_km", path, { min: 0, max: 100_000 });
  c.number(w, "speed_kms", path, { min: 0, max: 100 });
  c.number(w, "pk", path, { min: 0, max: 1 });
  c.number(w, "damage", path, { min: 0, max: 1000 });
  c.number(w, "ammo", path, { min: 0, max: 10_000, integer: true });
  c.number(w, "reload_s", path, { min: 0, max: 7 * 24 * 3600 });
  const domains = c.array(w.domains, `${path}.domains`, 4, false);
  domains?.forEach((d, i) => {
    if (d !== "air" && d !== "ground") {
      c.add(`${path}.domains[${i}]`, "unknown_value", 'must be "air" or "ground"');
    }
  });
}

function validateJammer(c: Checker, value: unknown, path: string): void {
  const j = c.object(value, path);
  if (!j) return;
  c.text(j, "name", path, { max: LIMITS.maxTextLength });
  c.number(j, "range_km", path, { min: 0, max: 100_000 });
  c.number(j, "strength", path, { min: 0, max: 10 });
  c.bool(j, "on", path);
}

function validateBehaviors(c: Checker, value: unknown, path: string, enabled: Set<string>): void {
  const list = c.array(value, path, LIMITS.maxBehaviors, false);
  if (!list) return;
  list.forEach((entry, i) => {
    const at = `${path}[${i}]`;
    const name = typeof entry === "string" ? entry : isObj(entry) ? entry.name : undefined;
    if (typeof name !== "string" || name === "") {
      c.add(at, "type", 'must be a behavior name or an object with a "name"');
      return;
    }
    if (!enabled.has(name)) {
      const owner = BUNDLED_PLUGINS.find((p) => p.behaviors.includes(name));
      c.add(
        at,
        "unknown_behavior",
        owner
          ? `behavior "${name}" requires plug-in "${owner.id}" in scenario.plugins`
          : `unknown behavior "${name}"; known: ${[...enabled].sort().join(", ")}`,
      );
      return;
    }
    if (isObj(entry)) {
      // Behavior options are free-form (target, radius, domains, ...); check
      // only the numeric ones the bundled behaviors read.
      for (const [key, rule] of Object.entries(UNIT_NUMBERS)) {
        if (key in entry) c.number(entry, key, at, rule);
      }
      c.text(entry, "target", at, { max: LIMITS.maxNameLength });
    }
  });
}

/** Fields shared by a platform spec and a template definition. */
function validateUnitFields(c: Checker, unit: Obj, path: string, enabled: Set<string>): void {
  c.text(unit, "kind", path, { max: 32 });
  c.enumValue(unit, "domain", path, ["air", "ground"] as const);
  c.text(unit, "symbol", path, { max: 8 });
  c.text(unit, "icon", path, { max: 32 });
  for (const [key, rule] of Object.entries(UNIT_NUMBERS)) {
    c.number(unit, key, path, rule);
  }
  c.bool(unit, "expendable", path);
  c.bool(unit, "alive", path);
  const sensors = c.array(unit.sensors, `${path}.sensors`, LIMITS.maxSensors, false);
  sensors?.forEach((s, i) => validateSensor(c, s, `${path}.sensors[${i}]`));
  const weapons = c.array(unit.weapons, `${path}.weapons`, LIMITS.maxWeapons, false);
  weapons?.forEach((w, i) => validateWeapon(c, w, `${path}.weapons[${i}]`));
  const jammers = c.array(unit.jammers, `${path}.jammers`, LIMITS.maxJammers, false);
  jammers?.forEach((j, i) => validateJammer(c, j, `${path}.jammers[${i}]`));
  validateBehaviors(c, unit.behaviors, `${path}.behaviors`, enabled);
}

// ---- shared scenario fields --------------------------------------------------

function validateTiming(c: Checker, scenario: Obj, path: string): void {
  const dt = c.requiredNumber(scenario, "dt", path, { min: LIMITS.minDtS, max: LIMITS.maxDtS });
  const end = c.requiredNumber(scenario, "end_time", path, {
    min: LIMITS.minDtS,
    max: LIMITS.maxEndTimeS,
  });
  if (dt !== undefined && end !== undefined) {
    const steps = Math.ceil(end / dt);
    if (steps > LIMITS.maxSteps) {
      c.add(
        `${path}.end_time`,
        "too_many_steps",
        `end_time / dt is ${steps} steps; the limit is ${LIMITS.maxSteps} (raise dt or lower end_time)`,
      );
    }
  }
}

function validateNames(c: Checker, names: string[], path: string): void {
  const seen = new Map<string, number>();
  names.forEach((name, i) => {
    const first = seen.get(name);
    if (first !== undefined) {
      c.add(`${path}[${i}].name`, "duplicate_name", `"${name}" is already used by ${path}[${first}]`);
    } else {
      seen.set(name, i);
    }
  });
}

function validateOutputs(c: Checker, scenario: Obj, path: string, enabled: Set<string>): void {
  const list = c.array(scenario.outputs, path, LIMITS.maxOutputs, false);
  if (!list) return;
  list.forEach((entry, i) => {
    const at = `${path}[${i}]`;
    const out = c.object(entry, at);
    if (!out) return;
    const type = c.text(out, "type", at, { required: true, max: 32 });
    if (type && !enabled.has(type)) {
      c.add(`${at}.type`, "unknown_value", `unknown output type "${type}"`);
    }
    const target = c.text(out, "target", at, { max: LIMITS.maxTextLength });
    // Outputs write files when the engine is driven from the CLI; a target
    // with a separator would escape the working directory.
    if (target && /[\\/]/.test(target)) {
      c.add(`${at}.target`, "invalid_path", "must be a plain file name, not a path");
    }
  });
}

function validateTerrain(c: Checker, scenario: Obj, path: string): void {
  const terrain = c.optionalObject(scenario.terrain, path);
  if (!terrain) return;
  const hills = c.array(terrain.hills, `${path}.hills`, LIMITS.maxHills, false);
  hills?.forEach((entry, i) => {
    const at = `${path}.hills[${i}]`;
    const hill = c.object(entry, at);
    if (!hill) return;
    c.number(hill, "x", at, { min: -LIMITS.maxCoordinate, max: LIMITS.maxCoordinate });
    c.number(hill, "y", at, { min: -LIMITS.maxCoordinate, max: LIMITS.maxCoordinate });
    c.number(hill, "height_km", at, { min: 0, max: 100 });
    c.number(hill, "radius_km", at, { min: 0, max: LIMITS.maxCoordinate });
  });
}

function validateWorld(c: Checker, scenario: Obj, path: string): void {
  const world = c.optionalObject(scenario.world, path);
  if (!world) return;
  c.number(world, "width", path, { min: 1, max: 100_000 });
  c.number(world, "height", path, { min: 1, max: 100_000 });
}

// ---- air-ground --------------------------------------------------------------

function validateAirGround(c: Checker, scenario: Obj, path: string): void {
  validateWorld(c, scenario, `${path}.world`);
  validateTerrain(c, scenario, `${path}.terrain`);

  const enabled = enabledBehaviors(scenario);
  validateOutputs(c, scenario, `${path}.outputs`, enabledOutputs(scenario));

  const templates = c.optionalObject(scenario.templates, `${path}.templates`);
  if (templates) {
    const keys = Object.keys(templates);
    if (keys.length > LIMITS.maxTemplates) {
      c.add(`${path}.templates`, "too_many", `must contain at most ${LIMITS.maxTemplates} templates`);
    }
    for (const key of keys) {
      if (key.length > LIMITS.maxNameLength) {
        c.add(`${path}.templates.${key}`, "too_long", `template names must be at most ${LIMITS.maxNameLength} characters`);
        continue;
      }
      const template = c.object(templates[key], `${path}.templates.${key}`);
      if (template) validateUnitFields(c, template, `${path}.templates.${key}`, enabled);
    }
  }

  const platforms = c.array(scenario.platforms, `${path}.platforms`, LIMITS.maxPlatforms);
  if (!platforms) return;

  const names: string[] = [];
  platforms.forEach((entry, i) => {
    const at = `${path}.platforms[${i}]`;
    const platform = c.object(entry, at);
    if (!platform) return;

    const name = c.text(platform, "name", at, { required: true, max: LIMITS.maxNameLength });
    if (name) names.push(name);
    c.enumValue(platform, "side", at, SIDES, { required: true });
    c.pair(platform.pos, `${at}.pos`);

    const template = c.text(platform, "template", at, { max: LIMITS.maxNameLength });
    if (template && isObj(scenario.templates) && !(template in scenario.templates)) {
      c.add(`${at}.template`, "unknown_template", `no template named "${template}"`);
    }

    const waypoints = c.array(platform.waypoints, `${at}.waypoints`, LIMITS.maxWaypoints, false);
    waypoints?.forEach((wp, j) => c.pair(wp, `${at}.waypoints[${j}]`));

    validateUnitFields(c, platform, at, enabled);
  });

  validateNames(c, names, `${path}.platforms`);

  // Overhead satellites (optional block on an air-ground scenario).
  const space = c.optionalObject(scenario.space, `${path}.space`);
  if (space) {
    const origin = c.optionalObject(space.origin, `${path}.space.origin`);
    if (origin) {
      c.number(origin, "lat", `${path}.space.origin`, { min: -90, max: 90 });
      c.number(origin, "lon", `${path}.space.origin`, { min: -180, max: 180 });
    }
    const sats = c.array(space.satellites, `${path}.space.satellites`, LIMITS.maxSpaceObjects, false);
    sats?.forEach((entry, i) => validateOverheadSatellite(c, entry, `${path}.space.satellites[${i}]`));
  }

  // The editor also emits `satellites` and `stations` at the top level. The
  // engine currently only reads the `space` block, so these are inert — but
  // they are still checked, so the shape is sound whichever path is used.
  const editorSats = c.array(scenario.satellites, `${path}.satellites`, LIMITS.maxSpaceObjects, false);
  editorSats?.forEach((entry, i) => validateOverheadSatellite(c, entry, `${path}.satellites[${i}]`));

  const editorStations = c.array(scenario.stations, `${path}.stations`, LIMITS.maxStations, false);
  editorStations?.forEach((entry, i) => validateStation(c, entry, `${path}.stations[${i}]`));
}

function validateOverheadSatellite(c: Checker, value: unknown, path: string): void {
  const sat = c.object(value, path);
  if (!sat) return;
  c.text(sat, "name", path, { max: LIMITS.maxNameLength });
  c.enumValue(sat, "side", path, SIDES);
  validateOrbit(c, sat.orbit, `${path}.orbit`);
  validateSensor(c, sat.sensor, `${path}.sensor`);
}

// ---- space -------------------------------------------------------------------

const ORBIT_NUMBERS: Record<string, NumRule> = {
  alt_km: { min: 0, max: 100_000 },
  a_km: { min: 6378, max: 500_000 },
  e: { min: 0, max: 0.99 },
  inc_deg: { min: 0, max: 180 },
  raan_deg: { min: -360, max: 360 },
  argp_deg: { min: -360, max: 360 },
  u_deg: { min: -360, max: 720 },
  m_deg: { min: -360, max: 720 },
  pass_at_s: { min: 0, max: LIMITS.maxEndTimeS },
  lat_deg: { min: -90, max: 90 },
  lon_deg: { min: -180, max: 180 },
};

function validateOrbit(c: Checker, value: unknown, path: string): void {
  // `orbit: null` is legal when the object is pulled from the catalogue.
  if (value === undefined || value === null) return;
  const orbit = c.object(value, path);
  if (!orbit) return;

  // The engine's Orbit.from_spec accepts three forms; each is checked here so
  // an unparsable spec cannot reach it.
  if (orbit.tle !== undefined) {
    const tle = c.array(orbit.tle, `${path}.tle`, 2);
    if (tle) {
      if (tle.length !== 2) {
        c.add(`${path}.tle`, "wrong_length", "must be [line1, line2]");
      }
      tle.forEach((line, i) => {
        if (typeof line !== "string" || line.length > 200) {
          c.add(`${path}.tle[${i}]`, "type", "must be a TLE line (string, at most 200 characters)");
        }
      });
    }
    return;
  }

  if (orbit.intercept !== undefined) {
    const at = `${path}.intercept`;
    const hit = c.object(orbit.intercept, at);
    if (!hit) return;
    c.text(hit, "with", at, { required: true, max: LIMITS.maxNameLength });
    c.number(hit, "at_s", at, { min: 0, max: LIMITS.maxEndTimeS });
    c.number(hit, "inc_deg", at, { min: 0, max: 180 });
    c.number(hit, "miss_km", at, { min: 0, max: LIMITS.maxCoordinate });
    return;
  }

  for (const [key, rule] of Object.entries(ORBIT_NUMBERS)) {
    c.number(orbit, key, path, rule);
  }
  if (orbit.alt_km === undefined && orbit.a_km === undefined) {
    c.add(path, "missing", 'needs "alt_km", "a_km", "tle" or "intercept"');
  }
}

function validateSequence(c: Checker, value: unknown, path: string): void {
  const list = c.array(value, path, LIMITS.maxSequenceSteps, false);
  if (!list) return;
  list.forEach((entry, i) => {
    const at = `${path}[${i}]`;
    const step = c.object(entry, at);
    if (!step) return;
    c.number(step, "at", at, { min: 0, max: LIMITS.maxEndTimeS });
    c.enumValue(step, "do", at, MISSION_STEPS, { required: true });
    c.enumValue(step, "when", at, WHEN);
    c.number(step, "alt_km", at, { min: 0, max: 100_000 });
    c.number(step, "apsis_alt_km", at, { min: 0, max: 100_000 });
    c.number(step, "inc_deg", at, { min: 0, max: 180 });
    c.number(step, "prograde", at, { min: -LIMITS.maxDvKms, max: LIMITS.maxDvKms });
    c.number(step, "retrograde", at, { min: -LIMITS.maxDvKms, max: LIMITS.maxDvKms });
    c.number(step, "radial", at, { min: -LIMITS.maxDvKms, max: LIMITS.maxDvKms });
    c.number(step, "normal", at, { min: -LIMITS.maxDvKms, max: LIMITS.maxDvKms });
    c.number(step, "prograde_ms", at, { min: -LIMITS.maxDvKms * 1000, max: LIMITS.maxDvKms * 1000 });
    c.number(step, "tof_s", at, { min: 0, max: LIMITS.maxEndTimeS });
    c.number(step, "standoff_km", at, { min: 0, max: 100_000 });
    c.text(step, "target", at, { max: LIMITS.maxNameLength });
    c.text(step, "label", at, { max: LIMITS.maxTextLength });
  });
}

function validateStation(c: Checker, value: unknown, path: string): void {
  const station = c.object(value, path);
  if (!station) return;
  c.text(station, "name", path, { max: LIMITS.maxNameLength });
  c.enumValue(station, "side", path, SIDES);
  c.number(station, "lat", path, { min: -90, max: 90 });
  c.number(station, "lon", path, { min: -180, max: 180 });
  const sensors = c.array(station.sensors, `${path}.sensors`, LIMITS.maxSensors, false);
  sensors?.forEach((s, i) => validateSensor(c, s, `${path}.sensors[${i}]`));
}

function validateSpaceObject(c: Checker, value: unknown, path: string): void {
  const object = c.object(value, path);
  if (!object) return;
  c.text(object, "name", path, { max: LIMITS.maxNameLength });
  c.enumValue(object, "side", path, SIDES);
  c.number(object, "dv_kms", path, { min: 0, max: LIMITS.maxDvKms });
  c.bool(object, "avoid", path);
  c.text(object, "kind", path, { max: 32 });
  c.text(object, "rpo_target", path, { max: LIMITS.maxNameLength });

  // `from_catalogue` pulls the orbit out of the bundled catalogue, so the
  // object itself may leave `orbit` null; everything else needs one.
  const fromCatalogue = c.text(object, "from_catalogue", path, { max: LIMITS.maxNameLength });
  if (!fromCatalogue && (object.orbit === undefined || object.orbit === null)) {
    c.add(`${path}.orbit`, "missing", 'needs an orbit, or "from_catalogue"');
  }
  validateOrbit(c, object.orbit, `${path}.orbit`);
  validateSequence(c, object.sequence, `${path}.sequence`);
  const sensors = c.array(object.sensors, `${path}.sensors`, LIMITS.maxSensors, false);
  sensors?.forEach((s, i) => validateSensor(c, s, `${path}.sensors[${i}]`));
}

function validateSpaceSettings(c: Checker, scenario: Obj, path: string): void {
  const settings = c.optionalObject(scenario.settings, path);
  if (!settings) return;
  c.number(settings, "conjunction_km", path, { min: 0, max: 100_000 });
  c.number(settings, "collision_km", path, { min: 0, max: 1000 });
  c.number(settings, "debris_per_object", path, { min: 0, max: 100, integer: true });
  c.number(settings, "avoid_km", path, { min: 0, max: 100_000 });
  c.number(settings, "avoid_dv_kms", path, { min: 0, max: LIMITS.maxDvKms });
}

function validateSpace(c: Checker, scenario: Obj, path: string): void {
  validateSpaceSettings(c, scenario, `${path}.settings`);

  const catalogue = c.text(scenario, "catalogue", path, { max: LIMITS.maxTextLength });
  if (catalogue && /[\\/]/.test(catalogue)) {
    c.add(`${path}.catalogue`, "invalid_path", "must be a plain file name, not a path");
  }

  const objects = c.array(scenario.objects, `${path}.objects`, LIMITS.maxSpaceObjects);
  if (objects) {
    const names: string[] = [];
    objects.forEach((entry, i) => {
      const at = `${path}.objects[${i}]`;
      validateSpaceObject(c, entry, at);
      if (isObj(entry) && typeof entry.name === "string") names.push(entry.name);
    });
    validateNames(c, names, `${path}.objects`);
  }

  const stations = c.array(scenario.stations, `${path}.stations`, LIMITS.maxStations, false);
  stations?.forEach((s, i) => validateStation(c, s, `${path}.stations[${i}]`));

  const targets = c.array(scenario.targets, `${path}.targets`, LIMITS.maxTargets, false);
  targets?.forEach((t, i) => {
    const at = `${path}.targets[${i}]`;
    const target = c.object(t, at);
    if (!target) return;
    c.text(target, "name", at, { max: LIMITS.maxNameLength });
    c.number(target, "lat", at, { min: -90, max: 90 });
    c.number(target, "lon", at, { min: -180, max: 180 });
  });

  const constellations = c.array(
    scenario.constellations,
    `${path}.constellations`,
    LIMITS.maxConstellations,
    false,
  );
  constellations?.forEach((entry, i) => {
    const at = `${path}.constellations[${i}]`;
    const constellation = c.object(entry, at);
    if (!constellation) return;
    c.text(constellation, "name", at, { max: LIMITS.maxNameLength });
    c.number(constellation, "sats", at, { min: 1, max: 500, integer: true });
    c.number(constellation, "planes", at, { min: 1, max: 50, integer: true });
    c.number(constellation, "alt_km", at, { min: 0, max: 100_000 });
    c.number(constellation, "inc_deg", at, { min: 0, max: 180 });
  });

  const trade = c.optionalObject(scenario.trade, `${path}.trade`);
  if (trade) {
    c.number(trade, "duration_s", `${path}.trade`, { min: 0, max: LIMITS.maxEndTimeS });
    c.number(trade, "step_s", `${path}.trade`, { min: LIMITS.minDtS, max: LIMITS.maxDtS });
    c.number(trade, "min_elev_deg", `${path}.trade`, { min: -90, max: 90 });
    const designs = c.array(trade.designs, `${path}.trade.designs`, 50, false);
    designs?.forEach((d, i) => {
      const at = `${path}.trade.designs[${i}]`;
      const design = c.object(d, at);
      if (!design) return;
      c.text(design, "name", at, { max: LIMITS.maxNameLength });
      c.number(design, "sats", at, { min: 1, max: 500, integer: true });
      c.number(design, "planes", at, { min: 1, max: 50, integer: true });
      c.number(design, "alt_km", at, { min: 0, max: 100_000 });
      c.number(design, "inc_deg", at, { min: 0, max: 180 });
    });
  }
}

// ---- entry points ------------------------------------------------------------

export interface RunRequest {
  scenario: Obj;
  seed: number | null;
}

export interface VerifyRequest {
  scenario: Obj;
  object: string;
}

function scenarioDomain(scenario: Obj): "space" | "air-ground" | null {
  const domain = scenario.domain;
  if (domain === undefined || domain === null) return "air-ground";
  if (domain === "space" || domain === "air-ground") return domain;
  return null;
}

function validateScenario(c: Checker, value: unknown, path: string): Obj | null {
  const scenario = c.object(value, path);
  if (!scenario) return null;

  if (scenario.schema_version !== undefined) {
    const version = c.checkNumber(scenario.schema_version, `${path}.schema_version`, {
      integer: true,
      min: 1,
      max: SCENARIO_SCHEMA_VERSION,
    });
    if (version !== undefined && version !== SCENARIO_SCHEMA_VERSION) {
      c.add(`${path}.schema_version`, "unsupported_version", `only version ${SCENARIO_SCHEMA_VERSION} is supported`);
    }
  }

  c.text(scenario, "name", path, { max: LIMITS.maxTextLength });
  validateTiming(c, scenario, path);

  const domain = scenarioDomain(scenario);
  if (domain === null) {
    c.add(`${path}.domain`, "unknown_value", 'must be "space" or "air-ground"');
    return scenario;
  }

  resolvePlugins(c, scenario, `${path}.plugins`);

  if (domain === "space") {
    if (Array.isArray(scenario.plugins) && scenario.plugins.length > 0) {
      c.add(`${path}.plugins`, "not_supported", "space scenarios do not load plug-ins");
    }
    validateSpace(c, scenario, path);
  } else {
    validateAirGround(c, scenario, path);
  }

  return scenario;
}

export function validateRunRequest(body: unknown): Result<RunRequest> {
  const c = new Checker("scenario");
  if (!isObj(body)) {
    return { ok: false, issues: [{ path: "", code: "type", message: "body must be a JSON object" }] };
  }
  const scenario = validateScenario(c, body.scenario, "scenario");
  let seed: number | null = null;
  if (body.seed !== undefined && body.seed !== null) {
    seed = c.checkNumber(body.seed, "seed", { integer: true, min: 0, max: 2 ** 31 - 1 }) ?? null;
  }
  if (c.issues.length > 0 || !scenario) return { ok: false, issues: c.issues };
  return { ok: true, value: { scenario, seed } };
}

export function validateVerifyRequest(body: unknown): Result<VerifyRequest> {
  const c = new Checker("scenario");
  if (!isObj(body)) {
    return { ok: false, issues: [{ path: "", code: "type", message: "body must be a JSON object" }] };
  }
  // The legacy single-object form is accepted by verify_mission.py; keep it
  // working but still bound its numbers.
  if (body.scenario === undefined && body.orbit !== undefined) {
    const legacy = new Checker("scenario");
    const orbit = legacy.optionalObject(body.orbit, "orbit");
    if (orbit) {
      for (const [key, rule] of Object.entries(ORBIT_NUMBERS)) legacy.number(orbit, key, "orbit", rule);
    }
    const sequence = body.sequence;
    if (sequence !== undefined) validateSequence(legacy, sequence, "sequence");
    const dv = body.dv_kms;
    if (dv !== undefined) legacy.checkNumber(dv, "dv_kms", { min: 0, max: LIMITS.maxDvKms });
    if (legacy.issues.length > 0) return { ok: false, issues: legacy.issues };
    return { ok: true, value: { scenario: body as Obj, object: "" } };
  }

  const scenario = validateScenario(c, body.scenario, "scenario");
  const object = c.text(body, "object", "", { required: true, max: LIMITS.maxNameLength });
  if (c.issues.length > 0 || !scenario || object === undefined) {
    return { ok: false, issues: c.issues };
  }
  return { ok: true, value: { scenario, object } };
}
