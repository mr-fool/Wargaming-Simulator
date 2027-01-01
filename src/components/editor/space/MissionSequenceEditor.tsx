"use client";
/** The Astrolabe-style mission sequence table: ordered engine steps per object. */
import { useStore } from "@/lib/store";
import { Trash2 } from "lucide-react";
import { Group, ParamInput, StepBtn } from "../ui";

export function MissionSequenceEditor({
  obj,
}: {
  obj: ReturnType<typeof useStore.getState>["spaceObjects"][number];
}) {
  const update = useStore((s) => s.updateSpaceObject);
  const seq = Array.isArray(obj.sequence) ? obj.sequence : [];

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
  const orbitInc = obj.orbit?.inc_deg ?? 0;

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

