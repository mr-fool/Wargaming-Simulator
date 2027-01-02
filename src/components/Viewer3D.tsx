"use client";
import { useEffect, useRef, useCallback, useMemo } from "react";
import type { RunResult } from "@/lib/types";
import { useStore } from "@/lib/store";

interface Props {
  result: RunResult | null;
  resetVersion: number;
  onReady?: () => void;
}

const EARTH_R_KM = 6378.137;
const DEFAULT_ALT_KM = 800;
const rad = (d: number) => d * (Math.PI / 180);
const num = (v: unknown, fallback: number) =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;

const VALID_ICONS = new Set([
  "fighter",
  "drone",
  "scout",
  "jammer",
  "radar",
  "launcher",
  "default",
]);

function resolveAirIcon(
  tpl: Record<string, unknown>,
  presetKey?: string,
): string {
  const candidates = [tpl.icon, tpl.kind, presetKey];
  for (const c of candidates) {
    if (typeof c === "string") {
      const k = c.toLowerCase();
      if (VALID_ICONS.has(k)) return k;
    }
  }
  const key = `${presetKey ?? ""} ${tpl.kind ?? ""}`.toLowerCase();
  if (key.includes("mig") || key.includes("f-16") || key.includes("fighter")) {
    return "fighter";
  }
  if (key.includes("geran") || key.includes("wasp") || key.includes("drone")) {
    return "drone";
  }
  if (key.includes("scout")) return "scout";
  if (key.includes("crow") || key.includes("jammer")) return "jammer";
  if (key.includes("radar")) return "radar";
  if (key.includes("launcher") || key.includes("sam")) return "launcher";
  return "default";
}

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
 * Duration of a finished run, or 0 when there is nothing to replay (no run yet,
 * or a result without frames). The viewer keeps Play and the scrubber disabled
 * while the duration is 0.
 */
export function replayDuration(runResult: any | null): number {
  if (!runResult) return 0;
  const isSpace =
    runResult.domain === "space" || Array.isArray(runResult.objects);
  const run = isSpace ? runResult : (runResult.replay ?? runResult);
  const frames = run.frames;
  if (!Array.isArray(frames) || frames.length < 2) return 0;
  if (!isSpace && !Array.isArray(run.platforms)) return 0;
  const lastFrame = num(frames[frames.length - 1]?.t, 0);
  return Math.max(0, num(isSpace ? run.end_time : run.end, lastFrame));
}

export function buildCombinedShell(opts: {
  runResult: any | null;
  spaceObjects: any[];
  spaceStations: any[];
  airUnits: any[];
  name: string;
}) {
  const { runResult, spaceObjects, spaceStations, airUnits, name } = opts;

  const isSpaceResult =
    !!runResult &&
    (runResult.domain === "space" || Array.isArray(runResult.objects));
  const agReplay =
    runResult && !isSpaceResult ? runResult.replay ?? runResult : null;

  let satObjects: any[] = [];
  if (isSpaceResult) {
    satObjects = Array.isArray(runResult.objects) ? runResult.objects : [];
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

  let platforms: any[] = [];
  let templates: Record<string, any> = {};
  let frames: any[] = [{ t: 0, p: [], d: [], s: [] }];
  let events: any[] = [];
  let shots: any[] = [];
  let sides: string[] = [];
  let terrain: any = { hills: [] };
  let winner: string | null = agReplay?.winner ?? null;
  let losses: Record<string, number> = agReplay?.losses ?? {};
  const end = replayDuration(runResult);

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
    const pFrame: any[] = [];
    platforms = airUnits.map((u: any, i: number) => {
      const key = u.presetKey || `unit-${i}`;
      const tpl = (u.template ?? {}) as Record<string, unknown>;
      templates[key] = tpl;

      const icon = resolveAirIcon(tpl, u.presetKey);
      const domain =
        (typeof tpl.domain === "string" ? tpl.domain : undefined) ??
        (icon === "radar" || icon === "launcher" ? "ground" : "air");
      const isGround = domain === "ground";

      pFrame.push([
        u.pos?.[0] ?? 0,
        u.pos?.[1] ?? 0,
        isGround ? 0 : (u.altitude_km ?? 1),
        u.heading_deg ?? 0,
        1,
        0,
        isGround ? 2 : 1,
        isGround ? -1 : 1,
      ]);

      return {
        name: u.name,
        side: u.side ?? "blue",
        template: key,
        pos: u.pos ?? [0, 0],

        // Flattened fields the replay viewer expects.
        kind: (typeof tpl.kind === "string" ? tpl.kind : undefined) ?? icon,
        icon,
        domain,
        comms_km:
          typeof tpl.comms_km === "number" ? tpl.comms_km : 150,
        mobile:
          typeof tpl.mobile === "boolean" ? tpl.mobile : !isGround,
      };
    });
    frames = [{ t: 0, p: pFrame, d: [], s: [] }];
    sides = Array.from(
      new Set(airUnits.map((u: any) => u.side).filter(Boolean)),
    ) as string[];
  }

  const allSides = Array.from(
    new Set([...sides, ...satObjects.map((o) => o.side).filter(Boolean)]),
  );

  const anchor =
    (Array.isArray(spaceStations) && spaceStations[0]) ||
    (Array.isArray(runResult?.stations) && runResult.stations[0]) ||
    (Array.isArray(runResult?.targets) && runResult.targets[0]) ||
    null;

  return {
    format: "minisim-replay-1",
    name,
    width: 300,
    height: 200,
    end,
    winner,
    losses,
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
    sats: satellites,
  };
}

export function Viewer3D({ result, resetVersion, onReady }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const spaceObjects = useStore((s) => s.spaceObjects);
  const spaceStations = useStore((s) => s.spaceStations);
  const airUnits = useStore((s) => s.airUnits);
  const scenarioName = useStore((s) => s.scenarioName);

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
  const replayRef = useRef(result !== null);
  const lastResetVersion = useRef(resetVersion);
  const previousResult = useRef(result);
  useEffect(() => {
    shellRef.current = shell;
    replayRef.current = result !== null;
  }, [shell, result]);

  const postReset = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const target = window.location.origin;
    try {
      win.postMessage(
        { type: "minisim-reset" },
        target === "null" ? "*" : target,
      );
    } catch {
      // iframe not ready — onLoad retries.
    }
  }, []);

  const postShell = useCallback((payload: any, autoplay: boolean) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    // The viewer is served from our own origin, so messages are addressed to
    // that origin only. "*" would let any document that ever occupies the
    // frame receive the whole replay payload.
    const target = window.location.origin;
    try {
      win.postMessage(
        {
          type: "minisim-replay",
          data: payload,
          source: `Ran ${payload.name}`,
          autoplay,
        },
        target === "null" ? "*" : target,
      );
    } catch {
      // iframe not ready — onLoad retries.
    }
  }, []);

  useEffect(() => {
    const resetRequested =
      resetVersion !== lastResetVersion.current ||
      (previousResult.current !== null && result === null);
    lastResetVersion.current = resetVersion;
    previousResult.current = result;
    if (resetRequested) postReset();
    postShell(shell, result !== null);
  }, [result, resetVersion, shell, postReset, postShell]);

  const handleLoad = useCallback(() => {
    onReady?.();
    setTimeout(() => {
      if (shellRef.current) {
        postReset();
        postShell(shellRef.current, replayRef.current);
      }
    }, 300);
  }, [onReady, postReset, postShell]);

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