import {
  useStore,
  type AirUnitEntry,
  type SpaceObjectEntry,
  type SpaceOrbit,
  type SpaceStationEntry,
} from "@/lib/store";

const EARTH_RADIUS_KM = 6378.137;

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

/**
 * Default overhead pass time for a satellite at a given index.
 * Exported because Editor.tsx uses it when adding/verifying satellites.
 */
export function defaultPassTime(index: number): number {
  return 300 + index * 240;
}

/**
 * Convert a space-editor orbit into a format the air-ground overhead loader
 * understands. Supports alt_km, a_km, and tle; returns null for intercept /
 * rendezvous / malformed orbits so Python doesn't throw KeyError: 'a_km'.
 */
function overheadOrbit(
  orbit: SpaceOrbit | Record<string, unknown> | undefined,
  index: number,
): Record<string, unknown> | null {
  if (!orbit || typeof orbit !== "object") return null;

  const o = orbit as Record<string, unknown>;

  if (typeof o.alt_km === "number" && Number.isFinite(o.alt_km)) {
    return {
      alt_km: o.alt_km,
      inc_deg: typeof o.inc_deg === "number" ? o.inc_deg : 0,
      pass_at_s:
        typeof o.pass_at_s === "number" ? o.pass_at_s : defaultPassTime(index),
    };
  }

  if (typeof o.a_km === "number" && Number.isFinite(o.a_km)) {
    return {
      alt_km: Math.max(0, o.a_km - EARTH_RADIUS_KM),
      inc_deg: typeof o.inc_deg === "number" ? o.inc_deg : 0,
      pass_at_s:
        typeof o.pass_at_s === "number" ? o.pass_at_s : defaultPassTime(index),
    };
  }

  if (o.tle !== undefined) {
    return {
      tle: clone(o.tle),
      inc_deg: typeof o.inc_deg === "number" ? o.inc_deg : 0,
      pass_at_s:
        typeof o.pass_at_s === "number" ? o.pass_at_s : defaultPassTime(index),
    };
  }

  // intercept / rendezvous / unsupported orbit — skip in air-ground overheads
  return null;
}

function overheadSatellite(
  obj: SpaceObjectEntry,
  index: number,
): Record<string, unknown> | null {
  const orbit = overheadOrbit(obj.orbit, index);
  if (!orbit) return null;

  const firstSensor = (obj.sensors?.[0] ?? {}) as Record<string, unknown>;
  const specSensor = (obj.spec?.sensor ?? {}) as Record<string, unknown>;

  return {
    name: obj.name,
    side: obj.side,
    orbit,
    sensor: {
      min_elev_deg: obj.payload?.min_elev_deg ?? 30,
      domains: ["ground"],
      p_detect:
        typeof firstSensor.p_detect === "number" ? firstSensor.p_detect : 0.8,
      scan_s:
        typeof firstSensor.scan_s === "number" ? firstSensor.scan_s : 10,
      ...specSensor,
    },
  };
}

/**
 * Normalize an orbit for the space engine. Supports intercept, alt_km, a_km,
 * or TLE, falling back to a safe 800 km LEO circular orbit.
 */
function spaceOrbit(
  orbit: SpaceOrbit | Record<string, unknown> | undefined,
): Record<string, unknown> {
  const o = (orbit ?? {}) as Record<string, unknown>;

  if (o.intercept && typeof o.intercept === "object") {
    return {
      intercept: clone(o.intercept),
      inc_deg: typeof o.inc_deg === "number" ? o.inc_deg : 0,
      raan_deg: typeof o.raan_deg === "number" ? o.raan_deg : 0,
      u_deg: typeof o.u_deg === "number" ? o.u_deg : 0,
    };
  }

  if (typeof o.alt_km === "number" && Number.isFinite(o.alt_km)) {
    return {
      alt_km: o.alt_km,
      inc_deg: typeof o.inc_deg === "number" ? o.inc_deg : 0,
      raan_deg: typeof o.raan_deg === "number" ? o.raan_deg : 0,
      u_deg: typeof o.u_deg === "number" ? o.u_deg : 0,
    };
  }

  if (typeof o.a_km === "number" && Number.isFinite(o.a_km)) {
    return {
      a_km: o.a_km,
      inc_deg: typeof o.inc_deg === "number" ? o.inc_deg : 0,
      raan_deg: typeof o.raan_deg === "number" ? o.raan_deg : 0,
      u_deg: typeof o.u_deg === "number" ? o.u_deg : 0,
    };
  }

  if (o.tle !== undefined) {
    return {
      tle: clone(o.tle),
      inc_deg: typeof o.inc_deg === "number" ? o.inc_deg : 0,
      raan_deg: typeof o.raan_deg === "number" ? o.raan_deg : 0,
      u_deg: typeof o.u_deg === "number" ? o.u_deg : 0,
    };
  }

  return { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 };
}

/**
 * Build a space-domain scenario. Exported for Editor.tsx verify-mission /
 * space editing paths.
 */
