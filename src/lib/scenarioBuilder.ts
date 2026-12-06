"use client";
import {
  useStore,
  type AirUnitEntry,
  type SpaceObjectEntry,
  type SpaceStationEntry,
} from "./store";

// Turn the editor state back into a minisim scenario dict for /run and
// /verify-mission.
//
// Rule: start from the scenario file exactly as it was loaded (`base`) and
// overwrite only what the editor manages. Everything the editor doesn't show
// — terrain, plugins, overhead satellites, constellations, targets, settings,
// catalogue links, per-unit behaviors — goes back to the engine untouched.

function clone<T>(v: T): T {
  return v === undefined ? v : JSON.parse(JSON.stringify(v));
}

const DEFAULT_SPACE_SETTINGS = {
  conjunction_km: 10,
  collision_km: 0.1,
  debris_per_object: 8,
  avoid_km: 2,
  avoid_dv_kms: 0.001,
};

/** Default time a battle satellite passes overhead: 5 min, 10 min, 15 min, ... */
export const defaultPassTime = (index: number) => 300 * (index + 1);

/**
 * Satellites in an air/ground battle use minisim's "overhead" model: each one
 * is put on an orbit that passes over the centre of the map at `pass_at_s`
 * (see minisim_pkg/minisim/overhead.py). While it is high enough above an
 * enemy unit it can detect it, and the track goes to every friendly unit
 * with comms.
 */
function overheadSatellite(o: SpaceObjectEntry, index: number): Record<string, unknown> {
  const orbit = o.orbit;
  const firstSensor = (o.sensors?.[0] ?? {}) as Record<string, unknown>;
  const spec = (o.spec?.sensor ?? {}) as Record<string, unknown>;
  return {
    name: o.name,
    side: o.side,
    orbit:
      orbit.alt_km !== undefined
        ? {
            alt_km: orbit.alt_km,
            inc_deg: orbit.inc_deg ?? 0,
            pass_at_s: typeof orbit.pass_at_s === "number" ? orbit.pass_at_s : defaultPassTime(index),
          }
        : clone(orbit), // TLE / elements: used as given
    sensor: {
      min_elev_deg: o.payload?.min_elev_deg ?? 30,
      domains: ["ground"],
      p_detect: (firstSensor.p_detect as number | undefined) ?? 0.8,
      scan_s: 10,
      ...spec,
    },
  };
}

export function buildAirGroundScenario(opts: {
  name: string;
  width: number;
  height: number;
  end_time: number;
  dt: number;
  units: AirUnitEntry[];
  satellites?: SpaceObjectEntry[];
  base?: Record<string, unknown> | null;
}): Record<string, unknown> {
  const { name, width, height, end_time, dt, units } = opts;
  const base = clone(opts.base ?? {}) as Record<string, unknown>;
  delete base.templates;
  delete base.platforms;
  delete base.domain;

  // Each unit gets its OWN template (keyed by unit id) so per-unit edits to
  // sensors, weapons, HP, comms, behaviors etc. all reach the engine.
  const templates: Record<string, Record<string, unknown>> = {};
  const platforms = units.map((u) => {
    const tplKey = `${u.presetKey}__${u.id}`;
    const tpl = clone(u.template) as Record<string, unknown>;
    if (u.speed_kms !== undefined) tpl.max_speed = u.speed_kms;
    if (u.altitude_km !== undefined) tpl.altitude = u.altitude_km;
    templates[tplKey] = tpl;

    const spec: Record<string, unknown> = {
      template: tplKey,
      name: u.name,
      side: u.side,
      pos: [u.pos[0], u.pos[1]],
      heading: u.heading_deg,
    };
    if (u.altitude_km !== undefined) spec.altitude = u.altitude_km;
    if (u.waypoints && u.waypoints.length) spec.waypoints = clone(u.waypoints);
    return spec;
  });

  // Satellites added in the Space tab fly over the battle, alongside any the
  // scenario file already has (overwatch's "Argus", for example).
  const sats = opts.satellites ?? [];
  if (sats.length) {
    const fileSpace = (base.space ?? {}) as { origin?: unknown; satellites?: unknown[] };
    base.space = {
      ...fileSpace,
      origin: fileSpace.origin ?? { lat: 35, lon: 45 },
      satellites: [...(fileSpace.satellites ?? []), ...sats.map(overheadSatellite)],
    };
  }

  return {
    ...base,
    name,
    world: { ...((base.world as Record<string, unknown>) ?? {}), width, height },
    dt,
    end_time,
    templates,
    platforms,
  };
}

