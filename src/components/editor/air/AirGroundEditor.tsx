"use client";
/** Air-ground domain: show the selected unit, or a hint. */
import { useStore } from "@/lib/store";
import { EmptyHint } from "../ui";
import { AirUnitForm } from "./AirUnitForm";

export function AirGroundEditor() {
  const units = useStore((s) => s.airUnits);
  const selectedId = useStore((s) => s.selectedId);
  const presets = useStore((s) => s.presets);
  const unit = units.find((u) => u.id === selectedId) || null;
  if (unit) return <AirUnitForm unit={unit} preset={presets?.[unit.presetKey]} />;
  return <EmptyHint text="Pick a unit from the tree, or add one with 'Add Asset' (MiG-29, Geran-4, ...)." />;
}

// What each preset type is — helps the user understand what scout/wasp/crow/radar mean
