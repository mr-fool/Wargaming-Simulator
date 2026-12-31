/** Flat-world scenarios: platforms, their templates, overhead satellites and ground stations. */
import { LIMITS } from "./limits.js";
import { enabledBehaviors, enabledOutputs } from "./plugins.js";
import { SIDES } from "./vocabulary.js";
import { isObj, type Checker, type Obj } from "./checker.js";
import { validateTiming, validateNames, validateOutputs, validateTerrain, validateWorld } from "./shared.js";
import { validateSensor, validateUnitFields } from "./units.js";
import { validateOrbit, validateStation } from "./space.js";

export function validateAirGround(c: Checker, scenario: Obj, path: string): void {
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
  let satellites = 0;
  // `originOk` means a complete, valid origin was supplied: both fields
  // present, finite and in range. An origin object on its own proves nothing.
  let originOk = false;
  let hasOrigin = false;
  if (space) {
    const origin = c.optionalObject(space.origin, `${path}.space.origin`);
    if (origin) {
      hasOrigin = true;
      const lat = c.requiredNumber(origin, "lat", `${path}.space.origin`,
        { min: -90, max: 90 });
      const lon = c.requiredNumber(origin, "lon", `${path}.space.origin`,
        { min: -180, max: 180 });
      originOk = lat !== undefined && lon !== undefined;
    }
    const sats = c.array(space.satellites, `${path}.space.satellites`, LIMITS.maxSpaceObjects, false);
    sats?.forEach((entry, i) => validateOverheadSatellite(c, entry, `${path}.space.satellites[${i}]`));
    satellites += sats?.length ?? 0;
  }

  // The editor also emits `satellites` and `stations` at the top level; the
  // engine merges that list into `space.satellites` (`scenario.overhead_spec`),
  // so both shapes are checked the same way.
  const editorSats = c.array(scenario.satellites, `${path}.satellites`, LIMITS.maxSpaceObjects, false);
  editorSats?.forEach((entry, i) => validateOverheadSatellite(c, entry, `${path}.satellites[${i}]`));
  satellites += editorSats?.length ?? 0;

  // Satellites need the map placed on the Earth, so a scenario that flies any
  // is rejected here with a field path instead of failing inside the engine.
  // When an origin object exists, its own field errors say what is wrong; this
  // only covers the case where there is no origin at all.
  if (satellites > 0 && !originOk && !hasOrigin) {
    c.add(`${path}.space.origin`, "missing",
      "is required when the scenario has satellites (it places the map on the Earth)");
  }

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
