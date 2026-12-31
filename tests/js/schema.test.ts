// Unit tests for the versioned scenario schema.
//
// The schema is the API boundary: everything a client (or, later, a model)
// sends passes through it before Python sees it. These tests pin both
// directions: every bundled scenario must still validate untouched, and the
// things that must never reach the engine must be refused with a field path.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import {
  BUNDLED_PLUGINS,
  LIMITS,
  SCENARIO_SCHEMA_VERSION,
  validateRunRequest,
  validateVerifyRequest,
  type Issue,
} from "../../mini-services/minisim-api/schema.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCENARIOS = join(ROOT, "mini-services", "minisim-api", "minisim_pkg", "scenarios");

function bundled(name: string): any {
  return JSON.parse(readFileSync(join(SCENARIOS, `${name}.json`), "utf8"));
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function paths(issues: Issue[]): string[] {
  return issues.map((issue) => issue.path);
}

function expectIssues(result: ReturnType<typeof validateRunRequest>, expected: string[]): Issue[] {
  assert.equal(result.ok, false, "expected the payload to be rejected");
  if (result.ok) throw new Error("unreachable");
  const found = paths(result.issues);
  for (const path of expected) {
    assert.ok(
      found.includes(path),
      `expected an issue at ${path}, got ${JSON.stringify(result.issues)}`,
    );
  }
  return result.issues;
}

/** A minimal scenario that validates; each test breaks one thing. */
function baseAirGround(): any {
  return {
    domain: "air-ground",
    name: "test",
    dt: 2,
    end_time: 60,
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
        behaviors: ["engage", "hold"],
      },
    ],
  };
}

test("every bundled scenario validates and is not modified", () => {
  for (const name of ["border_patrol", "escort_mission", "overwatch", "orbital_watch"]) {
    const scenario = bundled(name);
    const before = clone(scenario);
    const result = validateRunRequest({ scenario, seed: 7 });
    assert.equal(result.ok, true, `${name} should validate: ${JSON.stringify((result as any).issues)}`);
    assert.deepEqual(scenario, before, `${name} must be handed to the engine unchanged`);
  }
});

test("satellites without a map origin are rejected with a field path", () => {
  const satellite = {
    name: "Argus",
    side: "blue",
    orbit: { alt_km: 700, inc_deg: 60, pass_at_s: 600 },
    sensor: { min_elev_deg: 15 },
  };
  // Top-level list, as the older editor wrote it: no `space` block at all.
  const topLevel = { ...baseAirGround(), satellites: [satellite] };
  expectIssues(validateRunRequest({ scenario: topLevel, seed: 7 }), ["scenario.space.origin"]);

  // A `space` block without an origin is refused the same way.
  const noOrigin = { ...baseAirGround(), space: { satellites: [satellite] } };
  expectIssues(validateRunRequest({ scenario: noOrigin, seed: 7 }), ["scenario.space.origin"]);

  // With an origin both shapes validate.
  for (const scenario of [
    { ...baseAirGround(), space: { origin: { lat: 35, lon: 45 }, satellites: [satellite] } },
    { ...baseAirGround(), satellites: [satellite], space: { origin: { lat: 35, lon: 45 } } },
  ]) {
    const result = validateRunRequest({ scenario, seed: 7 });
    assert.equal(result.ok, true, JSON.stringify((result as any).issues));
  }
});

