// Tests for the /ai/* routes and the reasoning / JSON helpers behind them.
//
// A fake llama-server stands in for the model, so the whole path runs for
// real: route -> prompt -> model reply -> parse -> validation. Nothing is
// mocked in-process, only the external HTTP service is replaced. The debrief
// tests post the result of a genuine /run, so the payload shapes under test
// are the ones the engine actually produces.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { extractJson, splitReasoning } from "../../mini-services/minisim-api/ai.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PORT = 3032;
const BASE = `http://127.0.0.1:${PORT}`;
const PYTHON = process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");
const OPEN = "<" + "think" + ">";
const CLOSE = "<" + "/think" + ">";
const FENCE = "```";

let llama: Server;
let llamaUrl = "";
let backend: ChildProcess;
let backendLog = "";
/** What the fake model answers next, and what it was asked. */
let reply = "";
let prompts: { system: string; user: string }[] = [];

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? (JSON.parse(text) as Record<string, unknown>) : {};
}

function startFakeLlama(): Promise<void> {
  llama = createServer((req: IncomingMessage, res: ServerResponse) => {
    if (req.method === "GET") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end('{"status":"ok"}');
      return;
    }
    void (async () => {
      const body = await readJson(req);
      const messages = Array.isArray(body.messages) ? (body.messages as Record<string, unknown>[]) : [];
      prompts.push({
        system: String(messages[0]?.content ?? ""),
        user: String(messages[1]?.content ?? ""),
      });
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ choices: [{ message: { content: reply } }] }));
    })();
  });
  return new Promise((resolve) => {
    llama.listen(0, "127.0.0.1", () => {
      const address = llama.address();
      const port = typeof address === "object" && address ? address.port : 0;
      llamaUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
}

async function waitForHealth(timeoutMs = 30000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (backend.exitCode !== null) throw new Error(`backend exited early\n${backendLog}`);
    try {
      const response = await fetch(`${BASE}/health`);
      if (response.ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`backend did not answer /health in ${timeoutMs} ms\n${backendLog}`);
}

async function portIsTaken(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE}/health`, { signal: AbortSignal.timeout(1000) });
    return response.ok;
  } catch {
    return false;
  }
}

before(async () => {
  // Fail loudly instead of silently testing whatever already owns the port.
  if (await portIsTaken()) {
    throw new Error(
      `something is already listening on ${BASE}. Stop it before running the tests.`,
    );
  }
  await startFakeLlama();
  backend = spawn(
    process.execPath,
    ["--import", "tsx", join(ROOT, "mini-services", "minisim-api", "index.ts")],
    {
      cwd: ROOT,
      env: { ...process.env, PORT: String(PORT), PYTHON_BIN: PYTHON, LLAMA_URL: llamaUrl },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  backend.stdout?.on("data", (chunk: Buffer) => {
    backendLog += chunk.toString("utf8");
  });
  backend.stderr?.on("data", (chunk: Buffer) => {
    backendLog += chunk.toString("utf8");
  });
  await waitForHealth();
});

after(async () => {
  if (backend && backend.exitCode === null) {
    const exited = new Promise<void>((resolve) => backend.once("exit", () => resolve()));
    backend.kill();
    await exited;
  }
  if (llama) await new Promise<void>((resolve) => llama.close(() => resolve()));
});

async function get(path: string): Promise<{ status: number; body: any }> {
  const response = await fetch(`${BASE}${path}`);
  return { status: response.status, body: await response.json() };
}

async function post(path: string, body: unknown): Promise<{ status: number; body: any }> {
  const response = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

async function runBundled(name: string): Promise<any> {
  const scenario = await get(`/scenarios/${name}`);
  assert.equal(scenario.status, 200, name);
  const run = await post("/run", { scenario: scenario.body, seed: 7 });
  assert.equal(run.status, 200, `${name}: ${JSON.stringify(run.body).slice(0, 300)}`);
  return run.body;
}

function commanderScenario(): Record<string, unknown> {
  return {
    world: { width: 300, height: 200 },
    templates: { fighter: { kind: "fighter", hp: 8 } },
    platforms: [
      { name: "Red-1", side: "red", pos: [120, 80, 9], template: "fighter" },
      { name: "Red-2", side: "red", pos: [40, 150, 0] },
      { name: "Red-3", side: "red", x: 10, y: 20 },
      { name: "Blue-1", side: "blue", pos: [200, 50, 9] },
      { name: "Ghost", side: "green", pos: [1, 1, 0] },
      { name: "Nowhere", side: "red" },
    ],
  };
}

// ---- debrief ----------------------------------------------------------------

test("debrief: an air-ground run is summarised from result.replay", async () => {
  const result = await runBundled("border_patrol");
  assert.equal(result.domain, "air-ground");
  assert.ok(Array.isArray(result.replay.events) && result.replay.events.length > 0);

  reply = "Blue held the border after a short exchange.";
  prompts = [];
  const res = await post("/ai/debrief", { result });

  assert.equal(res.status, 200);
  assert.equal(res.body.report, reply);
  assert.equal(res.body.event_count, result.replay.events.length);
  assert.equal(res.body.domain, "air-ground");
  assert.equal(res.body.winner, result.replay.winner);
  assert.equal(prompts.length, 1, "the model is asked exactly once");
  assert.match(prompts[0].user, /event_count/);
  assert.ok(
    prompts[0].user.includes(JSON.stringify(result.replay.events[0])),
    "the first event reaches the prompt",
  );
});

test("debrief: a space run is summarised from its top-level events", async () => {
  const result = await runBundled("orbital_watch");
  assert.equal(result.domain, "space");
  assert.ok(Array.isArray(result.events) && result.events.length > 0);
  assert.equal(result.replay, undefined, "space results have no replay block");

  reply = "The constellation tracked the debris cloud and reported two conjunctions.";
  prompts = [];
  const res = await post("/ai/debrief", { result });

  assert.equal(res.status, 200);
  assert.equal(res.body.report, reply);
  assert.equal(res.body.event_count, result.events.length);
  assert.equal(res.body.domain, "space");
  assert.equal(res.body.winner, null);
  assert.equal(prompts.length, 1);
});

test("debrief: the legacy {result:{winner,events}} shape still works", async () => {
  reply = "Short fight.";
  const res = await post("/ai/debrief", {
    result: { winner: "red", events: [[10, "KILL", "Red-1 destroys Blue-1"]] },
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.winner, "red");
  assert.equal(res.body.event_count, 1);
});

test("debrief: no usable event array is a 400 and never reaches the model", async () => {
  prompts = [];
  const bodies = [
    {},
    { result: {} },
    { result: { events: "not an array" } },
    { result: { replay: { events: 3 } } },
  ];
  for (const body of bodies) {
    const res = await post("/ai/debrief", body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(res.body.field, "result.events", JSON.stringify(body));
  }
  assert.equal(prompts.length, 0, "an empty battle must not be sent to the model");
});

// ---- commander --------------------------------------------------------------

test("commander: units are normalised from pos[0]/pos[1] and the template", async () => {
  reply = JSON.stringify({ orders: [{ callsign: "Red-1", action: "engage", target: "Blue-1" }] });
  prompts = [];
  const res = await post("/ai/commander", {
    scenario: commanderScenario(),
    detections: [{ callsign: "Blue-1", x: 200, y: 50, type: "fighter" }],
  });

  assert.equal(res.status, 200);
  const user = prompts[0].user;
  const unitsSection = user.split("Detected enemy contacts:")[0];

  assert.match(unitsSection, /"callsign":"Red-1","type":"fighter","x":120,"y":80,"hp":8/);
  assert.match(unitsSection, /"callsign":"Red-2","type":null,"x":40,"y":150,"hp":null/);
  assert.match(unitsSection, /"callsign":"Red-3","type":null,"x":10,"y":20,"hp":null/);
  assert.ok(!unitsSection.includes("Blue-1"), "the blue side is not commanded");
  assert.ok(!unitsSection.includes("Ghost"), "a unit with an unknown side is dropped");
  assert.ok(!unitsSection.includes("Nowhere"), "a unit with no position is dropped");
  assert.equal(res.body.dropped.units, 2);
  assert.deepEqual(res.body.orders, [{ callsign: "Red-1", action: "engage", target: "Blue-1" }]);
});

test("commander: detections are normalised and unusable ones are counted", async () => {
  reply = JSON.stringify({ orders: [{ callsign: "Red-1", action: "hold" }] });
  prompts = [];
  const res = await post("/ai/commander", {
    scenario: commanderScenario(),
    detections: [
      { callsign: "Falcon-1", pos: [10, 20, 5], type: "fighter" },
      { x: "nope", y: 3 },
      "junk",
      { callsign: "NoPos" },
    ],
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.dropped.detections, 3);
  assert.match(prompts[0].user, /"callsign":"Falcon-1","type":"fighter","x":10,"y":20/);
});

test("commander: reasoning is kept when the reply only closes the reasoning block", async () => {
  const orders = { orders: [{ callsign: "Red-1", action: "hold", target: null }] };
  reply = `weighing the options\n${CLOSE}\n${FENCE}json\n${JSON.stringify(orders)}\n${FENCE}`;
  const res = await post("/ai/commander", { scenario: commanderScenario() });

  assert.equal(res.status, 200);
  assert.equal(res.body.reasoning, "weighing the options");
  assert.deepEqual(res.body.orders, [{ callsign: "Red-1", action: "hold", target: null }]);
});

test("commander: invalid orders are dropped with a reason each", async () => {
  reply = JSON.stringify({
    orders: [
      { callsign: "Red-1", action: "move_to", x: 10, y: 10, target: null },
      { callsign: "Nobody", action: "hold" },
      { callsign: "Red-1", action: "nuke" },
      { callsign: "Red-1", action: "move_to", x: 999, y: 10 },
      { callsign: "Red-1", action: "move_to", x: 10 },
      { callsign: "Red-1", action: "move_to", x: 10, y: 10, target: 42 },
      { callsign: "Red-1", action: "retreat" },
      "not an order",
    ],
  });
  const res = await post("/ai/commander", { scenario: commanderScenario() });

  assert.equal(res.status, 200);
  assert.deepEqual(res.body.orders, [
    { callsign: "Red-1", action: "move_to", x: 10, y: 10, target: null },
  ]);
  assert.equal(res.body.dropped.orders.length, 7);
  const reasons: string[] = res.body.dropped.orders.map((entry: any) => entry.reason);
  for (const expected of [
    "unknown callsign",
    "unknown action",
    "outside the",
    "must be given together",
    "string or null",
    "needs x and y",
    "not an object",
  ]) {
    assert.ok(
      reasons.some((reason) => reason.includes(expected)),
      `no reason mentions "${expected}": ${JSON.stringify(reasons)}`,
    );
  }
});

test("commander: a scenario without red units or without a scenario is a 400", async () => {
  const noScenario = await post("/ai/commander", {});
  assert.equal(noScenario.status, 400);
  assert.equal(noScenario.body.field, "scenario");

  const noRed = await post("/ai/commander", {
    scenario: { platforms: [{ name: "Blue-1", side: "blue", pos: [1, 1] }] },
  });
  assert.equal(noRed.status, 400);
  assert.equal(noRed.body.field, "scenario.platforms");
});

// ---- reasoning and JSON helpers --------------------------------------------

test("splitReasoning: a complete block is separated from the answer", () => {
  const { reasoning, answer } = splitReasoning(`${OPEN}checking the map${CLOSE}{"orders":[]}`);
  assert.equal(reasoning, "checking the map");
  assert.equal(answer, '{"orders":[]}');
});

test("splitReasoning: a reply that only closes the block keeps its reasoning", () => {
  const { reasoning, answer } = splitReasoning(`thinking out loud${CLOSE}\nfinal answer`);
  assert.equal(reasoning, "thinking out loud");
  assert.equal(answer, "final answer");
});

test("splitReasoning: an unterminated block has no answer", () => {
  const { reasoning, answer } = splitReasoning(`${OPEN}still going`);
  assert.equal(reasoning, "still going");
  assert.equal(answer, "");
});

test("splitReasoning: plain text is all answer", () => {
  assert.deepEqual(splitReasoning("hello"), { reasoning: "", answer: "hello" });
});

test("extractJson: a fenced example inside the reasoning never wins over the answer", () => {
  const example = `${FENCE}json\n{"orders":[{"callsign":"Ghost","action":"hold"}]}\n${FENCE}`;
  const answer = `${FENCE}json\n{"orders":[]}\n${FENCE}`;
  const raw = `${OPEN}for example:\n${example}${CLOSE}\n${answer}`;
  assert.deepEqual(extractJson(raw), { orders: [] });
});

test("extractJson: bare JSON after the reasoning block is accepted", () => {
  const raw = `${OPEN}hmm${CLOSE}{"orders":[{"callsign":"Red-1","action":"hold"}]}`;
  assert.deepEqual(extractJson(raw), { orders: [{ callsign: "Red-1", action: "hold" }] });
});

test("extractJson: a reply with no JSON throws", () => {
  assert.throws(() => extractJson(`${OPEN}no json here${CLOSE}`), /no JSON object/);
});

// ---- P2 regressions ---------------------------------------------------------

test("extractJson: a JSON string containing a reasoning tag is not truncated", () => {
  const raw = `{"note":"${CLOSE}"}`;
  assert.deepEqual(extractJson(raw), { note: CLOSE });
  assert.deepEqual(splitReasoning(raw), { reasoning: "", answer: raw });
});

test("extractJson: a tag inside a longer JSON string is not a delimiter", () => {
  const raw = `{"note":"see ${CLOSE} here","orders":[]}`;
  assert.deepEqual(extractJson(raw), { note: `see ${CLOSE} here`, orders: [] });
});

test("commander: an unparsable reply is a 502, not 200 with no orders", async () => {
  reply = "I would rather not answer that.";
  const res = await post("/ai/commander", { scenario: commanderScenario() });
  assert.equal(res.status, 502);
  assert.equal(res.body.reason, "invalid_json");
  assert.ok(!Array.isArray(res.body.orders), "no orders on an error");
});

test("commander: a reply without an orders array is a 502", async () => {
  reply = JSON.stringify({ orders: "none" });
  const res = await post("/ai/commander", { scenario: commanderScenario() });
  assert.equal(res.status, 502);
  assert.equal(res.body.reason, "missing_orders");
});

test("debrief: an unterminated reasoning block is a 502, not an empty report", async () => {
  reply = `${OPEN}still weighing it up`;
  const res = await post("/ai/debrief", {
    result: { winner: "red", events: [[1, "KILL", "Red-1 destroys Blue-1"]] },
  });
  assert.equal(res.status, 502);
  assert.equal(res.body.reason, "empty_report");
  assert.match(res.body.error, /never finished reasoning/);
});

test("debrief: a whitespace-only reply is a 502", async () => {
  reply = "   \n  ";
  const res = await post("/ai/debrief", {
    result: { winner: "red", events: [[1, "KILL", "Red-1 destroys Blue-1"]] },
  });
  assert.equal(res.status, 502);
  assert.equal(res.body.reason, "empty_report");
});

// ---- P2 round 2 ------------------------------------------------------------

test("debrief: an empty event array is a 400 and never reaches the model", async () => {
  prompts = [];
  const bodies = [
    { result: { events: [] } },
    { result: { replay: { winner: "red", events: [] } } },
  ];
  for (const body of bodies) {
    const res = await post("/ai/debrief", body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal(res.body.field, "result.events", JSON.stringify(body));
  }
  assert.equal(prompts.length, 0, "an empty battle must not be sent to the model");
});

test("commander: an empty orders array is a 502", async () => {
  reply = JSON.stringify({ orders: [] });
  const res = await post("/ai/commander", { scenario: commanderScenario() });
  assert.equal(res.status, 502);
  assert.equal(res.body.reason, "empty_orders");
});

test("commander: every order rejected is a 502 that reports why", async () => {
  reply = JSON.stringify({
    orders: [
      { callsign: "Nobody", action: "hold" },
      { callsign: "Red-1", action: "nuke" },
    ],
  });
  const res = await post("/ai/commander", { scenario: commanderScenario() });
  assert.equal(res.status, 502);
  assert.equal(res.body.reason, "all_orders_rejected");
  assert.equal(res.body.dropped.length, 2);
});

test("splitReasoning: multiple complete blocks are all stripped", () => {
  const raw = `${OPEN}first${CLOSE}${OPEN}second${CLOSE}{"orders":[]}`;
  const { reasoning, answer } = splitReasoning(raw);
  assert.equal(reasoning, "first\nsecond");
  assert.equal(answer, '{"orders":[]}');
});

test("splitReasoning: a tag inside a JSON string is not a delimiter", () => {
  const raw = `{"note":"see ${CLOSE} here","orders":[]}`;
  assert.deepEqual(splitReasoning(raw), { reasoning: "", answer: raw });
});

test("splitReasoning: a trailing unterminated block is reasoning, not answer", () => {
  const raw = `${OPEN}one${CLOSE}${OPEN}two`;
  assert.deepEqual(splitReasoning(raw), { reasoning: "one\ntwo", answer: "" });

  // The same with an answer between the blocks: only the answer survives.
  const withAnswer = `${OPEN}one${CLOSE}final${OPEN}two`;
  assert.deepEqual(splitReasoning(withAnswer), { reasoning: "one\ntwo", answer: "final" });
});
