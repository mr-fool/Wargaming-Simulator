"use client";
import { useStore } from "@/lib/store";
import { api } from "@/lib/api";
import { buildCurrentSpaceScenario, defaultPassTime } from "@/lib/scenarioBuilder";
import type { Preset, VerifyResult } from "@/lib/types";
import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, Plus, Trash2, Gauge, Rocket } from "lucide-react";

export function Editor() {
  const domain = useStore((s) => s.domain);
  return domain === "space" ? <SpaceEditor /> : <AirGroundEditor />;
}

// ============================================================================
// Space editor
// ============================================================================
function SpaceEditor() {
  const objects = useStore((s) => s.spaceObjects);
  const stations = useStore((s) => s.spaceStations);
  const selectedId = useStore((s) => s.selectedId);
  const presets = useStore((s) => s.presets);

  const selectedObj = objects.find((o) => o.id === selectedId) || null;
  const selectedStation = stations.find((s) => s.id === selectedId) || null;

  if (selectedObj) return <SpaceObjectForm obj={selectedObj} preset={presets?.[selectedObj.presetKey]} />;
  if (selectedStation) return <StationForm station={selectedStation} preset={presets?.[selectedStation.presetKey]} />;
  return <EmptyHint text="Select an object or station from the tree, or add one with 'Add Asset'." />;
}

