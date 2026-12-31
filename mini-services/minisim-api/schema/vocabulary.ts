/**
 * Names the engine understands, independent of any scenario shape. Behaviors
 * and outputs a plug-in adds are listed with the plug-in in `plugins.ts`.
 */
export const CORE_BEHAVIORS = [
  "engage",
  "orders",
  "retreat",
  "pursue",
  "patrol",
  "one_way_attack",
  "hold",
] as const;

export const CORE_OUTPUTS = ["replay", "events_csv", "positions_csv"] as const;

export const MISSION_STEPS = [
  "burn",
  "burn_vec",
  "tangent",
  "circularize",
  "change_inclination",
  "hohmann",
  "rendezvous",
  "match",
  "note",
  "sequence",
] as const;

export const WHEN = ["now", "periapsis", "apoapsis", "ascending_node", "descending_node"] as const;

export const SIDES = ["blue", "red", "none"] as const;
export const SENSOR_KINDS = ["radar", "optical", "space"] as const;
