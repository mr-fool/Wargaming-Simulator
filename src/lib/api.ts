// API client: how the renderer talks to the backend (mini-services/minisim-api).
//
// The desktop shell starts the backend on http://localhost:3031 and passes
// NEXT_PUBLIC_API_BASE to the Next.js child process, so this module never has
// to guess where the backend lives.
import type {
  Catalogue,
  Preset,
  RunResult,
  ScenarioSummary,
  VerifyResult,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3031";

const UNREACHABLE =
  `Cannot reach the backend at ${BASE}. The desktop app starts it automatically; ` +
  `restart the app if this persists.`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
    });
  } catch {
    throw new Error(UNREACHABLE);
  }
  if (!r.ok) {
    // The backend sends {"error": "..."}; show just the message, shortened.
    const text = await r.text();
    let msg = text;
    try {
      msg = (JSON.parse(text) as { error?: string }).error ?? text;
    } catch {
      /* not JSON */
    }
    // A Python traceback ends with the line that matters ("ValueError: ...").
    const lines = msg.split("\n").map((l) => l.trim()).filter(Boolean);
    const last = lines.length ? lines[lines.length - 1] : "(empty response)";
    throw new Error(last.length > 300 ? last.slice(0, 300) + "…" : last);
  }
  return r.json();
}

const getJson = <T,>(path: string) => request<T>(path);
const postJson = <T,>(path: string, body: unknown) =>
  request<T>(path, { method: "POST", body: JSON.stringify(body) });

export const api = {
  health: () => getJson<{ ok: boolean; port: number; ts: number }>("/health"),
  listScenarios: () => getJson<ScenarioSummary[]>("/scenarios"),
  getScenario: (name: string) => getJson<Record<string, unknown>>(`/scenarios/${name}`),
  getEmptySpace: () => getJson<Record<string, unknown>>("/empty-space"),
  getCatalogue: () => getJson<Catalogue>("/catalogue"),
  getPresets: () => getJson<Record<string, Preset>>("/presets"),

  verifyMission: (body: { scenario: Record<string, unknown>; object: string }) => postJson<VerifyResult>("/verify-mission", body),

  run: (body: { scenario: Record<string, unknown>; seed?: number }) =>
    postJson<RunResult>("/run", body),
};
