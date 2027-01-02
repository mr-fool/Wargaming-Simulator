// Integration tests for every HTTP route the backend exposes.
//
// The suite boots the real server (mini-services/minisim-api/index.ts) as a
// child process and talks to it over HTTP, so it covers routing, the JSON
// contract and the Python process boundary together. LLAMA_URL points at a
// closed port so the AI routes fail deterministically instead of depending on
// whether a model server happens to be running.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { DEMO_BATTLES } from "../../src/lib/demoBattles.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 3031;
const BASE = `http://127.0.0.1:${PORT}`;
const UNREACHABLE_LLAMA = "http://127.0.0.1:9";

const PYTHON =
  process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");

interface Server {
  child: ChildProcess;
  log: () => string;
}

async function waitForHealth(server: Server, timeoutMs = 30000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (server.child.exitCode !== null) {
      throw new Error(`server exited early (${server.child.exitCode})\n${server.log()}`);
    }
    try {
      const response = await fetch(`${BASE}/health`);
      if (response.ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`server did not answer /health in ${timeoutMs} ms\n${server.log()}`);
}

async function portIsTaken(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(1000) });
    return response.ok;
  } catch {
    return false;
  }
}

async function startServer(env: Record<string, string> = {}): Promise<Server> {
  // Fail loudly instead of silently testing whatever already owns the port.
  if (await portIsTaken()) {
    throw new Error(
      `something is already listening on ${BASE} (is the desktop app ` +
        "running?). Stop it before running the tests.",
    );
  }

  let output = "";
  const child = spawn(
    process.execPath,
    ["--import", "tsx", join(ROOT, "mini-services", "minisim-api", "index.ts")],
    {
      cwd: ROOT,
      env: {
        ...process.env,
        PYTHON_BIN: PYTHON,
        PORT: String(PORT),
        LLAMA_URL: UNREACHABLE_LLAMA,
        ...env,
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  child.stdout?.on("data", (chunk: Buffer) => {
    output += chunk.toString("utf8");
  });
  child.stderr?.on("data", (chunk: Buffer) => {
    output += chunk.toString("utf8");
  });
  const server: Server = { child, log: () => output };
  await waitForHealth(server);
  return server;
}

async function stopServer(server: Server): Promise<void> {
  if (server.child.exitCode !== null) return;
  const exited = new Promise<void>((resolve) => server.child.once("exit", () => resolve()));
  server.child.kill();
  await exited;
}

async function get(path: string): Promise<Response> {
  return fetch(`${BASE}${path}`);
}

async function post(path: string, body: unknown, raw = false): Promise<Response> {
  return fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: raw ? (body as string) : JSON.stringify(body),
  });
}

function airGroundScenario() {
  return {
    name: "route test",
    world: { width: 300, height: 200 },
    dt: 2,
    end_time: 60,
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
        sensors: [{ name: "nose", range_km: 70, domains: ["air"] }],
        weapons: [
          { name: "aam", range_km: 35, pk: 0.5, damage: 1, ammo: 2, domains: ["air"] },
        ],
        behaviors: ["engage", "hold"],
      },
      {
        name: "Red-1",
        side: "red",
        pos: [260, 100],
        kind: "fighter",
        domain: "air",
        max_speed: 0.2,
        altitude: 9,
        sensors: [{ name: "nose", range_km: 70, domains: ["air"] }],
        weapons: [
          { name: "aam", range_km: 35, pk: 0.5, damage: 1, ammo: 2, domains: ["air"] },
        ],
        behaviors: ["engage", "hold"],
      },
    ],
  };
}

function verifyPayload() {
  return {
    scenario: {
      domain: "space",
      name: "verify",
      dt: 10,
      end_time: 10000,
      objects: [
        {
          name: "Sat-1",
          side: "blue",
          orbit: { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 },
          dv_kms: 0.5,
          sequence: [{ at: 0, do: "circularize" }],
        },
      ],
    },
    object: "Sat-1",
  };
}

let server: Server;

before(async () => {
  server = await startServer();
});

after(async () => {
  if (server) await stopServer(server);
});

test("GET /health reports the listening port", async () => {
  const response = await get("/health");
  assert.equal(response.status, 200);
  const body = (await response.json()) as any;
  assert.equal(body.ok, true);
  assert.equal(body.port, PORT);
  assert.equal(typeof body.ts, "number");
});

