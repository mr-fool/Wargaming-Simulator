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
  ApiErrorDetails,
} from "./types";

// ---- local-model endpoints -------------------------------------------------
// The shapes the backend returns from /ai/*. Orders and reports are model
// output, so every field here is something the backend has already validated.

export interface DebriefRequest {
  /** A /run result: air-ground keeps its log under `replay`, space at the top. */
  result: RunResult;
}

export interface DebriefResponse {
  report: string;
  event_count: number;
  winner: string | null;
  domain: string | null;
}

export type OrderAction = "engage" | "move_to" | "retreat" | "hold";

export interface CommanderContact {
  callsign?: string | null;
  type?: string | null;
  x: number;
  y: number;
}

export interface CommanderOrder {
  callsign: string;
  action: OrderAction;
  x?: number;
  y?: number;
  target: string | null;
}

export interface CommanderRequest {
  scenario: Record<string, unknown>;
  detections: CommanderContact[];
}

export interface CommanderResponse {
  reasoning: string;
  orders: CommanderOrder[];
  dropped: {
    orders: { index: number; reason: string }[];
    units: number;
    detections: number;
  };
}

const BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3031";

const UNREACHABLE =
  `Cannot reach the backend at ${BASE}. The desktop app starts it automatically; ` +
  `restart the app if this persists.`;

export class ApiError extends Error {
  status: number;
  code?: string;
  issues?: ApiErrorDetails["issues"];
  rows?: unknown[];
  payload: Record<string, unknown>;

  constructor(status: number, payload: Record<string, unknown>, fallback: string) {
    const message =
      typeof payload.error === "string"
        ? payload.error
        : typeof payload.message === "string"
          ? payload.message
          : fallback;
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = typeof payload.code === "string" ? payload.code : undefined;
    this.issues = Array.isArray(payload.issues)
      ? (payload.issues as ApiErrorDetails["issues"])
      : undefined;
    this.rows = Array.isArray(payload.rows) ? (payload.rows as unknown[]) : undefined;
    this.payload = payload;
  }
}

export function parseApiError(status: number, text: string): ApiError {
  let payload: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(text) as unknown;
    if (parsed && typeof parsed === "object") payload = parsed as Record<string, unknown>;
  } catch {
    /* plain-text responses are preserved as the fallback message */
  }
  return new ApiError(status, payload, text.trim() || `Request failed with status ${status}`);
}

export function toApiErrorDetails(error: unknown): ApiErrorDetails {
  if (error instanceof ApiError) {
    return {
      message: error.message,
      status: error.status,
      code: error.code,
      issues: error.issues,
      rows: error.rows,
      payload: error.payload,
    };
  }
  return {
    message: error instanceof Error ? error.message : String(error),
  };
}

export function formatVerificationIssue(issue: NonNullable<ApiErrorDetails["issues"]>[number]): string {
  const path = issue.path ? `${issue.path}: ` : "";
  const code = issue.code ? ` [${issue.code}]` : "";
  return `${path}${issue.message ?? "validation violation"}${code}`;
}

export function formatVerificationRow(row: unknown): string {
  if (!row || typeof row !== "object") return String(row);
  const value = row as Record<string, unknown>;
  const label = typeof value.label === "string" ? value.label : "row";
  const at = typeof value.at === "number" ? ` at ${value.at}s` : "";
  const step = typeof value.step === "number" ? ` step ${value.step >= 0 ? value.step + 1 : "-"}` : "";
  const why = typeof value.why === "string" ? `: ${value.why}` : "";
  const dv = typeof value.dv_ms === "number" ? ` (${value.dv_ms} m/s)` : "";
  return `${label}${step}${at}${dv}${why}`;
}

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
    const text = await r.text();
    throw parseApiError(r.status, text);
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

  validateScenario: (scenario: Record<string, unknown>) =>
    postJson<{ valid: true }>("/validate-scenario", scenario),
  verifyMission: (body: { scenario: Record<string, unknown>; object: string }) => postJson<VerifyResult>("/verify-mission", body),

  run: (body: { scenario: Record<string, unknown>; seed?: number }) =>
    postJson<RunResult>("/run", body),

  debrief: (result: RunResult) =>
    postJson<DebriefResponse>("/ai/debrief", { result } satisfies DebriefRequest),
  commander: (body: CommanderRequest) =>
    postJson<CommanderResponse>("/ai/commander", body),
};
