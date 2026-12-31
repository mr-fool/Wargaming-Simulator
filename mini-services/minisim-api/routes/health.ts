/** Liveness and the editor's preset catalogue — no Python, no filesystem. */
import { PORT } from "../config.js";
import { send } from "../http.js";
import { PRESETS } from "../presets.js";
import { SCENARIO_SCHEMA_VERSION } from "../schema.js";
import type { Route } from "./types.js";

export const healthRoutes: Route[] = [
  {
    method: "GET",
    path: "/health",
    handler: ({ res }) =>
      send(res, 200, {
        ok: true,
        port: PORT,
        ts: Date.now(),
        schema_version: SCENARIO_SCHEMA_VERSION,
      }),
  },
  {
    method: "GET",
    path: "/presets",
    handler: ({ res }) => send(res, 200, PRESETS),
  },
];
