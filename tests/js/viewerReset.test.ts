import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const VIEWER = readFileSync(join(ROOT, "public", "viewer.html"), "utf8");
const VIEWER_COMPONENT = readFileSync(
  join(ROOT, "src", "components", "Viewer3D.tsx"),
  "utf8",
);

interface MockElement {
  textContent: string;
  value: string;
  max: number;
  width: number;
  height: number;
  hidden: boolean;
  children: unknown[];
  attributes: Record<string, string>;
  classes: Set<string>;
  classList: {
    add: (...tokens: string[]) => void;
    remove: (...tokens: string[]) => void;
  };
  replaceChildren: (...children: unknown[]) => void;
  setAttribute: (name: string, value: string) => void;
  getContext?: () => { clearRect: () => void };
}

function element(): MockElement {
  const result: MockElement = {
    textContent: "stale",
    value: "42",
    max: 100,
    width: 320,
    height: 200,
    hidden: false,
    children: ["stale"],
    attributes: {},
    classes: new Set<string>(),
    classList: {
      add(...tokens) {
        tokens.forEach((token) => result.classes.add(token));
      },
      remove(...tokens) {
        tokens.forEach((token) => result.classes.delete(token));
      },
    },
    replaceChildren(...children) {
      result.children = children;
    },
    setAttribute(name, value) {
      result.attributes[name] = value;
    },
  };
  return result;
}