test("a backend port conflict exits with a readable error instead of an unhandled server error", async () => {
  const child = spawn(
    process.execPath,
    ["--import", "tsx", join(ROOT, "mini-services", "minisim-api", "index.ts")],
    {
      cwd: ROOT,
      env: {
        ...process.env,
        PORT: String(PORT),
        PYTHON_BIN: PYTHON,
        LLAMA_URL: UNREACHABLE_LLAMA,
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let output = "";
  child.stdout?.on("data", (chunk: Buffer) => {
    output += chunk.toString("utf8");
  });
  child.stderr?.on("data", (chunk: Buffer) => {
    output += chunk.toString("utf8");
  });
  const exitCode = await new Promise<number | null>((resolve, reject) => {
    const timeout = setTimeout(() => {
      child.kill();
      reject(new Error("backend did not exit after failing to bind its occupied port"));
    }, 10000);
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timeout);
      resolve(code);
    });
  });

  assert.notEqual(exitCode, 0);
  assert.match(output, /failed to listen on 127\.0\.0\.1:3031: EADDRINUSE/);
  assert.doesNotMatch(output, /Unhandled 'error' event/);
});

test("GET /presets offers the editor's unit templates", async () => {
  const response = await get("/presets");
  assert.equal(response.status, 200);
  const presets = (await response.json()) as Record<string, any>;

  for (const key of ["mig-29", "geran-4", "radar", "leo-sat", "geo-sat"]) {
    assert.ok(presets[key], `missing preset ${key}`);
    assert.equal(typeof presets[key].label, "string");
    assert.ok(presets[key].template, `${key} has no template`);
    assert.ok(presets[key].defaults, `${key} has no defaults`);
  }
  assert.equal(presets["mig-29"].type, "air");
  assert.equal(presets["radar"].type, "ground");
  assert.equal(presets["leo-sat"].type, "space");
});

test("GET /scenarios lists the runnable scenarios only", async () => {
  const response = await get("/scenarios");
  assert.equal(response.status, 200);
  const scenarios = (await response.json()) as any[];
  const names = scenarios.map((scenario) => scenario.name).sort();

  assert.deepEqual(names, [
    "border_patrol",
    "escort_mission",
    "orbital_watch",
    "overwatch",
  ]);
  assert.ok(
    !names.includes("catalogue"),
    "catalogue.json is a satellite list, not a runnable scenario",
  );
  for (const scenario of scenarios) {
    assert.equal(typeof scenario.title, "string");
    assert.equal(typeof scenario.description, "string");
    assert.ok(["space", "air-ground"].includes(scenario.domain));
  }
});

test("GET /scenarios/:name returns the scenario file", async () => {
  const response = await get("/scenarios/border_patrol");
  assert.equal(response.status, 200);
  const scenario = (await response.json()) as any;
  assert.equal(scenario.name, "Border Patrol");
  assert.ok(Array.isArray(scenario.platforms) && scenario.platforms.length > 0);
});

test("GET /scenarios/:name is 404 for unknown or traversal names", async () => {
  for (const path of ["/scenarios/not_a_scenario", "/scenarios/..%2Fpackage", "/scenarios/..%2F..%2Fpackage"]) {
    const response = await get(path);
    assert.equal(response.status, 404, path);
    const body = (await response.json()) as any;
    assert.equal(body.error, "not found", path);
  }
});

test("GET /catalogue returns the satellite catalogue", async () => {
  const response = await get("/catalogue");
  assert.equal(response.status, 200);
  const catalogue = (await response.json()) as any;
  assert.ok(Array.isArray(catalogue.objects));
  assert.ok(catalogue.objects.every((object: any) => typeof object.name === "string"));
});

test("GET /empty-space returns a blank space scenario", async () => {
  const response = await get("/empty-space");
  assert.equal(response.status, 200);
  const scenario = (await response.json()) as any;
  assert.equal(scenario.domain, "space");
  assert.equal(scenario.objects.length, 1);
  assert.equal(scenario.objects[0].name, "Sat-1");
  assert.deepEqual(scenario.stations, []);
});

test("POST /validate-scenario checks imports without starting a simulation", async () => {
  const valid = await post("/validate-scenario", airGroundScenario());
  assert.equal(valid.status, 200);
  assert.deepEqual(await valid.json(), { valid: true });

  const invalid = await post("/validate-scenario", {
    ...airGroundScenario(),
    dt: 0,
  });
  assert.equal(invalid.status, 400);
  const body = (await invalid.json()) as any;
  assert.equal(body.code, "invalid_scenario");
  assert.ok(body.issues.some((issue: any) => issue.path === "scenario.dt"));
});

test("POST /verify-mission returns a plan report", async () => {
  const response = await post("/verify-mission", verifyPayload());
  assert.equal(response.status, 200);
  const body = (await response.json()) as any;
  assert.equal(body.ok, true);
  assert.equal(body.total_dv_kms, 0);
  assert.equal(body.rows.length, 1);
  assert.equal(body.rows[0].label, "circularize");
});

test("POST /run returns a replay for an air-ground scenario", async () => {
  const response = await post("/run", { scenario: airGroundScenario(), seed: 7 });
  assert.equal(response.status, 200);
  const body = (await response.json()) as any;

  assert.equal(body.domain, "air-ground");
  assert.equal(body.replay.format, "minisim-replay-1");
  assert.equal(body.replay.platforms.length, 2);
  assert.ok(body.replay.frames.length > 1);
  assert.ok(["blue", "red", "draw"].includes(body.replay.winner));
  assert.match(body.report, /winner:/);
});

