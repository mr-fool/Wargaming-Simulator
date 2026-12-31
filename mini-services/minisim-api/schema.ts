/**
 * The versioned scenario schema — the single import point for what the API
 * accepts. The implementation lives in `schema/`, split by concern:
 *
 *   checker.ts     primitive checks (objects, finite numbers, ranges, text, enums)
 *   limits.ts      the bounds that keep one request from pinning the CPU
 *   vocabulary.ts  behavior/output/mission-step names the engine understands
 *   plugins.ts     the plug-in allow-list and what each plug-in unlocks
 *   units.ts       sensors, weapons, jammers, platform/template fields
 *   shared.ts      timing, names, outputs, terrain, world size
 *   airGround.ts   flat-world scenarios
 *   space.ts       orbital scenarios
 *   index.ts       the request entry points
 *
 * Everything here is pure: it inspects a parsed JSON value and returns
 * structured issues. It never touches the filesystem, never spawns Python and
 * never rewrites physics inputs.
 */
export { SCENARIO_SCHEMA_VERSION, validateRunRequest, validateVerifyRequest } from "./schema/index.js";
export type { RunRequest, VerifyRequest } from "./schema/index.js";
export { BUNDLED_PLUGINS } from "./schema/plugins.js";
export type { BundledPlugin } from "./schema/plugins.js";
export { LIMITS } from "./schema/limits.js";
export type { Issue, Result } from "./schema/checker.js";
