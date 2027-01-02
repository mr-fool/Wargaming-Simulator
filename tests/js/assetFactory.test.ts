// Tests for creating an asset from a preset: numbering, domain gating, and the
// spawn geometry the "Spawn dist" control in the top bar depends on.
import test from "node:test";
import assert from "node:assert/strict";

import {
  createAirUnitFromPreset,
  createAssetForPreset,
  createSpaceObjectFromPreset,
  createStationFromPreset,
  spawnPoint,
  spreadOrbit,
  satellitePresetLabel,
} from "../../src/lib/assetFactory.js";
import type { Preset } from "../../src/lib/types.js";

const FIGHTER: Preset = {
  label: "MiG-29",
  type: "air",
  template: { kind: "fighter", domain: "air", max_speed: 0.28, sensors: [{ name: "nose radar", range_km: 70, p_detect: 0.85, scan_s: 4 }] },
  defaults: { speed_kms: 0.28, altitude_km: 9 },
};

const COMBAT_FIGHTER: Preset = {
  ...FIGHTER,
  template: {
    ...FIGHTER.template,
    behaviors: ["engage", "orders", "retreat", "pursue", "hold"],
    weapons: [{
      name: "air missile",
      range_km: 35,
      speed_kms: 1,
      pk: 0.5,
      damage: 1,
      ammo: 4,
      reload_s: 8,
      domains: ["air"],
    }],
  },
};

const SAT: Preset = {
  label: "LEO satellite",
  type: "space",
  template: {
    kind: "sat",
    orbit: { alt_km: 550, inc_deg: 97, raan_deg: 0, u_deg: 0 },
    dv_kms: 0.2,
    sensors: [{ kind: "space", range_km: 600, p_detect: 0.95, scan_s: 5 }],
  },
  defaults: {},
};

const SITE: Preset = {
  label: "Ground radar site",
  type: "space-ground",
  template: { sensors: [{ kind: "optical", range_km: 40000, p_detect: 0.7, scan_s: 10 }] },
  defaults: { lat: 35, lon: -100 },
};

let n = 0;
const newId = (prefix: string) => `${prefix}-${++n}`;

const WORLD = { worldWidth: 300, worldHeight: 200 };

test("a new unit is placed at the requested distance from the battlefield centre", () => {
  const { pos } = spawnPoint({ ...WORLD, spawnDistanceKm: 80, bearingRad: 0 });
  assert.deepEqual(pos, [230, 100]);
  const dist = Math.hypot(pos[0] - 150, pos[1] - 100);
  assert.ok(Math.abs(dist - 80) < 1e-9);
});

test("a new unit faces the battlefield centre", () => {
  // Due east of centre: the centre is to the west, i.e. 180 degrees.
  assert.equal(spawnPoint({ ...WORLD, spawnDistanceKm: 80, bearingRad: 0 }).headingDeg, 180);
  // Above the centre (smaller y): the centre is in the +y direction, which the
  // engine's atan2 convention reports as 90 degrees.
  const north = spawnPoint({ ...WORLD, spawnDistanceKm: 80, bearingRad: -Math.PI / 2 });
  assert.deepEqual(north.pos, [150, 20]);
  assert.equal(Math.round(north.headingDeg), 90);
});

test("the spawn distance is clamped inside the world", () => {
  // The requested distance is retained up to the edge in the chosen direction.
  const far = spawnPoint({ ...WORLD, spawnDistanceKm: 10_000, bearingRad: 0 });
  assert.deepEqual(far.pos, [298, 100]);
  const north = spawnPoint({
    ...WORLD,
    spawnDistanceKm: 10_000,
    bearingRad: -Math.PI / 2,
  });
  assert.deepEqual(north.pos, [150, 2]);

  const negative = spawnPoint({ ...WORLD, spawnDistanceKm: -50, bearingRad: 0 });
  assert.deepEqual(negative.pos, [150, 100]);
});