export function spaceObjectSpec(o: SpaceObjectEntry): Record<string, unknown> {
  const out = clone(o.spec ?? {}) as Record<string, unknown>;
  if (o.from_catalogue) out.from_catalogue = o.from_catalogue;
  out.name = o.name;
  out.side = o.side;
  out.orbit = clone(o.orbit);
  if (o.kind) out.kind = o.kind;
  const set = (key: string, v: unknown) => {
    if (v === undefined || v === null || (Array.isArray(v) && v.length === 0)) delete out[key];
    else out[key] = clone(v);
  };
  set("dv_kms", o.dv_kms);
  set("avoid", o.avoid);
  set("signature", o.signature);
  set("payload", o.payload);
  set("sensors", o.sensors);
  set("sequence", o.sequence);
  return out;
}

export function buildSpaceScenario(opts: {
  name: string;
  end_time: number;
  dt: number;
  objects: SpaceObjectEntry[];
  stations: SpaceStationEntry[];
  base?: Record<string, unknown> | null;
}): Record<string, unknown> {
  const { name, end_time, dt, objects, stations } = opts;
  const base = clone(opts.base ?? {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {
    ...base,
    domain: "space",
    name,
    dt,
    end_time,
    settings: base.settings ?? DEFAULT_SPACE_SETTINGS,
    targets: base.targets ?? [],
    objects: objects.map(spaceObjectSpec),
    stations: stations.map((s) => ({
      ...(clone(s.spec ?? {}) as Record<string, unknown>),
      name: s.name,
      side: s.side,
      lat: s.lat,
      lon: s.lon,
      sensors: clone(s.sensors),
    })),
  };
  if (objects.some((o) => o.from_catalogue) && !out.catalogue) out.catalogue = "catalogue.json";
  return out;
}

/** The space part of the editor state as a space scenario (used by Verify Mission). */
export function buildCurrentSpaceScenario(): Record<string, unknown> {
  const s = useStore.getState();
  return buildSpaceScenario({
    name: s.scenarioTitle || s.scenarioName,
    end_time: s.domain === "space" ? s.end_time : 7200,
    dt: s.domain === "space" ? s.dt : 10,
    objects: s.spaceObjects,
    stations: s.spaceStations,
    base: s.baseScenario?.domain === "space" ? s.baseScenario : null,
  });
}

/**
 * The scenario as it stands in the editor right now.
 *
 * What gets simulated depends on what has been added, not on which tab is
 * open: if there are any aircraft or ground units, it is a battle, and any
 * satellites fly over it. With only satellites and stations, it is a space
 * scenario.
 */
export function buildCurrentScenario(): Record<string, unknown> {
  const s = useStore.getState();
  const battle =
    s.airUnits.length > 0 ||
    (s.spaceObjects.length === 0 && s.spaceStations.length === 0 && s.domain === "air-ground");
  if (!battle) return buildCurrentSpaceScenario();
  return buildAirGroundScenario({
    name: s.scenarioTitle || s.scenarioName,
    width: s.worldWidth,
    height: s.worldHeight,
    end_time: s.domain === "space" ? 3600 : s.end_time,
    dt: s.domain === "space" ? 2 : s.dt,
    units: s.airUnits,
    satellites: s.spaceObjects,
    base: s.baseScenario?.domain === "space" ? null : s.baseScenario,
  });
}
