/**
 * Turning a scenario file into editor state.
 *
 * Loading is pure data shaping: the file in, the editor's units/objects/stations
 * out. Keeping it out of the React component means it can be tested directly,
 * and it keeps `page.tsx` to rendering plus wiring.
 */
import type {
  AirUnitEntry,
  SpaceObjectEntry,
  SpaceOrbit,
  SpaceStationEntry,
} from "./store";
import type { Preset } from "./types";

export type IdFactory = (prefix: string) => string;

export type OpenedJson =
  | { kind: "scenario"; data: Record<string, unknown> }
  | { kind: "replay"; data: Record<string, unknown> };

export function parseOpenedJson(text: string): OpenedJson {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("The selected JSON must contain an object.");
  }

  const data = value as Record<string, unknown>;
  if (data.format === "minisim-replay-1") {
    if (
      !Array.isArray(data.platforms) ||
      !data.platforms.every(
        (platform) =>
          platform !== null &&
          typeof platform === "object" &&
          typeof (platform as Record<string, unknown>).name === "string",
      ) ||
      !Array.isArray(data.frames) ||
      data.frames.length === 0 ||
      !data.frames.every(
        (frame) =>
          frame !== null &&
          typeof frame === "object" &&
          Number.isFinite((frame as Record<string, unknown>).t) &&
          Array.isArray((frame as Record<string, unknown>).p) &&
          ((frame as Record<string, unknown>).p as unknown[]).every(
            (position) =>
              Array.isArray(position) &&
              position.every((coordinate) =>
                typeof coordinate === "number" && Number.isFinite(coordinate),
              ),
          ),
      )
    ) {
      throw new Error("The replay file is missing valid platform frames.");
    }
    return { kind: "replay", data };
  }
  if (
    data.domain === "space" &&
    Array.isArray(data.objects) &&
    ("frames" in data || "events" in data)
  ) {
    if (
      !Array.isArray(data.frames) ||
      data.frames.length === 0 ||
      !Array.isArray(data.events) ||
      !data.objects.every(
        (object) =>
          object !== null &&
          typeof object === "object" &&
          typeof (object as Record<string, unknown>).name === "string",
      ) ||
      !data.frames.every(
        (frame) =>
          frame !== null &&
          typeof frame === "object" &&
          Number.isFinite((frame as Record<string, unknown>).t) &&
          (frame as Record<string, unknown>).states !== null &&
          typeof (frame as Record<string, unknown>).states === "object",
      )
    ) {
      throw new Error("The space replay is missing valid frames or events.");
    }
    return { kind: "replay", data };
  }
  if (
    data.domain !== undefined &&
    data.domain !== "space" &&
    data.domain !== "air-ground"
  ) {
    throw new Error('Scenario domain must be "space" or "air-ground".');
  }
  const hasScenarioAssets =
    Array.isArray(data.platforms) ||
    Array.isArray(data.objects) ||
    Array.isArray(data.satellites) ||
    (data.space !== null &&
      typeof data.space === "object" &&
      Array.isArray((data.space as Record<string, unknown>).satellites));
  if (!hasScenarioAssets) {
    throw new Error("The selected JSON is neither a scenario nor a minisim replay.");
  }
  return { kind: "scenario", data };
}

export interface EditorWorld {
  width: number;
  height: number;
  end_time?: number;
  dt?: number;
}

export interface LoadedScenario {
  name: string;
  title: string;
  domain: "space" | "air-ground";
  world: EditorWorld;
  baseScenario: Record<string, unknown>;
  airUnits: AirUnitEntry[];
  spaceObjects: SpaceObjectEntry[];
  spaceStations: SpaceStationEntry[];
  selectedId: string | null;
}

const DEFAULT_ORBIT: SpaceOrbit = { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 };

function objectsOf(data: Record<string, unknown>, key: string): Record<string, unknown>[] {
  const value = data[key];
  return Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
}

function cloneAll(list: unknown): Record<string, unknown>[] {
  return Array.isArray(list) ? (list as Record<string, unknown>[]).map((x) => ({ ...x })) : [];
}

/** Apply catalogue entries to objects that reference them by name. */
function withCatalogue(
  spec: Record<string, unknown>,
  catalogue: Record<string, Record<string, unknown>>,
): Record<string, unknown> {
  const ref = spec.from_catalogue;
  if (!ref) return spec;
  return { ...(catalogue[ref as string] ?? {}), ...spec };
}

