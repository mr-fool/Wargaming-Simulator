"use client";
/**
 * Small presentation pieces shared by the editor sections: section headers,
 * labelled rows, number/text inputs bound to a mission step, and the empty-state
 * hint.
 */
import type React from "react";
import { Plus } from "lucide-react";

export function ParamInput({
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

export function StepBtn({ label, onClick }: { label: string; onClick: () => void }) {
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


export function Header({ title, subtitle, icon }: { title: string; subtitle: string; icon: React.ReactNode }) {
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

export function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="panel-header mb-1.5">{label}</div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[10px] text-[#9aa3b2] mb-0.5">{label}</div>
      {children}
    </label>
  );
}

export function EmptyHint({ text }: { text: string }) {
  return (
    <div className="h-full flex items-center justify-center p-6 text-center">
      <div className="text-[#7a8699] text-xs">{text}</div>
    </div>
  );
}
