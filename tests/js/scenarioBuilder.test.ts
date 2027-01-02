// Behaviour tests for the editor -> scenario request shaping.
//
// scenarioBuilder.ts is the last deterministic step before Python sees a
// scenario, so these tests pin what the backend is actually sent: orbit forms,
// template backfill, platform field mirrors, template de-duplication and the
// air-ground overhead satellite conversion.
import test from "node:test";
import assert from "node:assert/strict";

import {
  useStore,
  type AirUnitEntry,
  type SpaceObjectEntry,
  type SpaceStationEntry,
} from "@/lib/store";
import {
  buildCurrentScenario,
  buildCurrentSpaceScenario,
  defaultPassTime,
} from "@/lib/scenarioBuilder";
import type { Preset } from "@/lib/types";
import { validateRunRequest } from "../../mini-services/minisim-api/schema.js";

const presets: Record<string, Preset> = {
  "mig-29": {
    label: "MiG-29 Fulcrum",
    type: "air",
    kind: "fighter",
    template: {
      kind: "fighter",
      domain: "air",
      icon: "fighter",
      comms_km: 150,
      sensors: [],
      weapons: [],
    },
    defaults: { speed_kms: 0.28, altitude_km: 9, heading_deg: 90 },
  },
  radar: {
    label: "Search radar (ground)",
    type: "ground",
    kind: "radar",
    template: { kind: "radar", domain: "ground", icon: "radar", hp: 2, comms_km: 200 },
    defaults: {},
  },
};

function resetStore(overrides: Record<string, unknown> = {}) {
  useStore.setState({
    domain: "space",
    scenarioName: "test-scenario",
    scenarioTitle: "Test Scenario",
    baseScenario: null,
    worldWidth: 300,
    worldHeight: 200,
    end_time: 7200,
    dt: 10,
    airUnits: [],
    spaceObjects: [],
    spaceStations: [],
    presets,
    selectedId: null,
    ...overrides,
  });
}

function airUnit(overrides: Partial<AirUnitEntry> = {}): AirUnitEntry {
  return {
    id: "u1",
    presetKey: "mig-29",
    name: "Falcon-1",
    side: "blue",
    pos: [40, 60],
    heading_deg: 90,
    speed_kms: 0.28,
    template: { kind: "fighter", domain: "air" },
    ...overrides,
  };
}

/** The overhead satellite list the builder now writes under `space`. */
function overheadSatellites(): Record<string, any>[] {
  const space = buildCurrentScenario().space as Record<string, any> | undefined;
  return (space?.satellites as Record<string, any>[]) ?? [];
}

function spaceObject(overrides: Partial<SpaceObjectEntry> = {}): SpaceObjectEntry {
  return {
    id: "obj1",
    presetKey: "leo-sat",
    name: "Argus",
    side: "blue",
    orbit: { alt_km: 700, inc_deg: 60, raan_deg: 10, u_deg: 20 },
    dv_kms: 0.2,
    avoid: false,
    payload: { type: "isr", min_elev_deg: 15 },
    signature: 1.1,
    sequence: [],
    sensors: [],
    ...overrides,
  };
}

function station(overrides: Partial<SpaceStationEntry> = {}): SpaceStationEntry {
  return {
    id: "stn1",
    presetKey: "ground-radar-site",
    name: "Site-1",
    side: "blue",
    lat: 35,
    lon: 45,
    sensors: [{ kind: "radar", range_km: 3500 }],
    ...overrides,
  };
}

test("defaultPassTime spaces passes 240 s apart from 300 s", () => {
  assert.equal(defaultPassTime(0), 300);
  assert.equal(defaultPassTime(1), 540);
  assert.equal(defaultPassTime(4), 1260);
});

test("buildCurrentScenario dispatches on the editor domain", () => {
  resetStore({ domain: "space" });
  assert.equal(buildCurrentScenario().domain, "space");

  resetStore({ domain: "air-ground" });
  assert.equal(buildCurrentScenario().domain, "air-ground");
});

test("a fresh space scenario uses the store timings and no objects", () => {
  resetStore({ domain: "space", dt: 10, end_time: 7200 });
  const scenario = buildCurrentSpaceScenario();

  assert.equal(scenario.domain, "space");
  assert.equal(scenario.name, "test-scenario");
  assert.equal(scenario.dt, 10);
  assert.equal(scenario.end_time, 7200);
  assert.deepEqual(scenario.objects, []);
  assert.deepEqual(scenario.stations, []);
});

