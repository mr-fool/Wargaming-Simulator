// Security and validation behaviour of the HTTP boundary.
//
// Everything here goes over a real socket to a real server process, because
// that is the layer being defended: CORS headers, request guards, the schema,
// the plug-in allow-list and the process limits. Requests are made with
// node:http rather than fetch so that forbidden headers (Host) can be set.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { request } from "node:http";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const API = join(ROOT, "mini-services", "minisim-api");
const SCENARIOS = join(API, "minisim_pkg", "scenarios");
const GOLDEN = join(ROOT, "tests", "golden");
const RUNS = join(API, "runs");

const PYTHON =
  process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");
const UNREACHABLE_LLAMA = "http://127.0.0.1:9";

// Distinct ports: node --test runs files in parallel, and backend.test.ts
// already owns 3031.
const MAIN_PORT = 3041;
const CONCURRENCY_PORT = 3042;
const TIMEOUT_PORT = 3043;

interface Server {
  child: ChildProcess;
  port: number;
  log: () => string;
}

function rawRequest(
  port: number,
  options: {
    method?: string;
    path?: string;
    headers?: Record<string, string>;
    body?: string;
  } = {},
): Promise<{ status: number; headers: Record<string, string | string[] | undefined>; text: string }> {
  return new Promise((resolve, reject) => {
    const req = request(
      {
        host: "127.0.0.1",
        port,
        method: options.method ?? "GET",
        path: options.path ?? "/",
        headers: options.headers,
      },
      (res) => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => (text += chunk));
        res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, text }));
      },
    );
    req.on("error", reject);
    if (options.body !== undefined) req.write(options.body);
    req.end();
  });
}

async function startServer(port: number, env: Record<string, string> = {}): Promise<Server> {
  let output = "";
  const child = spawn(
    process.execPath,
    ["--import", "tsx", join(API, "index.ts")],
    {
      cwd: ROOT,
      env: {
        ...process.env,
        PORT: String(port),
        PYTHON_BIN: PYTHON,
        LLAMA_URL: UNREACHABLE_LLAMA,
        ...env,
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  child.stdout?.on("data", (chunk: Buffer) => (output += chunk.toString("utf8")));
  child.stderr?.on("data", (chunk: Buffer) => (output += chunk.toString("utf8")));
  const server: Server = { child, port, log: () => output };

  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`server on ${port} exited early (${child.exitCode})\n${output}`);
    }
    try {
      const res = await rawRequest(port, { path: "/health" });
      if (res.status === 200) return server;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`server on ${port} did not answer /health\n${output}`);
}

async function stopServer(server: Server): Promise<void> {
  if (server.child.exitCode !== null) return;
  const exited = new Promise<void>((resolve) => server.child.once("exit", () => resolve()));
  server.child.kill();
  await exited;
}

function jsonBody(value: unknown): string {
  return JSON.stringify(value);
}

function bundled(name: string): any {
  return JSON.parse(readFileSync(join(SCENARIOS, `${name}.json`), "utf8"));
}

function golden(name: string): any {
  return JSON.parse(readFileSync(join(GOLDEN, `${name}.json`), "utf8"));
}

function stagingFiles(): Set<string> {
  try {
    return new Set(readdirSync(RUNS).filter((f) => f.startsWith("payload_")));
  } catch {
    return new Set();
  }
}

/** Minimal scenario that validates, for tests that are not about the scenario. */
function tinyScenario(): any {
  return {
    domain: "air-ground",
    name: "tiny",
    dt: 2,
    end_time: 20,
    world: { width: 300, height: 200 },
    templates: {},
    platforms: [
      {
        name: "Blue-1",
        side: "blue",
        pos: [40, 100],
        kind: "fighter",
        domain: "air",
        max_speed: 0.2,
        altitude: 9,
        behaviors: ["hold"],
      },
    ],
  };
}

function roundDeep(value: any, ndigits = 6): any {
  if (typeof value === "number") {
    const factor = 10 ** ndigits;
    const rounded = Math.round(value * factor) / factor;
    // Node's JSON.stringify writes -0 as 0, Python's writes -0.0; the sign of
    // zero carries no information here.
    return rounded === 0 ? 0 : rounded;
  }
  if (Array.isArray(value)) return value.map((v) => roundDeep(v, ndigits));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, roundDeep(v, ndigits)]));
  }
  return value;
}

/**
 * The parts of a run result that the golden baseline records in readable form.
 * Comparing these (rather than a re-implemented hash) keeps the JS parity check
 * honest: it reads the same recorded values the Python suite does.
 */