test("positions stay inside the world for any bearing", () => {
  for (let i = 0; i < 64; i += 1) {
    const bearing = (i / 64) * Math.PI * 2;
    const { pos } = spawnPoint({ ...WORLD, spawnDistanceKm: 80, bearingRad: bearing });
    assert.ok(pos[0] >= 2 && pos[0] <= WORLD.worldWidth - 2, `x=${pos[0]}`);
    assert.ok(pos[1] >= 2 && pos[1] <= WORLD.worldHeight - 2, `y=${pos[1]}`);
  }
});

test("a new air unit takes its defaults and a numbered callsign", () => {
  const unit = createAirUnitFromPreset("mig-29", FIGHTER, {
    existingCount: 2,
    newId,
    ...WORLD,
    spawnDistanceKm: 80,
    bearingRad: 0,
  });
  assert.equal(unit.name, "mig-29-3");
  assert.equal(unit.side, "blue");
  assert.equal(unit.altitude_km, 9);
  assert.equal(unit.speed_kms, 0.28);
  assert.equal(unit.template.kind, "fighter");
});

test("casual scratch fighters spawn on opposite flanks and converge on the center", () => {
  const blue = createAirUnitFromPreset("mig-29", COMBAT_FIGHTER, {
    existingCount: 0,
    newId,
    ...WORLD,
    spawnDistanceKm: 130,
    side: "blue",
    casualAutoEngage: true,
  });
  const red = createAirUnitFromPreset("mig-29", COMBAT_FIGHTER, {
    existingCount: 1,
    newId,
    ...WORLD,
    spawnDistanceKm: 130,
    side: "red",
    casualAutoEngage: true,
  });

  assert.equal(blue.side, "blue");
  assert.deepEqual(blue.pos, [20, 100]);
  assert.equal(blue.heading_deg, 0);
  assert.equal(red.side, "red");
  assert.deepEqual(red.pos, [280, 100]);
  assert.equal(red.heading_deg, 180);
  assert.deepEqual(blue.waypoints, [[150, 100]]);
  assert.deepEqual(blue.template.behaviors, [
    "engage",
    "orders",
    "retreat",
    "pursue",
    "patrol",
    "hold",
  ]);
  assert.deepEqual(COMBAT_FIGHTER.template.behaviors, [
    "engage",
    "orders",
    "retreat",
    "pursue",
    "hold",
  ]);
});

test("casual defaults preserve a preset's explicit route and AI behavior list", () => {
  const customWeapon = {
    name: "custom",
    range_km: 12,
    speed_kms: 1,
    pk: 0.5,
    damage: 1,
    ammo: 2,
    reload_s: 4,
    domains: ["air"],
  };
  const customSensor = {
    name: "custom sensor",
    range_km: 23,
    p_detect: 0.7,
    scan_s: 5,
  };
  const preset: Preset = {
    ...FIGHTER,
    template: {
      ...FIGHTER.template,
      waypoints: [[30, 40]],
      behaviors: ["engage", "hold"],
      weapons: [customWeapon],
      sensors: [customSensor],
    },
  };
  const unit = createAirUnitFromPreset("custom", preset, {
    existingCount: 0,
    newId,
    ...WORLD,
    spawnDistanceKm: 130,
    casualAutoEngage: true,
  });

  assert.equal(unit.waypoints, undefined);
  assert.deepEqual(unit.template.waypoints, [[30, 40]]);
  assert.deepEqual(unit.template.behaviors, ["engage", "hold"]);
  assert.deepEqual(unit.template.weapons, [customWeapon]);
  assert.deepEqual(unit.template.sensors, [customSensor]);
});

test("editing a new unit's template does not mutate the preset", () => {
  const unit = createAirUnitFromPreset("mig-29", FIGHTER, {
    existingCount: 0,
    newId,
    ...WORLD,
    spawnDistanceKm: 80,
    bearingRad: 0,
  });
  (unit.template as Record<string, unknown>).kind = "changed";
  (unit.template.sensors as Record<string, unknown>[])[0].name = "changed";
  assert.equal(FIGHTER.template.kind, "fighter");
  assert.equal(FIGHTER.template.sensors?.[0].name, "nose radar");
});