test("a loaded space scenario keeps its timings and unknown top-level keys", () => {
  resetStore({
    domain: "space",
    baseScenario: {
      domain: "space",
      name: "Orbital Watch",
      dt: 5,
      end_time: 900,
      catalogue: "catalogue.json",
      settings: { conjunction_km: 7 },
    },
  });
  const scenario = buildCurrentSpaceScenario();

  assert.equal(scenario.dt, 5);
  assert.equal(scenario.end_time, 900);
  assert.equal(scenario.name, "test-scenario", "the editor name wins");
  assert.equal(scenario.catalogue, "catalogue.json");
  assert.deepEqual(scenario.settings, { conjunction_km: 7 });
});

test("space orbits keep the form the editor holds", () => {
  resetStore({
    domain: "space",
    spaceObjects: [
      spaceObject({ id: "a", name: "Circular" }),
      spaceObject({
        id: "b",
        name: "Elements",
        orbit: { a_km: 7178.137, e: 0.001, inc_deg: 53 },
      }),
      spaceObject({ id: "c", name: "Tle", orbit: { tle: ["1 x", "2 y"] } }),
      spaceObject({
        id: "d",
        name: "Intercept",
        orbit: { intercept: { with: "Target", at_s: 600 }, inc_deg: 55 },
      }),
      spaceObject({ id: "e", name: "Unknown", orbit: {} }),
    ],
  });
  const objects = buildCurrentSpaceScenario().objects as Record<string, any>[];

  assert.deepEqual(objects[0].orbit, { alt_km: 700, inc_deg: 60, raan_deg: 10, u_deg: 20 });
  // An element set stays an element set: the eccentricity reaches Python, so
  // an orbit given as a_km + e is not silently circularised (F3).
  assert.deepEqual(objects[1].orbit, {
    a_km: 7178.137,
    e: 0.001,
    inc_deg: 53,
    raan_deg: 0,
    argp_deg: 0,
    m_deg: 0,
  });
  assert.deepEqual(objects[2].orbit.tle, ["1 x", "2 y"]);
  assert.deepEqual(objects[3].orbit.intercept, { with: "Target", at_s: 600 });
  assert.equal(objects[3].orbit.inc_deg, 55);
  assert.deepEqual(
    objects[4].orbit,
    { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 },
    "an unusable orbit falls back to a safe circular LEO",
  );
});

test("space objects carry catalogue links only when they have one", () => {
  resetStore({
    domain: "space",
    spaceObjects: [
      spaceObject({ id: "a", name: "FromCatalogue", from_catalogue: "Hulk-3" }),
      spaceObject({ id: "b", name: "Plain" }),
    ],
  });
  const objects = buildCurrentSpaceScenario().objects as Record<string, any>[];

  assert.equal(objects[0].from_catalogue, "Hulk-3");
  assert.ok(!("from_catalogue" in objects[1]));
});

test("space objects and stations merge the loaded spec with editor fields", () => {
  resetStore({
    domain: "space",
    spaceObjects: [
      spaceObject({
        name: "Argus",
        spec: { note: "from file", dv_kms: 0.9 },
        orbit: { alt_km: 500, inc_deg: 40, raan_deg: 0, u_deg: 0 },
      }),
    ],
    spaceStations: [station({ spec: { name: "old", note: "keep me" } })],
  });
  const scenario = buildCurrentSpaceScenario();
  const objects = scenario.objects as Record<string, any>[];
  const stations = scenario.stations as Record<string, any>[];

  assert.equal(objects[0].note, "from file");
  assert.equal(objects[0].dv_kms, 0.2, "the editor value wins over the loaded spec");
  assert.equal(stations[0].note, "keep me");
  assert.equal(stations[0].name, "Site-1");
  assert.equal(stations[0].lat, 35);
  assert.deepEqual(stations[0].sensors, [{ kind: "radar", range_km: 3500 }]);
});

