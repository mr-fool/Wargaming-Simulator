/** Fields every scenario carries: timing, names, outputs, terrain and world size. */
import { LIMITS } from "./limits.js";
import type { Checker, Obj } from "./checker.js";

export function validateTiming(c: Checker, scenario: Obj, path: string): void {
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

export function validateNames(c: Checker, names: string[], path: string): void {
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

export function validateOutputs(c: Checker, scenario: Obj, path: string, enabled: Set<string>): void {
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

export function validateTerrain(c: Checker, scenario: Obj, path: string): void {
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

export function validateWorld(c: Checker, scenario: Obj, path: string): void {
  const world = c.optionalObject(scenario.world, path);
  if (!world) return;
  c.number(world, "width", path, { min: 1, max: 100_000 });
  c.number(world, "height", path, { min: 1, max: 100_000 });
}
