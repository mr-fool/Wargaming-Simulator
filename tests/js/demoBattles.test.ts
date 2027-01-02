import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { validateRunRequest } from "../../mini-services/minisim-api/schema.js";
import { DEMO_BATTLES } from "../../src/lib/demoBattles.js";
import { parseOpenedJson } from "../../src/lib/scenarioImport.js";
import { useStore } from "../../src/lib/store.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

test("the five demo manifest entries point to valid, distinct scenarios", () => {
  assert.deepEqual(
    DEMO_BATTLES.map((demo) => demo.id),
    ["iron_corridor", "orbital_watch", "kessler_grid", "black_sky_jam", "triad_convergence"],
  );
  assert.equal(new Set(DEMO_BATTLES.map((demo) => demo.id)).size, 5);

  for (const demo of DEMO_BATTLES) {
    assert.ok(demo.title.length > 0);
    assert.ok(demo.domainTags.length > 0);
    assert.ok(demo.summary.length > 0);
    assert.ok(demo.durationSeconds > 0);
    assert.ok(demo.scale.length > 0);
    const file = join(ROOT, "public", demo.fixturePath.replace(/^\//, ""));
    const scenario = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    const validation = validateRunRequest({ scenario, seed: 7 });
    assert.equal(validation.ok, true, `${demo.id}: ${JSON.stringify(validation)}`);
    assert.equal(demo.replayPath, null);
  }
});

test("JSON open parsing classifies scenarios and direct replay shells", () => {
  assert.equal(parseOpenedJson('{"domain":"space","objects":[]}').kind, "scenario");
  assert.equal(
    parseOpenedJson('{"format":"minisim-replay-1","platforms":[],"frames":[{"t":0,"p":[]}]}').kind,
    "replay",
  );
  assert.throws(() => parseOpenedJson("{invalid"), /not valid JSON/);
  assert.throws(() => parseOpenedJson('{"domain":"unknown","platforms":[]}'), /domain/);
  assert.throws(() => parseOpenedJson('{"name":"not a scenario"}'), /neither a scenario nor a minisim replay/);
  assert.throws(
    () => parseOpenedJson('{"format":"minisim-replay-1","platforms":[],"frames":[]}'),
    /valid platform frames/,
  );
});

test("invalid opened JSON does not alter the current workspace or replay", () => {
  const state = useStore.getState();
  assert.equal(state.scenarioName, "", "startup remains unloaded until explicit open");
  assert.equal(state.runResult, null);
  const original = {
    scenarioName: state.scenarioName,
    airUnits: state.airUnits,
    spaceObjects: state.spaceObjects,
    runResult: state.runResult,
  };
  assert.throws(() => parseOpenedJson('{"name":"not a scenario"}'));
  assert.equal(useStore.getState().scenarioName, original.scenarioName);
  assert.equal(useStore.getState().airUnits, original.airUnits);
  assert.equal(useStore.getState().spaceObjects, original.spaceObjects);
  assert.equal(useStore.getState().runResult, original.runResult);
});
