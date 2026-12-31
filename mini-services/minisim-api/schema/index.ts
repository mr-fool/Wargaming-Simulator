/**
 * Entry points: the two request shapes the API accepts, and the scenario walk
 * that dispatches on domain. Everything here is pure — it inspects a parsed
 * JSON value and returns structured issues, never touching the filesystem.
 *
 * A scenario that validates is handed to the engine byte-for-byte as it
 * arrived, with one exception: `plugins` entries are mapped from allow-listed
 * IDs onto their bundled paths (see `plugins.ts`).
 */
import { LIMITS } from "./limits.js";
import { resolvePlugins } from "./plugins.js";
import { Checker, isObj, type Issue, type Obj, type Result } from "./checker.js";
import { validateTiming } from "./shared.js";
import { ORBIT_NUMBERS, validateSequence, validateSpace } from "./space.js";
import { validateAirGround } from "./airGround.js";

export const SCENARIO_SCHEMA_VERSION = 1;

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
