"use client";
/** Editor for one ground station (lat/lon and identity). */
import { Rocket } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Preset } from "@/lib/types";
import { Field, Group, Header } from "../ui";

export function StationForm({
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
