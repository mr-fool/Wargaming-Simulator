"use client";
import { useEffect, useRef, useCallback } from "react";
import type { RunResult } from "@/lib/types";

interface Props {
  result: RunResult | null;
  onReady?: () => void;
}

/**
 * Viewer3D — embeds the original minisim Replay.html (in /public/viewer.html)
 * in an iframe and feeds it replay data via postMessage. This gives the user
 * the exact polished playback experience of the standalone HTML viewer:
 * terrain mesh with shaded hills, unit icons, comms links, detections, shots,
 * 4 follow cameras, and a globe view for satellite scenarios.
 */
export function Viewer3D({ result, onReady }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const resultRef = useRef<RunResult | null>(result);

  // Push a run result to the iframe.
  const postReplay = useCallback((r: RunResult | null) => {
    if (!r) return;
    const iframe = iframeRef.current?.contentWindow;
    if (!iframe) return;
    try {
      if (r.domain === "air-ground") {
        iframe.postMessage(
          { type: "minisim-replay", data: r.replay, source: `Ran ${r.replay.name}` },
          "*",
        );
      } else {
        const synthetic = buildSpaceReplayShell(r);
        iframe.postMessage(
          { type: "minisim-replay", data: synthetic, source: `Ran ${r.name}` },
          "*",
        );
      }
    } catch {
      // iframe might not be ready yet — the onLoad handler will retry.
    }
  }, []);

  // Keep the latest result in a ref so the onLoad handler can read it.
  useEffect(() => {
    resultRef.current = result;
    // If the iframe is already loaded, push the new result immediately.
    postReplay(result);
  }, [result, postReplay]);

  // When the iframe finishes loading, push whatever result we have.
  const handleLoad = useCallback(() => {
    onReady?.();
    // Give the viewer's script a tick to register its message listener.
    setTimeout(() => {
      if (resultRef.current) {
        postReplay(resultRef.current);
      }
    }, 300);
  }, [onReady, postReplay]);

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

/**
 * Build a minisim-replay-1 shell for a space scenario so the original viewer's
 * globe view can render the satellites. Each satellite carries its orbit
 * segments (start orbit, then the orbit after every burn the engine made), so
 * the globe replays manoeuvres instead of drawing one fixed orbit.
 */
type OrbitLike = import("@/lib/types").OrbitDict;
const rad = (d: number | undefined) => (d ?? 0) * (Math.PI / 180);
function toViewerOrbit(o: OrbitLike) {
  return {
    a: o.a_km,
    e: o.e,
    inc: rad(o.inc_deg),
    raan: rad(o.raan_deg),
    argp: rad(o.argp_deg),
    m0: rad(o.m0_deg ?? o.m_deg),
    epoch: o.epoch_s ?? 0,
  };
}

function buildSpaceReplayShell(r: import("@/lib/types").SpaceRunResult) {
  const end = r.end_time || 7200;
  // Centre the "battle area" on the scenario's first ground target or station.
  const anchor = r.targets?.[0] ?? r.stations?.[0];
  return {
    format: "minisim-replay-1",
    name: r.name,
    width: 300,
    height: 200,
    end,
    winner: null,
    losses: {},
    sides: Array.from(new Set(r.objects.map((o) => o.side))) as string[],
    terrain: { hills: [] },
    platforms: [],
    frames: [{ t: 0, p: [], d: [], s: [] }],
    events: r.events.map(([t, kind, text]) => [t, kind, text]),
    shots: [],
    space: {
      origin: anchor ? { lat: anchor.lat, lon: anchor.lon } : { lat: 35, lon: 45 },
      satellites: r.objects
        .filter((o) => o.orbit)
        .map((o) => {
          const segs = (o.segments?.length ? o.segments : [o.orbit!]).map(toViewerOrbit);
          return {
            name: o.name,
            side: o.side,
            min_elev: o.payload?.min_elev_deg ?? 10,
            orbit: segs[0],
            segments: segs,
            lost_at: o.lost_at ?? null,
          };
        }),
    },
  };
}
