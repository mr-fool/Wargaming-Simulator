/** Sensors, weapons, jammers and the fields a platform spec shares with its template. */
import { LIMITS } from "./limits.js";
import { BUNDLED_PLUGINS } from "./plugins.js";
import { SENSOR_KINDS } from "./vocabulary.js";
import { isObj, type Checker, type NumRule, type Obj } from "./checker.js";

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

export function validateSensor(c: Checker, value: unknown, path: string): void {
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
  c.number(w, "pk", path, { min: 0, max: 1 });
  c.number(w, "damage", path, { min: 0, max: 1000 });
  c.number(w, "ammo", path, { min: 0, max: 10_000, integer: true });
  c.number(w, "reload_s", path, { min: 0, max: 7 * 24 * 3600 });
  c.number(w, "min_range_km", path, { min: 0, max: 100_000 });
  c.number(w, "kill_km", path, { min: 0, max: 100_000 });
  c.number(w, "ttl_s", path, { min: 0, max: 7 * 24 * 3600 });
  // The round is flown at this speed, and both the time of flight and the
  // guidance divide by it, so zero is as invalid as a negative value.
  const speed = c.number(w, "speed_kms", path, { max: 100 });
  if (speed !== undefined && speed <= 0) {
    c.add(`${path}.speed_kms`, "out_of_range",
      `must be greater than 0 (got ${speed})`);
  }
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
export function validateUnitFields(c: Checker, unit: Obj, path: string, enabled: Set<string>): void {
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