function SpaceObjectForm({
  obj,
  preset,
}: {
  obj: ReturnType<typeof useStore.getState>["spaceObjects"][number];
  preset?: Preset;
}) {
  const update = useStore((s) => s.updateSpaceObject);
  // Position in the list sets the default pass time over a battle (5 min, 10 min, ...).
  const satIndex = useStore((s) => s.spaceObjects.findIndex((o) => o.id === obj.id));
  const verifyResults = useStore((s) => s.verifyResults);
  const setVerifyResult = useStore((s) => s.setVerifyResult);
  const verify = verifyResults[obj.id];
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const orbit = obj.orbit;

  async function doVerify() {
    setVerifying(true);
    setVerifyError(null);
    try {
      // Send the whole scenario so Verify runs the same engine steps as Run,
      // with every other object (rendezvous targets included) in place.
      const scenario = buildCurrentSpaceScenario();
      const res = await api.verifyMission({ scenario, object: obj.name });
      setVerifyResult(obj.id, res);
    } catch (e: unknown) {
      setVerifyError(e instanceof Error ? e.message : String(e));
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="h-full flex flex-col text-xs">
      <Header
        title={`${obj.name}`}
        subtitle={`${obj.side.toUpperCase()} · ${preset?.label ?? obj.presetKey}`}
        icon={<Rocket className="w-3.5 h-3.5" />}
      />

      <div className="flex-1 overflow-y-auto scroll-thin p-3 space-y-4">
        {/* Identity */}
        <Group label="Identity">
          <Field label="Name">
            <input
              className="input-dark w-full"
              value={obj.name}
              onChange={(e) => update(obj.id, { name: e.target.value })}
            />
          </Field>
          <Field label="Side">
            <select
              className="input-dark w-full"
              value={obj.side}
              onChange={(e) => update(obj.id, { side: e.target.value as "blue" | "red" })}
            >
              <option value="blue">blue</option>
              <option value="red">red</option>
            </select>
          </Field>
        </Group>

        {/* Orbit */}
        <Group label="Orbit">
          {orbit.alt_km === undefined ? (
            <div className="space-y-1.5 text-[10px] text-[#7a8699]">
              <div>
                Defined in the scenario file as{" "}
                {orbit.tle ? "a TLE" : orbit.intercept ? "an intercept of another object" : "orbital elements"}
                ; it is sent to the engine unchanged.
              </div>
              <button
                className="px-1.5 py-0.5 rounded border border-[#243049] text-[#d6dde8] hover:border-[#f5b73d]"
                onClick={() => update(obj.id, { orbit: { alt_km: 800, inc_deg: 53, raan_deg: 0, u_deg: 0 } })}
              >
                Replace with a circular orbit
              </button>
            </div>
          ) : (
          <>
          <Field label="Altitude (km)">
            <input
              type="number"
              className="input-dark w-full"
              value={orbit.alt_km ?? 800}
              onChange={(e) =>
                update(obj.id, { orbit: { ...orbit, alt_km: parseFloat(e.target.value) } })
              }
            />
          </Field>
          <Field label="Inclination (deg)">
            <input
              type="number"
              className="input-dark w-full"
              value={orbit.inc_deg ?? 0}
              onChange={(e) =>
                update(obj.id, { orbit: { ...orbit, inc_deg: parseFloat(e.target.value) } })
              }
            />
          </Field>
          <Field label="RAAN (deg)">
            <input
              type="number"
              className="input-dark w-full"
              value={orbit.raan_deg ?? 0}
              onChange={(e) =>
                update(obj.id, { orbit: { ...orbit, raan_deg: parseFloat(e.target.value) } })
              }
            />
          </Field>
          <Field label="Anomaly u (deg)">
            <input
              type="number"
              className="input-dark w-full"
              value={orbit.u_deg ?? 0}
              onChange={(e) =>
                update(obj.id, { orbit: { ...orbit, u_deg: parseFloat(e.target.value) } })
              }
            />
          </Field>
          <Field label="Passes over the battle at (s)">
            <input
              type="number"
              className="input-dark w-full"
              placeholder={`auto: ${defaultPassTime(Math.max(0, satIndex))} s`}
              value={typeof orbit.pass_at_s === "number" ? orbit.pass_at_s : ""}
              onChange={(e) => {
                const v = e.target.value === "" ? undefined : parseFloat(e.target.value);
                const next = { ...orbit };
                if (v === undefined || Number.isNaN(v)) delete next.pass_at_s;
                else next.pass_at_s = v;
                update(obj.id, { orbit: next });
              }}
            />
          </Field>
          <div className="text-[10px] text-[#7a8699] -mt-1">
            Used when the scenario also has aircraft or ground units: the satellite is placed on an
            orbit that flies over the battle at this time (RAAN and anomaly are then not used).
          </div>
          </>
          )}
        </Group>

        {/* Capabilities */}
        <Group label="Capabilities">
          <Field label="Δv budget (km/s)">
            <input
              type="number"
              step="0.01"
              className="input-dark w-full"
              value={obj.dv_kms ?? 0}
              onChange={(e) => update(obj.id, { dv_kms: parseFloat(e.target.value) })}
            />
          </Field>
          <Field label="Signature">
            <input
              type="number"
              step="0.1"
              className="input-dark w-full"
              value={obj.signature ?? 1.0}
              onChange={(e) => update(obj.id, { signature: parseFloat(e.target.value) })}
            />
          </Field>
          <Field label="Auto-avoid conjunctions">
            <input
              type="checkbox"
              checked={obj.avoid ?? false}
              onChange={(e) => update(obj.id, { avoid: e.target.checked })}
            />
          </Field>
          <Field label="Payload">
            <select
              className="input-dark w-full"
              value={obj.payload?.type ?? ""}
              onChange={(e) =>
                update(obj.id, {
                  payload: e.target.value
                    ? { type: e.target.value, min_elev_deg: 15 }
                    : null,
                })
              }
            >
              <option value="">(none)</option>
              <option value="isr">ISR imaging</option>
              <option value="comms">Communications</option>
            </select>
          </Field>
        </Group>

        {/* Mission sequence (Astrolabe-style) */}
        <MissionSequenceEditor obj={obj} />

        {/* Verify Mission panel */}
        <div className="rounded border border-[#243049] bg-[#0f1320] p-2 space-y-2">
          <div className="flex items-center justify-between">
            <span className="panel-header">Verify Mission</span>
            <button
              onClick={doVerify}
              disabled={verifying}
              className="px-2 py-1 rounded bg-[#1f8a70] text-[#0b0f1a] text-[11px] font-semibold disabled:opacity-50"
            >
              {verifying ? "Verifying..." : "Verify Mission"}
            </button>
          </div>
          {verifyError && <div className="text-[10px] text-[#e0524a]">{verifyError}</div>}
          {verify && <VerifyResultView result={verify} />}
        </div>
      </div>
    </div>
  );
}

function MissionSequenceEditor({
  obj,
}: {
  obj: ReturnType<typeof useStore.getState>["spaceObjects"][number];
}) {
  const update = useStore((s) => s.updateSpaceObject);
  const seq = obj.sequence;

  function addStep(kind: string) {
    const baseStep: Record<string, unknown> = { do: kind, at: (seq[seq.length - 1]?.at as number ?? 0) + 300 };
    if (kind === "hohmann") baseStep.alt_km = 850;
    if (kind === "tangent") baseStep.apsis_alt_km = 1200;
    if (kind === "circularize") baseStep.when = "apoapsis";
    if (kind === "change_inclination") {
      baseStep.inc_deg = orbitInc + 5;
      baseStep.when = "ascending_node";       // cheapest place for a plane change
    }
    if (kind === "burn") baseStep.prograde_ms = 50;
    if (kind === "rendezvous") {
      baseStep.target = "";
      baseStep.tof_s = 3000;
      baseStep.standoff_km = 20;
    }
    update(obj.id, { sequence: [...seq, baseStep] });
  }
  const orbitInc = obj.orbit.inc_deg ?? 0;

  function patchStep(i: number, patch: Record<string, unknown>) {
    const next = seq.map((s, j) => (i === j ? { ...s, ...patch } : s));
    update(obj.id, { sequence: next });
  }
  function removeStep(i: number) {
    update(obj.id, { sequence: seq.filter((_, j) => j !== i) });
  }

  return (
    <Group label="Mission Sequence">
      <div className="space-y-1.5">
        {/* Header row like AFSIM Astrolabe */}
        <div className="grid grid-cols-[20px_1fr_60px_70px_70px_24px] gap-1 text-[10px] text-[#7a8699] uppercase">
          <span>#</span>
          <span>Event Type</span>
          <span>at (s)</span>
          <span>then wait for</span>
          <span>Param</span>
          <span></span>
        </div>
        {seq.length === 0 && (
          <div className="text-[10px] text-[#7a8699] px-1 py-2">No steps. Add one below.</div>
        )}
        {seq.map((s, i) => (
          <div
            key={i}
            className="grid grid-cols-[20px_1fr_60px_70px_70px_24px] gap-1 items-center text-[11px]"
          >
            <span className="text-[#7a8699]">{i + 1}</span>
            <select
              className="input-dark"
              value={s.do as string}
              onChange={(e) => patchStep(i, { do: e.target.value })}
            >
              <option value="sequence">SEQUENCE</option>
              <option value="hohmann">HOHMANN</option>
              <option value="tangent">TANGENT</option>
              <option value="circularize">CIRCULARIZE</option>
              <option value="change_inclination">CHANGE_INCLINATION</option>
              <option value="burn">BURN (prograde)</option>
              <option value="rendezvous">RENDEZVOUS</option>
            </select>
            <input
              type="number"
              className="input-dark"
              value={s.at as number}
              onChange={(e) => patchStep(i, { at: parseFloat(e.target.value) })}
            />
            <select
              className="input-dark"
              title="After 'at', wait until the satellite reaches this point on its orbit"
              value={(s.when as string) ?? "now"}
              onChange={(e) => patchStep(i, { when: e.target.value })}
            >
              <option value="now">—</option>
              <option value="apoapsis">apoapsis</option>
              <option value="periapsis">periapsis</option>
              <option value="ascending_node">asc. node</option>
              <option value="descending_node">desc. node</option>
            </select>
            <ParamInput step={s} onChange={(p) => patchStep(i, p)} />
            <button
              onClick={() => removeStep(i)}
              className="text-[#7a8699] hover:text-[#e0524a]"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-1 mt-2">
        <StepBtn label="Hohmann" onClick={() => addStep("hohmann")} />
        <StepBtn label="Tangent" onClick={() => addStep("tangent")} />
        <StepBtn label="Circularize" onClick={() => addStep("circularize")} />
        <StepBtn label="Change Inclination" onClick={() => addStep("change_inclination")} />
        <StepBtn label="Prograde Burn" onClick={() => addStep("burn")} />
        <StepBtn label="Rendezvous" onClick={() => addStep("rendezvous")} />
        <StepBtn label="Sequence Marker" onClick={() => addStep("sequence")} />
      </div>
    </Group>
  );
}

function ParamInput({
  step,
  onChange,
}: {
  step: Record<string, unknown>;
  onChange: (p: Record<string, unknown>) => void;
}) {
  const kind = step.do as string;
  if (kind === "hohmann" || kind === "tangent") {
    return (
      <input
        type="number"
        className="input-dark"
        placeholder="alt_km"
        value={(step.alt_km ?? step.apsis_alt_km ?? "") as number | string}
        onChange={(e) =>
          onChange(kind === "tangent" ? { apsis_alt_km: parseFloat(e.target.value) } : { alt_km: parseFloat(e.target.value) })
        }
      />
    );
  }
  if (kind === "change_inclination") {
    return (
      <input
        type="number"
        className="input-dark"
        placeholder="inc_deg"
        value={(step.inc_deg ?? "") as number | string}
        onChange={(e) => onChange({ inc_deg: parseFloat(e.target.value) })}
      />
    );
  }
  if (kind === "burn") {
    return (
      <input
        type="number"
        className="input-dark"
        placeholder="m/s"
        value={(step.prograde_ms ?? "") as number | string}
        onChange={(e) => onChange({ prograde_ms: parseFloat(e.target.value) })}
      />
    );
  }
  if (kind === "rendezvous") {
    return (
      <input
        type="text"
        className="input-dark"
        placeholder="target"
        value={(step.target ?? "") as string}
        onChange={(e) => onChange({ target: e.target.value })}
      />
    );
  }
  return <span className="text-[10px] text-[#7a8699]">—</span>;
}

function StepBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-1.5 py-0.5 text-[10px] rounded border border-[#243049] text-[#d6dde8] hover:border-[#f5b73d] hover:text-[#f5b73d]"
    >
      <Plus className="inline w-2.5 h-2.5 mr-0.5" />
      {label}
    </button>
  );
}

function VerifyResultView({ result }: { result: VerifyResult }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 text-[11px]">
        {result.ok ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-[#1f8a70]" />
        ) : (
          <XCircle className="w-3.5 h-3.5 text-[#e0524a]" />
        )}
        <span className={result.ok ? "text-[#1f8a70]" : "text-[#e0524a]"}>
          {result.ok ? "PASS" : "FAIL"}
        </span>
        <span className="text-[#7a8699]">·</span>
        <span>Total Δv: <span className="font-mono text-[#f5b73d]">{result.total_dv_ms.toFixed(1)} m/s</span></span>
        {result.budget_kms !== null && (
          <>
            <span className="text-[#7a8699]">·</span>
            <span>
              Budget: <span className="font-mono">{(result.budget_kms * 1000).toFixed(0)} m/s</span>
            </span>
          </>
        )}
      </div>
      <div className="rounded border border-[#243049] bg-[#0b0f1a] divide-y divide-[#1c2333]">
        <div className="grid grid-cols-[24px_1fr_70px_70px_1fr] gap-1 px-2 py-1 text-[10px] uppercase text-[#7a8699]">
          <span>#</span>
          <span>Event</span>
          <span>at (s)</span>
          <span>Δv (m/s)</span>
          <span>Status</span>
        </div>
        {result.rows.map((r, i) => (
          <div
            key={i}
            className="grid grid-cols-[24px_1fr_70px_70px_1fr] gap-1 px-2 py-1 text-[11px] font-mono"
          >
            <span className="text-[#7a8699]">{r.step >= 0 ? r.step + 1 : "–"}</span>
            <span className="text-[#d6dde8] truncate">{r.label}</span>
            <span className="text-[#d6dde8]">{r.at.toFixed(0)}</span>
            <span className="text-[#f5b73d]">{r.dv_ms.toFixed(1)}</span>
            <span className={r.ok ? "text-[#1f8a70]" : "text-[#e0524a]"}>
              {r.ok ? "OK" : r.why}
            </span>
          </div>
        ))}
      </div>
      {result.initial_orbit && (
        <div className="text-[10px] text-[#7a8699] font-mono">
          Initial: {result.initial_orbit.perigee_alt_km.toFixed(0)} × {result.initial_orbit.apogee_alt_km.toFixed(0)} km, i={result.initial_orbit.inc_deg.toFixed(1)}°, T={result.initial_orbit.period_s.toFixed(0)}s
        </div>
      )}
      {result.final_orbit && (
        <div className="text-[10px] text-[#7a8699] font-mono">
          Final: {result.final_orbit.perigee_alt_km.toFixed(0)} × {result.final_orbit.apogee_alt_km.toFixed(0)} km, i={result.final_orbit.inc_deg.toFixed(1)}°, T={result.final_orbit.period_s.toFixed(0)}s
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Station form (space-ground sites)
// ============================================================================
function StationForm({
  station,
  preset,
}: {
  station: ReturnType<typeof useStore.getState>["spaceStations"][number];
  preset?: Preset;
}) {
  const update = useStore((s) => s.updateSpaceStation);
  return (
    <div className="h-full flex flex-col text-xs">
      <Header title={station.name} subtitle={`${station.side.toUpperCase()} · ${preset?.label ?? station.presetKey}`} icon={<Rocket className="w-3.5 h-3.5" />} />
      <div className="flex-1 overflow-y-auto scroll-thin p-3 space-y-4">
        <Group label="Identity">
          <Field label="Name">
            <input className="input-dark w-full" value={station.name} onChange={(e) => update(station.id, { name: e.target.value })} />
          </Field>
          <Field label="Side">
            <select className="input-dark w-full" value={station.side} onChange={(e) => update(station.id, { side: e.target.value as "blue" | "red" })}>
              <option value="blue">blue</option>
              <option value="red">red</option>
            </select>
          </Field>
        </Group>
        <Group label="Location">
          <Field label="Latitude (deg)">
            <input type="number" className="input-dark w-full" value={station.lat} onChange={(e) => update(station.id, { lat: parseFloat(e.target.value) })} />
          </Field>
          <Field label="Longitude (deg)">
            <input type="number" className="input-dark w-full" value={station.lon} onChange={(e) => update(station.id, { lon: parseFloat(e.target.value) })} />
          </Field>
        </Group>
      </div>
    </div>
  );
}

// ============================================================================
// Air-ground editor
// ============================================================================
function AirGroundEditor() {
  const units = useStore((s) => s.airUnits);
  const selectedId = useStore((s) => s.selectedId);
  const presets = useStore((s) => s.presets);
  const unit = units.find((u) => u.id === selectedId) || null;
  if (unit) return <AirUnitForm unit={unit} preset={presets?.[unit.presetKey]} />;
  return <EmptyHint text="Pick a unit from the tree, or add one with 'Add Asset' (MiG-29, Geran-4, ...)." />;
}

// What each preset type is — helps the user understand what scout/wasp/crow/radar mean
const PRESET_DESCRIPTIONS: Record<string, string> = {
  "mig-29": "Air superiority fighter. Fast, carries air-to-air and ground missiles.",
  "f-16": "Multirole fighter. Similar to MiG-29 but with more ammo.",
  "geran-4": "Slow one-way attack drone. Flies low, hard to detect, steers to ground targets.",
  "wasp": "Small scout drone. Loiters at low altitude, spots ground units.",
  "scout": "High-altitude reconnaissance aircraft. Wide radar, sees far, no weapons.",
  "crow": "Electronic warfare jammer. Shrinks enemy radar range near it.",
  "radar": "Ground-based search radar. Stationary, detects aircraft at long range.",
  "launcher": "Surface-to-air missile launcher. Fires interceptors at aircraft.",
  "comm-link": "Communications relay. Extends the comms network for nearby units.",
  "leo-sat": "Low Earth Orbit surveillance satellite.",
  "geo-sat": "Geostationary satellite.",
  "ground-radar-site": "Ground radar site for tracking satellites.",
  "ground-optical-site": "Ground optical telescope for tracking satellites.",
};

function AirUnitForm({
  unit,
  preset,
}: {
  unit: ReturnType<typeof useStore.getState>["airUnits"][number];
  preset?: Preset;
}) {
  const update = useStore((s) => s.updateAirUnit);
  const isAir = preset?.type === "air";
  const tpl = unit.template as Record<string, unknown>;
  const sensors = (tpl.sensors as Record<string, unknown>[]) || [];
  const weapons = (tpl.weapons as Record<string, unknown>[]) || [];

  // Helper: update a field on the template (sensors, weapons, comms_km, etc.)
  const updateTemplate = (path: string, value: unknown) => {
    const newTpl = { ...tpl };
    const parts = path.split(".");
    if (parts.length === 1) {
      newTpl[parts[0]] = value;
    } else if (parts.length === 3 && parts[0] === "sensors") {
      const idx = parseInt(parts[1]);
      const newSensors = [...sensors];
      newSensors[idx] = { ...newSensors[idx], [parts[2]]: value };
      newTpl.sensors = newSensors;
    } else if (parts.length === 3 && parts[0] === "weapons") {
      const idx = parseInt(parts[1]);
      const newWeapons = [...weapons];
      newWeapons[idx] = { ...newWeapons[idx], [parts[2]]: value };
      newTpl.weapons = newWeapons;
    }
    update(unit.id, { template: newTpl });
  };

  return (
    <div className="h-full flex flex-col text-xs">
      <Header
        title={unit.name}
        subtitle={`${unit.side.toUpperCase()} · ${preset?.label ?? unit.presetKey}`}
        icon={<Rocket className="w-3.5 h-3.5" />}
      />
      <div className="flex-1 overflow-y-auto scroll-thin p-3 space-y-4">
        {/* Description */}
        {PRESET_DESCRIPTIONS[unit.presetKey] && (
          <div className="text-[10px] text-[#9aa3b2] bg-[#0f1320] rounded p-2 border border-[#243049]">
            {PRESET_DESCRIPTIONS[unit.presetKey]}
          </div>
        )}

        <Group label="Identity">
          <Field label="Callsign">
            <input className="input-dark w-full" value={unit.name} onChange={(e) => update(unit.id, { name: e.target.value })} />
          </Field>
          <Field label="Side">
            <select className="input-dark w-full" value={unit.side} onChange={(e) => update(unit.id, { side: e.target.value as "blue" | "red" })}>
              <option value="blue">blue</option>
              <option value="red">red</option>
            </select>
          </Field>
        </Group>

        <Group label="Position & Movement">
          <Field label="X (km)">
            <input type="number" className="input-dark w-full" value={unit.pos[0]} onChange={(e) => update(unit.id, { pos: [parseFloat(e.target.value), unit.pos[1]] })} />
          </Field>
          <Field label="Y (km)">
            <input type="number" className="input-dark w-full" value={unit.pos[1]} onChange={(e) => update(unit.id, { pos: [unit.pos[0], parseFloat(e.target.value)] })} />
          </Field>
          {isAir && (
            <Field label="Altitude (km)">
              <input
                type="number"
                step="0.1"
                className="input-dark w-full"
                value={unit.altitude_km ?? preset?.defaults.altitude_km ?? 0}
                onChange={(e) => update(unit.id, { altitude_km: parseFloat(e.target.value) })}
              />
            </Field>
          )}
          <Field label="Heading (deg, 0 = +x, CCW)">
            <input
              type="number"
              className="input-dark w-full"
              value={unit.heading_deg}
              onChange={(e) => update(unit.id, { heading_deg: parseFloat(e.target.value) })}
            />
          </Field>
          {isAir && (
            <Field label="Speed (km/s)">
              <input
                type="number"
                step="0.01"
                className="input-dark w-full"
                value={unit.speed_kms ?? preset?.defaults.speed_kms ?? 0}
                onChange={(e) => update(unit.id, { speed_kms: parseFloat(e.target.value) })}
              />
            </Field>
          )}
        </Group>

        {/* Editable unit properties */}
        <Group label="Unit Properties">
          <Field label="HP (hit points)">
            <input
              type="number"
              step="0.5"
              className="input-dark w-full"
              value={(tpl.hp as number) ?? 1}
              onChange={(e) => updateTemplate("hp", parseFloat(e.target.value))}
            />
          </Field>
          <Field label="Comms range (km)">
            <input
              type="number"
              className="input-dark w-full"
              value={(tpl.comms_km as number) ?? 0}
              onChange={(e) => updateTemplate("comms_km", parseFloat(e.target.value))}
            />
          </Field>
          <Field label="Signature (lower = harder to detect)">
            <input
              type="number"
              step="0.1"
              className="input-dark w-full"
              value={(tpl.signature as number) ?? 1.0}
              onChange={(e) => updateTemplate("signature", parseFloat(e.target.value))}
            />
          </Field>
          {isAir && (
            <>
              <Field label="Fuel (units)">
                <input
                  type="number"
                  step="50"
                  className="input-dark w-full"
                  value={(tpl.fuel as number) ?? 1000}
                  onChange={(e) => updateTemplate("fuel", parseFloat(e.target.value))}
                />
              </Field>
              <Field label="Fuel burn per km">
                <input
                  type="number"
                  step="0.1"
                  className="input-dark w-full"
                  value={(tpl.burn_per_km as number) ?? 1.0}
                  onChange={(e) => updateTemplate("burn_per_km", parseFloat(e.target.value))}
                />
              </Field>
              <Field label="Climb rate (km/s)">
                <input
                  type="number"
                  step="0.01"
                  className="input-dark w-full"
                  value={(tpl.climb_rate as number) ?? 0.05}
                  onChange={(e) => updateTemplate("climb_rate", parseFloat(e.target.value))}
                />
              </Field>
            </>
          )}
        </Group>

        {/* Editable sensors */}
        {sensors.length > 0 && (
          <Group label="Sensors">
            {sensors.map((s, i) => (
              <div key={i} className="border border-[#243049] rounded p-2 space-y-1.5 bg-[#0f1320]">
                <div className="text-[10px] text-[#f5b73d] font-semibold">{(s.name as string) || `Sensor ${i + 1}`}</div>
                <Field label="Range (km)">
                  <input
                    type="number"
                    className="input-dark w-full"
                    value={(s.range_km as number) ?? 50}
                    onChange={(e) => updateTemplate(`sensors.${i}.range_km`, parseFloat(e.target.value))}
                  />
                </Field>
                <Field label="Detection probability (0-1)">
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    className="input-dark w-full"
                    value={(s.p_detect as number) ?? 0.9}
                    onChange={(e) => updateTemplate(`sensors.${i}.p_detect`, parseFloat(e.target.value))}
                  />
                </Field>
                {(s.fov_deg as number) !== undefined && (
                  <Field label="Field of view (deg)">
                    <input
                      type="number"
                      className="input-dark w-full"
                      value={(s.fov_deg as number) ?? 360}
                      onChange={(e) => updateTemplate(`sensors.${i}.fov_deg`, parseFloat(e.target.value))}
                    />
                  </Field>
                )}
              </div>
            ))}
          </Group>
        )}

        {/* Editable weapons */}
        {weapons.length > 0 && (
          <Group label="Weapons">
            {weapons.map((w, i) => (
              <div key={i} className="border border-[#243049] rounded p-2 space-y-1.5 bg-[#0f1320]">
                <div className="text-[10px] text-[#f5b73d] font-semibold">{(w.name as string) || `Weapon ${i + 1}`}</div>
                <Field label="Range (km)">
                  <input
                    type="number"
                    className="input-dark w-full"
                    value={(w.range_km as number) ?? 20}
                    onChange={(e) => updateTemplate(`weapons.${i}.range_km`, parseFloat(e.target.value))}
                  />
                </Field>
                <Field label="Hit probability (0-1)">
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    className="input-dark w-full"
                    value={(w.pk as number) ?? 0.5}
                    onChange={(e) => updateTemplate(`weapons.${i}.pk`, parseFloat(e.target.value))}
                  />
                </Field>
                <Field label="Ammo">
                  <input
                    type="number"
                    className="input-dark w-full"
                    value={(w.ammo as number) ?? 4}
                    onChange={(e) => updateTemplate(`weapons.${i}.ammo`, parseInt(e.target.value))}
                  />
                </Field>
                <Field label="Damage">
                  <input
                    type="number"
                    step="0.5"
                    className="input-dark w-full"
                    value={(w.damage as number) ?? 1}
                    onChange={(e) => updateTemplate(`weapons.${i}.damage`, parseFloat(e.target.value))}
                  />
                </Field>
              </div>
            ))}
          </Group>
        )}

        {/* Raw template (collapsible) */}
        <Group label="Raw template (advanced)">
          <pre className="text-[10px] font-mono text-[#9aa3b2] bg-[#0f1320] rounded p-2 max-h-32 overflow-y-auto scroll-thin border border-[#243049]">
{JSON.stringify(unit.template, null, 2)}
          </pre>
        </Group>
      </div>
    </div>
  );
}

// ============================================================================
// Shared small components
// ============================================================================
function Header({ title, subtitle, icon }: { title: string; subtitle: string; icon: React.ReactNode }) {
  return (
    <div className="px-3 py-2 border-b border-[#243049] flex items-center gap-2">
      <span className="text-[#f5b73d]">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold truncate">{title}</div>
        <div className="text-[10px] text-[#7a8699] truncate">{subtitle}</div>
      </div>
    </div>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="panel-header mb-1.5">{label}</div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[10px] text-[#9aa3b2] mb-0.5">{label}</div>
      {children}
    </label>
  );
}

function EmptyHint({ text }: { text: string }) {
  return (
    <div className="h-full flex items-center justify-center p-6 text-center">
      <div className="text-[#7a8699] text-xs">{text}</div>
    </div>
  );
}
