/**
 * Creating an editor asset from a preset.
 *
 * Pure functions with the environment injected (id factory, random bearing), so
 * the spawn geometry — the part that is easy to get wrong — can be tested
 * without a browser.
 */
import type { AirUnitEntry, SpaceObjectEntry, SpaceOrbit, SpaceStationEntry } from "./store";
import type { Preset } from "./types";

export type IdFactory = (prefix: string) => string;

const DEFAULT_ORBIT: SpaceOrbit = { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 };

/**
 * Spread constants for satellites created from the same preset. The golden
 * angle puts every plane as far as possible from the previous one for any
 * number of satellites; the phase step keeps same-plane satellites apart.
 */
const RAAN_STEP_DEG = 137.508;
const PHASE_STEP_DEG = 73.0;

function wrapDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/**
 * Give the `index`-th satellite of a constellation its own plane and phase.
 * Deterministic: the same index always produces the same orbit, so runs are
 * reproducible without a random source. Index 0 keeps the preset orbit exactly.
 */
export function spreadOrbit(orbit: SpaceOrbit, index: number): SpaceOrbit {
  const out: SpaceOrbit = { ...orbit };
  if (index <= 0) return out;
  const raan = typeof out.raan_deg === "number" ? out.raan_deg : 0;
  out.raan_deg = wrapDeg(raan + index * RAAN_STEP_DEG);
  if (typeof out.u_deg === "number") {
    out.u_deg = wrapDeg(out.u_deg + index * PHASE_STEP_DEG);
  } else if (typeof out.m_deg === "number") {
    out.m_deg = wrapDeg(out.m_deg + index * PHASE_STEP_DEG);
  } else if (typeof out.alt_km === "number") {
    out.u_deg = wrapDeg(index * PHASE_STEP_DEG);
  }
  return out;
}

function cloneSensors(template: unknown): Record<string, unknown>[] {
  const sensors = (template as { sensors?: unknown })?.sensors;
  return Array.isArray(sensors)
    ? (sensors as Record<string, unknown>[]).map((s) => ({ ...s }))
    : [];
}

export interface SpawnOptions {
  /** Number already in the scenario, used to number the new asset. */
  existingCount: number;
  newId: IdFactory;
}

/** Stable sidebar and inspector label for a satellite preset. */
export function satellitePresetLabel(presetKey: string, preset?: Preset): string {
  if (!preset?.label) return presetKey;
  return `${presetKey} · ${preset.label}`;
}

/** A satellite from a `type: "space"` preset. */
export function createSpaceObjectFromPreset(
  presetKey: string,
  preset: Preset,
  { existingCount, newId }: SpawnOptions,
): SpaceObjectEntry {
  const t = preset.template as Record<string, unknown>;
  const orbit = (t.orbit as SpaceOrbit) || { ...DEFAULT_ORBIT };
  return {
    id: newId("obj"),
    presetKey,
    name: `Sat-${existingCount + 1}`,
    side: "blue",
    orbit: spreadOrbit(orbit, existingCount),
    dv_kms: (t.dv_kms as number) ?? 0.1,
    avoid: (t.avoid as boolean) ?? false,
    payload: (t.payload as { type: string; min_elev_deg: number }) || null,
    signature: (t.signature as number) ?? 1.0,
    sequence: [],
    sensors: cloneSensors(preset.template),
  };
}

/** A ground station from a `type: "space-ground"` preset. */
export function createStationFromPreset(
  presetKey: string,
  preset: Preset,
  { existingCount, newId }: SpawnOptions,
): SpaceStationEntry {
  return {
    id: newId("stn"),
    presetKey,
    name: `Site-${existingCount + 1}`,
    side: "blue",
    lat: preset.defaults.lat ?? 35,
    lon: preset.defaults.lon ?? -100,
    sensors: cloneSensors(preset.template),
  };
}

export interface SpawnGeometry {
  worldWidth: number;
  worldHeight: number;
  /** Desired distance from the battlefield centre, in km. */
  spawnDistanceKm: number;
  /** Bearing in radians; defaults to a random one. */
  bearingRad?: number;
}

/**
 * Place a new air/ground unit at `spawnDistanceKm` from the battlefield centre
 * and point it at that centre, so units converge instead of flying off along a
 * fixed preset heading. The position is clamped inside the world.
 */
