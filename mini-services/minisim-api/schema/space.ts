/** Orbital scenarios: orbits, mission sequences, objects, stations and settings. */
import { LIMITS } from "./limits.js";
import { enabledBehaviors, enabledOutputs } from "./plugins.js";
import { MISSION_STEPS, SIDES, WHEN } from "./vocabulary.js";
import { isObj, type Checker, type NumRule, type Obj } from "./checker.js";
import { validateTiming, validateNames, validateOutputs } from "./shared.js";
import { validateSensor, validateUnitFields } from "./units.js";

export const ORBIT_NUMBERS: Record<string, NumRule> = {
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

export function validateOrbit(c: Checker, value: unknown, path: string): void {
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

export function validateSequence(c: Checker, value: unknown, path: string): void {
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

export function validateStation(c: Checker, value: unknown, path: string): void {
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

export function validateSpace(c: Checker, scenario: Obj, path: string): void {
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