test("a new satellite takes the preset orbit and a numbered name", () => {
  const obj = createSpaceObjectFromPreset("leo-sat", SAT, { existingCount: 0, newId });
  assert.equal(obj.name, "Sat-1");
  assert.equal(obj.presetKey, "leo-sat");
  assert.equal(satellitePresetLabel(obj.presetKey, SAT), "leo-sat · LEO satellite");
  assert.deepEqual(obj.orbit, { alt_km: 550, inc_deg: 97, raan_deg: 0, u_deg: 0 });
  assert.equal(obj.dv_kms, 0.2);
  assert.equal(obj.avoid, false);
  assert.equal(obj.signature, 1);
  assert.deepEqual(obj.sequence, []);
  assert.equal(obj.sensors.length, 1);
});

test("satellites added from one preset get different planes and phases", () => {
  const orbits = [0, 1, 2, 3].map(
    (i) => createSpaceObjectFromPreset("leo-sat", SAT, { existingCount: i, newId }).orbit,
  );
  const keys = orbits.map((o) => `${o.raan_deg}/${o.u_deg}`);
  assert.equal(new Set(keys).size, 4, `orbits must differ, got ${keys.join(", ")}`);
  assert.deepEqual(orbits[0], SAT.template.orbit, "the first keeps the preset orbit");
  for (const o of orbits) {
    assert.equal(o.alt_km, 550);
    assert.equal(o.inc_deg, 97);
    assert.ok((o.raan_deg as number) >= 0 && (o.raan_deg as number) < 360);
    assert.ok((o.u_deg as number) >= 0 && (o.u_deg as number) < 360);
  }
});

test("spreadOrbit is deterministic and leaves index 0 alone", () => {
  const orbit = { alt_km: 700, inc_deg: 60, raan_deg: 10, u_deg: 20 };
  assert.deepEqual(spreadOrbit(orbit, 0), orbit);
  assert.deepEqual(spreadOrbit(orbit, 3), spreadOrbit(orbit, 3));
  assert.notDeepEqual(spreadOrbit(orbit, 3), orbit);
  const wrapped = spreadOrbit({ alt_km: 700, raan_deg: 350, u_deg: 0 }, 2);
  assert.ok((wrapped.raan_deg as number) < 360);
});

test("a preset without orbit defaults to an 800 km LEO", () => {
  const bare: Preset = { label: "bare", type: "space", template: {}, defaults: {} };
  const obj = createSpaceObjectFromPreset("bare", bare, { existingCount: 0, newId });
  assert.deepEqual(obj.orbit, { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 });
  assert.equal(obj.dv_kms, 0.1);
});

test("a new station takes the preset coordinates", () => {
  const stn = createStationFromPreset("ground-radar-site", SITE, { existingCount: 1, newId });
  assert.equal(stn.name, "Site-2");
  assert.equal(stn.lat, 35);
  assert.equal(stn.lon, -100);
  assert.equal(stn.sensors.length, 1);
});

test("the space editor only creates space assets", () => {
  const base = {
    presetKey: "p",
    airUnitCount: 0,
    spaceObjectCount: 0,
    stationCount: 0,
    ...WORLD,
    spawnDistanceKm: 80,
    newId,
  };
  assert.equal(
    createAssetForPreset({ ...base, domain: "space", presetKey: "leo-sat", preset: SAT }).kind,
    "space-object",
  );
  assert.equal(
    createAssetForPreset({ ...base, domain: "space", presetKey: "site", preset: SITE }).kind,
    "station",
  );
  assert.equal(
    createAssetForPreset({ ...base, domain: "space", presetKey: "mig-29", preset: FIGHTER }).kind,
    "none",
  );
});

test("the air-ground editor only creates air/ground units", () => {
  const base = {
    airUnitCount: 0,
    spaceObjectCount: 0,
    stationCount: 0,
    ...WORLD,
    spawnDistanceKm: 80,
    newId,
  };
  assert.equal(
    createAssetForPreset({ ...base, domain: "air-ground", presetKey: "mig-29", preset: FIGHTER })
      .kind,
    "air-unit",
  );
  assert.equal(
    createAssetForPreset({ ...base, domain: "air-ground", presetKey: "leo-sat", preset: SAT }).kind,
    "none",
  );
  assert.equal(
    createAssetForPreset({ ...base, domain: "air-ground", presetKey: "site", preset: SITE }).kind,
    "none",
  );
});