export function spawnPoint({
  worldWidth,
  worldHeight,
  spawnDistanceKm,
  bearingRad = Math.random() * Math.PI * 2,
}: SpawnGeometry): { pos: [number, number]; headingDeg: number } {
  const cx = worldWidth / 2;
  const cy = worldHeight / 2;
  const dxRaw = Math.cos(bearingRad);
  const dyRaw = Math.sin(bearingRad);
  const dx = Math.abs(dxRaw) < 1e-12 ? 0 : dxRaw;
  const dy = Math.abs(dyRaw) < 1e-12 ? 0 : dyRaw;
  const xLimit = Math.abs(dx) > 1e-9 ? (cx - 2) / Math.abs(dx) : Infinity;
  const yLimit = Math.abs(dy) > 1e-9 ? (cy - 2) / Math.abs(dy) : Infinity;
  const maxR = Math.max(0, Math.min(xLimit, yLimit));
  const r = Math.max(0, Math.min(spawnDistanceKm, maxR));
  const x = Math.min(worldWidth - 2, Math.max(2, cx + dx * r));
  const y = Math.min(worldHeight - 2, Math.max(2, cy + dy * r));
  const headingDeg = ((Math.atan2(cy - y, cx - x) * 180) / Math.PI + 360) % 360;
  return { pos: [x, y], headingDeg };
}

/** An air/ground unit from an air or ground preset. */
export function createAirUnitFromPreset(
  presetKey: string,
  preset: Preset,
  options: SpawnOptions &
    SpawnGeometry & {
      side?: "blue" | "red";
      casualAutoEngage?: boolean;
    },
): AirUnitEntry {
  const {
    existingCount,
    newId,
    side = "blue",
    casualAutoEngage = false,
    ...geometry
  } = options;
  const spawnGeometry = {
    ...geometry,
    bearingRad:
      geometry.bearingRad ??
      (casualAutoEngage ? (side === "blue" ? Math.PI : 0) : undefined),
  };
  const { pos, headingDeg } = spawnPoint(spawnGeometry);
  const template = JSON.parse(JSON.stringify(preset.template)) as Record<string, unknown>;
  const weapons = template.weapons;
  const hasWeapons = Array.isArray(weapons) && weapons.length > 0;
  const hasDefaultRoute = Array.isArray(template.waypoints) && template.waypoints.length > 0;

  let waypoints: number[][] | undefined;
  if (casualAutoEngage && preset.type === "air" && hasWeapons && !hasDefaultRoute) {
    waypoints = [[geometry.worldWidth / 2, geometry.worldHeight / 2]];
    const behaviors = Array.isArray(template.behaviors)
      ? [...(template.behaviors as unknown[])]
      : null;
    if (behaviors && !behaviors.includes("patrol")) {
      const holdIndex = behaviors.indexOf("hold");
      behaviors.splice(holdIndex < 0 ? behaviors.length : holdIndex, 0, "patrol");
      template.behaviors = behaviors;
    }
  }

  return {
    id: newId("u"),
    presetKey,
    name: `${presetKey}-${existingCount + 1}`,
    side,
    pos,
    altitude_km: preset.defaults.altitude_km,
    heading_deg: headingDeg,
    speed_kms: preset.defaults.speed_kms,
    ...(waypoints ? { waypoints } : {}),
    template,
  };
}

export type CreatedAsset =
  | { kind: "air-unit"; unit: AirUnitEntry }
  | { kind: "space-object"; object: SpaceObjectEntry }
  | { kind: "station"; station: SpaceStationEntry }
  | { kind: "none" };

/**
 * Create whatever the preset describes in the active domain.
 *
 * A preset is only usable in its own domain: air/ground presets are ignored in
 * the space editor and vice versa, which is what the sidebar relies on.
 */
export function createAssetForPreset(args: {
  domain: "space" | "air-ground";
  presetKey: string;
  preset: Preset;
  airUnitCount: number;
  spaceObjectCount: number;
  stationCount: number;
  worldWidth: number;
  worldHeight: number;
  spawnDistanceKm: number;
  newId: IdFactory;
  bearingRad?: number;
  side?: "blue" | "red";
  casualAutoEngage?: boolean;
}): CreatedAsset {
  const { domain, presetKey, preset, newId } = args;

  if (domain === "space") {
    if (preset.type === "space") {
      return {
        kind: "space-object",
        object: createSpaceObjectFromPreset(presetKey, preset, {
          existingCount: args.spaceObjectCount,
          newId,
        }),
      };
    }
    if (preset.type === "space-ground") {
      return {
        kind: "station",
        station: createStationFromPreset(presetKey, preset, {
          existingCount: args.stationCount,
          newId,
        }),
      };
    }
    return { kind: "none" };
  }

  if (preset.type === "space" || preset.type === "space-ground") return { kind: "none" };

  return {
    kind: "air-unit",
    unit: createAirUnitFromPreset(presetKey, preset, {
      existingCount: args.airUnitCount,
      newId,
      worldWidth: args.worldWidth,
      worldHeight: args.worldHeight,
      spawnDistanceKm: args.spawnDistanceKm,
      bearingRad: args.bearingRad,
      side: args.side,
      casualAutoEngage: args.casualAutoEngage,
    }),
  };
}
