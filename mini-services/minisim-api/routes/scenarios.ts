/** Read-only access to the bundled scenario files. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { SCENARIO_DIR } from "../config.js";
import { send } from "../http.js";
import type { Route } from "./types.js";

const CATALOGUE_FILE = "catalogue.json";

const DESCRIPTIONS: Record<string, string> = {
  orbital_watch: "Blue ISR satellites vs red rendezvous inspector; ground radars + optical sites.",
  overwatch: "Border Patrol with a blue imaging satellite passing overhead.",
  border_patrol: "Classic blue-on-red ground/air battle over hilly terrain.",
  escort_mission: "Plug-in demo: escort Owl with Hawks while red attacks.",
};

function scenarioDescription(name: string, data: { name?: unknown }): string {
  if (DESCRIPTIONS[name]) return DESCRIPTIONS[name];
  return data?.name ? `${data.name} scenario` : "";
}

function readScenarioFile(name: string): unknown | null {
  const file = join(SCENARIO_DIR, `${name}.json`);
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, "utf8"));
}

/** A blank space scenario with one default satellite. */
const EMPTY_SPACE = {
  domain: "space",
  name: "Empty Space",
  dt: 10,
  end_time: 7200,
  settings: {
    conjunction_km: 10,
    collision_km: 0.1,
    debris_per_object: 8,
    avoid_km: 2,
    avoid_dv_kms: 0.001,
  },
  objects: [
    {
      name: "Sat-1",
      side: "blue",
      orbit: { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 },
      dv_kms: 0.5,
      payload: { type: "isr", min_elev_deg: 15 },
      sensors: [{ kind: "space", range_km: 600, sigma_km: 0.05, p_detect: 0.95 }],
    },
  ],
  stations: [],
  targets: [],
};

export const scenarioRoutes: Route[] = [
  {
    method: "GET",
    path: "/scenarios",
    handler: ({ res }) => {
      // catalogue.json lists satellites other scenarios pull from
      // ("from_catalogue"); it is not a scenario you can run.
      const files = readdirSync(SCENARIO_DIR).filter(
        (f) => f.endsWith(".json") && f !== CATALOGUE_FILE,
      );
      const out = files.map((file) => {
        const name = file.replace(/\.json$/, "");
        let data: { name?: string; domain?: string } = {};
        try {
          data = JSON.parse(readFileSync(join(SCENARIO_DIR, file), "utf8"));
        } catch {
          /* an unreadable file still gets listed by name */
        }
        return {
          name,
          file,
          title: data.name || name,
          domain: data.domain || "air-ground",
          description: scenarioDescription(name, data),
        };
      });
      send(res, 200, out);
    },
  },
  {
    method: "GET",
    path: /^\/scenarios\/([\w-]+)$/,
    params: ["name"],
    handler: ({ res, params }) => {
      const data = readScenarioFile(params.name);
      if (data === null) return send(res, 404, { error: "not found" });
      send(res, 200, data);
    },
  },
  {
    method: "GET",
    path: "/catalogue",
    handler: ({ res }) => {
      const file = join(SCENARIO_DIR, CATALOGUE_FILE);
      if (!existsSync(file)) return send(res, 404, { error: "no catalogue" });
      send(res, 200, JSON.parse(readFileSync(file, "utf8")));
    },
  },
  {
    method: "GET",
    path: "/empty-space",
    handler: ({ res }) => send(res, 200, EMPTY_SPACE),
  },
];