test("trusted reset clears replay state and its visible timeline", () => {
  const resetFunction = VIEWER.match(/function resetViewer\(\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(resetFunction, "viewer reset function is present");

  let playing = true;
  let clearedCanvases = 0;
  const elements = new Map<string, MockElement>();
  for (const id of [
    "btn-play",
    "scenario-name",
    "scrub",
    "clock",
    "result",
    "readout",
    "events",
    "note",
    "globe-wrap",
    "app",
    "cam-0-pick",
    "cam-1-pick",
    "cam-2-pick",
    "cam-3-pick",
  ]) {
    elements.set(id, element());
  }
  const canvases = Array.from({ length: 6 }, () => {
    const canvas = element();
    canvas.getContext = () => ({
      clearRect() {
        clearedCanvases += 1;
      },
    });
    return canvas;
  });

  const sandbox = {
    R: { name: "old replay" },
    mesh: { old: true },
    T: 42,
    selected: 1,
    hits: [[1, 2, 3]],
    lastEventKey: "old events",
    main: { dist: 2 },
    globeView: { set: true },
    CAMS: 4,
    $: (id: string) => {
      const match = elements.get(id);
      assert.ok(match, `missing mock element ${id}`);
      return match;
    },
    document: { querySelectorAll: () => canvases },
    setPlaying(on: boolean) {
      playing = on;
      const button = elements.get("btn-play");
      assert.ok(button);
      button.textContent = on ? "Pause" : "Play";
      button.setAttribute("aria-pressed", String(on));
    },
    note(text: string, bad: boolean) {
      const noteElement = elements.get("note");
      assert.ok(noteElement);
      noteElement.textContent = text || "";
      if (bad) noteElement.classes.add("bad");
      else noteElement.classes.delete("bad");
    },
  };

  const state = runInNewContext(
    `${resetFunction}; resetViewer(); ({ R, mesh, T, selected, hits, lastEventKey })`,
    sandbox,
  ) as Record<string, unknown>;

  assert.equal(state.R, null);
  assert.equal(state.mesh, null);
  assert.equal(state.T, 0);
  assert.equal(state.selected, null);
  assert.deepEqual(Array.from(state.hits as unknown[]), []);
  assert.equal(state.lastEventKey, "");
  assert.equal(playing, false);
  assert.equal(elements.get("btn-play")?.textContent, "Play");
  assert.equal(elements.get("btn-play")?.attributes["aria-pressed"], "false");
  assert.equal(elements.get("scenario-name")?.textContent, "");
  assert.equal(elements.get("scrub")?.value, 0);
  assert.equal(elements.get("scrub")?.max, 0);
  assert.equal(elements.get("clock")?.textContent, "00:00 / 00:00");
  assert.equal(elements.get("result")?.textContent, "");
  assert.equal(elements.get("readout")?.textContent, "");
  assert.deepEqual(elements.get("events")?.children, []);
  assert.equal(elements.get("globe-wrap")?.hidden, true);
  assert.equal(elements.get("app")?.classes.has("nosat"), true);
  assert.equal(clearedCanvases, canvases.length);
});

test("reset messages pass through the same trusted-parent check", () => {
  const resetBranch = VIEWER.slice(
    VIEWER.indexOf('if (msg.type === "minisim-reset")'),
    VIEWER.indexOf('if (msg.type === "minisim-replay"'),
  );
  assert.notEqual(resetBranch.indexOf("if (!trustedParent(ev)) return;"), -1);
  assert.ok(
    resetBranch.indexOf("if (!trustedParent(ev)) return;") <
      resetBranch.indexOf("resetViewer();"),
  );
});

function createMessageHarness() {
  const messageHandler = VIEWER.match(
    /window\.addEventListener\("message", \(ev\) => \{[\s\S]*?\n\}\);/,
  )?.[0];
  assert.ok(messageHandler, "viewer message handler is present");

  let playing = true;
  let handleMessage: ((event: unknown) => void) | undefined;
  const parent = {};
  const sandbox = {
    window: {
      parent,
      addEventListener(_type: string, handler: (event: unknown) => void) {
        handleMessage = handler;
      },
    },
    PARENT_ORIGIN: "https://simulator.test",
    trustedParent(event: { source: unknown; origin: string }) {
      return (
        event.source === parent && event.origin === "https://simulator.test"
      );
    },
    resetViewer() {
      playing = false;
    },
    load() {},
    setPlaying(value: boolean) {
      playing = value;
    },
    replyTo() {},
    note() {},
  };

  runInNewContext(messageHandler, sandbox);
  const send = (data: unknown) => {
    assert.ok(handleMessage);
    handleMessage({
      data,
      source: parent,
      origin: "https://simulator.test",
    });
  };
  return { send, isPlaying: () => playing };
}

test("reset followed by a preview shell stays paused", () => {
  const viewer = createMessageHarness();
  const preview = {
    type: "minisim-replay",
    data: { format: "minisim-replay-1", frames: [{ t: 0 }] },
  };

  viewer.send({ type: "minisim-reset" });
  viewer.send({ ...preview, autoplay: false });
  assert.equal(viewer.isPlaying(), false);
  viewer.send({ type: "minisim-reset" });
  viewer.send(preview);
  assert.equal(viewer.isPlaying(), false);
  viewer.send({ type: "minisim-reset" });
  viewer.send({ ...preview, autoplay: true });
  assert.equal(viewer.isPlaying(), true);

  assert.match(VIEWER_COMPONENT, /postShell\(shell, result !== null\)/);
  assert.match(
    VIEWER_COMPONENT,
    /postShell\(shellRef\.current, replayRef\.current\)/,
  );
});

test("bomber sprites use the aircraft silhouette in theatre and pip views", () => {
  const iconSetup = VIEWER.match(/const ICONS = \{.*\};\nICONS\.bomber = ICONS\.fighter;/)?.[0];
  assert.ok(iconSetup, "viewer icon map and bomber alias are present");
  const icons = runInNewContext(`${iconSetup}\nICONS`) as Record<string, unknown>;
  assert.equal(icons.bomber, icons.fighter);

  const drawUnit = VIEWER.match(/function drawUnit\([\s\S]*?\n\}/)?.[0];
  assert.ok(drawUnit, "shared unit renderer is present");
  assert.ok(
    drawUnit.indexOf("if (!u.alive)") < drawUnit.indexOf("ICONS[u.icon]"),
    "destroyed platforms keep their dedicated cross marker",
  );
  assert.match(VIEWER, /drawUnit\(ctx, cam, u, 5,/);
  assert.match(VIEWER, /forEach\(\(\[, o\]\) => drawUnit\(ctx, cam, o,/);
});

