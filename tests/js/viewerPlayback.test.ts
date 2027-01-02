// Runs the viewer's own playback functions (public/viewer.html) against mock
// controls: what is playable, and where the scrubber is when a replay ends.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { buildCombinedShell, replayDuration } from "@/components/Viewer3D";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const VIEWER = readFileSync(join(ROOT, "public", "viewer.html"), "utf8").replace(/\r\n/g, "\n");

function viewerFunction(name: string): string {
  const source = VIEWER.match(
    new RegExp(`^function ${name}\\([^\\n]*(?:\\}$|\\n[\\s\\S]*?\\n\\}$)`, "m"),
  )?.[0];
  assert.ok(source, `viewer function ${name} is present`);
  return source;
}

const clockSource = VIEWER.match(/^const clock = .*$/m)?.[0];
assert.ok(clockSource, "viewer clock formatter is present");

const SOURCE = [
  clockSource,
  ...[
    "replayEnd", "canPlay", "load", "resetViewer", "seek", "syncTimeline", "setPlaying",
    "advance", "setupCams",
  ].map(viewerFunction),
].join("\n");

function createViewer() {
  const elements = new Map<string, any>();
  const $ = (id: string) => {
    if (!elements.has(id)) {
      elements.set(id, {
        value: 0,
        max: 0,
        disabled: false,
        textContent: "",
        options: [] as any[],
        classList: { add() {}, remove() {}, toggle() {} },
        setAttribute() {},
        replaceChildren() { this.options = []; this.value = ""; },
        add(option: any) {
          this.options.push(option);
          if (this.value === "") this.value = option.value;
        },
      });
    }
    return elements.get(id);
  };
  const sandbox: Record<string, any> = {
    R: null, mesh: null, T: 0, playing: false, selected: null, hits: [], lastEventKey: "",
    main: {}, globeView: {}, CAMS: 4, $,
    Option: class { constructor(public text: string, public value: string) {} },
    // A scrubber that was just dragged keeps focus; the bar must still follow.
    document: { querySelectorAll: () => [], activeElement: $("scrub") },
    Orbit: class {}, PiecewiseOrbit: class {},
    buildMesh: () => ({}), note() {},
  };
  runInNewContext(SOURCE, sandbox);
  $("speed").value = "150";
  return {
    state: sandbox,
    play: $("btn-play"),
    scrub: $("scrub"),
    clock: $("clock"),
    // What the message handler does for a "minisim-replay" message.
    post(shell: unknown, autoplay: boolean) {
      sandbox.load(shell, "test");
      sandbox.setPlaying(autoplay);
      sandbox.syncTimeline();
    },
    tick(dt: number) {
      sandbox.advance(dt);
      sandbox.syncTimeline();
    },
  };
}

const UNIT = { name: "Falcon", side: "blue", presetKey: "f-16", pos: [10, 10], template: {} };
const SAT = { name: "Argus", side: "blue", orbit: { alt_km: 700 } };

function shellFor(runResult: unknown, units: unknown[] = [UNIT], objects: unknown[] = []) {
  return buildCombinedShell({
    runResult,
    spaceObjects: objects as any[],
    spaceStations: [],
    airUnits: units as any[],
    name: "test",
  });
}

function airRun(end: number | undefined, last = end ?? 0) {
  const row = [10, 10, 1, 0, 1, 0, 1, 1];
  return {
    domain: "air-ground",
    replay: {
      format: "minisim-replay-1",
      platforms: [{ name: "Falcon", side: "blue" }],
      frames: [0, last / 2, last].map((t) => ({ t, p: [row], d: [], s: [] })),
      events: [],
      shots: [],
      end,
    },
  };
}