export function buildCurrentSpaceScenario(): Record<string, unknown> {
  const state = useStore.getState();
  const base =
    state.baseScenario &&
    (state.baseScenario as Record<string, unknown>).domain === "space"
      ? clone(state.baseScenario as Record<string, unknown>)
      : {
          domain: "space",
          name: state.scenarioName || "Space Scenario",
          dt: 10,
          end_time: 7200,
          settings: {
            conjunction_km: 10,
            collision_km: 0.1,
            debris_per_object: 8,
            avoid_km: 2,
            avoid_dv_kms: 0.001,
          },
          targets: [],
        };

  const objects = state.spaceObjects.map((obj) => {
    const spec = (obj.spec ?? {}) as Record<string, unknown>;
    const out: Record<string, unknown> = {
      ...spec,
      name: obj.name,
      side: obj.side,
      kind: obj.kind ?? spec.kind ?? "satellite",
      orbit: spaceOrbit(obj.orbit),
      dv_kms: obj.dv_kms ?? spec.dv_kms ?? 0.1,
      avoid: obj.avoid ?? spec.avoid ?? false,
      signature: obj.signature ?? spec.signature ?? 1.0,
      payload: obj.payload ?? spec.payload ?? null,
      sequence: clone(obj.sequence ?? []),
      sensors: clone(obj.sensors ?? []),
    };

    if (obj.from_catalogue) {
      out.from_catalogue = obj.from_catalogue;
    } else {
      delete out.from_catalogue;
    }

    return out;
  });

  const stations = state.spaceStations.map((st: SpaceStationEntry) => {
    const spec = (st.spec ?? {}) as Record<string, unknown>;
    return {
      ...spec,
      name: st.name,
      side: st.side,
      lat: st.lat,
      lon: st.lon,
      sensors: clone(st.sensors ?? []),
    };
  });

  const baseDt =
    typeof base.dt === "number"
      ? base.dt
      : typeof (state as Record<string, unknown>).dt === "number"
        ? ((state as unknown as { dt: number }).dt)
        : 10;
  const baseEnd =
    typeof base.end_time === "number"
      ? base.end_time
      : typeof (state as Record<string, unknown>).end_time === "number"
        ? ((state as unknown as { end_time: number }).end_time)
        : 7200;

  return {
    ...base,
    domain: "space",
    name:
      state.scenarioName ||
      (base.name as string) ||
      "Space Scenario",
    dt: baseDt,
    end_time: baseEnd,
    objects,
    stations,
  };
}

function buildAirGroundScenario(): Record<string, unknown> {
  const state = useStore.getState();

  const baseIsAirGround =
    state.baseScenario &&
    (state.baseScenario as Record<string, unknown>).domain !== "space";

  const base: Record<string, unknown> = baseIsAirGround
    ? clone(state.baseScenario as Record<string, unknown>)
    : {
        domain: "air-ground",
        name: state.scenarioName || "Air/Ground Scenario",
        dt: 2,
        end_time: 3600,
        world: { width: 300, height: 200 },
        templates: {},
        platforms: [],
        satellites: [],
        stations: [],
      };

  const templates: Record<string, Record<string, unknown>> = {
    ...((base.templates as Record<string, Record<string, unknown>>) ?? {}),
  };

  const usedKeys = new Set<string>();
  const platforms = state.airUnits.map((u: AirUnitEntry) => {
    let tplKey = u.presetKey || "unit";
    const existing = templates[tplKey];

    if (
      existing &&
      usedKeys.has(tplKey) &&
      JSON.stringify(existing) !== JSON.stringify(u.template)
    ) {
      let suffix = 2;
      while (templates[`${tplKey}-${suffix}`]) suffix++;
      tplKey = `${tplKey}-${suffix}`;
    }

    usedKeys.add(tplKey);
    templates[tplKey] = clone(u.template);

    const platform: Record<string, unknown> = {
      name: u.name,
      side: u.side,
      template: tplKey,
      pos: [u.pos[0], u.pos[1]],
    };

    if (u.altitude_km !== undefined) platform.altitude = u.altitude_km;
    if (u.heading_deg !== undefined) platform.heading = u.heading_deg;
    if (u.speed_kms !== undefined) platform.speed = u.speed_kms;
    if (u.waypoints !== undefined) platform.waypoints = clone(u.waypoints);

    return platform;
  });

  let satellites: Record<string, unknown>[];

  if (state.spaceObjects.length > 0) {
    satellites = state.spaceObjects
      .map((obj, idx) => overheadSatellite(obj, idx))
      .filter((s): s is Record<string, unknown> => s !== null);
  } else if (Array.isArray(base.satellites)) {
    satellites = clone(base.satellites as Record<string, unknown>[]);
  } else {
    satellites = [];
  }

  const stations = state.spaceStations.map((st) => {
    const spec = (st.spec ?? {}) as Record<string, unknown>;
    return {
      ...spec,
      name: st.name,
      side: st.side,
      lat: st.lat,
      lon: st.lon,
      sensors: clone(st.sensors ?? []),
    };
  });

  const baseWorld = (base.world as Record<string, unknown>) ?? {};
  const stateAny = state as unknown as Record<string, unknown>;

  const width =
    typeof stateAny.worldWidth === "number"
      ? (stateAny.worldWidth as number)
      : typeof baseWorld.width === "number"
        ? (baseWorld.width as number)
        : 300;

  const height =
    typeof stateAny.worldHeight === "number"
      ? (stateAny.worldHeight as number)
      : typeof baseWorld.height === "number"
        ? (baseWorld.height as number)
        : 200;

  const baseDt =
    typeof base.dt === "number"
      ? base.dt
      : typeof stateAny.dt === "number"
        ? (stateAny.dt as number)
        : 2;

  const baseEnd =
    typeof base.end_time === "number"
      ? base.end_time
      : typeof stateAny.end_time === "number"
        ? (stateAny.end_time as number)
        : 3600;

  return {
    ...base,
    domain: "air-ground",
    name:
      state.scenarioName ||
      (base.name as string) ||
      "Air/Ground Scenario",
    dt: baseDt,
    end_time: baseEnd,
    world: {
      ...baseWorld,
      width,
      height,
    },
    templates,
    platforms,
    satellites,
    stations,
  };
}

export function buildCurrentScenario(): Record<string, unknown> {
  const state = useStore.getState();
  if (state.domain === "space") {
    return buildCurrentSpaceScenario();
  }
  return buildAirGroundScenario();
}