function project(result: any): any {
  const frames = result.domain === "space" ? result.frames : result.replay.frames;
  const common = {
    domain: result.domain,
    frame_count: frames.length,
    first_t: frames[0]?.t ?? null,
    last_t: frames[frames.length - 1]?.t ?? null,
    events: result.domain === "space" ? result.events : result.replay.events,
  };
  if (result.domain === "space") {
    return roundDeep({
      ...common,
      name: result.name,
      dt: result.dt,
      end_time: result.end_time,
      objects: result.objects.map((o: any) => ({
        name: o.name,
        side: o.side,
        kind: o.kind,
        alive: o.alive,
        lost_at: o.lost_at ?? null,
        dv_kms: o.dv_kms,
        segment_count: (o.segments ?? []).length,
        first_orbit: (o.segments ?? [null])[0],
      })),
      stations: result.stations.map((s: any) => s.name),
      targets: result.targets,
    });
  }
  const replay = result.replay;
  const lastFrame = frames[frames.length - 1]?.p ?? [];
  return roundDeep({
    ...common,
    name: replay.name,
    width: replay.width,
    height: replay.height,
    end: replay.end,
    winner: replay.winner,
    losses: replay.losses,
    sides: replay.sides,
    platforms: replay.platforms.map((p: any) => [p.name, p.side, p.kind, p.domain]),
    shots: replay.shots,
    final_state: Object.fromEntries(
      replay.platforms.map((p: any, i: number) => [p.name, lastFrame[i] ?? null]),
    ),
  });
}

function pick(source: any, keys: string[]): any {
  return Object.fromEntries(keys.map((key) => [key, source[key]]));
}

const AIR_GROUND_KEYS = [
  "domain",
  "frame_count",
  "first_t",
  "last_t",
  "events",
  "name",
  "width",
  "height",
  "end",
  "winner",
  "losses",
  "sides",
  "platforms",
  "shots",
  "final_state",
];

const SPACE_KEYS = [
  "domain",
  "frame_count",
  "first_t",
  "last_t",
  "events",
  "name",
  "dt",
  "end_time",
  "objects",
  "stations",
  "targets",
];

let main: Server;

before(async () => {
  main = await startServer(MAIN_PORT);
});

after(async () => {
  await stopServer(main);
});

// ---- request guards ----------------------------------------------------------

test("/health advertises the scenario schema version", async () => {
  const res = await rawRequest(MAIN_PORT, { path: "/health" });
  assert.equal(res.status, 200);
  const body = JSON.parse(res.text);
  assert.equal(body.ok, true);
  assert.equal(body.schema_version, 1);
});

test("a foreign Host header is refused (DNS rebinding)", async () => {
  const res = await rawRequest(MAIN_PORT, {
    path: "/health",
    headers: { Host: "attacker.example:3041" },
  });
  assert.equal(res.status, 403);
  const body = JSON.parse(res.text);
  assert.equal(body.code, "bad_host");
  assert.equal(res.headers["access-control-allow-origin"], undefined);
});

test("loopback Host values are accepted", async () => {
  for (const host of [`127.0.0.1:${MAIN_PORT}`, `localhost:${MAIN_PORT}`]) {
    const res = await rawRequest(MAIN_PORT, { path: "/health", headers: { Host: host } });
    assert.equal(res.status, 200, host);
  }
});

test("a foreign Origin is refused even though CORS would only hide the response", async () => {
  const res = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/run",
    headers: {
      "Content-Type": "application/json",
      Origin: "http://attacker.example",
      Host: `127.0.0.1:${MAIN_PORT}`,
    },
    body: jsonBody({ scenario: tinyScenario(), seed: 7 }),
  });
  assert.equal(res.status, 403);
  assert.equal(JSON.parse(res.text).code, "bad_origin");
});

test("an allowed Origin gets CORS headers and a preflight", async () => {
  const preflight = await rawRequest(MAIN_PORT, {
    method: "OPTIONS",
    path: "/run",
    headers: { Origin: "http://localhost:3000", Host: `127.0.0.1:${MAIN_PORT}` },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers["access-control-allow-origin"], "http://localhost:3000");
});

test("POST requires application/json", async () => {
  const scenario = jsonBody({ scenario: tinyScenario(), seed: 7 });
  for (const contentType of ["text/plain", "application/x-www-form-urlencoded", undefined]) {
    const res = await rawRequest(MAIN_PORT, {
      method: "POST",
      path: "/run",
      headers: contentType ? { "Content-Type": contentType } : {},
      body: scenario,
    });
    assert.equal(res.status, 415, `content-type ${contentType}`);
    assert.equal(JSON.parse(res.text).code, "unsupported_media_type");
  }

  const ok = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/run",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: scenario,
  });
  assert.equal(ok.status, 200);
});