test("an origin needs both coordinates, finite and in range", () => {
  const satellite = {
    name: "Argus",
    side: "blue",
    orbit: { alt_km: 700, inc_deg: 60, pass_at_s: 600 },
    sensor: { min_elev_deg: 15 },
  };
  const withOrigin = (origin: unknown) => ({
    ...baseAirGround(),
    space: { origin, satellites: [satellite] },
  });

  // Missing longitude: the object alone must not count as a usable origin.
  expectIssues(validateRunRequest({ scenario: withOrigin({ lat: 35 }) }), [
    "scenario.space.origin.lon",
  ]);
  expectIssues(validateRunRequest({ scenario: withOrigin({ lon: 45 }) }), [
    "scenario.space.origin.lat",
  ]);
  expectIssues(validateRunRequest({ scenario: withOrigin({}) }), [
    "scenario.space.origin.lat",
    "scenario.space.origin.lon",
  ]);

  // Out of range and non-finite values are refused at the field.
  expectIssues(validateRunRequest({ scenario: withOrigin({ lat: 91, lon: 45 }) }), [
    "scenario.space.origin.lat",
  ]);
  expectIssues(validateRunRequest({ scenario: withOrigin({ lat: 35, lon: -181 }) }), [
    "scenario.space.origin.lon",
  ]);
  expectIssues(validateRunRequest({ scenario: withOrigin({ lat: "35", lon: 45 }) }), [
    "scenario.space.origin.lat",
  ]);

  // A valid origin still validates, in either satellite shape.
  for (const scenario of [
    withOrigin({ lat: 35, lon: 45 }),
    { ...baseAirGround(), satellites: [satellite], space: { origin: { lat: -12.5, lon: 130.8 } } },
  ]) {
    const result = validateRunRequest({ scenario });
    assert.equal(result.ok, true, JSON.stringify((result as any).issues));
  }
});

test("an origin without satellites is still allowed", () => {
  const scenario = { ...baseAirGround(), space: { origin: { lat: 35, lon: 45 } } };
  const result = validateRunRequest({ scenario, seed: 7 });
  assert.equal(result.ok, true, JSON.stringify((result as any).issues));
});

test("the empty-space starter payload validates", () => {
  const payload = {
    domain: "space",
    name: "Empty Space",
    dt: 10,
    end_time: 7200,
    settings: { conjunction_km: 10, collision_km: 0.1, debris_per_object: 8, avoid_km: 2, avoid_dv_kms: 0.001 },
    objects: [
      {
        name: "Sat-1",
        side: "blue",
        orbit: { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 },
        dv_kms: 0.5,
        payload: { type: "isr", min_elev_deg: 15 },
        sensors: [{ kind: "space", range_km: 600, sigma_km: 0.05, p_detect: 0.95 }],
      },
    ],
    stations: [],
    targets: [],
  };
  const result = validateRunRequest({ scenario: payload, seed: 1 });
  assert.equal(result.ok, true, JSON.stringify((result as any).issues));
});

test("the schema version is carried through and enforced", () => {
  assert.equal(SCENARIO_SCHEMA_VERSION, 1);
  const current = { ...baseAirGround(), schema_version: 1 };
  assert.equal(validateRunRequest({ scenario: current }).ok, true);

  const future = { ...baseAirGround(), schema_version: 2 };
  expectIssues(validateRunRequest({ scenario: future }), ["scenario.schema_version"]);
});

// ---- plug-in allow-list ------------------------------------------------------

test("only bundled plug-ins are accepted, by id or by bundled path", () => {
  const escort = BUNDLED_PLUGINS[0];
  assert.equal(escort.id, "escort_mission");

  for (const ref of [escort.id, escort.ref]) {
    const scenario = { ...baseAirGround(), plugins: [ref] };
    const result = validateRunRequest({ scenario });
    assert.equal(result.ok, true, `${ref} should be accepted`);
    // Whatever form arrived, the engine only ever sees the canonical path.
    assert.deepEqual(scenario.plugins, [escort.ref]);
  }
});

test("arbitrary plug-in references are refused", () => {
  const attacks = [
    "/etc/passwd",
    "../../../../tmp/evil.py",
    "./evil.py",
    "evil",
    "minisim_pkg.plugins.escort",
    "..\\plugins\\escort.py",
    "escort_mission/../../x.py",
  ];
  for (const attack of attacks) {
    const scenario = { ...baseAirGround(), plugins: [attack] };
    const issues = expectIssues(validateRunRequest({ scenario }), ["scenario.plugins[0]"]);
    assert.equal(issues[0].code, "unknown_plugin", attack);
  }
});

