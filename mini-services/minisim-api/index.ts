/**
 * minisim-api — a small HTTP server between the web page and the Python engine.
 * Each /run or /verify-mission request starts Python (run_scenario.py or
 * verify_mission.py) with the request saved to a temporary JSON file and sends
 * back whatever Python prints.
 *
 * Endpoints:
 *   GET  /scenarios                      list bundled scenarios
 *   GET  /scenarios/:name                full scenario JSON
 *   GET  /catalogue                      notional satellite catalogue
 *   GET  /presets                         unit-template presets (MiG-29, Geran-4, ...)
 *   POST /verify-mission                 { scenario, object } -> verify one object's mission
 *   POST /run                            run a scenario (space or air-ground) and return replay data
 *   GET  /ai/health                      is the local LLM server reachable?
 *   POST /ai/debrief                     { result } -> LLM after-action report
 *   POST /ai/commander                   { scenario, detections } -> LLM orders + reasoning for red side
 *   GET  /health
 *
 * Listens on http://localhost:3031 (see src/lib/api.ts on the web side).
 */
import { spawn } from "node:child_process";
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { llamaUp, chat, chatRaw } from "./ai.js";
import { HttpError, enforceRequestGuards, loopbackHosts } from "./guard.js";
import { SCENARIO_SCHEMA_VERSION, validateRunRequest, validateVerifyRequest } from "./schema.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3031;
const HOST = "127.0.0.1";
const MAX_BODY_BYTES = 5 * 1024 * 1024; // 5 MiB
const ALLOWED_ORIGINS = (
  process.env.ALLOWED_ORIGINS || "http://localhost:3000,http://127.0.0.1:3000"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
const ALLOWED_HOSTS = (process.env.ALLOWED_HOSTS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

// ---- engine limits ------------------------------------------------------------
// A request may not ask for unbounded work: at most MAX_CONCURRENT_RUNS Python
// processes at a time (429 beyond that), RUN_TIMEOUT_MS of wall clock, and a
// bounded amount of captured output.
const MAX_CONCURRENT_RUNS = Number(process.env.MAX_CONCURRENT_RUNS) || 2;
const RUN_TIMEOUT_MS = Number(process.env.RUN_TIMEOUT_MS) || 60_000;
const MAX_STDOUT_BYTES = 8 * 1024 * 1024;
const MAX_STDERR_BYTES = 64 * 1024;
const KILL_GRACE_MS = 2_000;

// ---- paths --------------------------------------------------------------------
const SCENARIO_DIR = join(__dirname, "minisim_pkg", "scenarios");
const RUN_DIR = join(__dirname, "runs");
if (!existsSync(RUN_DIR)) mkdirSync(RUN_DIR, { recursive: true });

// ---- unit-template presets (notional gameplay values, NOT real systems) -------
// These are the editor defaults the user asked for. Numbers are invented for
// gameplay and do not describe any real system, matching minisim's own convention.
const PRESETS = {
  // Air presets --------------------------------------------------------------
  "mig-29": {
    label: "MiG-29 Fulcrum",
    type: "air",
    kind: "fighter",
    template: {
      kind: "fighter",
      domain: "air",
      symbol: "f",
      icon: "fighter",
      max_speed: 0.28,            // km/s (~1000 km/h gameplay)
      hp: 1,
      comms_km: 150,
      altitude: 9,                // cruise altitude km
      climb_rate: 0.08,
      fuel: 1100,
      burn_per_km: 1.0,
      turnaround_s: 300,
      signature: 1.0,
      sensors: [
        { name: "nose radar", range_km: 70, fov_deg: 120, p_detect: 0.85, scan_s: 4, domains: ["air"] }
      ],
      weapons: [
        { name: "air missile", range_km: 35, speed_kms: 1.0, pk: 0.5, damage: 1, ammo: 4, reload_s: 8, domains: ["air"] },
        { name: "ground missile", range_km: 25, speed_kms: 0.3, pk: 0.7, damage: 2, ammo: 2, reload_s: 6, domains: ["ground"] }
      ],
      behaviors: ["engage", "orders", "retreat", "pursue", "hold"]
    },
    defaults: { speed_kms: 0.28, altitude_km: 9, heading_deg: 90 }
  },
  "f-16": {
    label: "F-16 Fighting Falcon",
    type: "air",
    kind: "fighter",
    template: {
      kind: "fighter", domain: "air", symbol: "f", icon: "fighter",
      max_speed: 0.30, hp: 1, comms_km: 160, altitude: 10, climb_rate: 0.09,
      fuel: 1200, burn_per_km: 0.9, turnaround_s: 300, signature: 0.9,
      sensors: [{ name: "nose radar", range_km: 80, fov_deg: 120, p_detect: 0.88, scan_s: 4, domains: ["air"] }],
      weapons: [
        { name: "air missile", range_km: 40, speed_kms: 1.0, pk: 0.55, damage: 1, ammo: 6, reload_s: 8, domains: ["air"] },
        { name: "ground missile", range_km: 28, speed_kms: 0.3, pk: 0.7, damage: 2, ammo: 2, reload_s: 6, domains: ["ground"] }
      ],
      behaviors: ["engage", "orders", "retreat", "pursue", "hold"]
    },
    defaults: { speed_kms: 0.30, altitude_km: 10, heading_deg: 90 }
  },
  "geran-4": {
    label: "Geran-4 (one-way attack drone)",
    type: "air",
    kind: "drone",
    template: {
      kind: "drone", domain: "air", symbol: "d", icon: "drone",
      max_speed: 0.06,             // slow, loitering
      hp: 1, expendable: true, signature: 0.45, comms_km: 80,
      altitude: 0.6, climb_rate: 0.02, fuel: 600, burn_per_km: 0.4,
      sensors: [{ name: "terminal seeker", range_km: 30, fov_deg: 90, p_detect: 0.7, scan_s: 5, domains: ["ground"] }],
      weapons: [],
      behaviors: ["one_way_attack", "orders", "patrol", "hold"]
    },
    defaults: { speed_kms: 0.06, altitude_km: 0.6, heading_deg: 270 }
  },
  "wasp": {
    label: "Wasp scout drone",
    type: "air",
    kind: "drone",
    template: {
      kind: "drone", domain: "air", symbol: "d", icon: "drone",
      max_speed: 0.05, hp: 1, expendable: true, signature: 0.5, comms_km: 100,
      altitude: 0.5, climb_rate: 0.02, fuel: 500, burn_per_km: 0.3,
      sensors: [{ name: "eo camera", range_km: 25, fov_deg: 90, p_detect: 0.75, scan_s: 5, domains: ["ground"] }],
      weapons: [],
      behaviors: ["patrol", "orders", "hold"]
    },
    defaults: { speed_kms: 0.05, altitude_km: 0.5, heading_deg: 90 }
  },
  "scout": {
    label: "High-altitude scout",
    type: "air",
    kind: "scout",
    template: {
      kind: "scout", domain: "air", symbol: "s", icon: "scout",
      max_speed: 0.15, hp: 1, signature: 1.3, comms_km: 250,
      altitude: 10, climb_rate: 0.04, fuel: 1200, burn_per_km: 1.0, turnaround_s: 300,
      sensors: [{ name: "wide radar", range_km: 140, p_detect: 0.9, scan_s: 6, domains: ["air", "ground"] }],
      behaviors: ["orders", "retreat", "patrol", "hold"]
    },
    defaults: { speed_kms: 0.15, altitude_km: 10, heading_deg: 90 }
  },
  "crow": {
    label: "Crow jammer aircraft",
    type: "air",
    kind: "jammer",
    template: {
      kind: "jammer", domain: "air", symbol: "j", icon: "jammer",
      max_speed: 0.12, hp: 1, comms_km: 200, altitude: 7, climb_rate: 0.04,
      fuel: 1000, burn_per_km: 1.0, turnaround_s: 300,
      sensors: [{ name: "esa", range_km: 90, p_detect: 0.85, scan_s: 6, domains: ["air"] }],
      jammers: [{ name: "noise jammer", range_km: 90, strength: 0.6, on: true }],
      behaviors: ["orders", "retreat", "patrol", "hold"]
    },
    defaults: { speed_kms: 0.12, altitude_km: 7, heading_deg: 90 }
  },
  // Ground presets -----------------------------------------------------------
  "radar": {
    label: "Search radar (ground)",
    type: "ground",
    kind: "radar",
    template: {
      kind: "radar", domain: "ground", symbol: "r", icon: "radar",
      hp: 2, comms_km: 200,
      sensors: [{ name: "search radar", range_km: 110, p_detect: 0.9, scan_s: 6, domains: ["air"] }],
      behaviors: ["hold"]
    },
    defaults: {}
  },
  "launcher": {
    label: "SAM launcher (ground)",
    type: "ground",
    kind: "launcher",
    template: {
      kind: "launcher", domain: "ground", symbol: "l", icon: "launcher",
      hp: 2, signature: 0.6, comms_km: 200,
      sensors: [{ name: "fire radar", range_km: 55, p_detect: 0.8, scan_s: 4, domains: ["air"] }],
      weapons: [{ name: "interceptor", range_km: 40, speed_kms: 0.9, pk: 0.45, damage: 1, ammo: 6, reload_s: 12, domains: ["air"] }],
      behaviors: ["engage", "hold"]
    },
    defaults: {}
  },
  "comm-link": {
    label: "Communications relay (ground)",
    type: "ground",
    kind: "comm",
    template: {
      kind: "comm", domain: "ground", symbol: "c", icon: "radar",
      hp: 1, comms_km: 400,
      sensors: [],
      behaviors: ["hold"]
    },
    defaults: {}
  },
  // Space presets ------------------------------------------------------------
  "leo-sat": {
    label: "LEO surveillance satellite",
    type: "space",
    template: {
      orbit: { alt_km: 1200, inc_deg: 55, raan_deg: 20, u_deg: 0 },
      side: "blue", kind: "satellite",
      signature: 1.0, dv_kms: 0.05, avoid: true,
      payload: { type: "isr", min_elev_deg: 15 },
      sensors: [{ kind: "space", range_km: 600, sigma_km: 0.05, p_detect: 0.95 }]
    },
    defaults: { alt_km: 1200, inc_deg: 55, raan_deg: 20, u_deg: 0 }
  },
  "geo-sat": {
    label: "Geostationary satellite",
    type: "space",
    template: {
      orbit: { alt_km: 35786, inc_deg: 0, raan_deg: 0, u_deg: 0 },
      side: "blue", kind: "satellite", signature: 1.2, dv_kms: 0.5
    },
    defaults: { alt_km: 35786, inc_deg: 0, raan_deg: 0, u_deg: 0 }
  },
  "ground-radar-site": {
    label: "Ground radar site (space watch)",
    type: "space-ground",
    template: {
      side: "blue",
      sensors: [{ kind: "radar", range_km: 3500, min_elev_deg: 10, sigma_km: 0.1, p_detect: 0.9 }]
    },
    defaults: { lat: 60, lon: -150 }
  },
  "ground-optical-site": {
    label: "Ground optical site (space watch)",
    type: "space-ground",
    template: {
      side: "blue",
      sensors: [{ kind: "optical", range_km: 40000, min_elev_deg: 15, sigma_km: 0.05, p_detect: 0.7 }]
    },
    defaults: { lat: 35, lon: -100 }
  }
};

// ---- HTTP helpers ------------------------------------------------------------
function send(res, status, body, headers = {}) {
  const json = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    ...headers,
  });
  res.end(json);
}

