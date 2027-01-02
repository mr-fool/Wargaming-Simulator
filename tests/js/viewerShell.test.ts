import test from "node:test";
import assert from "node:assert/strict";
import { buildCombinedShell } from "@/components/Viewer3D";

function buildShell(overrides: Record<string, unknown> = {}) {
  return buildCombinedShell({
    runResult: null,
    spaceObjects: [{ name: "Argus", side: "blue", orbit: { alt_km: 700 } }],
    spaceStations: [],
    airUnits: [],
    name: "Scratch space scenario",
    ...overrides,
  });
}

test("satellite-only scratch preview does not fabricate an air-ground demo", () => {
  const shell = buildShell();

  assert.equal(shell.space?.satellites.length, 1);
  assert.deepEqual(shell.platforms, []);
  assert.deepEqual(shell.frames, [{ t: 0, p: [], d: [], s: [] }]);
  assert.deepEqual(shell.events, []);
  assert.deepEqual(shell.shots, []);
  assert.deepEqual(shell.terrain, { hills: [] });
  assert.equal(shell.winner, null);
  assert.deepEqual(shell.losses, {});
});

test("actual air-ground replay keeps its units and outcomes in the combined shell", () => {
  const replay = {
    platforms: [{ name: "Falcon", side: "blue" }],
    templates: { fighter: { kind: "fighter" } },
    frames: [{ t: 0, p: [[1, 2, 3]], d: [], s: [] }],
    events: [{ t: 10, type: "intercept" }],
    shots: [{ t: 10, source: "Falcon" }],
    winner: "blue",
    losses: { red: 1 },
    end: 10,
  };
  const shell = buildShell({ runResult: { domain: "air", replay } });

  assert.deepEqual(shell.platforms, replay.platforms);
  assert.deepEqual(shell.frames, replay.frames);
  assert.deepEqual(shell.events, replay.events);
  assert.deepEqual(shell.shots, replay.shots);
  assert.equal(shell.winner, "blue");
  assert.deepEqual(shell.losses, { red: 1 });
});
