// Shared types for the minisim Studio UI.

export type Domain = "space" | "air-ground";

export interface ScenarioSummary {
  name: string;
  file: string;
  title: string;
  domain: Domain;
  description: string;
}

export interface CatalogueObject {
  name: string;
  kind: string;
  signature?: number;
  orbit: {
    alt_km?: number;
    a_km?: number;
    e?: number;
    inc_deg: number;
    raan_deg: number;
    u_deg?: number;
    argp_deg?: number;
    m_deg?: number;
  };
}

export interface Catalogue {
  note?: string;
  objects: CatalogueObject[];
}

export interface PresetSensor {
  name?: string;
  kind?: string;
  range_km: number;
  fov_deg?: number;
  p_detect: number;
  scan_s: number;
  sigma_km?: number;
  min_elev_deg?: number;
  domains?: string[];
}

export interface PresetWeapon {
  name: string;
  range_km: number;
  speed_kms: number;
  pk: number;
  damage: number;
  ammo: number;
  reload_s: number;
  domains: string[];
}

export interface PresetJammer {
  name: string;
  range_km: number;
  strength: number;
  on: boolean;
}

export interface UnitTemplate {
  kind?: string;
  domain?: string;
  symbol?: string;
  icon?: string;
  max_speed?: number;
  hp?: number;
  signature?: number;
  comms_km?: number;
  altitude?: number;
  climb_rate?: number;
  fuel?: number;
  burn_per_km?: number;
  turnaround_s?: number;
  expendable?: boolean;
  sensors?: PresetSensor[];
  weapons?: PresetWeapon[];
  jammers?: PresetJammer[];
  behaviors?: string[];
  waypoints?: number[][];
}

export interface PresetDefaults {
  speed_kms?: number;
  altitude_km?: number;
  heading_deg?: number;
  alt_km?: number;
  inc_deg?: number;
  raan_deg?: number;
  u_deg?: number;
  lat?: number;
  lon?: number;
}

export interface Preset {
  label: string;
  type: "air" | "ground" | "space" | "space-ground";
  kind?: string;
  template: UnitTemplate & {
    orbit?: Record<string, number>;
    side?: string;
    dv_kms?: number;
    avoid?: boolean;
    payload?: Record<string, unknown>;
  };
  defaults: PresetDefaults;
}

export interface MissionStep {
  do: "sequence" | "tangent" | "circularize" | "change_inclination" | "burn" | "rendezvous" | "hohmann";
  at?: number;
  when?: "now" | "periapsis" | "apoapsis" | "ascending_node" | "descending_node";
  apsis_alt_km?: number;
  alt_km?: number;
  inc_deg?: number;
  prograde_ms?: number;
  target?: string;
  tof_s?: number;
  standoff_km?: number;
}

export interface VerifyRow {
  step: number;
  at: number;
  label: string;
  dv_kms: number;
  dv_ms: number;
  ok: boolean;
  why: string;
  pos_km: [number, number, number];
  orbit_after: OrbitDict | null;
}

export interface VerificationIssue {
  path?: string;
  code?: string;
  message?: string;
  [key: string]: unknown;
}

export interface ApiErrorDetails {
  message: string;
  status?: number;
  code?: string;
  issues?: VerificationIssue[];
  rows?: unknown[];
  payload?: Record<string, unknown>;
}

export interface OrbitDict {
  a_km: number;
  e: number;
  inc_deg: number;
  raan_deg: number;
  argp_deg: number;
  m_deg?: number;
  m0_deg?: number;
  epoch_s?: number;
  period_s: number;
  perigee_alt_km: number;
  apogee_alt_km: number;
}

export interface VerifyResult {
  ok: boolean;
  total_dv_kms: number;
  total_dv_ms: number;
  budget_kms: number | null;
  within_budget: boolean;
  rows: VerifyRow[];
  event_types: string[];
  initial_orbit: OrbitDict;
  final_orbit?: OrbitDict;
  error?: string;
  code?: string;
  issues?: VerificationIssue[];
}

// Run result types ----------------------------------------------------------

export interface ReplayFramePlatform {
  // [x, y, z, heading, alive, landed, hp, fuelFraction]
  p: number[];
}

export interface AirGroundReplay {
  format: "minisim-replay-1";
  name: string;
  width: number;
  height: number;
  end: number;
  winner: string | null;
  losses: Record<string, number>;
  sides: string[];
  terrain: { hills: { x: number; y: number; height_km: number; radius_km: number }[] };
  platforms: {
    name: string;
    side: string;
    kind: string;
    icon: string;
    domain: string;
    comms_km: number;
    mobile: boolean;
  }[];
  frames: { t: number; p: number[][]; d: number[][]; s: number[][] }[];
  events: [number, string, string][];
  shots: [number, number, number, number, string][];
  space: unknown;
}

export interface SpaceObjectOut {
  name: string;
  side: string;
  kind: string;
  alive: boolean;
  signature: number;
  dv_kms: number;
  avoid: boolean;
  orbit: OrbitDict | null;
  segments?: OrbitDict[];      // orbit at the start, then after every burn
  lost_at?: number | null;     // when the object was destroyed / re-entered
  payload: { type?: string; min_elev_deg?: number } | null;
  rpo_target: string | null;
}

export interface SpaceStationOut {
  name: string;
  side: string;
  lat: number;
  lon: number;
  sensors: {
    kind: string;
    range_km: number;
    min_elev_deg: number;
    sigma_km: number;
    p_detect: number;
  }[];
}

export interface SpaceRunResult {
  domain: "space";
  name: string;
  end_time: number;
  dt: number;
  objects: SpaceObjectOut[];
  stations: SpaceStationOut[];
  targets: { name: string; lat: number; lon: number }[];
  frames: { t: number; states: Record<string, number[]> }[];
  events: [number, string, string][];
  report: string;
}

export interface AirGroundRunResult {
  domain: "air-ground";
  replay: AirGroundReplay;
  report: string;
}

export type RunResult = SpaceRunResult | AirGroundRunResult;