test("POST /run is deterministic for a given seed", async () => {
  const payload = { scenario: airGroundScenario(), seed: 7 };
  const first = await (await post("/run", payload)).text();
  const second = await (await post("/run", payload)).text();
  assert.equal(first, second);
});

test("POST /run runs a space scenario through the space engine", async () => {
  const scenario = {
    domain: "space",
    name: "space route test",
    dt: 10,
    end_time: 600,
    objects: [
      {
        name: "Watcher",
        side: "blue",
        orbit: { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 },
        dv_kms: 0.5,
      },
    ],
    stations: [],
  };
  const response = await post("/run", { scenario, seed: 7 });
  assert.equal(response.status, 200);
  const body = (await response.json()) as any;

  assert.equal(body.domain, "space");
  assert.equal(body.name, "space route test");
  assert.deepEqual(body.objects.map((object: any) => object.name), ["Watcher"]);
  assert.ok(body.frames.length > 1);
});

test("all demo scenarios run and produce viewer replay data", async () => {
  for (const demo of DEMO_BATTLES) {
    const file = join(ROOT, "public", demo.fixturePath.replace(/^\//, ""));
    const scenario = JSON.parse(readFileSync(file, "utf8"));
    const response = await post("/run", { scenario, seed: 7 });
    assert.equal(response.status, 200, `${demo.id}: ${await response.clone().text()}`);
    const result = (await response.json()) as any;
    if (result.domain === "space") {
      assert.ok(result.frames.length > 1, `${demo.id} should produce orbital frames`);
      assert.ok(Array.isArray(result.events));
    } else {
      assert.equal(result.replay.format, "minisim-replay-1");
      assert.ok(result.replay.frames.length > 1, `${demo.id} should produce replay frames`);
      assert.ok(
        result.replay.events.length > 0,
        `${demo.id} should have visible engagement/sensor events (shots=${result.replay.shots.length})`,
      );
      if (demo.id === "iron_corridor" || demo.id === "black_sky_jam") {
        assert.ok(result.replay.shots.length > 0, `${demo.id} should show tracer/intercept beats`);
      }
    }
  }
});

test("POST /run rejects a body that is not JSON", async () => {
  const response = await post("/run", "{not json", true);
  assert.equal(response.status, 400);
  const body = (await response.json()) as any;
  assert.equal(body.error, "invalid JSON body");
});

test("GET /ai/health reports the model server as down", async () => {
  const response = await get("/ai/health");
  assert.equal(response.status, 200);
  const body = (await response.json()) as any;
  assert.equal(body.ok, true);
  assert.equal(body.llama, false, `expected an unreachable model server, got ${body.model_url}`);
});

test("POST /ai/debrief answers 503 when the model server is down", async () => {
  // A non-empty log is required before the model is called at all, so this has
  // to carry one event: the empty-log 400 is covered in tests/js/ai.test.ts.
  const response = await post("/ai/debrief", {
    result: { winner: "blue", events: [[10, "KILL", "Blue-1 destroys Red-1"]] },
  });
  assert.equal(response.status, 503);
  const body = (await response.json()) as any;
  assert.equal(body.error, "LLM unavailable");
});

test("POST /ai/commander requires a scenario", async () => {
  const response = await post("/ai/commander", { detections: [] });
  assert.equal(response.status, 400);
  const body = (await response.json()) as any;
  assert.equal(body.error, "missing scenario");
});

test("POST /ai/commander answers 503 when the model server is down", async () => {
  const response = await post("/ai/commander", {
    scenario: airGroundScenario(),
    detections: [],
  });
  assert.equal(response.status, 503);
  const body = (await response.json()) as any;
  assert.equal(body.error, "LLM unavailable");
});

test("unknown routes are a JSON 404", async () => {
  const response = await get("/nope");
  assert.equal(response.status, 404);
  const body = (await response.json()) as any;
  assert.equal(body.error, "not found");
});

test("an unusable PYTHON_BIN fails the request with a clean JSON error", async () => {
  // A missing interpreter used to be an untested spawn path: the request has
  // to come back as a JSON error, not a hang, a crash or a Python traceback.
  await stopServer(server);
  const broken = await startServer({ PYTHON_BIN: "definitely-not-a-python" });
  try {
    for (const [path, payload] of [
      ["/run", { scenario: airGroundScenario(), seed: 7 }],
      ["/verify-mission", verifyPayload()],
    ] as const) {
      const response = await post(path, payload);
      assert.equal(response.status, 500, path);
      const body = (await response.json()) as any;
      assert.equal(typeof body.error, "string", path);
      assert.match(body.error, /definitely-not-a-python/, path);
      assert.doesNotMatch(body.error, /Traceback/, path);
    }
  } finally {
    await stopServer(broken);
    server = await startServer();
  }
});
