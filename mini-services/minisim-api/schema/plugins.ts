/**
 * The plug-in allow-list and the behaviors/outputs each plug-in unlocks.
 *
 * The engine's loader imports whatever `plugins` names (`scenario.py` ->
 * `plugins.load_plugin`), so this list is the boundary that keeps `/run` from
 * executing arbitrary code. `minisim_pkg/plugins.py` itself stays generic, so
 * user-authored plug-ins remain possible once they are bundled and listed here.
 */
import { LIMITS } from "./limits.js";
import { CORE_BEHAVIORS, CORE_OUTPUTS } from "./vocabulary.js";
import type { Checker, Obj } from "./checker.js";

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

export function resolvePlugins(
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

export function enabledBehaviors(scenario: Obj): Set<string> {
  const enabled = new Set<string>(CORE_BEHAVIORS);
  const refs = Array.isArray(scenario.plugins) ? (scenario.plugins as string[]) : [];
  for (const plugin of BUNDLED_PLUGINS) {
    if (refs.includes(plugin.ref)) for (const b of plugin.behaviors) enabled.add(b);
  }
  return enabled;
}

export function enabledOutputs(scenario: Obj): Set<string> {
  const enabled = new Set<string>(CORE_OUTPUTS);
  const refs = Array.isArray(scenario.plugins) ? (scenario.plugins as string[]) : [];
  for (const plugin of BUNDLED_PLUGINS) {
    if (refs.includes(plugin.ref)) for (const o of plugin.outputs) enabled.add(o);
  }
  return enabled;
}
