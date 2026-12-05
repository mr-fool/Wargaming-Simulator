"use client";
import type {
  AirUnitEntry,
  SpaceObjectEntry,
  SpaceStationEntry,
} from "./store";

// Convert the editor state into a minisim scenario dict the /run endpoint accepts.
export function buildAirGroundScenario(opts: {
  name: string;
  width: number;
  height: number;
  end_time: number;
  dt: number;
  units: AirUnitEntry[];
}): Record<string, unknown> {
  const { name, width, height, end_time, dt, units } = opts;
  // Each unit gets its OWN template (keyed by unit id) so that per-unit edits
  // to sensors, weapons, HP, comms, etc. are all sent to the backend.
  const templates: Record<string, Record<string, unknown>> = {};
  const platforms = units.map((u) => {
    const tplKey = `${u.presetKey}__${u.id}`;
    // Deep-copy the unit's template (which may have been edited by the user)
    // and apply the speed override if the user changed it.
    const tpl: Record<string, unknown> = JSON.parse(JSON.stringify(u.template));
    if (u.speed_kms !== undefined) {
      tpl.max_speed = u.speed_kms;
    }
    if (u.altitude_km !== undefined) {
      tpl.altitude = u.altitude_km;
    }
    templates[tplKey] = tpl;

    const spec: Record<string, unknown> = {
      template: tplKey,
      name: u.name,
      side: u.side,
      pos: [u.pos[0], u.pos[1]] as number[],
    };
    if (u.altitude_km !== undefined) spec.altitude = u.altitude_km;
    if (u.heading_deg !== undefined) spec.heading = u.heading_deg;
    if (u.waypoints && u.waypoints.length) {
      spec.waypoints = u.waypoints.map((w) => [w[0], w[1]]);
    }
    return spec;
  });

  return {
    name,
    world: { width, height },
    dt,
    end_time,
    templates,
    platforms,
  };
}

export function buildSpaceScenario(opts: {
  name: string;
  end_time: number;
  dt: number;
  objects: SpaceObjectEntry[];
  stations: SpaceStationEntry[];
  targets?: { name: string; lat: number; lon: number }[];
}): Record<string, unknown> {
  const { name, end_time, dt, objects, stations, targets } = opts;
  const hasCatalogueRef = objects.some((o) => o.from_catalogue);
  const out: Record<string, unknown> = {
    domain: "space",
    name,
    dt,
    end_time,
    settings: {
      conjunction_km: 10,
      collision_km: 0.1,
      debris_per_object: 8,
      avoid_km: 2,
      avoid_dv_kms: 0.001,
    },
  };
  if (hasCatalogueRef) out.catalogue = "catalogue.json";
  return { ...out,
    objects: objects.map((o) => {
      // Catalogue objects: just emit {"from_catalogue": "<name>"} so minisim's
      // loader can resolve them.
      if (o.from_catalogue) {
        return { from_catalogue: o.from_catalogue };
      }
      const out: Record<string, unknown> = {
        name: o.name,
        side: o.side,
        orbit: o.orbit,
      };
      if (o.kind) out.kind = o.kind;
      if (o.dv_kms !== undefined) out.dv_kms = o.dv_kms;
      if (o.avoid !== undefined) out.avoid = o.avoid;
      if (o.signature !== undefined) out.signature = o.signature;
      if (o.payload) out.payload = o.payload;
      if (o.sensors && o.sensors.length) out.sensors = o.sensors;
      if (o.sequence && o.sequence.length) {
        // normalize: drop hohmann (already expanded by verify earlier? no — verify
        // is separate. The /run python wraps hohmann into tangent+circularize.)
        out.sequence = o.sequence.map((s) => ({ ...s }));
      }
      return out;
    }),
    stations: stations.map((s) => ({
      name: s.name,
      side: s.side,
      lat: s.lat,
      lon: s.lon,
      sensors: s.sensors,
    })),
    targets: targets ?? [],
  };
}
