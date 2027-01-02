"use client";
import { create } from "zustand";
import type { ApiErrorDetails, Domain, Preset, RunResult, VerifyResult } from "./types";

interface WorkspaceData {
  scenarioName: string;
  scenarioTitle: string;
  domain: Domain;
  world: { width?: number; height?: number; end_time?: number; dt?: number };
  baseScenario: Record<string, unknown> | null;
  airUnits: AirUnitEntry[];
  spaceObjects: SpaceObjectEntry[];
  spaceStations: SpaceStationEntry[];
  selectedId: string | null;
}

// ---- unit / satellite entries (the right-hand editor's data) ----------------

export interface AirUnitEntry {
  id: string;
  presetKey: string;          // e.g. "mig-29", "geran-4"
  name: string;               // callsign
  side: "blue" | "red";
  pos: [number, number];      // x, y km
  altitude_km?: number;       // for air
  heading_deg: number;        // engine convention: 0 = +x (east), counter-clockwise
  speed_kms?: number;
  waypoints?: number[][];     // [x, y] or [x, y, altitude_km], kept as loaded
  // Full template snapshot. For units loaded from a scenario file, any
  // per-platform keys (behaviors, fuel, home, ...) are folded in here, so the
  // editor's changes are the ones the engine sees.
  template: Record<string, unknown>;
}

// Any orbit form minisim accepts: circular {alt_km, inc_deg, raan_deg, u_deg},
// elements {a_km, e, ...}, {tle: [...]} or {intercept: {...}}.
export type SpaceOrbit = {
  alt_km?: number;
  inc_deg?: number;
  raan_deg?: number;
  u_deg?: number;
  [key: string]: unknown;
};

export interface SpaceObjectEntry {
  id: string;
  presetKey: string;          // e.g. "leo-sat", "geo-sat"
  name: string;
  side: "blue" | "red";
  orbit: SpaceOrbit;
  dv_kms?: number;
  avoid?: boolean;
  payload?: { type: string; min_elev_deg: number } | null;
  signature?: number;
  sequence: Record<string, unknown>[];   // mission sequence steps
  sensors: Record<string, unknown>[];
  from_catalogue?: string;    // pull object from catalogue.json by name
  kind?: string;              // rocket body | satellite | debris
  spec?: Record<string, unknown>;  // the object exactly as loaded (keeps keys the editor doesn't show)
}

export interface SpaceStationEntry {
  id: string;
  presetKey: string;
  name: string;
  side: "blue" | "red";
  lat: number;
  lon: number;
  sensors: Record<string, unknown>[];
  spec?: Record<string, unknown>;  // the station exactly as loaded
}

interface AppState {
  // which domain tab is active
  domain: Domain;
  setDomain: (d: Domain) => void;

  // loaded scenario name (or "empty-space" / "scratch")
  scenarioName: string;
  scenarioTitle: string;
  scenarioOrigin: "DEMO" | "REPLAY" | null;
  setScenarioOrigin: (origin: "DEMO" | "REPLAY" | null) => void;
  setScenario: (name: string, title: string) => void;
  hydrateWorkspace: (workspace: WorkspaceData) => void;

  // The scenario file as loaded (null for a from-scratch scenario). Run sends
  // it back with the editor's changes applied, so keys the editor does not
  // show (terrain, plugins, constellations, targets, settings, ...) survive.
  baseScenario: Record<string, unknown> | null;

  // world / sim settings
  worldWidth: number;
  worldHeight: number;
  end_time: number;
  dt: number;
  setWorld: (w: { width?: number; height?: number; end_time?: number; dt?: number }) => void;

  // air-ground units
  airUnits: AirUnitEntry[];
  addAirUnit: (u: AirUnitEntry) => void;
  updateAirUnit: (id: string, patch: Partial<AirUnitEntry>) => void;
  removeAirUnit: (id: string) => void;

  // space objects + stations
  spaceObjects: SpaceObjectEntry[];
  spaceStations: SpaceStationEntry[];
  addSpaceObject: (o: SpaceObjectEntry) => void;
  updateSpaceObject: (id: string, patch: Partial<SpaceObjectEntry>) => void;
  removeSpaceObject: (id: string) => void;
  addSpaceStation: (s: SpaceStationEntry) => void;
  updateSpaceStation: (id: string, patch: Partial<SpaceStationEntry>) => void;
  removeSpaceStation: (id: string) => void;

  // currently selected entry id (right editor focuses on it)
  selectedId: string | null;
  setSelected: (id: string | null) => void;

  // selected mission object id (for the verify-mission dialog)
  selectedMissionObjectId: string | null;
  setSelectedMissionObject: (id: string | null) => void;