function toSpaceObjects(
  data: Record<string, unknown>,
  catalogue: Record<string, Record<string, unknown>>,
  id: IdFactory,
): SpaceObjectEntry[] {
  return objectsOf(data, "objects").map((spec) => {
    const o = withCatalogue(spec, catalogue);
    return {
      id: id("obj"),
      presetKey: "leo-sat",
      name: (o.name as string) || (o.from_catalogue as string) || "Object",
      side: (o.side as "blue" | "red") || "none",
      orbit: (o.orbit as SpaceOrbit) || { ...DEFAULT_ORBIT },
      dv_kms: o.dv_kms as number | undefined,
      avoid: o.avoid as boolean | undefined,
      payload: (o.payload as { type: string; min_elev_deg: number }) || null,
      signature: o.signature as number | undefined,
      sequence: cloneAll(o.sequence),
      sensors: cloneAll(o.sensors),
      from_catalogue: o.from_catalogue as string | undefined,
      kind: o.kind as string | undefined,
      spec: { ...spec },
    };
  });
}

function toOverheadObjects(data: Record<string, unknown>, id: IdFactory): SpaceObjectEntry[] {
  const space = (data.space as Record<string, unknown>) || {};
  const specs = [
    ...objectsOf(space, "satellites"),
    ...objectsOf(data, "satellites"),
  ].filter((spec, index, all) =>
    typeof spec.name !== "string" ||
    all.findIndex((candidate) => candidate.name === spec.name) === index,
  );
  return specs.map((spec) => {
    const sensor = (spec.sensor as Record<string, unknown>) || {};
    return {
      id: id("obj"),
      presetKey: "leo-sat",
      name: (spec.name as string) || "Satellite",
      side: (spec.side as "blue" | "red") || "none",
      orbit: (spec.orbit as SpaceOrbit) || { ...DEFAULT_ORBIT },
      payload: typeof sensor.min_elev_deg === "number"
        ? { type: "isr", min_elev_deg: sensor.min_elev_deg }
        : null,
      sequence: [],
      sensors: Object.keys(sensor).length ? [sensor] : [],
      kind: "satellite",
      spec: { ...spec },
    };
  });
}

function toSpaceStations(
  data: Record<string, unknown>,
  id: IdFactory,
): SpaceStationEntry[] {
  return objectsOf(data, "stations").map((s) => ({
    id: id("stn"),
    presetKey: "ground-radar-site",
    name: s.name as string,
    side: (s.side as "blue" | "red") || "blue",
    lat: s.lat as number,
    lon: s.lon as number,
    sensors: cloneAll(s.sensors),
    spec: { ...s },
  }));
}

function toAirUnits(
  data: Record<string, unknown>,
  presets: Record<string, Preset> | null,
  id: IdFactory,
): AirUnitEntry[] {
  const templates = (data.templates as Record<string, Record<string, unknown>>) || {};
  return objectsOf(data, "platforms").map((p) => {
    const tplName = p.template as string;
    const { name, side, pos, template: _t, altitude, heading, heading_deg, waypoints, ...own } = p;
    void _t;
    // Per-platform keys are folded into the template so the editor edits what
    // the engine reads.
    const tpl: Record<string, unknown> = { ...(templates[tplName] || {}), ...own };
    if (tpl.kind === undefined && tplName) tpl.kind = tplName;
    const xyz = (pos as number[]) || [0, 0];
    return {
      id: id("u"),
      presetKey: guessPresetKey(tpl, name as string, presets),
      name: name as string,
      side: (side as "blue" | "red") || "blue",
      pos: [xyz[0], xyz[1]] as [number, number],
      altitude_km: (altitude as number | undefined) ?? (xyz.length > 2 ? xyz[2] : undefined),
      heading_deg: (heading as number | undefined) ?? (heading_deg as number | undefined) ?? 0,
      speed_kms: tpl.max_speed as number | undefined,
      waypoints: waypoints as number[][] | undefined,
      template: tpl,
    };
  });
}

/**
 * Shape a loaded scenario file for the editor.
 *
 * `summary` is the entry from `GET /scenarios`; its `domain` is used when the
 * file itself does not say (older scenarios predate the field).
 */
