/**
 * Runs the Python engine as a child process: one payload file per request, a
 * concurrency cap, a wall-clock budget, bounded output, and a kill on timeout or
 * client disconnect. Nothing here knows about routes; it takes a script path and
 * a payload and answers with either stdout or a classified failure.
 */
import { spawn, type ChildProcess } from "node:child_process";
import { readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import type { ServerResponse } from "node:http";
import { join } from "node:path";

import {
  KILL_GRACE_MS,
  MAX_CONCURRENT_RUNS,
  MAX_STDERR_BYTES,
  MAX_STDOUT_BYTES,
  PYTHON_BIN,
  RUN_DIR,
  RUN_TIMEOUT_MS,
  SCENARIO_DIR,
} from "./config.js";
import { HttpError } from "./guard.js";
import { send } from "./http.js";

export type RunFailure =
  | { kind: "spawn"; message: string }
  | { kind: "exit"; code: number | null; message: string | null }
  | { kind: "timeout" }
  | { kind: "output_limit" }
  | { kind: "aborted" };

export type RunResult = { ok: true; stdout: string } | { ok: false; failure: RunFailure };

/** How many Python processes are running right now (bounded by MAX_CONCURRENT_RUNS). */
let activeRuns = 0;

/**
 * Reduce Python's stderr to one useful line.
 *
 * Tracebacks are never forwarded: they carry absolute paths, source excerpts and
 * the shape of the engine's internals. A bare `SomeError: message` line is safe
 * and is what the UI needs to explain a rejected scenario.
 */
export function sanitizeEngineError(stderr: string): string | null {
  const lines = stderr
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i];
    if (line.length > 300) continue;
    if (line.startsWith("File ") || line.startsWith("Traceback")) continue;
    const match = line.match(/^([A-Za-z_][\w.]*(?:Error|Exception|Warning)?): (.+)$/);
    if (match && /Error|Exception/.test(match[1])) return `${match[1]}: ${match[2]}`;
  }
  return null;
}

/** SIGTERM, then SIGKILL if the process is still there after the grace period. */
function killChild(child: ChildProcess): void {
  try {
    child.kill("SIGTERM");
  } catch {
    /* already gone */
  }
  const escalate = setTimeout(() => {
    if (child.exitCode === null && child.signalCode === null) {
      try {
        child.kill("SIGKILL");
      } catch {
        /* already gone */
      }
    }
  }, KILL_GRACE_MS);
  escalate.unref?.();
}

/** Map a runner failure onto a client-safe HTTP error. */
export function engineFailure(scriptPath: string, failure: RunFailure): HttpError {
  switch (failure.kind) {
    case "spawn":
      return new HttpError(500, `cannot start Python (${PYTHON_BIN}): ${failure.message}`, {
        code: "python_unavailable",
      });
    case "timeout":
      return new HttpError(504, `simulation timed out after ${RUN_TIMEOUT_MS} ms`, {
        code: "run_timeout",
      });
    case "output_limit":
      return new HttpError(502, "simulation produced too much output", {
        code: "run_output_limit",
      });
    case "aborted":
      return new HttpError(499, "client disconnected", { code: "client_closed_request" });
    case "exit":
      return new HttpError(500, failure.message ?? `${scriptPath} failed`, { code: "run_failed" });
  }
}

/** Parse one JSON object out of the engine's stdout. */
export function parseEngineOutput(stdout: string, scriptPath: string): unknown {
  try {
    return JSON.parse(stdout);
  } catch {
    console.error(`[minisim-api] ${scriptPath} produced non-JSON stdout (${stdout.length} bytes)`);
    throw new HttpError(500, "the engine returned malformed output", { code: "run_bad_output" });
  }
}