test("plugins must be strings and are capped in number", () => {
  const notString = { ...baseAirGround(), plugins: [{ id: "escort_mission" }] };
  expectIssues(validateRunRequest({ scenario: notString }), ["scenario.plugins[0]"]);

  const tooMany = {
    ...baseAirGround(),
    plugins: Array.from({ length: LIMITS.maxPlugins + 1 }, () => "escort_mission"),
  };
  expectIssues(validateRunRequest({ scenario: tooMany }), ["scenario.plugins"]);
});

test("a plug-in behaviour needs its plug-in", () => {
  const withoutPlugin = baseAirGround();
  withoutPlugin.platforms[0].behaviors = ["engage", { name: "escort", target: "Owl", radius: 12 }];
  const issues = expectIssues(validateRunRequest({ scenario: withoutPlugin }), [
    "scenario.platforms[0].behaviors[1]",
  ]);
  assert.equal(issues[0].code, "unknown_behavior");
  assert.match(issues[0].message, /escort_mission/);

  const withPlugin = baseAirGround();
  withPlugin.plugins = ["escort_mission"];
  withPlugin.platforms[0].behaviors = ["engage", { name: "escort", target: "Owl", radius: 12 }];
  assert.equal(validateRunRequest({ scenario: withPlugin }).ok, true);
});

test("a plug-in output type needs its plug-in", () => {
  const withoutPlugin = { ...baseAirGround(), outputs: [{ type: "kill_log", target: "kills.txt" }] };
  expectIssues(validateRunRequest({ scenario: withoutPlugin }), ["scenario.outputs[0].type"]);

  const withPlugin = {
    ...baseAirGround(),
    plugins: ["escort_mission"],
    outputs: [{ type: "kill_log", target: "kills.txt" }],
  };
  assert.equal(validateRunRequest({ scenario: withPlugin }).ok, true);
});

test("output targets cannot escape the working directory", () => {
  const scenario = {
    ...baseAirGround(),
    plugins: ["escort_mission"],
    outputs: [{ type: "kill_log", target: "../../etc/cron.d/x" }],
  };
  expectIssues(validateRunRequest({ scenario }), ["scenario.outputs[0].target"]);
});

test("space scenarios refuse plug-ins outright", () => {
  const scenario = { ...bundled("orbital_watch"), plugins: ["escort_mission"] };
  expectIssues(validateRunRequest({ scenario }), ["scenario.plugins"]);
});

// ---- timing and work bounds --------------------------------------------------

test("dt and end_time must be finite, positive and bounded", () => {
  expectIssues(validateRunRequest({ scenario: { ...baseAirGround(), dt: 0 } }), ["scenario.dt"]);
  expectIssues(validateRunRequest({ scenario: { ...baseAirGround(), dt: -5 } }), ["scenario.dt"]);
  expectIssues(validateRunRequest({ scenario: { ...baseAirGround(), dt: Infinity } }), ["scenario.dt"]);
  expectIssues(validateRunRequest({ scenario: { ...baseAirGround(), dt: "2" } }), ["scenario.dt"]);

  const noDt = baseAirGround();
  delete noDt.dt;
  expectIssues(validateRunRequest({ scenario: noDt }), ["scenario.dt"]);

  expectIssues(validateRunRequest({ scenario: { ...baseAirGround(), end_time: 0 } }), [
    "scenario.end_time",
  ]);
  expectIssues(
    validateRunRequest({ scenario: { ...baseAirGround(), end_time: LIMITS.maxEndTimeS + 1 } }),
    ["scenario.end_time"],
  );
});

test("a scenario cannot ask for more steps than the limit", () => {
  const scenario = {
    ...baseAirGround(),
    dt: LIMITS.minDtS,
    end_time: LIMITS.minDtS * (LIMITS.maxSteps + 1),
  };
  const issues = expectIssues(validateRunRequest({ scenario }), ["scenario.end_time"]);
  assert.equal(issues[0].code, "too_many_steps");
});

test("the seed must be a non-negative integer", () => {
  for (const seed of [-1, 1.5, "7", Number.NaN]) {
    expectIssues(validateRunRequest({ scenario: baseAirGround(), seed }), ["seed"]);
  }
  assert.equal(validateRunRequest({ scenario: baseAirGround(), seed: 7 }).ok, true);
  assert.equal(validateRunRequest({ scenario: baseAirGround() }).ok, true);
});