test("air-ground platforms mirror the field names Python reads", () => {
  resetStore({ domain: "air-ground", dt: 2, end_time: 3600, airUnits: [airUnit()] });
  const scenario = buildCurrentScenario();
  const platforms = scenario.platforms as Record<string, any>[];

  assert.equal(platforms.length, 1);
  const platform = platforms[0];
  assert.deepEqual(platform.pos, [40, 60]);
  assert.equal(platform.heading, 90);
  assert.equal(platform.heading_deg, 90);
  assert.equal(platform.speed, 0.28);
  assert.equal(platform.speed_kms, 0.28);
  assert.equal(platform.domain, "air");
  assert.equal(platform.kind, "fighter");
  assert.equal(platform.icon, "fighter");
  assert.equal(platform.comms_km, 150);
  assert.equal(platform.mobile, true);
  assert.equal(platform.template, "mig-29");
  assert.equal(scenario.dt, 2);
  assert.equal(scenario.end_time, 3600);
  assert.deepEqual(scenario.world, { width: 300, height: 200 });
});

test("the template backfill adds the movement fields the engine needs", () => {
  resetStore({
    domain: "air-ground",
    airUnits: [airUnit({ presetKey: "mig-29", template: { kind: "fighter" } })],
  });
  const scenario = buildCurrentScenario();
  const templates = scenario.templates as Record<string, Record<string, any>>;

  assert.equal(templates["mig-29"].max_speed, 0.28, "speed comes from the preset defaults");
  assert.equal(templates["mig-29"].domain, "air");
  assert.equal(templates["mig-29"].mobile, true);
  assert.equal(templates["mig-29"].icon, "fighter");
  assert.equal(templates["mig-29"].comms_km, 150);
});

test("editable speed, waypoints, sensors, weapons and AI settings reach the scenario", () => {
  const unit = airUnit({
    speed_kms: 0.42,
    waypoints: [[250, 100]],
    template: {
      kind: "fighter",
      max_speed: 0.28,
      behaviors: ["engage", "patrol"],
      sensors: [{ name: "custom radar", range_km: 120 }],
      weapons: [{ name: "custom missile", range_km: 60, ammo: 2 }],
    },
  });
  resetStore({ domain: "air-ground", airUnits: [unit] });
  const scenario = buildCurrentScenario();
  const platform = (scenario.platforms as Record<string, any>[])[0];
  const template = (scenario.templates as Record<string, any>)["mig-29"];

  assert.equal(platform.heading, unit.heading_deg);
  assert.equal(platform.speed_kms, 0.42);
  assert.equal(template.max_speed, 0.42);
  assert.deepEqual(platform.waypoints, [[250, 100]]);
  assert.deepEqual(template.behaviors, ["engage", "patrol"]);
  assert.deepEqual(template.sensors, [{ name: "custom radar", range_km: 120 }]);
  assert.deepEqual(template.weapons, [{ name: "custom missile", range_km: 60, ammo: 2 }]);
});

test("a ground preset without a speed backfills as immobile", () => {
  resetStore({
    domain: "air-ground",
    airUnits: [
      airUnit({
        id: "g1",
        name: "Radar-1",
        presetKey: "radar",
        pos: [10, 20],
        speed_kms: undefined,
        template: { hp: 2 },
      }),
    ],
  });
  const scenario = buildCurrentScenario();
  const templates = scenario.templates as Record<string, Record<string, any>>;
  const platform = (scenario.platforms as Record<string, any>[])[0];

  assert.equal(templates.radar.mobile, false);
  assert.equal(templates.radar.domain, "ground");
  assert.equal(platform.speed, 0);
  assert.equal(platform.domain, "ground");
});

test("units sharing a preset but differing in template get their own copy", () => {
  resetStore({
    domain: "air-ground",
    airUnits: [
      airUnit({ id: "u1", name: "One", template: { kind: "fighter", hp: 1 } }),
      airUnit({ id: "u2", name: "Two", template: { kind: "fighter", hp: 2 } }),
      airUnit({ id: "u3", name: "Three", template: { kind: "fighter", hp: 2 } }),
    ],
  });
  const scenario = buildCurrentScenario();
  const platforms = scenario.platforms as Record<string, any>[];
  const templates = scenario.templates as Record<string, Record<string, any>>;

  assert.equal(platforms[0].template, "mig-29");
  assert.equal(platforms[1].template, "mig-29-2");
  // Units 2 and 3 have identical templates, so they share one copy instead of
  // minting "mig-29-3" for no gain (F10).
  assert.equal(platforms[2].template, "mig-29-2");
  assert.equal(templates["mig-29"].hp, 1);
  assert.equal(templates["mig-29-2"].hp, 2);
  assert.equal(Object.keys(templates).length, 2, "no duplicate template copy");
});