test("a request with no Origin (curl, Node, Electron main) is allowed", async () => {
  const res = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/run",
    headers: { "Content-Type": "application/json" },
    body: jsonBody({ scenario: tinyScenario(), seed: 7 }),
  });
  assert.equal(res.status, 200);
});

// ---- plug-in allow-list ------------------------------------------------------

test("an allow-listed plug-in still runs end to end", async () => {
  const scenario = bundled("escort_mission");
  const res = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/run",
    headers: { "Content-Type": "application/json" },
    body: jsonBody({ scenario, seed: 7 }),
  });
  assert.equal(res.status, 200, res.text.slice(0, 400));
  const body = JSON.parse(res.text);
  assert.equal(body.domain, "air-ground");
  assert.ok(body.replay.platforms.length > 0);
});

test("the plug-in ID form is rewritten to the bundled path", async () => {
  const scenario = bundled("escort_mission");
  scenario.plugins = ["escort_mission"];
  const res = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/run",
    headers: { "Content-Type": "application/json" },
    body: jsonBody({ scenario, seed: 7 }),
  });
  assert.equal(res.status, 200, res.text.slice(0, 400));
});

test("a scenario cannot name an arbitrary Python file or module", async () => {
  for (const attack of ["/etc/passwd", "../../../../tmp/evil.py", "os", "./escort.py"]) {
    const scenario = { ...tinyScenario(), plugins: [attack] };
    const res = await rawRequest(MAIN_PORT, {
      method: "POST",
      path: "/run",
      headers: { "Content-Type": "application/json" },
      body: jsonBody({ scenario, seed: 7 }),
    });
    assert.equal(res.status, 400, attack);
    const body = JSON.parse(res.text);
    assert.equal(body.code, "invalid_scenario", attack);
    assert.equal(body.issues[0].path, "scenario.plugins[0]", attack);
    assert.equal(body.issues[0].code, "unknown_plugin", attack);
  }
});

test("/verify-mission refuses plug-ins it cannot allow-list", async () => {
  const scenario = { ...bundled("orbital_watch"), plugins: ["/tmp/evil.py"] };
  const res = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/verify-mission",
    headers: { "Content-Type": "application/json" },
    body: jsonBody({ scenario, object: "Beacon" }),
  });
  assert.equal(res.status, 400);
  const body = JSON.parse(res.text);
  assert.equal(body.code, "invalid_scenario");
  assert.ok(body.issues.some((i: any) => i.path === "scenario.plugins[0]"));
});

// ---- schema ------------------------------------------------------------------

test("invalid scenarios come back as structured 400s with field paths", async () => {
  const cases: Array<[any, string]> = [
    [{ ...tinyScenario(), dt: 0 }, "scenario.dt"],
    [{ ...tinyScenario(), end_time: 1e9 }, "scenario.end_time"],
    [
      {
        ...tinyScenario(),
        platforms: [
          { ...tinyScenario().platforms[0], name: "A" },
          { ...tinyScenario().platforms[0], name: "A" },
        ],
      },
      "scenario.platforms[1].name",
    ],
    [
      { ...tinyScenario(), platforms: [{ ...tinyScenario().platforms[0], behaviors: ["teleport"] }] },
      "scenario.platforms[0].behaviors[0]",
    ],
  ];
  for (const [scenario, path] of cases) {
    const res = await rawRequest(MAIN_PORT, {
      method: "POST",
      path: "/run",
      headers: { "Content-Type": "application/json" },
      body: jsonBody({ scenario, seed: 7 }),
    });
    assert.equal(res.status, 400, JSON.stringify(scenario).slice(0, 120));
    const body = JSON.parse(res.text);
    assert.equal(body.code, "invalid_scenario");
    assert.ok(Array.isArray(body.issues) && body.issues.length > 0);
    assert.ok(
      body.issues.some((issue: any) => issue.path === path),
      `expected ${path} in ${JSON.stringify(body.issues)}`,
    );
    assert.doesNotMatch(res.text, /Traceback/);
  }
});

test("malformed JSON is a 400, not a crash", async () => {
  const res = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/run",
    headers: { "Content-Type": "application/json" },
    body: "{not json",
  });
  assert.equal(res.status, 400);
  assert.equal(JSON.parse(res.text).code, "bad_request");
});

// ---- golden parity through the API ------------------------------------------

test("all four bundled scenarios return the recorded baseline through /run", async () => {
  for (const name of ["border_patrol", "escort_mission", "overwatch", "orbital_watch"]) {
    const res = await rawRequest(MAIN_PORT, {
      method: "POST",
      path: "/run",
      headers: { "Content-Type": "application/json" },
      body: jsonBody({ scenario: bundled(name), seed: 7 }),
    });
    assert.equal(res.status, 200, `${name}: ${res.text.slice(0, 400)}`);
    const actual = project(JSON.parse(res.text));
    const summary = golden(name).summary;
    const keys = summary.domain === "space" ? SPACE_KEYS : AIR_GROUND_KEYS;
    const expected = roundDeep(pick(summary, keys));
    assert.deepEqual(actual, expected, `${name} drifted from its golden baseline`);
  }
});