export function buildEditorState(args: {
  name: string;
  data: Record<string, unknown>;
  summary?: { title?: string; domain?: string };
  presets: Record<string, Preset> | null;
  catalogue?: Record<string, Record<string, unknown>>;
  newId: IdFactory;
}): LoadedScenario {
  const { name, data, summary, presets, newId } = args;
  const catalogue = args.catalogue ?? {};
  const isSpace = data.domain === "space" || summary?.domain === "space";
  const world = (data.world as { width?: number; height?: number }) || {};

  const spaceObjects = isSpace
    ? toSpaceObjects(data, catalogue, newId)
    : toOverheadObjects(data, newId);
  const spaceStations = toSpaceStations(data, newId);
  const airUnits = isSpace ? [] : toAirUnits(data, presets, newId);

  return {
    name,
    title: (data.name as string) || summary?.title || name,
    domain: isSpace ? "space" : "air-ground",
    world: {
      width: world.width ?? 300,
      height: world.height ?? 200,
      end_time: data.end_time as number,
      dt: data.dt as number,
    },
    baseScenario: data,
    airUnits,
    spaceObjects,
    spaceStations,
    selectedId: spaceObjects[0]?.id ?? airUnits[0]?.id ?? null,
  };
}

/** Objects that reference `catalogue.json` by name, so the caller knows to fetch it. */
export function needsCatalogue(data: Record<string, unknown>): boolean {
  return objectsOf(data, "objects").some((o) => Boolean(o.from_catalogue));
}

/** Turn `GET /catalogue` into a name-keyed lookup. */
export function catalogueIndex(catalogue: {
  objects?: readonly { name?: string }[];
}): Record<string, Record<string, unknown>> {
  const objects = Array.isArray(catalogue.objects) ? catalogue.objects : [];
  return Object.fromEntries(
    objects.map((o) => [o.name as string, o as Record<string, unknown>]),
  );
}

/**
 * Identify the preset for a loaded air/ground platform.
 *
 * Identity-first matching: unit name (e.g. "f-16-7", "mig-29-1") is the
 * strongest signal. Kind alone is NOT unique — both MiG-29 and F-16 are
 * "fighter", so a kind-only match would collapse distinct fighters onto the
 * first preset with that kind (mig-29).
 */
export function guessPresetKey(
  tpl: Record<string, unknown>,
  unitName: string | undefined,
  presets: Record<string, Preset> | null,
): string {
  if (!presets) return "mig-29";

  const entries = Object.entries(presets);
  const nameLc = (unitName ?? "").toLowerCase();
  const tplName = String(tpl.name ?? "").toLowerCase();
  const kind = String(tpl.kind ?? "").toLowerCase();
  const symbol = String(tpl.symbol ?? "").toLowerCase();
  const icon = String(tpl.icon ?? "").toLowerCase();

  // 1) unit name or template name contains the preset key
  const nameHaystack = `${nameLc} ${tplName}`;
  if (nameHaystack.trim()) {
    // longest preset keys first so "comm-link" matches before "comm"
    const byLength = [...entries].sort((a, b) => b[0].length - a[0].length);
    for (const [k] of byLength) {
      if (nameHaystack.includes(k.toLowerCase())) return k;
    }
  }

  // 2) exact symbol match
  if (symbol) {
    for (const [k, p] of entries) {
      const s = String((p.template as Record<string, unknown>).symbol ?? "").toLowerCase();
      if (s && s === symbol) return k;
    }
  }

  // 3) exact icon match, only if unambiguous
  if (icon) {
    const iconMatches = entries.filter(
      ([, p]) => String((p.template as Record<string, unknown>).icon ?? "").toLowerCase() === icon,
    );
    if (iconMatches.length === 1) return iconMatches[0][0];
  }

  // 4) exact kind match, only if unambiguous
  if (kind) {
    const kindMatches = entries.filter(
      ([, p]) => String((p.template as Record<string, unknown>).kind ?? "").toLowerCase() === kind,
    );
    if (kindMatches.length === 1) return kindMatches[0][0];
    // if ambiguous (both mig-29 and f-16 are "fighter"), keep falling through;
    // prefer a preset whose key starts with the kind prefix
    for (const [k] of kindMatches) {
      if (k.toLowerCase().startsWith(kind.slice(0, 3))) return k;
    }
  }

  return "mig-29";
}
