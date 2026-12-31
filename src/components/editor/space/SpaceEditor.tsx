"use client";
/** Space domain: show the selected object, the selected station, or a hint. */
import { useStore } from "@/lib/store";
import { EmptyHint } from "../ui";
import { SpaceObjectForm } from "./SpaceObjectForm";
import { StationForm } from "./StationForm";

export function SpaceEditor() {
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

