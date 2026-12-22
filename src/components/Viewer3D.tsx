"use client";
import { useEffect, useRef, useCallback, useMemo } from "react";
import type { RunResult } from "@/lib/types";
import { useStore } from "@/lib/store";

interface Props {
  result: RunResult | null;
  onReady?: () => void;
}

const EARTH_R_KM = 6378.137;
const DEFAULT_ALT_KM = 800;
const rad = (d: number) => d * (Math.PI / 180);
const num = (v: unknown, fallback: number) =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;

/**
 * Convert any orbit shape (store alt_km, engine a_km, Keplerian, or missing
 * fields) into the viewer's { a, e, inc, raan, argp, m0 } radians form.
 * Never returns an undefined `a`, so the globe math cannot NaN.
 */
function toViewerOrbit(raw: unknown) {
  const o = (raw ?? {}) as Record<string, unknown>;

  let a =
    typeof o.a_km === "number" && Number.isFinite(o.a_km) ? o.a_km : NaN;

  if (
    !Number.isFinite(a) &&
    typeof o.alt_km === "number" &&
    Number.isFinite(o.alt_km)
  ) {
    a = EARTH_R_KM + Math.max(0, o.alt_km);
  }

  if (!Number.isFinite(a)) {
    a = EARTH_R_KM + DEFAULT_ALT_KM;
  }

  return {
    a,
    e: num(o.e ?? o.ecc, 0),
    inc: rad(num(o.inc_deg, 0)),
    raan: rad(num(o.raan_deg, 0)),
    argp: rad(num(o.argp_deg, 0)),
    m0: rad(num(o.m0_deg ?? o.m_deg ?? o.u_deg, 0)),
    epoch: num(o.epoch_s, 0),
  };
}

function toSatellite(o: any) {
  const rawSegs: unknown[] =
    Array.isArray(o?.segments) && o.segments.length
      ? o.segments
      : o?.orbit
        ? [o.orbit]
        : [];
  const segs = rawSegs.length
    ? rawSegs.map(toViewerOrbit)
    : [toViewerOrbit(null)];

  return {
    name: o?.name ?? "sat",
    side: o?.side ?? "blue",
    min_elev: o?.payload?.min_elev_deg ?? 10,
    orbit: segs[0],
    segments: segs,
    lost_at: o?.lost_at ?? null,
  };
}

/**
 * Build a single minisim-replay-1 shell that carries BOTH air/ground
 * platforms (with templates + frames) AND space satellites (globe + sats).
 * The viewer can then render both from one payload instead of the user
 * having to flip between SPACE and AIR/GROUND tabs.
 */
