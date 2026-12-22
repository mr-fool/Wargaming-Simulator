"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import { api } from "@/lib/api";
import { useStore, uid, type AirUnitEntry, type SpaceObjectEntry, type SpaceOrbit, type SpaceStationEntry } from "@/lib/store";
import { buildCurrentScenario } from "@/lib/scenarioBuilder";
import type { ScenarioSummary, Preset, RunResult } from "@/lib/types";
import { ProjectTree } from "@/components/ProjectTree";
import { Editor } from "@/components/Editor";
import { Viewer3D } from "@/components/Viewer3D";
import AISettings from "@/components/AISettings";
import { Play, Loader2, AlertTriangle } from "lucide-react";

export default function Home() {
  const [scenarios, setScenarios] = useState<ScenarioSummary[]>([]);
  const [scenariosLoading, setScenariosLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);

  // spawn distance from battlefield center for new air/ground assets (km)
  const [spawnDistanceKm, setSpawnDistanceKm] = useState(80);

  // store hooks
  const domain = useStore((s) => s.domain);
  const presets = useStore((s) => s.presets);
  const setPresets = useStore((s) => s.setPresets);
  const setScenario = useStore((s) => s.setScenario);
  const scenarioName = useStore((s) => s.scenarioName);
  const airUnits = useStore((s) => s.airUnits);
  const spaceObjects = useStore((s) => s.spaceObjects);
  const spaceStations = useStore((s) => s.spaceStations);
  const setDomain = useStore((s) => s.setDomain);
  const addAirUnit = useStore((s) => s.addAirUnit);
  const addSpaceObject = useStore((s) => s.addSpaceObject);
  const addSpaceStation = useStore((s) => s.addSpaceStation);
  const setWorld = useStore((s) => s.setWorld);
  const isRunning = useStore((s) => s.isRunning);
  const runError = useStore((s) => s.runError);
  const runResult = useStore((s) => s.runResult);
  const setRunning = useStore((s) => s.setRunning);
  const setRunError = useStore((s) => s.setRunError);
  const setRunResult = useStore((s) => s.setRunResult);

  const worldWidth = useStore(
    (s) => (s as unknown as { worldWidth?: number }).worldWidth ?? 300,
  );
  const worldHeight = useStore(
    (s) => (s as unknown as { worldHeight?: number }).worldHeight ?? 200,
  );

  // ---- load a scenario file into the editor ----
  async function loadScenario(name: string, list?: ScenarioSummary[]) {
    const currentPresets = useStore.getState().presets;
    try {
      let data: Record<string, unknown>;
      if (name === "empty-space") {
        data = await api.getEmptySpace();
      } else {
        data = await api.getScenario(name);
      }
      const summary = (list ?? scenarios).find((s) => s.name === name);
      const isSpace = data.domain === "space" || summary?.domain === "space";
      setScenario(name, (data.name as string) || summary?.title || name);
      setDomain(isSpace ? "space" : "air-ground");
      setWorld({
        width: (data.world as { width?: number })?.width ?? 300,
        height: (data.world as { height?: number })?.height ?? 200,
        end_time: data.end_time as number,
        dt: data.dt as number,
      });

      if (isSpace) {
        const rawObjects = (data.objects as Record<string, unknown>[]) || [];
        let catalogue: Record<string, Record<string, unknown>> = {};
        if (rawObjects.some((o) => o.from_catalogue)) {
          try {
            const cat = await api.getCatalogue();
            catalogue = Object.fromEntries(cat.objects.map((c) => [c.name, c as unknown as Record<string, unknown>]));
          } catch {
            /* fall back to the bare reference */
          }
        }
        const objects = rawObjects.map((spec) => {
          const o = spec.from_catalogue ? { ...(catalogue[spec.from_catalogue as string] ?? {}), ...spec } : spec;
          return {
            id: uid("obj"),
            presetKey: "leo-sat",
            name: (o.name as string) || (o.from_catalogue as string) || "Object",
            side: (o.side as "blue" | "red") || "none",
            orbit: (o.orbit as SpaceOrbit) || { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 },
            dv_kms: o.dv_kms as number | undefined,
            avoid: o.avoid as boolean | undefined,
            payload: (o.payload as { type: string; min_elev_deg: number }) || null,
            signature: o.signature as number | undefined,
            sequence: ((o.sequence as Record<string, unknown>[]) || []).map((s) => ({ ...s })),
            sensors: ((o.sensors as Record<string, unknown>[]) || []).map((s) => ({ ...s })),
            from_catalogue: o.from_catalogue as string | undefined,
            kind: o.kind as string | undefined,
            spec: { ...spec },
          };
        }) as SpaceObjectEntry[];
        const stations = ((data.stations as Record<string, unknown>[]) || []).map((s) => ({
          id: uid("stn"),
          presetKey: "ground-radar-site",
          name: s.name as string,
          side: (s.side as "blue" | "red") || "blue",
          lat: s.lat as number,
          lon: s.lon as number,
          sensors: ((s.sensors as Record<string, unknown>[]) || []).map((x) => ({ ...x })),
          spec: { ...s },
        })) as SpaceStationEntry[];
        useStore.setState({
          baseScenario: data,
          spaceObjects: objects,
          spaceStations: stations,
          airUnits: [],
          selectedId: objects[0]?.id ?? null,
        });
      } else {
        const templates = (data.templates as Record<string, Record<string, unknown>>) || {};
        const platforms = (data.platforms as Record<string, unknown>[]) || [];
        const units: AirUnitEntry[] = platforms.map((p) => {
          const tplName = p.template as string;
          const { name, side, pos, template: _t, altitude, heading, waypoints, ...own } = p;
          void _t;
          const tpl: Record<string, unknown> = { ...(templates[tplName] || {}), ...own };
          if (tpl.kind === undefined && tplName) tpl.kind = tplName;
          const presetKey = guessPresetKey(tpl, name as string, currentPresets);
          const xyz = (pos as number[]) || [0, 0];
          return {
            id: uid("u"),
            presetKey,
            name: name as string,
            side: (side as "blue" | "red") || "blue",
            pos: [xyz[0], xyz[1]] as [number, number],
            altitude_km: (altitude as number | undefined) ?? (xyz.length > 2 ? xyz[2] : undefined),
            heading_deg: (heading as number) ?? 0,
            speed_kms: tpl.max_speed as number | undefined,
            waypoints: waypoints as number[][] | undefined,
            template: tpl,
          };
        });
        useStore.setState({
          baseScenario: data,
          airUnits: units,
          spaceObjects: [],
          spaceStations: [],
          selectedId: units[0]?.id ?? null,
        });
      }
      setRunResult(null);
    } catch (e: unknown) {
      setBootError(e instanceof Error ? e.message : String(e));
    }
  }

  // ---- bootstrap: scenarios + presets ----
  useEffect(() => {
    (async () => {
      try {
        const [sc, pr] = await Promise.all([api.listScenarios(), api.getPresets()]);
        setScenarios(sc);
        setPresets(pr);
        await loadScenario("orbital_watch", sc);
      } catch (e: unknown) {
        setBootError(e instanceof Error ? e.message : String(e));
      } finally {
        setScenariosLoading(false);
      }
    })();
  }, []);

  // ---- add an asset from a preset ----
  const addAsset = useCallback(
    (presetKey: string) => {
      if (!presets) return;
      const p = presets[presetKey];
      if (!p) return;

      if (domain === "space") {
        if (p.type === "space") {
          const t = p.template as Record<string, unknown>;
          const orbit =
            (t.orbit as { alt_km?: number; inc_deg: number; raan_deg: number; u_deg: number }) || {
              alt_km: 800,
              inc_deg: 53,
              raan_deg: 0,
              u_deg: 0,
            };
          const obj: SpaceObjectEntry = {
            id: uid("obj"),
            presetKey,
            name: `Sat-${spaceObjects.length + 1}`,
            side: "blue",
            orbit: { ...orbit },
            dv_kms: (t.dv_kms as number) ?? 0.1,
            avoid: (t.avoid as boolean) ?? false,
            payload: (t.payload as { type: string; min_elev_deg: number }) || null,
            signature: (t.signature as number) ?? 1.0,
            sequence: [],
            sensors: ((t.sensors as Record<string, unknown>[]) || []).map((s) => ({ ...s })),
          };
          addSpaceObject(obj);
          useStore.setState({ selectedId: obj.id });
        } else if (p.type === "space-ground") {
          const st: SpaceStationEntry = {
            id: uid("stn"),
            presetKey,
            name: `Site-${spaceStations.length + 1}`,
            side: "blue",
            lat: p.defaults.lat ?? 35,
            lon: p.defaults.lon ?? -100,
            sensors: ((p.template.sensors as unknown as Record<string, unknown>[]) || []).map(
              (s) => ({ ...s }),
            ),
          };
          addSpaceStation(st);
          useStore.setState({ selectedId: st.id });
        }
      } else {
        const tpl = JSON.parse(JSON.stringify(p.template)) as Record<string, unknown>;

        // Spawn at spawnDistanceKm from battlefield center, random bearing,
        // clamped inside world bounds.
        const cx = worldWidth / 2;
        const cy = worldHeight / 2;
        const maxR = Math.max(0, Math.min(cx, cy) - 2);
        const r = Math.max(0, Math.min(spawnDistanceKm, maxR));
        const theta = Math.random() * Math.PI * 2;
        const x = Math.min(worldWidth - 2, Math.max(2, cx + Math.cos(theta) * r));
        const y = Math.min(worldHeight - 2, Math.max(2, cy + Math.sin(theta) * r));

        // Face the battlefield center so new units converge and engage instead
        // of flying off along a fixed preset heading (e.g. 90° north).
        const headingToCenterDeg =
          ((Math.atan2(cy - y, cx - x) * 180) / Math.PI + 360) % 360;

        const u: AirUnitEntry = {
          id: uid("u"),
          presetKey,
          name: `${presetKey}-${airUnits.length + 1}`,
          side: "blue",
          pos: [x, y],
          altitude_km: p.defaults.altitude_km,
          heading_deg: headingToCenterDeg,
          speed_kms: p.defaults.speed_kms,
          template: tpl,
        };

        addAirUnit(u);
        useStore.setState({ selectedId: u.id });
      }
    },
    [
      domain,
      presets,
      spaceObjects.length,
      spaceStations.length,
      airUnits.length,
      addSpaceObject,
      addSpaceStation,
      addAirUnit,
      spawnDistanceKm,
      worldWidth,
      worldHeight,
    ],
  );

  // ---- start a brand-new empty scenario from scratch ----
  const newScenario = useCallback(
    (kind: "space" | "air-ground") => {
      setDomain(kind);
      setScenario(kind === "space" ? "new-space-scenario" : "new-battle-scenario", kind === "space" ? "New Space Scenario" : "New Battle Scenario");
      setWorld({ width: 300, height: 200, end_time: kind === "space" ? 7200 : 3600, dt: kind === "space" ? 10 : 2 });
      setRunResult(null);
      useStore.setState({
        baseScenario: null,
        airUnits: [],
        spaceObjects: [],
        spaceStations: [],
        selectedId: null,
      });
    },
    [setDomain, setScenario, setWorld, setRunResult],
  );

  // ---- run the current scenario ----
  const runScenario = useCallback(async () => {
    setRunning(true);
    setRunError(null);
    try {
      const scn = buildCurrentScenario();
      const res = (await api.run({ scenario: scn, seed: 7 })) as RunResult;
      setRunResult(res);
    } catch (e: unknown) {
      setRunError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }, [domain, scenarioName, spaceObjects, spaceStations, airUnits, setRunning, setRunError, setRunResult]);

  // ---- Enter key triggers Run (when not focused in an input) ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) {
        return;
      }
      if (!isRunning) {
        e.preventDefault();
        void runScenario();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isRunning, runScenario]);

  // ---- status line ----
  const status = useMemo(() => {
    if (bootError) return { text: `boot error: ${bootError}`, color: "text-[#e0524a]" };
    if (scenariosLoading) return { text: "loading scenarios…", color: "text-[#7a8699]" };
    if (isRunning) return { text: "running simulation…", color: "text-[#f5b73d]" };
    if (runError) return { text: `run error: ${runError}`, color: "text-[#e0524a]" };
    if (runResult) {
      const r = runResult;
      if (r.domain === "space") {
        return { text: `${r.name}: ${r.objects.length} objects · ${r.frames.length} frames · ${r.events.length} events`, color: "text-[#1f8a70]" };
      }
      return { text: `${r.replay.name}: winner=${r.replay.winner ?? "—"} · ${r.replay.platforms.length} units · ${r.replay.events.length} events`, color: "text-[#1f8a70]" };
    }
    return { text: `scenario: ${scenarioName} — press Run (or Enter) to simulate`, color: "text-[#7a8699]" };
  }, [bootError, scenariosLoading, isRunning, runError, runResult, scenarioName]);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0b0f1a] text-[#d6dde8] overflow-hidden">
      {/* ===== top bar ===== */}
      <header className="h-10 flex items-center px-3 border-b border-[#243049] bg-[#0f1320] shrink-0">
        <div className="flex items-center gap-2">
          <div className="font-semibold text-sm tracking-tight">Wargaming Simulator</div>
          <span className="text-[10px] text-[#7a8699] ml-2">mission-level wargame · air / ground / space</span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2 text-[11px]">
          <span className={`flex items-center gap-1 ${status.color}`}>
            {isRunning && <Loader2 className="w-3 h-3 animate-spin" />}
            {runError && <AlertTriangle className="w-3 h-3" />}
            {status.text}
          </span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          {domain === "air-ground" && (
            <label
              className="flex items-center gap-1 text-[10px] text-[#7a8699]"
              title="Distance (km) from battlefield center for newly added air/ground assets"
            >
              Spawn dist
              <input
                type="number"
                min={0}
                step={5}
                value={spawnDistanceKm}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setSpawnDistanceKm(Number.isFinite(v) ? Math.max(0, v) : 0);
                }}
                className="w-16 bg-[#0b0f1a] border border-[#243049] rounded px-1.5 py-0.5 text-[11px] text-[#d6dde8] focus:outline-none focus:border-[#f5b73d]"
              />
              km
            </label>
          )}
          <AISettings />
          <button
            onClick={() => void runScenario()}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#1f8a70] text-[#0b0f1a] text-[11px] font-semibold hover:bg-[#1f8a70]/90 disabled:opacity-50"
            title="Run the scenario (or press Enter)"
          >
            {isRunning ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
            {isRunning ? "Running…" : "Run"}
          </button>
        </div>
      </header>

      {/* ===== three-panel body ===== */}
      <div className="flex-1 grid grid-cols-[220px_1fr_360px] min-h-0">
        {/* left: project tree */}
        <aside className="border-r border-[#243049] bg-[#0f1320] min-h-0">
          <ProjectTree
            scenarios={scenarios}
            onPickScenario={(name) => void loadScenario(name)}
            onAddAsset={addAsset}
            onNewScenario={newScenario}
          />
        </aside>

        {/* center: 3D viewer (embedded original minisim Replay) */}
        <main className="relative bg-[#05080f] grid-bg min-h-0">
          <Viewer3D result={runResult} />
          {isRunning && (
            <div className="absolute inset-0 bg-[#0b0f1a]/60 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <Loader2 className="w-8 h-8 mx-auto animate-spin text-[#f5b73d]" />
                <div className="text-xs text-[#d6dde8] mt-2">running simulation…</div>
              </div>
            </div>
          )}
        </main>

        {/* right: editor */}
        <aside className="border-l border-[#243049] bg-[#0f1320] min-h-0">
          <Editor />
        </aside>
      </div>
    </div>
  );
}

// ---- helpers ----------------------------------------------------------------
/**
 * Identify the preset for a loaded air/ground platform.
 *
 * Identity-first matching: unit name (e.g. "f-16-7", "mig-29-1") is the
 * strongest signal. Kind alone is NOT unique — both MiG-29 and F-16 are
 * "fighter", so a kind-only match would collapse distinct fighters onto the
 * first preset with that kind (mig-29).
 */
function guessPresetKey(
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
      const kl = k.toLowerCase();
      if (nameHaystack.includes(kl)) return k;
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