test("altitude and waypoints are copied only when the unit sets them", () => {
  resetStore({
    domain: "air-ground",
    airUnits: [
      airUnit({
        id: "u1",
        name: "High",
        altitude_km: 7,
        waypoints: [
          [10, 10],
          [20, 20, 3],
        ],
      }),
      airUnit({ id: "u2", name: "Low" }),
    ],
  });
  const platforms = buildCurrentScenario().platforms as Record<string, any>[];

  assert.equal(platforms[0].altitude, 7);
  assert.equal(platforms[0].altitude_km, 7);
  assert.deepEqual(platforms[0].waypoints, [
    [10, 10],
    [20, 20, 3],
  ]);
  assert.ok(!("altitude" in platforms[1]));
  assert.ok(!("waypoints" in platforms[1]));
});

test("editor satellites become overhead satellites with a default pass time", () => {
  resetStore({
    domain: "air-ground",
    spaceObjects: [
      spaceObject({ id: "a", name: "Argus", sensors: [{ p_detect: 0.7, scan_s: 5 }] }),
      spaceObject({ id: "b", name: "Beacon", orbit: { alt_km: 1200, inc_deg: 55 } }),
    ],
  });
  const satellites = overheadSatellites();

  assert.equal(satellites.length, 2);
  assert.deepEqual(satellites[0].orbit, { alt_km: 700, inc_deg: 60, pass_at_s: 300 });
  assert.equal(satellites[1].orbit.pass_at_s, 540, "second satellite passes 240 s later");
  assert.deepEqual(satellites[0].sensor, {
    min_elev_deg: 15,
    domains: ["ground"],
    p_detect: 0.7,
    scan_s: 5,
  });
});

test("a satellite sensor in the loaded spec overrides the derived sensor", () => {
  resetStore({
    domain: "air-ground",
    spaceObjects: [spaceObject({ spec: { sensor: { min_elev_deg: 40, p_detect: 0.9 } } })],
  });
  const satellites = overheadSatellites();

  assert.equal(satellites[0].sensor.min_elev_deg, 40);
  assert.equal(satellites[0].sensor.p_detect, 0.9);
  assert.deepEqual(satellites[0].sensor.domains, ["ground"]);
});

test("satellites whose orbit only makes sense in space are left out", () => {
  resetStore({
    domain: "air-ground",
    spaceObjects: [
      spaceObject({ id: "a", name: "Intercept", orbit: { intercept: { with: "X", at_s: 10 } } }),
      spaceObject({ id: "b", name: "Keeps" }),
    ],
  });
  const satellites = overheadSatellites();

  assert.deepEqual(
    satellites.map((s) => s.name),
    ["Keeps"],
  );
});

test("an element-set orbit is converted to an altitude for the overhead model", () => {
  resetStore({
    domain: "air-ground",
    spaceObjects: [spaceObject({ orbit: { a_km: 7178.137, inc_deg: 53 } })],
  });
  const orbit = overheadSatellites()[0].orbit;

  assert.ok(Math.abs(orbit.alt_km - 800) < 1e-6, `alt_km was ${orbit.alt_km}`);
  assert.equal(orbit.inc_deg, 53);
});

test("a loaded air-ground scenario keeps its extra keys and its own satellites", () => {
  resetStore({
    domain: "air-ground",
    baseScenario: {
      domain: "air-ground",
      name: "Border Patrol",
      dt: 2,
      end_time: 3600,
      world: { width: 300, height: 200 },
      terrain: { hills: [{ x: 170, y: 150, height_km: 1.8, radius_km: 14 }] },
      plugins: ["../plugins/escort.py"],
      templates: {},
      platforms: [],
      satellites: [{ name: "FromFile", side: "blue", orbit: { alt_km: 500, inc_deg: 50 } }],
    },
  });
  const scenario = buildCurrentScenario();

  assert.deepEqual(scenario.plugins, ["../plugins/escort.py"]);
  assert.deepEqual(scenario.terrain, {
    hills: [{ x: 170, y: 150, height_km: 1.8, radius_km: 14 }],
  });
  assert.deepEqual(
    (scenario.satellites as Record<string, any>[]).map((s) => s.name),
    ["FromFile"],
    "the loaded satellites survive when the editor has none",
  );
});