// ---- units ------------------------------------------------------------------

test("unit counts, names and references are checked", () => {
  const tooMany = baseAirGround();
  tooMany.platforms = Array.from({ length: LIMITS.maxPlatforms + 1 }, (_, i) => ({
    ...baseAirGround().platforms[0],
    name: `U${i}`,
  }));
  expectIssues(validateRunRequest({ scenario: tooMany }), ["scenario.platforms"]);

  const duplicate = baseAirGround();
  duplicate.platforms = [duplicate.platforms[0], { ...duplicate.platforms[0], pos: [10, 10] }];
  const issues = expectIssues(validateRunRequest({ scenario: duplicate }), [
    "scenario.platforms[1].name",
  ]);
  assert.equal(issues[0].code, "duplicate_name");

  const unknownTemplate = baseAirGround();
  unknownTemplate.platforms[0].template = "nope";
  expectIssues(validateRunRequest({ scenario: unknownTemplate }), [
    "scenario.platforms[0].template",
  ]);

  const badSide = baseAirGround();
  badSide.platforms[0].side = "green";
  expectIssues(validateRunRequest({ scenario: badSide }), ["scenario.platforms[0].side"]);

  const badPos = baseAirGround();
  badPos.platforms[0].pos = [null, 10];
  expectIssues(validateRunRequest({ scenario: badPos }), ["scenario.platforms[0].pos[0]"]);

  const unknownBehavior = baseAirGround();
  unknownBehavior.platforms[0].behaviors = ["teleport"];
  expectIssues(validateRunRequest({ scenario: unknownBehavior }), [
    "scenario.platforms[0].behaviors[0]",
  ]);
});

test("numbers are range-checked instead of reaching the engine", () => {
  const cases: Array<[Record<string, unknown>, string]> = [
    [{ max_speed: -1 }, "scenario.platforms[0].max_speed"],
    [{ max_speed: 1e9 }, "scenario.platforms[0].max_speed"],
    [{ hp: -2 }, "scenario.platforms[0].hp"],
    [{ fuel: Number.POSITIVE_INFINITY }, "scenario.platforms[0].fuel"],
    [{ altitude: "high" }, "scenario.platforms[0].altitude"],
  ];
  for (const [patch, path] of cases) {
    const scenario = baseAirGround();
    Object.assign(scenario.platforms[0], patch);
    expectIssues(validateRunRequest({ scenario }), [path]);
  }
});

test("sensors and weapons are validated inside templates", () => {
  const scenario = baseAirGround();
  scenario.templates = {
    fighter: {
      kind: "fighter",
      domain: "air",
      sensors: [{ name: "radar", range_km: 70, p_detect: 2 }],
      weapons: [{ name: "aam", range_km: 35, pk: 0.5, ammo: 1.5 }],
    },
  };
  expectIssues(validateRunRequest({ scenario }), [
    "scenario.templates.fighter.sensors[0].p_detect",
    "scenario.templates.fighter.weapons[0].ammo",
  ]);
});

test("a weapon needs a positive speed and non-negative motor fields", () => {
  for (const speed_kms of [0, -1]) {
    const scenario = baseAirGround();
    scenario.templates = {
      fighter: { kind: "fighter", domain: "air", weapons: [{ name: "aam", speed_kms }] },
    };
    expectIssues(validateRunRequest({ scenario }), [
      "scenario.templates.fighter.weapons[0].speed_kms",
    ]);
  }

  const negative = baseAirGround();
  negative.templates = {
    fighter: {
      kind: "fighter",
      domain: "air",
      weapons: [{ name: "aam", speed_kms: 1, ttl_s: -1, kill_km: -0.5, min_range_km: -2 }],
    },
  };
  expectIssues(validateRunRequest({ scenario: negative }), [
    "scenario.templates.fighter.weapons[0].ttl_s",
    "scenario.templates.fighter.weapons[0].kill_km",
    "scenario.templates.fighter.weapons[0].min_range_km",
  ]);

  const good = baseAirGround();
  good.templates = {
    fighter: {
      kind: "fighter",
      domain: "air",
      weapons: [{ name: "aam", speed_kms: 0.3, ttl_s: 120, kill_km: 0.25, min_range_km: 1 }],
    },
  };
  const result = validateRunRequest({ scenario: good });
  assert.equal(result.ok, true, JSON.stringify((result as any).issues));
});

