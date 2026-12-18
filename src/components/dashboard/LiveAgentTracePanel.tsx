"use client";

import { AlertTriangle, CheckCircle2, Clock, Loader2, PauseCircle, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TraceStep } from "./mock-data";

export type AuditRunState =
  | "idle"
  | "running"
  | "awaiting_approval"
  | "executed"
  | "rejected"
  | "rate_limited_429";

interface LiveAgentTracePanelProps {
  runState: AuditRunState;
  steps: TraceStep[];
  activeStepCount: number;
  onRetryAfter429: () => void;
}

export function LiveAgentTracePanel({
  runState,
  steps,
  activeStepCount,
  onRetryAfter429,
}: LiveAgentTracePanelProps) {
  if (runState === "idle") {
    return (
      <div className="py-3">
        <div className="rounded-lg border border-dashed border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-3.5">
          <p className="text-xs font-semibold text-[#111111]">
            Siap memantau misi audit
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
            Tekan <span className="font-semibold text-[#111111]">Jalankan Audit Margin &amp; Pajak</span> di
            bilah atas untuk melihat progres 4 tool agen sebelum persetujuan manusia.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 py-3">
      {runState === "rate_limited_429" && (
        <div
          role="alert"
          className="rounded-lg bg-amber-50 p-3 text-xs text-amber-950"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#B45309]" aria-hidden="true" />
            <div className="space-y-2">
              <p className="font-semibold">
                HTTP 429 (RESOURCE_EXHAUSTED) — Batas Kuota Gemini Free Tier
              </p>
              <p className="leading-relaxed text-amber-900">
                Batas RPM/RPD <code className="font-mono">gemini-4-hydrogen</code> tercapai.
                Sistem siap beralih otomatis ke cadangan{" "}
                <code className="font-mono">gemini-3.5-flash-lite</code> tanpa menumpuk request.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onRetryAfter429}
                className="h-8 cursor-pointer border-amber-400 bg-white text-xs font-semibold text-amber-950 hover:bg-amber-100"
              >
                <RefreshCw className="mr-1.5 size-3.5" aria-hidden="true" />
                Coba Lagi via gemini-3.5-flash-lite
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-[#475569] uppercase">
            Live Agent Trace (5 Tool Calling)
          </span>
          {runState === "running" && (
            <Badge className="bg-[#DBEAFE] text-xs font-semibold text-[#1E40AF]">
              <Loader2 className="mr-1 size-3 animate-spin" aria-hidden="true" />
              Memproses...
            </Badge>
          )}
          {runState === "awaiting_approval" && (
            <Badge className="bg-[#FFEDD5] text-xs font-bold text-[#9A3412]">
              PENDING HITL
            </Badge>
          )}
          {runState === "executed" && (
            <Badge className="bg-[#DCFCE7] text-xs font-bold text-[#166534]">
              EXECUTED
            </Badge>
          )}
          {runState === "rejected" && (
            <Badge className="bg-[#FEE2E2] text-xs font-bold text-[#991B1B]">
              REJECTED
            </Badge>
          )}
        </div>

        <ol className="divide-y divide-border/70">
          {steps.map((step, idx) => {
            const visibleCount = runState === "running" ? activeStepCount : steps.length;
            const isRevealed = idx < visibleCount;
            const isCurrentlyRunning = runState === "running" && idx === activeStepCount - 1;
            const isPauseStep = step.access === "HITL-LOCKED WRITE";

            if (!isRevealed) {
              return (
                <li key={step.id} className="flex items-center gap-2.5 py-2.5 opacity-60">
                  <Clock className="size-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
                  <div className="h-3.5 w-48 animate-pulse rounded bg-[#E2E8F0]" />
                </li>
              );
            }

            const statusLabel = isPauseStep
              ? runState === "executed"
                ? "EXECUTED"
                : runState === "rejected"
                  ? "REJECTED"
                  : "PAUSED"
              : step.access;

            return (
              <li
                key={step.id}
                className={`py-2.5 text-xs ${
                  isPauseStep && runState === "awaiting_approval"
                    ? "rounded-md bg-orange-50/90 px-2.5"
                    : isPauseStep && runState === "rejected"
                      ? "rounded-md bg-red-50/80 px-2.5"
                      : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {isCurrentlyRunning ? (
                      <Loader2
                        className="size-3.5 shrink-0 animate-spin text-[#1D4ED8]"
                        aria-hidden="true"
                      />
                    ) : isPauseStep && runState === "awaiting_approval" ? (
                      <PauseCircle
                        className="size-3.5 shrink-0 text-[#9A3412]"
                        aria-hidden="true"
                      />
                    ) : isPauseStep && runState === "rejected" ? (
                      <AlertTriangle
                        className="size-3.5 shrink-0 text-[#991B1B]"
                        aria-hidden="true"
                      />
                    ) : (
                      <CheckCircle2
                        className="size-3.5 shrink-0 text-[#15803D]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate font-mono text-xs font-semibold text-[#0F172A]">
                      {step.order}. {step.toolName}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#475569] tabular-nums">
                    {step.durationMs ? `${step.durationMs}ms` : statusLabel}
                  </span>
                </div>
                <p className="mt-1 pl-5 text-xs leading-snug text-[#475569]">
                  {isPauseStep && runState === "executed"
                    ? "Disetujui manusia — mutasi Firestore & unduh PDF PMK 37/2025 dibuka."
                    : isPauseStep && runState === "rejected"
                      ? "Ditolak manusia — nol perubahan pada database SKU & Escrow."
                      : step.summary}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
