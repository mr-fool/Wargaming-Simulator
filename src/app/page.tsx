"use client";
import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { api } from "@/lib/api";
import { useStore, uid } from "@/lib/store";
import { buildCurrentScenario } from "@/lib/scenarioBuilder";
import { buildEditorState, catalogueIndex, needsCatalogue } from "@/lib/scenarioImport";
import { createAssetForPreset } from "@/lib/assetFactory";
import type { ScenarioSummary, RunResult } from "@/lib/types";
import { ProjectTree } from "@/components/ProjectTree";
import { Editor } from "@/components/Editor";
import { Viewer3D } from "@/components/Viewer3D";
import AISettings from "@/components/AISettings";
import { Play, Loader2, AlertTriangle, FileText } from "lucide-react";

export default function Home() {
  const [scenarios, setScenarios] = useState<ScenarioSummary[]>([]);
  const [scenariosLoading, setScenariosLoading] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);

  // ---- after-action report (local model, optional) ----
  const [debrief, setDebrief] = useState<{ report: string; event_count: number } | null>(null);
  const [debriefBusy, setDebriefBusy] = useState(false);
  const [debriefError, setDebriefError] = useState<string | null>(null);
  // Every request carries a sequence number: a reply from an older run (or an
  // older click) must not overwrite what is on screen now.
  const debriefSeq = useRef(0);

  const resetDebrief = useCallback(() => {
    debriefSeq.current += 1;
    setDebrief(null);
    setDebriefError(null);
    setDebriefBusy(false);
  }, []);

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

  const worldWidth = useStore((s) => s.worldWidth);
  const worldHeight = useStore((s) => s.worldHeight);

  // Every /run carries a generation number. Bumping it makes a request that is
  // still in flight stale, so its late reply is dropped instead of overwriting
  // a scenario the user has changed since.
  const runSeq = useRef(0);
  const [viewerResetVersion, setViewerResetVersion] = useState(0);

  const invalidateRun = useCallback(() => {
    runSeq.current += 1;
    setRunning(false); // the dropped reply will not clear this itself
    setRunResult(null);
    setViewerResetVersion((version) => version + 1);
    resetDebrief();
  }, [setRunning, setRunResult, resetDebrief]);

  // ---- load a scenario file into the editor ----
  async function loadScenario(name: string, list?: ScenarioSummary[]) {
    invalidateRun();
    const currentPresets = useStore.getState().presets;
    try {
      const data =
        name === "empty-space"
          ? ((await api.getEmptySpace()) as Record<string, unknown>)
          : ((await api.getScenario(name)) as Record<string, unknown>);

      let catalogue: Record<string, Record<string, unknown>> = {};
      if (needsCatalogue(data)) {
        try {
          catalogue = catalogueIndex(await api.getCatalogue());
        } catch {
          /* fall back to the bare reference */
        }
      }

      const loaded = buildEditorState({
        name,
        data,
        summary: (list ?? scenarios).find((s) => s.name === name),
        presets: currentPresets,
        catalogue,
        newId: uid,
      });

      setScenario(name, loaded.title);
      setDomain(loaded.domain);
      setWorld(loaded.world);
      useStore.setState({
        baseScenario: loaded.baseScenario,
        airUnits: loaded.airUnits,
        spaceObjects: loaded.spaceObjects,
        spaceStations: loaded.spaceStations,
        selectedId: loaded.selectedId,
      });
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
      const preset = presets?.[presetKey];
      if (!preset) return;

      const created = createAssetForPreset({
        domain,
        presetKey,
        preset,
        airUnitCount: airUnits.length,
        spaceObjectCount: spaceObjects.length,
        stationCount: spaceStations.length,
        worldWidth,
        worldHeight,
        spawnDistanceKm,
        newId: uid,
      });

      if (created.kind === "air-unit") {
        addAirUnit(created.unit);
        useStore.setState({ selectedId: created.unit.id });
      } else if (created.kind === "space-object") {
        addSpaceObject(created.object);
        useStore.setState({ selectedId: created.object.id });
      } else if (created.kind === "station") {
        addSpaceStation(created.station);
        useStore.setState({ selectedId: created.station.id });
      }

      // Adding a unit changes the scenario, so the previous replay no longer
      // describes what is on screen: clear it instead of leaving it running.
      invalidateRun();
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
      invalidateRun,
    ],
  );

  // ---- start a brand-new empty scenario from scratch ----
  const newScenario = useCallback(
    (kind: "space" | "air-ground") => {
      setDomain(kind);
      setScenario(kind === "space" ? "new-space-scenario" : "new-battle-scenario", kind === "space" ? "New Space Scenario" : "New Battle Scenario");
      setWorld({ width: 300, height: 200, end_time: kind === "space" ? 7200 : 3600, dt: kind === "space" ? 10 : 2 });
      invalidateRun();
      useStore.setState({
        baseScenario: null,
        airUnits: [],
        spaceObjects: [],
        spaceStations: [],
        selectedId: null,
      });
    },
    [setDomain, setScenario, setWorld, invalidateRun],
  );

  // ---- run the current scenario ----
  const runScenario = useCallback(async () => {
    const seq = runSeq.current + 1;
    runSeq.current = seq;
    setRunning(true);
    setRunError(null);
    resetDebrief();
    try {
      const scn = buildCurrentScenario();
      const res = (await api.run({ scenario: scn, seed: 7 })) as RunResult;
      if (seq !== runSeq.current) return; // the scenario changed while this ran
      setRunResult(res);
    } catch (e: unknown) {
      if (seq !== runSeq.current) return;
      setRunError(e instanceof Error ? e.message : String(e));
    } finally {
      if (seq === runSeq.current) setRunning(false);
    }
  }, [domain, scenarioName, spaceObjects, spaceStations, airUnits, setRunning, setRunError, setRunResult, resetDebrief]);

  // ---- ask the local model for a debrief of the last run ----
  const generateDebrief = useCallback(async () => {
    if (!runResult) return;
    const seq = debriefSeq.current + 1;
    debriefSeq.current = seq;
    setDebriefBusy(true);
    setDebriefError(null);
    try {
      const res = await api.debrief(runResult);
      if (seq !== debriefSeq.current) return; // a newer run or click superseded this
      const report = res.report.trim();
      if (!report) {
        setDebrief(null);
        setDebriefError("The model returned an empty report. Try again.");
      } else {
        setDebrief({ report, event_count: res.event_count });
      }
    } catch (e: unknown) {
      if (seq !== debriefSeq.current) return;
      setDebriefError(e instanceof Error ? e.message : String(e));
    } finally {
      if (seq === debriefSeq.current) setDebriefBusy(false);
    }
  }, [runResult]);

  // The editor and the inspector write to the store directly (add, remove,
  // edit, domain switch), so watch the scenario slices instead of threading a
  // callback through every action: once any of them changes, the replay on
  // screen no longer describes the scenario and is dropped.
  useEffect(() => {
    return useStore.subscribe((state, prev) => {
      if (!state.runResult) return;
      const changed =
        state.domain !== prev.domain ||
        state.scenarioName !== prev.scenarioName ||
        state.airUnits !== prev.airUnits ||
        state.spaceObjects !== prev.spaceObjects ||
        state.spaceStations !== prev.spaceStations;
      if (changed) invalidateRun();
    });
  }, [invalidateRun]);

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
        const objects = Array.isArray(r.objects) ? r.objects.length : 0;
        const frames = Array.isArray(r.frames) ? r.frames.length : 0;
        const events = Array.isArray(r.events) ? r.events.length : 0;
        return { text: `${r.name}: ${objects} objects · ${frames} frames · ${events} events`, color: "text-[#1f8a70]" };
      }
      const replay = r.replay;
      if (!replay) {
        return { text: "run result is malformed: no replay block", color: "text-[#e0524a]" };
      }
      const units = Array.isArray(replay.platforms) ? replay.platforms.length : 0;
      const events = Array.isArray(replay.events) ? replay.events.length : 0;
      const label = typeof replay.name === "string" && replay.name !== "" ? replay.name : "air-ground";
      return { text: `${label}: winner=${replay.winner ?? "—"} · ${units} units · ${events} events`, color: "text-[#1f8a70]" };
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
          <button
            onClick={() => void generateDebrief()}
            disabled={!runResult || debriefBusy}
            className="flex items-center gap-1.5 px-3 py-1 rounded border border-[#243049] text-[#d6dde8] text-[11px] hover:border-[#f5b73d] disabled:opacity-40 disabled:hover:border-[#243049]"
            title="Ask the local model for an after-action report on this run"
          >
            {debriefBusy ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileText className="w-3 h-3" />}
            {debriefBusy ? "Debriefing…" : "Debrief"}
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
          <Viewer3D result={runResult} resetVersion={viewerResetVersion} />
          {(debrief || debriefError || debriefBusy) && (
            <div className="absolute left-3 bottom-3 w-[420px] max-h-[50%] overflow-auto rounded border border-[#243049] bg-[#0f1320]/95 p-3 text-[11px] shadow-xl">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-[#f5b73d]">After-action report</span>
                <button
                  onClick={() => resetDebrief()}
                  className="text-[#7a8699] hover:text-[#d6dde8]"
                  title="Close"
                >
                  close
                </button>
              </div>
              {debriefBusy && <div className="text-[#7a8699]">asking the local model…</div>}
              {debriefError && <div className="text-[#e06c75]">{debriefError}</div>}
              {debrief && (
                <>
                  <div className="whitespace-pre-wrap leading-relaxed">{debrief.report}</div>
                  <div className="mt-2 text-[10px] text-[#7a8699]">
                    summarised {debrief.event_count} events
                  </div>
                </>
              )}
            </div>
          )}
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
