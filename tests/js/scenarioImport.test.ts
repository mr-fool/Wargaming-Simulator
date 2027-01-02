// Tests for loading a scenario file into editor state.
//
// These are the rules the editor depends on: the right domain, units carrying
// the template the engine will read, catalogue references resolved, and preset
// identity resolved by name before kind.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildEditorState,
  catalogueIndex,
  guessPresetKey,
  needsCatalogue,
} from "../../src/lib/scenarioImport.js";
import type { CatalogueObject, Preset } from "../../src/lib/types.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCENARIOS = join(ROOT, "mini-services", "minisim-api", "minisim_pkg", "scenarios");
const DEMOS = join(ROOT, "public", "demos");

function bundled(name: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(SCENARIOS, `${name}.json`), "utf8"));
}

function counterIds() {
  const counts: Record<string, number> = {};
  return (prefix: string) => {
    counts[prefix] = (counts[prefix] ?? 0) + 1;
    return `${prefix}-${counts[prefix]}`;
  };
}

const PRESETS: Record<string, Preset> = {
  "mig-29": {
    label: "MiG-29",
    type: "air",
    template: { kind: "fighter", domain: "air", symbol: "f", icon: "fighter", max_speed: 0.28 },
    defaults: { speed_kms: 0.28, altitude_km: 9 },
  },
  "f-16": {
    label: "F-16",
    type: "air",
    template: { kind: "fighter", domain: "air", symbol: "f", icon: "fighter", max_speed: 0.3 },
    defaults: { speed_kms: 0.3, altitude_km: 10 },
  },
  "geran-4": {
    label: "Geran-4",
    type: "air",
    template: { kind: "drone", domain: "air", symbol: "d", icon: "drone", max_speed: 0.06 },
    defaults: { speed_kms: 0.06, altitude_km: 0.6 },
  },
};

test("an air-ground scenario loads platforms with their template merged in", () => {
  const data = bundled("border_patrol");
  const loaded = buildEditorState({
    name: "border_patrol",
    data,
    presets: PRESETS,
    newId: counterIds(),
  });

  assert.equal(loaded.domain, "air-ground");
  assert.equal(loaded.airUnits.length, (data.platforms as unknown[]).length);
  assert.deepEqual(loaded.spaceObjects, []);
  assert.equal(loaded.world.width, (data.world as { width: number }).width);
  assert.equal(loaded.world.end_time, data.end_time);

  const first = loaded.airUnits[0];
  assert.equal(first.name, "Hawk1");
  assert.equal(first.side, "blue");
  assert.deepEqual(first.pos, [20, 130]);
  // The template the editor edits must be the one the engine reads: max_speed
  // comes from templates.fighter, not from the platform entry.
  assert.equal(first.template.max_speed, 0.25);
  assert.equal(first.template.kind, "fighter");
  assert.equal(first.speed_kms, 0.25);
  assert.equal(loaded.selectedId, first.id);
});

test("per-platform keys win over the shared template", () => {
  const data = {
    name: "override",
    dt: 2,
    end_time: 60,
    templates: { fighter: { kind: "fighter", max_speed: 0.2, hp: 1 } },
    platforms: [{ name: "Ace", template: "fighter", side: "red", pos: [1, 2], max_speed: 0.5 }],
  };
  const loaded = buildEditorState({ name: "override", data, presets: PRESETS, newId: counterIds() });
  assert.equal(loaded.airUnits[0].template.max_speed, 0.5);
  assert.equal(loaded.airUnits[0].side, "red");
});

test("platform headings load from either supported field without overriding explicit angles", () => {
  const data = {
    name: "headings",
    templates: { fighter: { kind: "fighter", max_speed: 0.2 } },
    platforms: [
      {
        name: "Heading",
        template: "fighter",
        side: "blue",
        pos: [1, 2],
        heading: 45,
        heading_deg: 90,
      },
      {
        name: "Heading degrees",
        template: "fighter",
        side: "red",
        pos: [3, 4],
        heading_deg: 180,
      },
    ],
  };
  const loaded = buildEditorState({
    name: "headings",
    data,
    presets: PRESETS,
    newId: counterIds(),
  });

  assert.deepEqual(loaded.airUnits.map((unit) => unit.heading_deg), [45, 180]);
});

test("a space scenario loads objects and stations", () => {
  const data = bundled("orbital_watch");
  const loaded = buildEditorState({
    name: "orbital_watch",
    data,
    presets: PRESETS,
    newId: counterIds(),
  });

  assert.equal(loaded.domain, "space");
  assert.equal(loaded.airUnits.length, 0);
  assert.equal(loaded.spaceObjects.length, (data.objects as unknown[]).length);
  assert.equal(loaded.spaceObjects[0].name, "Beacon");
  assert.deepEqual(loaded.spaceObjects[0].orbit, data.objects && (data.objects as any)[0].orbit);
  assert.equal(loaded.selectedId, loaded.spaceObjects[0].id);
  // The original spec is kept so unedited keys survive a round trip.
  assert.deepEqual(loaded.spaceObjects[0].spec, (data.objects as any)[0]);
});

