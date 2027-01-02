"use client";
/** Editor for one air/ground unit: identity, movement, sensors, weapons, behaviors. */
import { useState } from "react";
import { Rocket } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Preset } from "@/lib/types";
import { Field, Group, Header } from "../ui";
import { PRESET_DESCRIPTIONS } from "./presetDescriptions";

function parseWaypoints(value: string): number[][] {
  const parsed: unknown = JSON.parse(value);
  if (
    !Array.isArray(parsed) ||
    !parsed.every(
      (point) =>
        Array.isArray(point) &&
        (point.length === 2 || point.length === 3) &&
        point.every((coordinate) => typeof coordinate === "number" && Number.isFinite(coordinate)),
    )
  ) {
    throw new Error("Enter an array of [x, y] or [x, y, altitude] waypoints.");
  }
  return parsed as number[][];
}

function parseBehaviors(value: string): unknown[] {
  const parsed: unknown = JSON.parse(value);
  if (
    !Array.isArray(parsed) ||
    !parsed.every(
      (behavior) =>
        typeof behavior === "string" ||
        (typeof behavior === "object" &&
          behavior !== null &&
          "name" in behavior &&
          typeof behavior.name === "string"),
    )
  ) {
    throw new Error('Enter behavior names or objects with a "name" field.');
  }
  return parsed;
}

export function AirUnitForm({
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

        <WaypointAIFields
          key={unit.id}
          unit={unit}
          template={tpl}
          updateTemplate={updateTemplate}
        />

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

function WaypointAIFields({
  unit,
  template,
  updateTemplate,
}: {
  unit: ReturnType<typeof useStore.getState>["airUnits"][number];
  template: Record<string, unknown>;
  updateTemplate: (path: string, value: unknown) => void;
}) {
  const update = useStore((s) => s.updateAirUnit);
  const [waypointsText, setWaypointsText] = useState(
    () => JSON.stringify(unit.waypoints ?? [], null, 2),
  );
  const [behaviorsText, setBehaviorsText] = useState(
    () => JSON.stringify(Array.isArray(template.behaviors) ? template.behaviors : [], null, 2),
  );
  const [behaviorsEdited, setBehaviorsEdited] = useState(false);
  const [waypointsError, setWaypointsError] = useState<string | null>(null);
  const [behaviorsError, setBehaviorsError] = useState<string | null>(null);

  const saveWaypoints = () => {
    try {
      update(unit.id, { waypoints: parseWaypoints(waypointsText) });
      setWaypointsError(null);
    } catch (error) {
      setWaypointsError(error instanceof Error ? error.message : String(error));
    }
  };

  const saveBehaviors = () => {
    if (!behaviorsEdited) return;
    try {
      updateTemplate("behaviors", parseBehaviors(behaviorsText));
      setBehaviorsError(null);
      setBehaviorsEdited(false);
    } catch (error) {
      setBehaviorsError(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <Group label="Waypoints & AI (advanced)">
      <Field label="Waypoints JSON ([x, y] or [x, y, altitude])">
        <textarea
          className="input-dark w-full min-h-20 font-mono text-[10px]"
          value={waypointsText}
          onChange={(e) => setWaypointsText(e.target.value)}
          onBlur={saveWaypoints}
          spellCheck={false}
        />
        {waypointsError && <div className="text-[10px] text-red-400">{waypointsError}</div>}
      </Field>
      <Field label="AI behaviors JSON">
        <textarea
          className="input-dark w-full min-h-20 font-mono text-[10px]"
          value={behaviorsText}
          onChange={(e) => {
            setBehaviorsText(e.target.value);
            setBehaviorsEdited(true);
          }}
          onBlur={saveBehaviors}
          spellCheck={false}
        />
        {behaviorsError && <div className="text-[10px] text-red-400">{behaviorsError}</div>}
      </Field>
    </Group>
  );
}

// ============================================================================
// Shared small components
// ============================================================================
