/** The two routes that start Python. Validation happens before the engine runs. */
import { ENGINE_SCRIPTS } from "../config.js";
import { HttpError } from "../guard.js";
import { readBody, send } from "../http.js";
import { runEngine } from "../runner.js";
import { validateRunRequest, validateVerifyRequest } from "../schema.js";
import type { Route } from "./types.js";

export const engineRoutes: Route[] = [
  {
    method: "POST",
    path: "/validate-scenario",
    handler: async ({ req, res }) => {
      const body = await readBody(req);
      const parsed = validateRunRequest({ scenario: body });
      if (!parsed.ok) {
        throw new HttpError(400, "scenario failed validation", {
          code: "invalid_scenario",
          issues: parsed.issues,
        });
      }
      send(res, 200, { valid: true });
    },
  },
  {
    method: "POST",
    // { scenario, object } for a full scenario, or the legacy { orbit, sequence, dv_kms }.
    path: "/verify-mission",
    handler: async ({ req, res }) => {
      const body = await readBody(req);
      const parsed = validateVerifyRequest(body);
      if (!parsed.ok) {
        throw new HttpError(400, "scenario failed validation", {
          code: "invalid_scenario",
          issues: parsed.issues,
        });
      }
      return runEngine(res, ENGINE_SCRIPTS.verifyMission, body);
    },
  },
  {
    method: "POST",
    // { scenario, seed }
    path: "/run",
    handler: async ({ req, res }) => {
      const body = await readBody(req);
      const parsed = validateRunRequest(body);
      if (!parsed.ok) {
        throw new HttpError(400, "scenario failed validation", {
          code: "invalid_scenario",
          issues: parsed.issues,
        });
      }
      return runEngine(res, ENGINE_SCRIPTS.run, body);
    },
  },
];