test("an air-ground scenario loads its overhead satellites and stations for preview", () => {
  const data = JSON.parse(readFileSync(join(DEMOS, "triad_convergence.json"), "utf8"));
  const loaded = buildEditorState({
    name: "triad_convergence",
    data,
    presets: PRESETS,
    newId: counterIds(),
  });

  assert.equal(loaded.domain, "air-ground");
  assert.equal(loaded.airUnits.length, data.platforms.length);
  assert.equal(loaded.spaceObjects.length, data.space.satellites.length);
  assert.equal(loaded.spaceStations.length, data.stations.length);
  assert.equal(loaded.spaceObjects[0].spec?.name, "Overwatch-1");
});

test("catalogue references are resolved by name", () => {
  const catObject: CatalogueObject & { side: string } = {
    name: "Cat-1",
    kind: "debris",
    side: "red",
    orbit: { alt_km: 900, inc_deg: 53, raan_deg: 0, u_deg: 0 },
  };
  const catalogue = catalogueIndex({ objects: [catObject] });
  assert.deepEqual(Object.keys(catalogue), ["Cat-1"]);

  const data = {
    domain: "space",
    name: "cat",
    dt: 10,
    end_time: 100,
    objects: [{ from_catalogue: "Cat-1", side: "blue" }],
  };
  assert.equal(needsCatalogue(data), true);
  assert.equal(needsCatalogue({ domain: "space", objects: [{ name: "x" }] }), false);

  const loaded = buildEditorState({
    name: "cat",
    data,
    presets: PRESETS,
    catalogue,
    newId: counterIds(),
  });
  const obj = loaded.spaceObjects[0];
  assert.equal(obj.name, "Cat-1");
  assert.equal(obj.side, "blue", "the scenario entry overrides the catalogue side");
  assert.equal(obj.kind, "debris", "unset fields come from the catalogue");
  assert.equal(obj.orbit.alt_km, 900);
});

test("a scenario without a domain falls back to the list summary", () => {
  const data = { name: "old", dt: 5, end_time: 60, objects: [] };
  const loaded = buildEditorState({
    name: "old",
    data,
    summary: { title: "Old Scenario", domain: "space" },
    presets: PRESETS,
    newId: counterIds(),
  });
  assert.equal(loaded.domain, "space");
  // The file's own name wins; the summary title is only a fallback.
  assert.equal(loaded.title, "old");

  const untitled = buildEditorState({
    name: "old",
    data: { dt: 5, end_time: 60, objects: [] },
    summary: { title: "Old Scenario", domain: "space" },
    presets: PRESETS,
    newId: counterIds(),
  });
  assert.equal(untitled.title, "Old Scenario");
});

test("world defaults to 300x200 km when the file does not say", () => {
  const loaded = buildEditorState({
    name: "scratch",
    data: { dt: 2, end_time: 60 },
    presets: PRESETS,
    newId: counterIds(),
  });
  assert.equal(loaded.world.width, 300);
  assert.equal(loaded.world.height, 200);
});

test("an empty scenario selects nothing", () => {
  const loaded = buildEditorState({
    name: "empty",
    data: { dt: 2, end_time: 60, platforms: [] },
    presets: PRESETS,
    newId: counterIds(),
  });
  assert.equal(loaded.selectedId, null);
});

test("preset identity prefers the unit name over the shared kind", () => {
  // Both presets are "fighter": a kind-only match would collapse them.
  assert.equal(guessPresetKey({ kind: "fighter" }, "f-16-3", PRESETS), "f-16");
  assert.equal(guessPresetKey({ kind: "fighter" }, "mig-29-1", PRESETS), "mig-29");
  // No name signal: an ambiguous kind must not silently pick the first one.
  assert.equal(guessPresetKey({ kind: "fighter" }, "Hawk1", PRESETS), "mig-29");
  // Unambiguous kind and symbol do resolve.
  assert.equal(guessPresetKey({ kind: "drone" }, "Hawk1", PRESETS), "geran-4");
  assert.equal(guessPresetKey({ symbol: "d" }, "Hawk1", PRESETS), "geran-4");
  // The template name counts as a name signal too.
  assert.equal(guessPresetKey({ name: "F-16C" }, "Hawk1", PRESETS), "f-16");
  // Nothing to go on.
  assert.equal(guessPresetKey({}, "Hawk1", PRESETS), "mig-29");
  assert.equal(guessPresetKey({ kind: "fighter" }, "Hawk1", null), "mig-29");
});

test("the longest matching preset key wins", () => {
  const presets: Record<string, Preset> = {
    comm: { label: "comm", type: "ground", template: {}, defaults: {} },
    "comm-link": { label: "comm-link", type: "ground", template: {}, defaults: {} },
  };
  assert.equal(guessPresetKey({}, "comm-link-1", presets), "comm-link");
});