function readBody(req): Promise<any> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;

    const fail = (status: number, message: string) => {
      if (settled) return;
      settled = true;
      reject(new HttpError(status, message));
    };

    req.on("data", (chunk: Buffer) => {
      if (settled) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        fail(413, `request body exceeds ${MAX_BODY_BYTES} bytes`);
        req.resume();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      const buf = Buffer.concat(chunks).toString("utf8");
      try {
        resolve(buf ? JSON.parse(buf) : {});
      } catch {
        reject(new HttpError(400, "invalid JSON body"));
      }
    });

    req.on("error", (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

// ---- run python --------------------------------------------------------------
// Pick the right Python executable for the platform. On Windows it's `python`,
// on Linux/macOS it's usually `python3`. You can override with the env var
// PYTHON_BIN if your setup differs.
const PYTHON_BIN = process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");

type RunFailure =
  | { kind: "spawn"; message: string }
  | { kind: "exit"; code: number | null; message: string | null }
  | { kind: "timeout" }
  | { kind: "output_limit" }
  | { kind: "aborted" };

type RunResult = { ok: true; stdout: string } | { ok: false; failure: RunFailure };

/** How many Python processes are running right now (bounded by MAX_CONCURRENT_RUNS). */
let activeRuns = 0;

/**
 * Reduce Python's stderr to one useful line.
 *
 * Tracebacks are never forwarded: they carry absolute paths, source excerpts
 * and the shape of the engine's internals. A bare `SomeError: message` line is
 * safe and is what the UI needs to explain a rejected scenario.
 */
function sanitizeEngineError(stderr: string): string | null {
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

function killChild(child: import("node:child_process").ChildProcess): void {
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

async function runPython(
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
  } catch (e: any) {
    activeRuns -= 1;
    throw new HttpError(500, `could not stage the request: ${e?.message ?? e}`, {
      code: "run_staging_failed",
    });
  }

  return await new Promise<RunResult>((resolve) => {
    let stdout = "";
    let stderr = "";
    let stdoutBytes = 0;
    let settled = false;
    let timer: NodeJS.Timeout;
    let child!: import("node:child_process").ChildProcess;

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
    } catch (e: any) {
      // spawn() throws synchronously for an unusable command (e.g. PYTHON_BIN="").
      finish({
        ok: false,
        failure: { kind: "spawn", message: `${e?.name ?? "Error"}: ${e?.message ?? e}` },
      });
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
        console.error(
          `[minisim-api] ${scriptPath} exited with ${code}\n${stderr.slice(-4000)}`,
        );
      }
      finish(
        code === 0
          ? { ok: true, stdout }
          : { ok: false, failure: { kind: "exit", code, message: sanitizeEngineError(stderr) } },
      );
    });
  });
}

