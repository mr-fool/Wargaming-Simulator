"use client";
/** Editor for one satellite: identity, orbit, capabilities, mission, verification. */
import { useState } from "react";
import { Rocket } from "lucide-react";
import { api, formatVerificationRow, toApiErrorDetails } from "@/lib/api";
import { buildCurrentSpaceScenario, defaultPassTime } from "@/lib/scenarioBuilder";
import { useStore } from "@/lib/store";
import type { Preset } from "@/lib/types";
import { Field, Group, Header } from "../ui";
import { MissionSequenceEditor } from "./MissionSequenceEditor";
import { VerifyResultView } from "./VerifyResultView";

export function SpaceObjectForm({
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
  const verifyErrors = useStore((s) => s.verifyErrors);
  const setVerifyResult = useStore((s) => s.setVerifyResult);
  const setVerifyError = useStore((s) => s.setVerifyError);
  const verify = verifyResults[obj.id];
  const verifyError = verifyErrors[obj.id];
  const [verifying, setVerifying] = useState(false);

  // A hand-written or scratch object may arrive without orbit/sequence fields.
  const orbit = obj.orbit ?? {};

  async function doVerify() {
    setVerifying(true);
    setVerifyError(obj.id, null);
    try {
      // Send the whole scenario so Verify runs the same engine steps as Run,
      // with every other object (rendezvous targets included) in place.
      const scenario = buildCurrentSpaceScenario();
      const res = await api.verifyMission({ scenario, object: obj.name });
      setVerifyResult(obj.id, res);
    } catch (e: unknown) {
      setVerifyError(obj.id, toApiErrorDetails(e));
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="h-full flex flex-col text-xs">
      <Header
        title={`${obj.name}`}
        subtitle={`${obj.side.toUpperCase()} · ${preset?.label ?? obj.presetKey} · ${obj.presetKey}`}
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
          {verifyError && (
            <div className="text-[10px] text-[#e0524a] space-y-1">
              <div>
                {verifyError.code ? `${verifyError.code}: ` : ""}
                {verifyError.message}
              </div>
              {verifyError.issues?.map((issue, i) => (
                <div key={i} className="rounded border border-[#5a2930] bg-[#170d12] px-2 py-1 font-mono">
                  {issue.path && <span className="text-[#f5b73d]">{issue.path}</span>}
                  {issue.path && " — "}
                  {issue.code && <span>[{issue.code}] </span>}
                  <span>{issue.message ?? "validation violation"}</span>
                </div>
              ))}
              {verifyError.rows?.map((row, i) => (
                <div key={i} className="rounded border border-[#5a2930] bg-[#170d12] px-2 py-1 font-mono">
                  {formatVerificationRow(row)}
                </div>
              ))}
            </div>
          )}
          {verify && <VerifyResultView result={verify} />}
        </div>
      </div>
    </div>
  );
}