export async function runPython(
  scriptPath: string,
  payload: unknown,
  signal?: AbortSignal,
): Promise<RunResult> {
  if (activeRuns >= MAX_CONCURRENT_RUNS) {
    throw new HttpError(
      429,
      `too many simulations in flight (limit ${MAX_CONCURRENT_RUNS}); retry shortly`,
      { code: "run_busy", headers: { "Retry-After": "1" } },
    );
  }
  if (signal?.aborted) return { ok: false, failure: { kind: "aborted" } };

  activeRuns += 1;
  const tmp = join(RUN_DIR, `payload_${Date.now()}_${Math.random().toString(36).slice(2)}.json`);
  try {
    writeFileSync(tmp, JSON.stringify(payload));
  } catch (e: unknown) {
    activeRuns -= 1;
    const message = e instanceof Error ? e.message : String(e);
    throw new HttpError(500, `could not stage the request: ${message}`, {
      code: "run_staging_failed",
    });
  }

  return await new Promise<RunResult>((resolve) => {
    let stdout = "";
    let stderr = "";
    let stdoutBytes = 0;
    let settled = false;
    let timer: NodeJS.Timeout;
    let child: ChildProcess | undefined;

    function cleanup() {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      try {
        unlinkSync(tmp);
      } catch {
        /* already gone */
      }
      activeRuns -= 1;
    }

    function finish(result: RunResult) {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    }

    function failAndKill(failure: RunFailure) {
      if (settled) return;
      if (child) killChild(child);
      finish({ ok: false, failure });
    }

    function onAbort() {
      failAndKill({ kind: "aborted" });
    }

    signal?.addEventListener("abort", onAbort, { once: true });

    try {
      child = spawn(PYTHON_BIN, [scriptPath, tmp], {
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      });
    } catch (e: unknown) {
      // spawn() throws synchronously for an unusable command (e.g. PYTHON_BIN="").
      const name = e instanceof Error ? e.name : "Error";
      const message = e instanceof Error ? e.message : String(e);
      finish({ ok: false, failure: { kind: "spawn", message: `${name}: ${message}` } });
      return;
    }

    timer = setTimeout(() => failAndKill({ kind: "timeout" }), RUN_TIMEOUT_MS);
    timer.unref?.();

    child.stdout?.on("data", (d: Buffer) => {
      stdoutBytes += d.length;
      if (stdoutBytes > MAX_STDOUT_BYTES) {
        failAndKill({ kind: "output_limit" });
        return;
      }
      stdout += d.toString("utf8");
    });
    child.stderr?.on("data", (d: Buffer) => {
      // Keep a bounded tail: the last lines are the ones worth logging.
      if (stderr.length < MAX_STDERR_BYTES) stderr += d.toString("utf8");
    });

    child.on("error", (err: Error) => {
      finish({ ok: false, failure: { kind: "spawn", message: `${err.name}: ${err.message}` } });
    });

    child.on("close", (code) => {
      if (settled) return;
      if (code !== 0) {
        console.error(`[minisim-api] ${scriptPath} exited with ${code}\n${stderr.slice(-4000)}`);
      }
      finish(
        code === 0
          ? { ok: true, stdout }
          : { ok: false, failure: { kind: "exit", code, message: sanitizeEngineError(stderr) } },
      );
    });
  });
}

/** Run an engine script and answer with its JSON, or a structured error. */
export async function runEngine(
  res: ServerResponse,
  scriptPath: string,
  payload: unknown,
): Promise<void> {
  const controller = new AbortController();
  const onClose = () => {
    if (!res.writableEnded) controller.abort();
  };
  res.on("close", onClose);
  try {
    const result = await runPython(scriptPath, payload, controller.signal);
    if (!result.ok) throw engineFailure(scriptPath, result.failure);
    send(res, 200, parseEngineOutput(result.stdout, scriptPath));
  } finally {
    res.off("close", onClose);
  }
}

// ---- startup sweep ------------------------------------------------------------

/** Files younger than this may belong to a run that is still in flight. */
const STALE_ARTIFACT_AGE_MS = 60 * 60 * 1000;

export interface SweepOptions {
  scenarioDir?: string;
  runDir?: string;
  now?: number;
  maxAgeMs?: number;
}

/**
 * Remove leftovers from a run that was killed hard.
 *
 * `SIGTERM` lets the engine delete its own staged payload, but a `SIGKILL` (the
 * escalation when a run ignores `SIGTERM`) cannot. Two kinds of file can survive:
 * the payload this process wrote into RUN_DIR, and the scenario copy the engine
 * stages in SCENARIO_DIR so relative plug-in/catalogue paths resolve.
 *
 * Only files older than `maxAgeMs` are touched, so a concurrent instance's live
 * payload is never removed.
 */
export function sweepOrphanedArtifacts(options: SweepOptions = {}): string[] {
  const scenarioDir = options.scenarioDir ?? SCENARIO_DIR;
  const runDir = options.runDir ?? RUN_DIR;
  const now = options.now ?? Date.now();
  const maxAgeMs = options.maxAgeMs ?? STALE_ARTIFACT_AGE_MS;

  const targets: { dir: string; test: (name: string) => boolean }[] = [
    { dir: scenarioDir, test: (name) => /^tmp.*\.tmp$/.test(name) },
    { dir: runDir, test: (name) => /^payload_.*\.json$/.test(name) },
  ];

  const removed: string[] = [];
  for (const { dir, test } of targets) {
    let names: string[];
    try {
      names = readdirSync(dir);
    } catch {
      continue;
    }
    for (const name of names) {
      if (!test(name)) continue;
      const full = join(dir, name);
      try {
        if (now - statSync(full).mtimeMs < maxAgeMs) continue;
        unlinkSync(full);
        removed.push(full);
      } catch {
        /* raced with another cleanup, or not ours to remove */
      }
    }
  }
  return removed;
}
