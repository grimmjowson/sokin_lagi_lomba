"use client";

import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatRupiah, type AuditTrailEntry } from "./mock-data";

interface AuditTrailPanelProps {
  entries: AuditTrailEntry[];
}

export function AuditTrailPanel({ entries }: AuditTrailPanelProps) {
  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-white p-8 text-center">
        <History className="mx-auto size-6 text-[#94A3B8]" aria-hidden="true" />
        <p className="mt-2 text-sm font-semibold text-[#0F172A]">
          Belum ada riwayat keputusan Audit Trail
        </p>
        <p className="mt-1 text-xs text-[#64748B]">
          Jalankan misi audit lalu pilih Setujui &amp; Eksekusi atau Tolak pada Kartu HITL untuk
          mencatat log keputusan manusia-AI.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-[#0F172A]">
        Riwayat Audit Trail Keputusan Manusia-AI
      </h3>
      <ul className="divide-y divide-border">
        {entries.map((entry) => (
          <li key={entry.logId} className="flex flex-wrap items-start justify-between gap-2 py-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge
                  className={
                    entry.decision === "APPROVED"
                      ? "bg-[#E6F4EA] text-[10px] font-bold text-[#1E8E3E]"
                      : "bg-[#FEF2F2] text-[10px] font-bold text-[#D93025]"
                  }
                >
                  {entry.decision === "APPROVED" ? "EXECUTED" : "REJECTED"}
                </Badge>
                <span className="font-mono text-xs font-semibold text-[#0F172A]">
                  {entry.actionId}
                </span>
                <span className="text-[11px] text-[#64748B]">• {entry.timestampLabel}</span>
              </div>
              <p className="text-xs text-[#334155]">{entry.summary}</p>
            </div>
            <span
              className={`text-xs font-semibold tabular-nums ${
                entry.decision === "APPROVED" ? "text-[#1E8E3E]" : "text-[#64748B]"
              }`}
            >
              {entry.decision === "APPROVED"
                ? `+${formatRupiah(entry.profitDeltaProjected)}/bln`
                : "Rp0 perubahan"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