  // run state
  isRunning: boolean;
  runError: string | null;
  runResult: RunResult | null;
  setRunning: (b: boolean) => void;
  setRunError: (e: string | null) => void;
  setRunResult: (r: RunResult | null) => void;

  // verify state (per object — keyed by object id)
  verifyResults: Record<string, VerifyResult>;
  verifyErrors: Record<string, ApiErrorDetails>;
  setVerifyResult: (objectId: string, r: VerifyResult) => void;
  setVerifyError: (objectId: string, e: ApiErrorDetails | null) => void;

  // presets cache
  presets: Record<string, Preset> | null;
  setPresets: (p: Record<string, Preset>) => void;
}

export const useStore = create<AppState>((set) => ({
  domain: "space",
  setDomain: (d) => set({ domain: d }),

  scenarioName: "",
  scenarioTitle: "",
  scenarioOrigin: null,
  setScenarioOrigin: (origin) => set({ scenarioOrigin: origin }),
  setScenario: (name, title) => set({ scenarioName: name, scenarioTitle: title }),
  hydrateWorkspace: (workspace) =>
    set((s) => ({
      scenarioName: workspace.scenarioName,
      scenarioTitle: workspace.scenarioTitle,
      scenarioOrigin: null,
      domain: workspace.domain,
      worldWidth: workspace.world.width ?? s.worldWidth,
      worldHeight: workspace.world.height ?? s.worldHeight,
      end_time: workspace.world.end_time ?? s.end_time,
      dt: workspace.world.dt ?? s.dt,
      baseScenario: workspace.baseScenario,
      airUnits: workspace.airUnits,
      spaceObjects: workspace.spaceObjects,
      spaceStations: workspace.spaceStations,
      selectedId: workspace.selectedId,
    })),

  baseScenario: null,

  worldWidth: 300,
  worldHeight: 200,
  end_time: 7200,
  dt: 10,
  setWorld: (w) =>
    set((s) => ({
      worldWidth: w.width ?? s.worldWidth,
      worldHeight: w.height ?? s.worldHeight,
      end_time: w.end_time ?? s.end_time,
      dt: w.dt ?? s.dt,
    })),

  airUnits: [],
  addAirUnit: (u) => set((s) => ({ airUnits: [...s.airUnits, u] })),
  updateAirUnit: (id, patch) =>
    set((s) => ({
      airUnits: s.airUnits.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    })),
  removeAirUnit: (id) =>
    set((s) => ({
      airUnits: s.airUnits.filter((u) => u.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  spaceObjects: [],
  spaceStations: [],
  addSpaceObject: (o) => set((s) => ({ spaceObjects: [...s.spaceObjects, o] })),
  updateSpaceObject: (id, patch) =>
    set((s) => ({
      spaceObjects: s.spaceObjects.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    })),
  removeSpaceObject: (id) =>
    set((s) => ({
      spaceObjects: s.spaceObjects.filter((o) => o.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),
  addSpaceStation: (st) => set((s) => ({ spaceStations: [...s.spaceStations, st] })),
  updateSpaceStation: (id, patch) =>
    set((s) => ({
      spaceStations: s.spaceStations.map((st) => (st.id === id ? { ...st, ...patch } : st)),
    })),
  removeSpaceStation: (id) =>
    set((s) => ({
      spaceStations: s.spaceStations.filter((st) => st.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  selectedId: null,
  setSelected: (id) => set({ selectedId: id }),

  selectedMissionObjectId: null,
  setSelectedMissionObject: (id) => set({ selectedMissionObjectId: id }),

  isRunning: false,
  runError: null,
  runResult: null,
  setRunning: (b) => set({ isRunning: b }),
  setRunError: (e) => set({ runError: e }),
  setRunResult: (r) => set({ runResult: r }),

  verifyResults: {},
  verifyErrors: {},
  setVerifyResult: (objectId, r) =>
    set((s) => ({
      verifyResults: { ...s.verifyResults, [objectId]: r },
      verifyErrors: omitKey(s.verifyErrors, objectId),
    })),
  setVerifyError: (objectId, e) =>
    set((s) => ({
      verifyErrors: e
        ? { ...s.verifyErrors, [objectId]: e }
        : omitKey(s.verifyErrors, objectId),
    })),

  presets: null,
  setPresets: (p) => set({ presets: p }),
}));

// ---- helpers ----------------------------------------------------------------
function omitKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([entryKey]) => entryKey !== key));
}

let _idCounter = 1;
export function uid(prefix = "id"): string {
  _idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${_idCounter}`;
}