/** Map a runner failure onto a client-safe HTTP error. */
function engineFailure(path: string, failure: RunFailure): HttpError {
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
      return new HttpError(500, failure.message ?? `${path} failed`, { code: "run_failed" });
  }
}

/** Parse one JSON object out of the engine's stdout. */
function parseEngineOutput(stdout: string, path: string): any {
  try {
    return JSON.parse(stdout);
  } catch {
    console.error(`[minisim-api] ${path} produced non-JSON stdout (${stdout.length} bytes)`);
    throw new HttpError(500, "the engine returned malformed output", { code: "run_bad_output" });
  }
}

/** Run an engine script and answer with its JSON, or a structured error. */
async function runEngine(
  res: import("node:http").ServerResponse,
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


// ---- routes ------------------------------------------------------------------
const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (typeof origin === "string" && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("X-Content-Type-Options", "nosniff");

  const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const path = url.pathname;

  try {
    // Host/Origin/content-type are checked before any route runs: CORS headers
    // alone would still let the request execute.
    enforceRequestGuards(req, {
      allowedOrigins: ALLOWED_ORIGINS,
      allowedHosts: ALLOWED_HOSTS.length > 0 ? ALLOWED_HOSTS : loopbackHosts(PORT),
    });

    if (req.method === "OPTIONS") return send(res, 204, {});

    // GET /health
    if (path === "/health" && req.method === "GET") {
      return send(res, 200, { ok: true, port: PORT, ts: Date.now(), schema_version: SCENARIO_SCHEMA_VERSION });
    }

    // GET /presets
    if (path === "/presets" && req.method === "GET") {
      return send(res, 200, PRESETS);
    }

    // GET /scenarios
    if (path === "/scenarios" && req.method === "GET") {
      // catalogue.json is a list of satellites other scenarios pull from
      // ("from_catalogue"), not a scenario you can run, so leave it out.
      const files = readdirSync(SCENARIO_DIR).filter(f => f.endsWith(".json") && f !== "catalogue.json");
      const out = files.map(f => {
        const name = f.replace(/\.json$/, "");
        let data: any = {};
        try { data = JSON.parse(readFileSync(join(SCENARIO_DIR, f), "utf8")); } catch {}
        return {
          name,
          file: f,
          title: data.name || name,
          domain: data.domain || "air-ground",
          description: scenarioDescription(name, data)
        };
      });
      return send(res, 200, out);
    }

    // GET /scenarios/:name
    const m = path.match(/^\/scenarios\/([\w-]+)$/);
    if (m && req.method === "GET") {
      const file = join(SCENARIO_DIR, `${m[1]}.json`);
      if (!existsSync(file)) return send(res, 404, { error: "not found" });
      const data = JSON.parse(readFileSync(file, "utf8"));
      return send(res, 200, data);
    }

    // GET /catalogue
    if (path === "/catalogue" && req.method === "GET") {
      const file = join(SCENARIO_DIR, "catalogue.json");
      if (!existsSync(file)) return send(res, 404, { error: "no catalogue" });
      const data = JSON.parse(readFileSync(file, "utf8"));
      return send(res, 200, data);
    }

    // GET /empty-space  — blank space scenario with one default satellite
    if (path === "/empty-space" && req.method === "GET") {
      return send(res, 200, {
        domain: "space",
        name: "Empty Space",
        dt: 10,
        end_time: 7200,
        settings: { conjunction_km: 10, collision_km: 0.1, debris_per_object: 8, avoid_km: 2, avoid_dv_kms: 0.001 },
        objects: [
          {
            name: "Sat-1",
            side: "blue",
            orbit: { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 },
            dv_kms: 0.5,
            payload: { type: "isr", min_elev_deg: 15 },
            sensors: [{ kind: "space", range_km: 600, sigma_km: 0.05, p_detect: 0.95 }]
          }
        ],
        stations: [],
        targets: []
      });
    }

    // POST /verify-mission  { orbit, sequence, dv_kms } or { scenario, object }
    if (path === "/verify-mission" && req.method === "POST") {
      const body = await readBody(req);
      const parsed = validateVerifyRequest(body);
      if (!parsed.ok) {
        throw new HttpError(400, "scenario failed validation", {
          code: "invalid_scenario",
          issues: parsed.issues,
        });
      }
      return await runEngine(res, join(__dirname, "verify_mission.py"), body);
    }

    // POST /run  { scenario, seed }
    if (path === "/run" && req.method === "POST") {
      const body = await readBody(req);
      const parsed = validateRunRequest(body);
      if (!parsed.ok) {
        throw new HttpError(400, "scenario failed validation", {
          code: "invalid_scenario",
          issues: parsed.issues,
        });
      }
      return await runEngine(res, join(__dirname, "run_scenario.py"), body);
    }

    // ---- AI routes ------------------------------------------------------------
    // GET /ai/health — is the local model server (llama.cpp) up?
    if (path === "/ai/health" && req.method === "GET") {
      const up = await llamaUp();
      return send(res, 200, { ok: true, llama: up, model_url: process.env.LLAMA_URL || "http://localhost:8080" });
    }

    // POST /ai/debrief  { result } -> LLM narrative of the battle
    // `result` is whatever POST /run returned. We only send a trimmed slice of
    // the event log so the prompt stays small (a 70B on CPU is slow).
    if (path === "/ai/debrief" && req.method === "POST") {
      const body = await readBody(req);
      const events: any[] = Array.isArray(body?.result?.events) ? body.result.events : [];
      const slice = events.slice(0, 80);
      const system = "You are a wargame analyst writing a short after-action report. Be factual, 3-5 sentences, plain text, no lists.";
      const user = `Battle result: ${JSON.stringify({ winner: body?.result?.winner, event_count: events.length })}\nEvent log (first 80):\n${JSON.stringify(slice)}\nWrite the after-action report.`;
      try {
        const report = await chat({ system, user, maxTokens: 400 });
        return send(res, 200, { report });
      } catch (e: any) {
        return send(res, 503, { error: "LLM unavailable", detail: e?.message });
      }
    }

    // POST /ai/commander  { scenario, detections } -> LLM orders for red side
    // `scenario` is the scenario JSON you would POST to /run.
    // `detections` is an array of blue contacts the red side can see, e.g.
    //   [{ callsign: "Falcon-1", x: 120, y: 80, type: "fighter" }]
    // Returns { reasoning, orders } — orders are GAMEPLAY-LEVEL intents that a
    // future version can translate into engine waypoints; for now use them to
    // drive UI hints or log them. DeepSeek-R1 returns <think> reasoning, which
    // we pass through untouched so stream viewers can see the AI "think".
    if (path === "/ai/commander" && req.method === "POST") {
      const body = await readBody(req);
      const scenario = body?.scenario;
      if (!scenario) return send(res, 400, { error: "missing scenario" });
      const detections: any[] = Array.isArray(body?.detections) ? body.detections : [];

      const redUnits = (scenario.platforms || scenario.units || [])
        .filter((u: any) => u.side === "red")
        .map((u: any) => ({ callsign: u.name, type: u.kind, x: u.x, y: u.y, hp: u.hp }));

      const system = "You are the red-side commander in a 2D air/ground wargame on a 300x200 km map. Reply with a JSON object: {\"orders\": [{\"callsign\": string, \"action\": \"engage\"|\"move_to\"|\"retreat\"|\"hold\", \"x\": number, \"y\": number, \"target\": string|null}]} Only order units listed below. Coordinates must be inside the map.";
      const user = `Your units:\n${JSON.stringify(redUnits)}\nDetected enemy contacts:\n${JSON.stringify(detections)}\nGive your orders as JSON.`;

      try {
        const raw = await chatRaw({ system, user, temperature: 0.6, maxTokens: 1200 });
        const think = (raw.match(/<think>([\s\S]*?)<\/think>/)?.[1] || "").trim();
        let parsed: any = null;
        try { parsed = extractJsonSafe(raw); } catch { /* orders stay empty */ }
        const orders = Array.isArray(parsed?.orders) ? parsed.orders : [];
        const validNames = new Set(redUnits.map((u: any) => u.callsign));
        const clean = orders.filter((o: any) => validNames.has(o?.callsign));
        return send(res, 200, { reasoning: think, orders: clean });
      } catch (e: any) {
        return send(res, 503, { error: "LLM unavailable", detail: e?.message });
      }
    }

    return send(res, 404, { error: "not found", path, code: "not_found" });
  } catch (e: any) {
    if (e instanceof HttpError) {
      // 499: the client is gone, so there is nobody to answer.
      if (e.status === 499) {
        res.destroy();
        return;
      }
      const payload: Record<string, unknown> = { error: e.message, code: e.code };
      if (e.issues) payload.issues = e.issues;
      return send(res, e.status, payload, e.headers ?? {});
    }
    // Unexpected failures are logged, never echoed: the response must not
    // carry stack traces or engine internals.
    console.error("[minisim-api] unhandled error", e);
    return send(res, 500, { error: "internal error", code: "internal_error" });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[minisim-api] listening on ${HOST}:${PORT}`);
});

function scenarioDescription(name, data): string {
  switch (name) {
    case "orbital_watch": return "Blue ISR satellites vs red rendezvous inspector; ground radars + optical sites.";
    case "overwatch":    return "Border Patrol with a blue imaging satellite passing overhead.";
    case "border_patrol":return "Classic blue-on-red ground/air battle over hilly terrain.";
    case "escort_mission":return "Plug-in demo: escort Owl with Hawks while red attacks.";
    default: return data?.name ? `${data.name} scenario` : "";
  }
}

/** Pull the first JSON object out of a model reply (fenced or bare). */
function extractJsonSafe(text: string): any {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fence ? fence[1] : text.replace(/<think>[\s\S]*?<\/think>/g, "");
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("no JSON object in model output");
  return JSON.parse(candidate.slice(start, end + 1));
}