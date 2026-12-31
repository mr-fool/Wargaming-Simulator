"use client";
/**
 * The right-hand editor panel. Each domain has its own section component; this
 * file only decides which one to show.
 */
import { useStore } from "@/lib/store";
import { AirGroundEditor } from "./editor/air/AirGroundEditor";
import { SpaceEditor } from "./editor/space/SpaceEditor";

export function Editor() {
  const domain = useStore((s) => s.domain);
  return domain === "space" ? <SpaceEditor /> : <AirGroundEditor />;
}
