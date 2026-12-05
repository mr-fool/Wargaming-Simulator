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

export function buildAirGroundScenario(opts: {
  name: string;
  width: number;
  height: number;
  end_time: number;
  dt: number;
  units: AirUnitEntry[];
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

/** The scenario as it stands in the editor right now. */
export function buildCurrentScenario(): Record<string, unknown> {
  const s = useStore.getState();
  return s.domain === "space"
    ? buildSpaceScenario({
        name: s.scenarioTitle || s.scenarioName,
        end_time: s.end_time,
        dt: s.dt,
        objects: s.spaceObjects,
        stations: s.spaceStations,
        base: s.baseScenario,
      })
    : buildAirGroundScenario({
        name: s.scenarioTitle || s.scenarioName,
        width: s.worldWidth,
        height: s.worldHeight,
        end_time: s.end_time,
        dt: s.dt,
        units: s.airUnits,
        base: s.baseScenario,
      });
}
