"use client";
import { useStore } from "@/lib/store";
import type { ScenarioSummary } from "@/lib/types";
import { Satellite, Plane, Radio, Trash2, Plus, Folder, FolderOpen, Radar } from "lucide-react";
import { useState } from "react";
import { satellitePresetLabel } from "@/lib/assetFactory";

interface Props {
  scenarios: ScenarioSummary[];
  onPickScenario: (name: string) => void;
  onAddAsset: (presetKey: string) => void;
  onNewScenario?: (kind: "space" | "air-ground") => void;
}

export function ProjectTree({ scenarios, onPickScenario, onAddAsset, onNewScenario }: Props) {
  const domain = useStore((s) => s.domain);
  const setDomain = useStore((s) => s.setDomain);
  const scenarioName = useStore((s) => s.scenarioName);
  const airUnits = useStore((s) => s.airUnits);
  const spaceObjects = useStore((s) => s.spaceObjects);
  const spaceStations = useStore((s) => s.spaceStations);
  const presets = useStore((s) => s.presets);
  const selectedId = useStore((s) => s.selectedId);
  const setSelected = useStore((s) => s.setSelected);
  const removeAirUnit = useStore((s) => s.removeAirUnit);
  const removeSpaceObject = useStore((s) => s.removeSpaceObject);
  const removeSpaceStation = useStore((s) => s.removeSpaceStation);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    scenarios: true,
    blue: true,
    red: true,
    stations: true,
    presets: true,
  });
  const toggle = (k: string) => setOpenSections((s) => ({ ...s, [k]: !s[k] }));

  const visibleScenarios = scenarios.filter((s) => {
    if (domain === "space") return s.domain === "space" || s.name === "catalogue";
    return s.domain === "air-ground";
  });

  const addPresetKeys = presets
    ? Object.entries(presets)
        .filter(([, p]) => {
          if (domain === "space") return p.type === "space" || p.type === "space-ground";
          return p.type === "air" || p.type === "ground";
        })
        .map(([k]) => k)
    : [];

  return (
    <div className="h-full flex flex-col text-xs">
      {/* domain switcher */}
      <div className="flex border-b border-[#243049]">
        <button
          onClick={() => setDomain("space")}
          className={`flex-1 py-2 text-[11px] font-semibold uppercase tracking-wider transition ${
            domain === "space" ? "bg-[#1c2333] text-[#f5b73d]" : "text-[#7a8699] hover:text-[#d6dde8]"
          }`}
        >
          <Satellite className="inline w-3 h-3 mr-1" /> Space
        </button>
        <button
          onClick={() => setDomain("air-ground")}
          className={`flex-1 py-2 text-[11px] font-semibold uppercase tracking-wider transition ${
            domain === "air-ground" ? "bg-[#1c2333] text-[#f5b73d]" : "text-[#7a8699] hover:text-[#d6dde8]"
          }`}
        >
          <Plane className="inline w-3 h-3 mr-1" /> Air / Ground
        </button>
      </div>

            {/* pb-16 keeps the last rows clear of the Next.js dev indicator (bottom-left). */}
      <div className="flex-1 overflow-y-auto scroll-thin p-2 pb-16 space-y-3">
        {/* Scenarios section */}
        <Section
          icon={openSections.scenarios ? <FolderOpen className="w-3 h-3" /> : <Folder className="w-3 h-3" />}
          label="Scenarios"
          open={openSections.scenarios}
          onToggle={() => toggle("scenarios")}
        >
          {visibleScenarios.map((s) => (
            <button
              key={s.name}
              onClick={() => onPickScenario(s.name)}
              className={`w-full text-left px-2 py-1 rounded text-[11px] ${
                scenarioName === s.name
                  ? "bg-[#1c2333] text-[#f5b73d] border-l-2 border-[#f5b73d]"
                  : "text-[#d6dde8] hover:bg-[#1c2333]"
              }`}
            >
              <span className="font-mono">{s.name}</span>
              <span className="block text-[10px] text-[#7a8699] truncate">{s.title}</span>
            </button>
          ))}
          {domain === "space" && (
            <button
              onClick={() => onPickScenario("empty-space")}
              className="w-full text-left px-2 py-1 rounded text-[11px] text-[#d6dde8] hover:bg-[#1c2333]"
            >
              <Plus className="inline w-3 h-3 mr-1" /> Empty space (from template)
            </button>
          )}
          {onNewScenario && (
            <div className="pt-1 mt-1 border-t border-[#243049]">
              <div className="text-[10px] text-[#7a8699] px-1 mb-1 uppercase tracking-wider">New blank scenario</div>
              <button
                onClick={() => onNewScenario("space")}
                className="w-full text-left px-2 py-1 rounded text-[11px] text-[#d6dde8] hover:bg-[#1c2333]"
              >
                <Plus className="inline w-3 h-3 mr-1 text-[#1f8a70]" /> Space (from scratch)
              </button>
              <button
                onClick={() => onNewScenario("air-ground")}
                className="w-full text-left px-2 py-1 rounded text-[11px] text-[#d6dde8] hover:bg-[#1c2333]"
              >
                <Plus className="inline w-3 h-3 mr-1 text-[#1f8a70]" /> Air / Ground (from scratch)
              </button>
            </div>
          )}
        </Section>

        {/* Per-side units / objects */}
        {domain === "air-ground" ? (
          <>
            <SideSection
              side="blue"
              open={openSections.blue}
              onToggle={() => toggle("blue")}
              entries={airUnits.filter((u) => u.side === "blue").map((u) => ({ id: u.id, name: u.name, kind: (u.template.kind as string) || u.presetKey }))}
              selectedId={selectedId}
              onSelect={setSelected}
              onRemove={removeAirUnit}
            />
            <SideSection
              side="red"
              open={openSections.red}
              onToggle={() => toggle("red")}
              entries={airUnits.filter((u) => u.side === "red").map((u) => ({ id: u.id, name: u.name, kind: (u.template.kind as string) || u.presetKey }))}
              selectedId={selectedId}
              onSelect={setSelected}
              onRemove={removeAirUnit}
            />
          </>
        ) : (
          <>
            <SideSection
              side="blue"
              open={openSections.blue}
              onToggle={() => toggle("blue")}
              entries={spaceObjects.filter((o) => o.side === "blue").map((o) => ({ id: o.id, name: o.name, kind: satellitePresetLabel(o.presetKey, presets?.[o.presetKey]) }))}
              selectedId={selectedId}
              onSelect={setSelected}
              onRemove={removeSpaceObject}
            />
            <SideSection
              side="red"
              open={openSections.red}
              onToggle={() => toggle("red")}
              entries={spaceObjects.filter((o) => o.side === "red").map((o) => ({ id: o.id, name: o.name, kind: satellitePresetLabel(o.presetKey, presets?.[o.presetKey]) }))}
              selectedId={selectedId}
              onSelect={setSelected}
              onRemove={removeSpaceObject}
            />
            <Section
              icon={openSections.stations ? <FolderOpen className="w-3 h-3" /> : <Folder className="w-3 h-3" />}
              label="Ground Sites"
              open={openSections.stations}
              onToggle={() => toggle("stations")}
            >
              {spaceStations.length === 0 && <div className="px-2 text-[10px] text-[#7a8699]">none</div>}
              {spaceStations.map((s) => (
                <div
                  key={s.id}
                  className={`group flex items-center justify-between px-2 py-1 rounded text-[11px] ${
                    selectedId === s.id ? "bg-[#1c2333] text-[#f5b73d]" : "text-[#d6dde8] hover:bg-[#1c2333]"
                  }`}
                >
                  <button onClick={() => setSelected(s.id)} className="flex-1 text-left">
                    <Radio className="inline w-3 h-3 mr-1" /> {s.name}
                  </button>
                  <button
                    onClick={() => removeSpaceStation(s.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#7a8699] hover:text-[#e0524a]"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </Section>
          </>
        )}

        {/* Add asset presets */}
        <Section
          icon={openSections.presets ? <FolderOpen className="w-3 h-3" /> : <Folder className="w-3 h-3" />}
          label="Add Asset"
          open={openSections.presets}
          onToggle={() => toggle("presets")}
        >
          {addPresetKeys.map((k) => (
            <button
              key={k}
              onClick={() => onAddAsset(k)}
              className="w-full flex items-center text-left px-2 py-1 rounded text-[11px] text-[#d6dde8] hover:bg-[#1c2333]"
            >
              <Plus className="w-3 h-3 mr-1 text-[#1f8a70]" />
              <span className="font-mono">{k}</span>
              <span className="ml-auto text-[10px] text-[#7a8699] truncate max-w-[100px]">
                {presets?.[k]?.label}
              </span>
            </button>
          ))}
        </Section>
      </div>
    </div>
  );
}

function Section({
  icon,
  label,
  open,
  onToggle,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="flex items-center w-full px-1 py-1 panel-header hover:text-[#d6dde8]"
      >
        <span className="mr-1">{icon}</span>
        <span>{label}</span>
      </button>
      {open && <div className="ml-2 border-l border-[#243049] pl-1 space-y-0.5 mt-0.5">{children}</div>}
    </div>
  );
}

function SideSection({
  side,
  open,
  onToggle,
  entries,
  selectedId,
  onSelect,
  onRemove,
}: {
  side: "blue" | "red";
  open: boolean;
  onToggle: () => void;
  entries: { id: string; name: string; kind: string }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const colorClass = side === "blue" ? "text-[#4a90d9]" : "text-[#e0524a]";
  return (
    <Section
      icon={open ? <FolderOpen className="w-3 h-3" /> : <Folder className="w-3 h-3" />}
      label={`${side.toUpperCase()} (${entries.length})`}
      open={open}
      onToggle={onToggle}
    >
      {entries.length === 0 && <div className="px-2 text-[10px] text-[#7a8699]">none</div>}
      {entries.map((e) => (
        <div
          key={e.id}
          className={`group flex items-center justify-between px-2 py-1 rounded text-[11px] ${
            selectedId === e.id ? "bg-[#1c2333] text-[#f5b73d]" : "text-[#d6dde8] hover:bg-[#1c2333]"
          }`}
        >
          <button onClick={() => onSelect(e.id)} className="flex-1 text-left flex items-center">
            <Plane className="inline w-3 h-3 mr-1" /> {e.name}
            <span className={`ml-2 text-[10px] ${colorClass}`}>{side[0].toUpperCase()}</span>
            <span className="ml-2 text-[9px] text-[#7a8699] truncate" title={`${e.name} — ${e.kind}`}>
              {e.kind}
            </span>
          </button>
          <button
            onClick={() => onRemove(e.id)}
            className="opacity-0 group-hover:opacity-100 text-[#7a8699] hover:text-[#e0524a]"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      ))}
    </Section>
  );
}
