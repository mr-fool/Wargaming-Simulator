import {
  useStore,
  type AirUnitEntry,
  type SpaceObjectEntry,
  type SpaceOrbit,
  type SpaceStationEntry,
} from "@/lib/store";
import type { Preset } from "@/lib/types";

const EARTH_RADIUS_KM = 6378.137;

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

/**
 * Where the battle map sits on the Earth for the overhead satellite model.
 * A loaded scenario's `space.origin` wins; this is the same default the
 * bundled `overwatch` scenario uses.
 */
export const OVERHEAD_ORIGIN = { lat: 35, lon: 45 };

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
    // An element set stays an element set: e, argp and mean anomaly all reach
    // Python, so an eccentric orbit does not silently become a circle.
    return {
      a_km: o.a_km,
      e: typeof o.e === "number" && Number.isFinite(o.e) ? o.e : 0,
      inc_deg: typeof o.inc_deg === "number" ? o.inc_deg : 0,
      raan_deg: typeof o.raan_deg === "number" ? o.raan_deg : 0,
      argp_deg: typeof o.argp_deg === "number" ? o.argp_deg : 0,
      m_deg:
        typeof o.m_deg === "number"
          ? o.m_deg
          : typeof o.u_deg === "number"
            ? o.u_deg
            : 0,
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

  const baseDt = typeof base.dt === "number" ? base.dt : state.dt;
  const baseEnd =
    typeof base.end_time === "number" ? base.end_time : state.end_time;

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

// ---------------------------------------------------------------------------
// Air / ground template backfill
// ---------------------------------------------------------------------------

interface BackfilledAirUnit {
  tpl: Record<string, unknown>;
  domain: string;
  kind: string;
  icon: string;
  comms_km: number;
  mobile: boolean;
  speed: number | undefined;
}

/**
 * Normalize an editor air/ground unit into the field set Python expects.
 *
 * Why this exists: the Python air-ground engine needs `max_speed` on the
 * template to move an aircraft, and `domain` + `mobile` to decide movement /
 * sensor behaviour. Preset speeds live in `preset.defaults.speed_kms`, and a
 * future LLM-compiled unit may omit fields entirely. Doing the backfill here
 * (the last deterministic choke point before Python) keeps runs working even
 * when the editor state is incomplete.
 */
function backfillAirTemplate(
  u: AirUnitEntry,
  presets: Record<string, Preset> | null,
): BackfilledAirUnit {
  const preset = presets?.[u.presetKey];
  const tpl = clone(u.template) as Record<string, unknown>;

  const kind =
    (typeof tpl.kind === "string" ? tpl.kind : undefined) ??
    (typeof preset?.type === "string" ? preset.type : undefined) ??
    "fighter";

  const domain =
    (typeof tpl.domain === "string" ? tpl.domain : undefined) ??
    (preset?.type === "ground" ? "ground" : undefined) ??
    (preset?.type === "air" ? "air" : undefined) ??
    (kind === "radar" || kind === "launcher" ? "ground" : "air");

  const icon =
    (typeof tpl.icon === "string" ? tpl.icon : undefined) ?? kind;

  const comms_km =
    (typeof tpl.comms_km === "number" ? tpl.comms_km : undefined) ?? 150;

  const mobile =
    (typeof tpl.mobile === "boolean" ? tpl.mobile : undefined) ??
    (domain === "air");

  const speed =
    u.speed_kms ??
    (typeof tpl.max_speed === "number" ? tpl.max_speed : undefined) ??
    (typeof tpl.speed === "number" ? tpl.speed : undefined) ??
    (preset?.defaults?.speed_kms ?? undefined);

  // Backfill the template so Python sees movement fields regardless of how
  // the unit was created (preset, loaded file, or future LLM compile).
  // The inspector's unit-level speed is authoritative over the preset max.
  if (typeof u.speed_kms === "number" && typeof speed === "number") {
    tpl.max_speed = speed;
  } else if (typeof tpl.max_speed !== "number" && typeof speed === "number") {
    tpl.max_speed = speed;
  }
  if (typeof u.speed_kms === "number" && typeof speed === "number") {
    tpl.speed = speed;
  } else if (typeof tpl.speed !== "number" && typeof speed === "number") {
    tpl.speed = speed;
  }
  if (tpl.domain === undefined) tpl.domain = domain;
  if (tpl.mobile === undefined) tpl.mobile = mobile;
  if (tpl.kind === undefined) tpl.kind = kind;
  if (tpl.icon === undefined) tpl.icon = icon;
  if (tpl.comms_km === undefined) tpl.comms_km = comms_km;

  return { tpl, domain, kind, icon, comms_km, mobile, speed };
}

function buildAirGroundScenario(): Record<string, unknown> {
  const state = useStore.getState();
  const presets = state.presets;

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
        stations: [],
      };

  const templates: Record<string, Record<string, unknown>> = {
    ...((base.templates as Record<string, Record<string, unknown>>) ?? {}),
  };

  /** A key whose template is byte-identical to `tpl`, if one exists. */
  const keyForTemplate = (tpl: Record<string, unknown>): string | undefined => {
    const wanted = JSON.stringify(tpl);
    return Object.keys(templates).find(
      (key) => JSON.stringify(templates[key]) === wanted,
    );
  };

  const platforms = state.airUnits.map((u: AirUnitEntry) => {
    const { tpl: tplObj, domain, kind, icon, comms_km, mobile, speed } =
      backfillAirTemplate(u, presets);
    const preferred = u.presetKey || "unit";

    // Reuse any template that already holds this exact content - the unit's
    // own key or a copy an earlier unit created - so identical units share
    // one template and the payload does not grow with every duplicate.
    let tplKey = keyForTemplate(tplObj) ?? preferred;
    if (templates[tplKey] && JSON.stringify(templates[tplKey]) !== JSON.stringify(tplObj)) {
      let suffix = 2;
      while (templates[`${preferred}-${suffix}`]) suffix++;
      tplKey = `${preferred}-${suffix}`;
    }

    templates[tplKey] = tplObj;

    const platform: Record<string, unknown> = {
      name: u.name,
      side: u.side,
      template: tplKey,
      pos: [u.pos[0], u.pos[1]],
      domain,
      kind,
      icon,
      comms_km,
      mobile,
      // Mirror both naming conventions so Python picks up whichever it reads.
      heading: u.heading_deg,
      heading_deg: u.heading_deg,
      speed: speed ?? 0,
      speed_kms: speed ?? 0,
    };

    if (u.altitude_km !== undefined) {
      platform.altitude = u.altitude_km;
      platform.altitude_km = u.altitude_km;
    }
    if (u.waypoints !== undefined) platform.waypoints = clone(u.waypoints);

    return platform;
  });

  // Satellites live under `space`, which is where the engine reads them
  // (`scenario.overhead_spec()`), so an editor satellite actually flies over
  // the battle. A loaded file may still carry the older top-level list.
  const baseSpace = (base.space as Record<string, unknown>) ?? {};
  let satellites: Record<string, unknown>[];

  if (state.spaceObjects.length > 0) {
    satellites = state.spaceObjects
      .map((obj, idx) => overheadSatellite(obj, idx))
      .filter((s): s is Record<string, unknown> => s !== null);
  } else if (Array.isArray(baseSpace.satellites)) {
    satellites = clone(baseSpace.satellites as Record<string, unknown>[]);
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
    space: satellites.length > 0
      ? {
          ...baseSpace,
          origin: (baseSpace.origin as Record<string, unknown>) ?? OVERHEAD_ORIGIN,
          satellites,
        }
      : base.space,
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