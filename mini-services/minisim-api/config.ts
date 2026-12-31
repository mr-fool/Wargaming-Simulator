/**
 * Everything the API reads from the environment or derives from its own
 * location, in one place. Nothing here has side effects: directories are created
 * by `ensureRunDir()` so importing this module never touches the filesystem.
 */
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Directory holding this file — the API service root. */
export const API_DIR = dirname(fileURLToPath(import.meta.url));

export const HOST = "127.0.0.1";
export const PORT = Number(process.env.PORT) || 3031;

/** Largest request body accepted, in bytes. */
export const MAX_BODY_BYTES = 5 * 1024 * 1024;

const DEFAULT_ALLOWED_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"];

function parseList(raw: string | undefined): string[] {
  return (raw || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

/** UI origins allowed to call the API. An empty list would allow none, so fall back. */
export const ALLOWED_ORIGINS = parseList(process.env.ALLOWED_ORIGINS).length
  ? parseList(process.env.ALLOWED_ORIGINS)
  : DEFAULT_ALLOWED_ORIGINS;

/** Explicit `Host` allow-list; empty means "the loopback names for PORT". */
export const ALLOWED_HOSTS = parseList(process.env.ALLOWED_HOSTS);

// ---- engine limits ------------------------------------------------------------
// A request may not ask for unbounded work: at most MAX_CONCURRENT_RUNS Python
// processes at a time (429 beyond that), RUN_TIMEOUT_MS of wall clock, and a
// bounded amount of captured output.
export const MAX_CONCURRENT_RUNS = Number(process.env.MAX_CONCURRENT_RUNS) || 2;
export const RUN_TIMEOUT_MS = Number(process.env.RUN_TIMEOUT_MS) || 60_000;
export const MAX_STDOUT_BYTES = 8 * 1024 * 1024;
export const MAX_STDERR_BYTES = 64 * 1024;
export const KILL_GRACE_MS = 2_000;

/** Interpreter used for the engine scripts; override with PYTHON_BIN. */
export const PYTHON_BIN =
  process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");

// ---- paths --------------------------------------------------------------------
/** Bundled scenarios, also where the engine stages its payload (relative refs). */
export const SCENARIO_DIR = join(API_DIR, "minisim_pkg", "scenarios");
/** Per-request payload files handed to Python. */
export const RUN_DIR = join(API_DIR, "runs");

export const ENGINE_SCRIPTS = {
  run: join(API_DIR, "run_scenario.py"),
  verifyMission: join(API_DIR, "verify_mission.py"),
} as const;

export function ensureRunDir(): void {
  mkdirSync(RUN_DIR, { recursive: true });
}