test("Play and the scrubber ship disabled in the markup", () => {
  assert.match(VIEWER, /<button[^>]*id="btn-play"[^>]*\sdisabled>Play<\/button>/);
  assert.match(VIEWER, /<input id="scrub"[^>]*\sdisabled>/);
  // The bundled sample must not become playable inside the app.
  assert.match(VIEWER, /if \(EMBEDDED\) resetViewer\(\);\nelse \{\n\s*try \{ load\(SAMPLE/);
});

test("Play stays disabled for previews before Run, even when asked to play", () => {
  for (const shell of [shellFor(null), shellFor(null, []), shellFor(null, [], [SAT])]) {
    const viewer = createViewer();
    viewer.post(shell, true);
    assert.equal(viewer.play.disabled, true);
    assert.equal(viewer.scrub.disabled, true);
    assert.equal(viewer.state.playing, false);
    viewer.tick(0.1);
    assert.equal(viewer.state.T, 0);
    assert.equal(viewer.clock.textContent, "00:00 / 00:00");
  }
});

test("a result without replay frames or duration is not playable", () => {
  assert.equal(replayDuration(null), 0);
  assert.equal(replayDuration({ domain: "air-ground" }), 0);
  assert.equal(replayDuration({ domain: "air-ground", replay: { platforms: [], frames: [{ t: 0 }], end: 60 } }), 0);
  assert.equal(replayDuration({ domain: "space", objects: [], frames: [], end_time: 7200 }), 0);
  assert.equal(replayDuration(airRun(0)), 0);
  // No recorded end: the last frame is the end.
  assert.equal(replayDuration(airRun(undefined, 120)), 120);
});

test("finished air-ground and space runs enable the controls", () => {
  const space = {
    domain: "space",
    objects: [SAT],
    frames: [{ t: 0 }, { t: 40 }],
    end_time: 7200,
  };
  for (const [run, end] of [[airRun(2400), 2400], [space, 7200]] as const) {
    const viewer = createViewer();
    viewer.post(shellFor(run), true);
    assert.equal(viewer.play.disabled, false);
    assert.equal(viewer.scrub.disabled, false);
    assert.equal(viewer.state.playing, true);
    assert.equal(viewer.scrub.max, end);
  }
});

test("the scrubber is exactly full when a replay ends", () => {
  // 2400 s is black_sky_jam (40:00); the other end is not a whole second.
  for (const end of [2400, 1380.37]) {
    const viewer = createViewer();
    viewer.post(shellFor(airRun(end)), true);
    for (let i = 0; i < 1000 && viewer.state.playing; i += 1) {
      viewer.tick(0.1);
      const progress = viewer.scrub.value / viewer.scrub.max;
      assert.ok(progress >= 0 && progress <= 1, `progress ${progress}`);
    }
    assert.equal(viewer.state.playing, false);
    assert.equal(viewer.scrub.value / viewer.scrub.max, 1);
    assert.equal(viewer.play.textContent, "Play");
    if (end === 2400) assert.equal(viewer.clock.textContent, "40:00 / 40:00");
  }
  // A whole-second step would make the browser round a fractional end down.
  assert.match(VIEWER, /<input id="scrub"[^>]*\sstep="any"/);
});

test("seeking is clamped to the replay", () => {
  const viewer = createViewer();
  viewer.post(shellFor(airRun(2400)), false);
  viewer.state.seek(9999);
  assert.equal(viewer.state.T, 2400);
  viewer.state.seek(-5);
  assert.equal(viewer.state.T, 0);
});

test("loading a new scenario clears a finished replay and disables the controls", () => {
  const viewer = createViewer();
  viewer.post(shellFor(airRun(2400)), true);
  viewer.state.seek(2400);
  viewer.state.resetViewer();
  assert.equal(viewer.play.disabled, true);
  assert.equal(viewer.scrub.disabled, true);

  viewer.post(shellFor(null, []), false);
  assert.equal(viewer.play.disabled, true);
  assert.equal(viewer.scrub.value, 0);
  assert.equal(viewer.scrub.max, 0);
  assert.equal(viewer.clock.textContent, "00:00 / 00:00");
});

test("follow-camera defaults are distinct when at least four objects exist", () => {
  const viewer = createViewer();
  viewer.state.R = {
    platforms: [],
    sats: JSON.parse(readFileSync(join(ROOT, "public", "demos", "orbital_watch.json"), "utf8")).objects,
    sides: ["blue", "red"],
  };
  viewer.state.setupCams();
  assert.deepEqual(
    Array.from({ length: 4 }, (_, i) => viewer.state.$(`cam-${i}-pick`).value),
    ["s0", "s1", "s2", "s3"],
  );
  assert.deepEqual(
    Array.from({ length: 4 }, (_, i) => viewer.state.$(`cam-${i}-pick`).options[i].text),
    ["Lookout-Alpha (satellite)", "Lookout-Bravo (satellite)",
      "Lookout-Charlie (satellite)", "Courier (satellite)"],
  );

  const few = createViewer();
  few.state.R = { platforms: [], sats: [{ name: "One" }, { name: "Two" }], sides: [] };
  few.state.setupCams();
  const selections = Array.from({ length: 4 }, (_, i) => few.state.$(`cam-${i}-pick`).value);
  assert.deepEqual(new Set(selections), new Set(["s0", "s1"]));
});