test("the same seed through the API is deterministic", async () => {
  const payload = jsonBody({ scenario: bundled("border_patrol"), seed: 7 });
  const first = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/run",
    headers: { "Content-Type": "application/json" },
    body: payload,
  });
  const second = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/run",
    headers: { "Content-Type": "application/json" },
    body: payload,
  });
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.deepEqual(project(JSON.parse(first.text)), project(JSON.parse(second.text)));
});

// ---- error hygiene -----------------------------------------------------------

test("an engine failure never sends a Python traceback to the client", async () => {
  // An intercept orbit pointing at an object that does not exist makes the
  // engine raise; the client must get a one-line error, not a traceback.
  const scenario = {
    domain: "space",
    name: "broken",
    dt: 10,
    end_time: 100,
    objects: [
      { name: "Ghost", side: "blue", orbit: { intercept: { with: "Nope", at_s: 10, inc_deg: 50 } } },
    ],
  };
  const res = await rawRequest(MAIN_PORT, {
    method: "POST",
    path: "/run",
    headers: { "Content-Type": "application/json" },
    body: jsonBody({ scenario, seed: 7 }),
  });
  assert.equal(res.status, 500);
  const body = JSON.parse(res.text);
  assert.equal(body.code, "run_failed");
  assert.doesNotMatch(res.text, /Traceback/);
  assert.doesNotMatch(res.text, /File "/);
  assert.doesNotMatch(res.text, /site-packages/);
});

test("unknown routes answer with a structured 404", async () => {
  const res = await rawRequest(MAIN_PORT, { path: "/nope" });
  assert.equal(res.status, 404);
  assert.equal(JSON.parse(res.text).code, "not_found");
});

// ---- process limits ----------------------------------------------------------

test("concurrent runs are capped and the extra request gets a 429", async () => {
  const server = await startServer(CONCURRENCY_PORT, { MAX_CONCURRENT_RUNS: "1" });
  try {
    const body = jsonBody({ scenario: bundled("border_patrol"), seed: 7 });
    const send = () =>
      rawRequest(CONCURRENCY_PORT, {
        method: "POST",
        path: "/run",
        headers: { "Content-Type": "application/json" },
        body,
      });
    const [a, b] = await Promise.all([send(), send()]);
    const statuses = [a.status, b.status].sort();
    assert.deepEqual(statuses, [200, 429], `got ${statuses.join(", ")}`);
    const busy = a.status === 429 ? a : b;
    const payload = JSON.parse(busy.text);
    assert.equal(payload.code, "run_busy");
    assert.equal(busy.headers["retry-after"], "1");
  } finally {
    await stopServer(server);
  }
});

test("a run that exceeds its time budget is killed and reported as a timeout", async () => {
  const before = stagingFiles();
  const server = await startServer(TIMEOUT_PORT, { RUN_TIMEOUT_MS: "1" });
  try {
    const res = await rawRequest(TIMEOUT_PORT, {
      method: "POST",
      path: "/run",
      headers: { "Content-Type": "application/json" },
      body: jsonBody({ scenario: bundled("orbital_watch"), seed: 7 }),
    });
    assert.equal(res.status, 504);
    assert.equal(JSON.parse(res.text).code, "run_timeout");

    // The server is still healthy and nothing was left behind.
    const health = await rawRequest(TIMEOUT_PORT, { path: "/health" });
    assert.equal(health.status, 200);
    await new Promise((resolve) => setTimeout(resolve, 300));
    const leftovers = [...stagingFiles()].filter((f) => !before.has(f));
    assert.deepEqual(leftovers, [], "the staged payload file must be removed");
  } finally {
    await stopServer(server);
  }
});

test("a disconnected client kills the run instead of leaking the process", async () => {
  const before = stagingFiles();
  const controller = new AbortController();
  const pending = fetch(`http://127.0.0.1:${MAIN_PORT}/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: jsonBody({ scenario: bundled("border_patrol"), seed: 7 }),
    signal: controller.signal,
  }).catch((error) => error as Error);
  setTimeout(() => controller.abort(), 250);
  await pending;

  await new Promise((resolve) => setTimeout(resolve, 500));
  const health = await rawRequest(MAIN_PORT, { path: "/health" });
  assert.equal(health.status, 200, "the server must survive a client disconnect");
  const leftovers = [...stagingFiles()].filter((f) => !before.has(f));
  assert.deepEqual(leftovers, [], "an aborted run must not leave its payload behind");
});