function buildCombinedShell(opts: {
  runResult: any | null;
  spaceObjects: any[];
  spaceStations: any[];
  airUnits: any[];
  name: string;
}) {
  const { runResult, spaceObjects, spaceStations, airUnits, name } = opts;

  // ---- air/ground side ----
  const isSpaceResult =
    !!runResult &&
    (runResult.domain === "space" || Array.isArray(runResult.objects));
  const agReplay =
    runResult && !isSpaceResult
      ? runResult.replay ?? runResult
      : null;

  let platforms: any[] = [];
  let templates: Record<string, any> = {};
  let frames: any[] = [{ t: 0, p: [], d: [], s: [] }];
  let events: any[] = [];
  let shots: any[] = [];
  let sides: string[] = [];
  let terrain: any = { hills: [] };

  if (agReplay && Array.isArray(agReplay.platforms)) {
    platforms = agReplay.platforms;
    templates = agReplay.templates ?? {};
    frames =
      Array.isArray(agReplay.frames) && agReplay.frames.length
        ? agReplay.frames
        : frames;
    events = Array.isArray(agReplay.events) ? agReplay.events : [];
    shots = Array.isArray(agReplay.shots) ? agReplay.shots : [];
    sides = Array.isArray(agReplay.sides) ? agReplay.sides : [];
    terrain = agReplay.terrain ?? terrain;
  } else if (Array.isArray(airUnits) && airUnits.length) {
    // Static preview from store air units (no simulation run yet).
    templates = {};
    const pFrame: any[] = [];
    platforms = airUnits.map((u, i) => {
      const key = u.presetKey || `unit-${i}`;
      templates[key] = u.template ?? {};
      pFrame.push([
        u.pos?.[0] ?? 0,
        u.pos?.[1] ?? 0,
        u.altitude_km ?? 1,
        u.heading_deg ?? 0,
        1,
        0,
        1,
        1,
      ]);
      return {
        name: u.name,
        side: u.side ?? "blue",
        template: key,
        pos: u.pos ?? [0, 0],
      };
    });
    frames = [{ t: 0, p: pFrame, d: [], s: [] }];
    sides = Array.from(
      new Set(airUnits.map((u) => u.side).filter(Boolean)),
    ) as string[];
  }

  // ---- space side ----
  let satObjects: any[] = [];
  if (isSpaceResult) {
    satObjects = Array.isArray(runResult.objects) ? runResult.objects : [];
    if (Array.isArray(runResult.events) && runResult.events.length) {
      events = runResult.events;
    }
  } else {
    satObjects = (spaceObjects ?? []).map((o) => ({
      name: o.name,
      side: o.side,
      orbit: o.orbit,
      segments: o.orbit ? [o.orbit] : [],
      payload: o.payload,
      lost_at: null,
    }));
  }

  const satellites = satObjects.map(toSatellite);

  const anchor =
    (Array.isArray(spaceStations) && spaceStations[0]) ||
    (Array.isArray(runResult?.stations) && runResult.stations[0]) ||
    (Array.isArray(runResult?.targets) && runResult.targets[0]) ||
    null;

  const allSides = Array.from(
    new Set([
      ...sides,
      ...satObjects.map((o) => o.side).filter(Boolean),
    ]),
  );

  const end =
    agReplay?.end ??
    num(runResult?.end_time, 7200);

  return {
    format: "minisim-replay-1",
    name,
    width: 300,
    height: 200,
    end,
    winner: agReplay?.winner ?? null,
    losses: agReplay?.losses ?? {},
    sides: allSides,
    terrain,
    templates,
    platforms,
    frames,
    events,
    shots,
    space: satellites.length
      ? {
          origin:
            anchor && typeof anchor.lat === "number"
              ? { lat: anchor.lat, lon: num(anchor.lon, 0) }
              : { lat: 35, lon: 45 },
          satellites,
        }
      : null,
    // Mirror into top-level `sats` for viewers that read data.sats.
    sats: satellites,
  };
}

export function Viewer3D({ result, onReady }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const spaceObjects = useStore((s) => s.spaceObjects);
  const spaceStations = useStore((s) => s.spaceStations);
  const airUnits = useStore((s) => s.airUnits);
  const scenarioName = useStore((s) => s.scenarioName);

  // Always build a combined payload: platforms + satellites together.
  const shell = useMemo(
    () =>
      buildCombinedShell({
        runResult: result as any,
        spaceObjects: spaceObjects as any[],
        spaceStations: spaceStations as any[],
        airUnits: airUnits as any[],
        name: scenarioName || "Scenario",
      }),
    [result, spaceObjects, spaceStations, airUnits, scenarioName],
  );

  const shellRef = useRef(shell);
  shellRef.current = shell;

  const postShell = useCallback((payload: any) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try {
      win.postMessage(
        {
          type: "minisim-replay",
          data: payload,
          source: `Ran ${payload.name}`,
        },
        "*",
      );
    } catch {
      // iframe not ready — onLoad retries.
    }
  }, []);

  useEffect(() => {
    postShell(shell);
  }, [shell, postShell]);

  const handleLoad = useCallback(() => {
    onReady?.();
    setTimeout(() => {
      if (shellRef.current) postShell(shellRef.current);
    }, 300);
  }, [onReady, postShell]);

  return (
    <iframe
      ref={iframeRef}
      src="/viewer.html"
      title="Wargaming Simulator — Replay"
      className="absolute inset-0 w-full h-full border-0"
      style={{ background: "#0a1120" }}
      allow="fullscreen"
      onLoad={handleLoad}
    />
  );
}