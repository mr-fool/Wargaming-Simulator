// API client for the minisim-api backend.
//
// Two modes:
//   1. Through the sandbox Caddy gateway — every request adds ?XTransformPort=3031
//      so the gateway knows which internal port to proxy to.
//   2. Direct localhost — when running locally without Caddy, set
//      NEXT_PUBLIC_API_BASE=http://localhost:3031 in a .env.local file
//      (or just edit USE_CADDY below to false).
import type {
  Catalogue,
  Preset,
  RunResult,
  ScenarioSummary,
  VerifyResult,
} from "./types";

const PORT = 3031;

// Toggle this for local development (no Caddy).
// Set it to `false` when running on your own machine, or set the env var
// NEXT_PUBLIC_API_BASE=http://localhost:3031 in a .env.local file.
const USE_CADDY = process.env.NEXT_PUBLIC_API_BASE === undefined;
const BASE = process.env.NEXT_PUBLIC_API_BASE || "";

function apiUrl(path: string): string {
  if (USE_CADDY) {
    return `${path}?XTransformPort=${PORT}`;
  }
  return `${BASE}${path}`;
}

async function getJson<T>(path: string): Promise<T> {
  let r: Response;
  try {
    r = await fetch(apiUrl(path), { headers: { Accept: "application/json" } });
  } catch (e) {
    throw new Error(USE_CADDY
      ? `Cannot reach backend. If running locally, create .env.local with NEXT_PUBLIC_API_BASE=http://localhost:3031 and start the backend on port 3031.`
      : `Cannot reach backend at ${BASE}. Is the minisim-api service running?`);
  }
  if (!r.ok) {
    // Truncate body — Next.js 404 returns a full HTML page that's useless in a status bar.
    const body = await r.text();
    const snippet = body.slice(0, 120).replace(/\s+/g, " ").trim();
    throw new Error(USE_CADDY
      ? `${r.status} — backend not reachable via Caddy. Set NEXT_PUBLIC_API_BASE=http://localhost:3031 in .env.local and restart.`
      : `${r.status} from backend: ${snippet || "(empty response)"}`);
  }
  return r.json();
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(apiUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e) {
    throw new Error(USE_CADDY
      ? `Cannot reach backend. If running locally, create .env.local with NEXT_PUBLIC_API_BASE=http://localhost:3031 and start the backend on port 3031.`
      : `Cannot reach backend at ${BASE}. Is the minisim-api service running?`);
  }
  if (!r.ok) {
    const txt = await r.text();
    const snippet = txt.slice(0, 200).replace(/\s+/g, " ").trim();
    throw new Error(`${r.status}: ${snippet || "(empty response)"}`);
  }
  return r.json();
}

export const api = {
  health: () => getJson<{ ok: boolean; port: number; ts: number }>("/health"),
  listScenarios: () => getJson<ScenarioSummary[]>("/scenarios"),
  getScenario: (name: string) => getJson<Record<string, unknown>>(`/scenarios/${name}`),
  getEmptySpace: () => getJson<Record<string, unknown>>("/empty-space"),
  getCatalogue: () => getJson<Catalogue>("/catalogue"),
  getPresets: () => getJson<Record<string, Preset>>("/presets"),

  verifyMission: (body: {
    orbit: Record<string, number>;
    sequence: unknown[];
    dv_kms?: number;
    target_orbits?: Record<string, unknown>;
  }) => postJson<VerifyResult>("/verify-mission", body),

  run: (body: { scenario: Record<string, unknown>; seed?: number }) =>
    postJson<RunResult>("/run", body),
};