test("waypoints and terrain hills are bounded", () => {
  const scenario = baseAirGround();
  scenario.platforms[0].waypoints = Array.from({ length: LIMITS.maxWaypoints + 1 }, () => [1, 1]);
  expectIssues(validateRunRequest({ scenario }), ["scenario.platforms[0].waypoints"]);

  const terrain = baseAirGround();
  terrain.terrain = { hills: [{ x: 1, y: 2, height_km: -3, radius_km: 4 }] };
  expectIssues(validateRunRequest({ scenario: terrain }), ["scenario.terrain.hills[0].height_km"]);
});

// ---- space ------------------------------------------------------------------

test("space objects, sequences and stations are validated", () => {
  const noOrbit = bundled("orbital_watch");
  delete noOrbit.objects[0].orbit;
  expectIssues(validateRunRequest({ scenario: noOrbit }), ["scenario.objects[0].orbit"]);

  const badStep = bundled("orbital_watch");
  badStep.objects.find((o: any) => o.sequence).sequence[0].do = "warp";
  const issues = expectIssues(validateRunRequest({ scenario: badStep }), [
    "scenario.objects[2].sequence[0].do",
  ]);
  assert.equal(issues[0].code, "unknown_value");

  const duplicate = bundled("orbital_watch");
  duplicate.objects[1].name = duplicate.objects[0].name;
  expectIssues(validateRunRequest({ scenario: duplicate }), ["scenario.objects[1].name"]);

  const badStation = bundled("orbital_watch");
  badStation.stations[0].lat = 120;
  expectIssues(validateRunRequest({ scenario: badStation }), ["scenario.stations[0].lat"]);

  const badCatalogue = bundled("orbital_watch");
  badCatalogue.catalogue = "../../../etc/passwd";
  expectIssues(validateRunRequest({ scenario: badCatalogue }), ["scenario.catalogue"]);
});

test("an unknown domain is refused instead of silently running air-ground", () => {
  expectIssues(validateRunRequest({ scenario: { ...baseAirGround(), domain: "space " } }), [
    "scenario.domain",
  ]);
});

test("a body that is not an object is refused", () => {
  for (const body of [null, [], "x", 42]) {
    const result = validateRunRequest(body);
    assert.equal(result.ok, false);
  }
});

// ---- verify-mission ---------------------------------------------------------

test("verify requests accept the scenario form and the legacy orbit form", () => {
  const scenario = bundled("orbital_watch");
  const object = scenario.objects[0].name;
  assert.equal(validateVerifyRequest({ scenario, object }).ok, true);

  const legacy = {
    orbit: { alt_km: 800, inc_deg: 53 },
    sequence: [{ at: 100, do: "hohmann", alt_km: 900 }],
    dv_kms: 0.4,
  };
  assert.equal(validateVerifyRequest(legacy).ok, true);

  const badLegacy = { ...legacy, dv_kms: -1 };
  const result = validateVerifyRequest(badLegacy);
  assert.equal(result.ok, false);
  if (!result.ok) assert.deepEqual(paths(result.issues), ["dv_kms"]);
});

test("verify requests must name an object", () => {
  const result = validateVerifyRequest({ scenario: bundled("orbital_watch") });
  assert.equal(result.ok, false);
  if (!result.ok) assert.ok(paths(result.issues).includes("object"));
});

test("verify requests reject unknown mission steps", () => {
  const result = validateVerifyRequest({
    orbit: { alt_km: 800 },
    sequence: [{ at: 0, do: "teleport" }],
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.ok(paths(result.issues).includes("sequence[0].do"));
});
