// Tests for the pieces the HTTP suites do not reach directly: the startup sweep
// that clears artifacts left by a hard kill, and the route matcher.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, utimesSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { sweepOrphanedArtifacts } from "../../mini-services/minisim-api/runner.js";
import { ROUTES, matchRoute } from "../../mini-services/minisim-api/routes/index.js";

const MINUTE = 60 * 1000;

function makeTree() {
  const root = mkdtempSync(join(tmpdir(), "minisim-sweep-"));
  const scenarioDir = join(root, "scenarios");
  const runDir = join(root, "runs");
  mkdirSync(scenarioDir);
  mkdirSync(runDir);
  return { root, scenarioDir, runDir };
}

function aged(path: string, ageMs: number) {
  writeFileSync(path, "x");
  const when = (Date.now() - ageMs) / 1000;
  utimesSync(path, when, when);
}

test("the sweep removes old staged scenarios and payload files", () => {
  const { root, scenarioDir, runDir } = makeTree();
  try {
    aged(join(scenarioDir, "tmpab12.tmp"), 2 * 60 * MINUTE);
    aged(join(runDir, "payload_1_abc.json"), 2 * 60 * MINUTE);

    const removed = sweepOrphanedArtifacts({ scenarioDir, runDir, maxAgeMs: 60 * MINUTE });

    assert.equal(removed.length, 2);
    assert.equal(existsSync(join(scenarioDir, "tmpab12.tmp")), false);
    assert.equal(existsSync(join(runDir, "payload_1_abc.json")), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the sweep keeps files a live run may still be using", () => {
  const { root, scenarioDir, runDir } = makeTree();
  try {
    // Younger than the threshold: another instance could be mid-run.
    aged(join(scenarioDir, "tmpfresh.tmp"), 0);
    aged(join(runDir, "payload_2_def.json"), 0);

    const removed = sweepOrphanedArtifacts({ scenarioDir, runDir, maxAgeMs: 60 * MINUTE });

    assert.deepEqual(removed, []);
    assert.equal(existsSync(join(scenarioDir, "tmpfresh.tmp")), true);
    assert.equal(existsSync(join(runDir, "payload_2_def.json")), true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the sweep leaves scenarios and unrelated files alone", () => {
  const { root, scenarioDir, runDir } = makeTree();
  try {
    aged(join(scenarioDir, "border_patrol.json"), 5 * 60 * MINUTE);
    aged(join(scenarioDir, "catalogue.json"), 5 * 60 * MINUTE);
    aged(join(runDir, "notes.txt"), 5 * 60 * MINUTE);

    const removed = sweepOrphanedArtifacts({ scenarioDir, runDir, maxAgeMs: 60 * MINUTE });

    assert.deepEqual(removed, []);
    assert.equal(existsSync(join(scenarioDir, "border_patrol.json")), true);
    assert.equal(existsSync(join(scenarioDir, "catalogue.json")), true);
    assert.equal(existsSync(join(runDir, "notes.txt")), true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the sweep tolerates missing directories", () => {
  const removed = sweepOrphanedArtifacts({
    scenarioDir: join(tmpdir(), "does-not-exist-scenarios"),
    runDir: join(tmpdir(), "does-not-exist-runs"),
  });
  assert.deepEqual(removed, []);
});

test("a literal route only matches its exact path", () => {
  const health = ROUTES.find((r) => r.path === "/health");
  assert.ok(health);
  assert.deepEqual(matchRoute(health, "/health"), {});
  assert.equal(matchRoute(health, "/health/"), null);
  assert.equal(matchRoute(health, "/healthz"), null);
});

test("a pattern route captures its named parameters", () => {
  const route = ROUTES.find((r) => r.path instanceof RegExp);
  assert.ok(route);
  assert.deepEqual(matchRoute(route, "/scenarios/border_patrol"), { name: "border_patrol" });
  assert.deepEqual(matchRoute(route, "/scenarios/empty-space"), { name: "empty-space" });
  assert.equal(matchRoute(route, "/scenarios/a/b"), null);
  assert.equal(matchRoute(route, "/scenarios/"), null);
});

test("every route declares a method and a unique path", () => {
  const seen = new Set<string>();
  for (const route of ROUTES) {
    const key = `${route.method} ${String(route.path)}`;
    assert.equal(seen.has(key), false, `duplicate route ${key}`);
    seen.add(key);
  }
  assert.ok(ROUTES.some((r) => r.method === "POST" && r.path === "/run"));
  assert.ok(ROUTES.some((r) => r.method === "POST" && r.path === "/verify-mission"));
});