test("editor satellites are written under space with a map origin", () => {
  resetStore({
    domain: "air-ground",
    spaceObjects: [spaceObject({ id: "a", name: "Argus" })],
  });
  const scenario = buildCurrentScenario();
  const space = scenario.space as Record<string, any>;

  assert.deepEqual(space.origin, { lat: 35, lon: 45 });
  assert.deepEqual(space.satellites.map((s: any) => s.name), ["Argus"]);
  assert.equal("satellites" in scenario, false, "one list, under space");
});

test("a loaded space origin wins over the editor default", () => {
  resetStore({
    domain: "air-ground",
    baseScenario: {
      domain: "air-ground",
      name: "Border Patrol",
      templates: {},
      platforms: [],
      space: { origin: { lat: -12.5, lon: 130.8 } },
    },
    spaceObjects: [spaceObject({ name: "Argus" })],
  });
  const space = buildCurrentScenario().space as Record<string, any>;

  assert.deepEqual(space.origin, { lat: -12.5, lon: 130.8 });
  assert.equal(space.satellites.length, 1);
});

test("a scenario without satellites gets no space block", () => {
  resetStore({ domain: "air-ground", spaceObjects: [] });
  assert.equal(buildCurrentScenario().space, undefined);
});

test("the editor's satellites replace the loaded ones", () => {
  resetStore({
    domain: "air-ground",
    baseScenario: {
      domain: "air-ground",
      name: "Border Patrol",
      templates: {},
      platforms: [],
      satellites: [{ name: "FromFile", side: "blue", orbit: { alt_km: 500, inc_deg: 50 } }],
    },
    spaceObjects: [spaceObject({ name: "FromEditor" })],
  });
  const satellites = overheadSatellites();

  assert.deepEqual(
    satellites.map((s) => s.name),
    ["FromEditor"],
  );
});

test("the world size comes from the store when the scenario has none", () => {
  resetStore({ domain: "air-ground", worldWidth: 500, worldHeight: 400 });
  const scenario = buildCurrentScenario();

  assert.deepEqual(scenario.world, { width: 500, height: 400 });
});

test("the store state is not mutated by building a scenario", () => {
  resetStore({
    domain: "air-ground",
    airUnits: [airUnit({ template: { kind: "fighter" } })],
    spaceObjects: [spaceObject()],
  });
  const before = JSON.stringify(useStore.getState());
  buildCurrentScenario();
  assert.equal(JSON.stringify(useStore.getState()), before);
});

// ---- the built scenario must pass the API schema ----------------------------
//
// The builder is the only thing the UI sends, so if it produced something the
// backend rejects the app would break at Run time. These cases cover the two
// domains with units, satellites and stations in play.

test("the built air-ground scenario passes the API schema", () => {
  resetStore({
    domain: "air-ground",
    dt: 2,
    end_time: 600,
    airUnits: [
      airUnit(),
      airUnit({ id: "u2", name: "Falcon-2", side: "red", pos: [260, 140] }),
      airUnit({ id: "u3", presetKey: "radar", name: "Watch", pos: [150, 30] }),
    ],
    spaceObjects: [spaceObject({ id: "s1", name: "Argus" })],
    spaceStations: [station()],
  });
  const result = validateRunRequest({ scenario: buildCurrentScenario(), seed: 7 });
  assert.equal(result.ok, true, JSON.stringify((result as any).issues));
});

test("the built space scenario passes the API schema", () => {
  resetStore({
    domain: "space",
    dt: 10,
    end_time: 3600,
    spaceObjects: [
      spaceObject(),
      spaceObject({
        id: "obj2",
        name: "Courier",
        orbit: { a_km: 7000, e: 0.01, inc_deg: 55, raan_deg: 30, argp_deg: 10, m_deg: 20 },
        sequence: [{ at: 100, do: "hohmann", alt_km: 900 }],
      }),
    ],
    spaceStations: [station()],
  });
  const result = validateRunRequest({ scenario: buildCurrentScenario(), seed: 7 });
  assert.equal(result.ok, true, JSON.stringify((result as any).issues));
});

test("the schema rejects an editor scenario with an unknown behavior", () => {
  resetStore({ domain: "air-ground", airUnits: [airUnit()] });
  const scenario = buildCurrentScenario() as Record<string, any>;
  scenario.platforms[0].behaviors = ["teleport"];
  const result = validateRunRequest({ scenario, seed: 7 });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.issues.some((issue) => issue.path === "scenario.platforms[0].behaviors[0]"));
  }
});
