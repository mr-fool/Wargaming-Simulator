/**
 * Hard bounds on what one request may ask the engine to do. These are guards,
 * not physics: they keep a malicious or accidental payload from pinning the CPU.
 */
export const LIMITS = {
  maxNameLength: 64,
  maxTextLength: 200,
  maxPlatforms: 200,
  maxTemplates: 200,
  maxSpaceObjects: 200,
  maxStations: 100,
  maxTargets: 100,
  maxConstellations: 50,
  maxWaypoints: 100,
  maxSequenceSteps: 100,
  maxSensors: 12,
  maxWeapons: 12,
  maxJammers: 12,
  maxBehaviors: 20,
  maxHills: 100,
  maxOutputs: 10,
  maxPlugins: 4,
  maxCoordinate: 100_000,
  maxSpeedKms: 10,
  maxDvKms: 100,
  maxEndTimeS: 30 * 24 * 3600,
  minDtS: 0.1,
  maxDtS: 3600,
  /** end_time / dt — the engine allocates per step, so cap the count. */
  maxSteps: 200_000,
} as const;
