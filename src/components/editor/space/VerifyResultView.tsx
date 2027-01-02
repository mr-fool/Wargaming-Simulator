"use client";
/** The verdict block shown after "Verify Mission" runs the engine. */
import { CheckCircle2, XCircle } from "lucide-react";
import type { VerifyResult } from "@/lib/types";

export function VerifyResultView({ result }: { result: VerifyResult }) {
  return (
    <div className="space-y-1.5">
      {(result.error || result.code || result.issues?.length) && (
        <div className="rounded border border-[#5a2930] bg-[#170d12] p-2 text-[10px] text-[#e0524a] space-y-1">
          {result.error && <div>{result.code ? `${result.code}: ` : ""}{result.error}</div>}
          {result.issues?.map((issue, i) => (
            <div key={i} className="font-mono">
              {issue.path && <span className="text-[#f5b73d]">{issue.path}</span>}
              {issue.path && " — "}
              {issue.code && <span>[{issue.code}] </span>}
              <span>{issue.message ?? "validation violation"}</span>
            </div>
          ))}
        </div>
      )}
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
        {typeof result.total_dv_ms === "number" && (
          <span>Total Δv: <span className="font-mono text-[#f5b73d]">{result.total_dv_ms.toFixed(1)} m/s</span></span>
        )}
        {typeof result.budget_kms === "number" && (
          <>
            <span className="text-[#7a8699]">·</span>
            <span>
              Budget: <span className="font-mono">{(result.budget_kms * 1000).toFixed(0)} m/s</span>
            </span>
          </>
        )}
      </div>
      {result.rows?.length > 0 && (
      <div className="rounded border border-[#243049] bg-[#0b0f1a] divide-y divide-[#1c2333]">
        <div className="grid grid-cols-[24px_1fr_70px_70px_1fr] gap-1 px-2 py-1 text-[10px] uppercase text-[#7a8699]">
          <span>#</span>
          <span>Event</span>
          <span>at (s)</span>
          <span>Δv (m/s)</span>
          <span>Status</span>
        </div>
        {(result.rows ?? []).map((r, i) => (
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
      )}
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
