"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generatePmk37Pdf } from "@/lib/pdf/generatePmk37Pdf";
import { AuditTrailPanel } from "./AuditTrailPanel";
import { DashboardNavbar } from "./DashboardNavbar";
import { FinancialLedgerStrip } from "./FinancialLedgerStrip";
import { HitlApprovalCard } from "./HitlApprovalCard";
import { LiveAgentTracePanel, type AuditRunState } from "./LiveAgentTracePanel";
import {
  computeAdjustedProjection,
  DEMO_DASHBOARD_DATA,
  type AuditTrailEntry,
  type EditableHitlParams,
} from "./mock-data";
import { SkuTable } from "./SkuTable";

function ChartSkeleton() {
  return (
    <div className="h-[346px] w-full animate-pulse rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
      <div className="mb-2 h-4 w-52 rounded bg-muted" />
      <div className="mb-4 h-3.5 w-72 rounded bg-muted" />
      <div className="h-[260px] w-full rounded bg-muted/60" />
    </div>
  );
}

const SkuProfitBarChart = dynamic(
  () => import("@/components/charts/SkuProfitBarChart").then((m) => m.SkuProfitBarChart),
  { ssr: false, loading: () => <ChartSkeleton /> }
);

const ProfitWaterfallChart = dynamic(
  () => import("@/components/charts/ProfitWaterfallChart").then((m) => m.ProfitWaterfallChart),
  { ssr: false, loading: () => <ChartSkeleton /> }
);

export function DashboardShell() {
  const [isDemoActive, setIsDemoActive] = useState(true);
  const [runState, setRunState] = useState<AuditRunState>("idle");
  const [activeStepCount, setActiveStepCount] = useState(0);
  const [hitlParams, setHitlParams] = useState<EditableHitlParams>(
    DEMO_DASHBOARD_DATA.defaultHitlParams
  );
  const [auditTrails, setAuditTrails] = useState<AuditTrailEntry[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const isEditedManually =
    hitlParams.accBundlePrice !== DEMO_DASHBOARD_DATA.defaultHitlParams.accBundlePrice ||
    hitlParams.fshReprice !== DEMO_DASHBOARD_DATA.defaultHitlParams.fshReprice ||
    hitlParams.generatePmk37Pdf !== DEMO_DASHBOARD_DATA.defaultHitlParams.generatePmk37Pdf;

  const isExecuted = runState === "executed";
  const projection = computeAdjustedProjection(hitlParams);

  const startTraceSequence = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRunState("running");
    setActiveStepCount(1);

    let step = 1;
    timerRef.current = setInterval(() => {
      step += 1;
      if (step <= DEMO_DASHBOARD_DATA.initialTraceSteps.length) {
        setActiveStepCount(step);
      }
      if (step >= DEMO_DASHBOARD_DATA.initialTraceSteps.length) {
        if (timerRef.current) clearInterval(timerRef.current);
        setRunState("awaiting_approval");
        toast.warning("Agen berhenti di Gerbang HITL", {
          description: "Periksa dampak Before vs After sebelum menyetujui mutasi.",
        });
      }
    }, 450);
  };

  const handleActivateDemo = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsDemoActive(true);
    setRunState("idle");
    setActiveStepCount(0);
    setHitlParams(DEMO_DASHBOARD_DATA.defaultHitlParams);
    toast.success("Mode Demo 1-Klik aktif", {
      description: "Dataset sintetis Toko Cantika Lokal (baseline Rp9,03 Jt) dimuat.",
    });
  };

  const handleResetDemo = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsDemoActive(true);
    setRunState("idle");
    setActiveStepCount(0);
    setHitlParams(DEMO_DASHBOARD_DATA.defaultHitlParams);
    setAuditTrails([]);
    toast.info("Data Demo direset ke baseline", {
      description: "Status kembali ke Rp9,03 Jt/bln dan Audit Trail dikosongkan.",
    });
  };

  const handleApproveHitl = (pinnedParams: EditableHitlParams) => {
    setHitlParams(pinnedParams);
    setRunState("executed");
    const approvedProjection = computeAdjustedProjection(pinnedParams);
    const entry: AuditTrailEntry = {
      logId: `LOG-${auditTrails.length + 1}`,
      actionId: `ACT-DEC2026-0${auditTrails.length + 1}`,
      decision: "APPROVED",
      actor: "Pemilik Toko (HITL)",
      summary: `Menyetujui Bundle ACC-JPT-01 Rp${pinnedParams.accBundlePrice.toLocaleString("id-ID")}, Repricing FSH-BLS-02 Rp${pinnedParams.fshReprice.toLocaleString("id-ID")}, Klaim Escrow Rp600.000${pinnedParams.generatePmk37Pdf ? ", & PDF PMK 37/2025" : ""}.`,
      profitDeltaProjected: approvedProjection.totalLift,
      timestampLabel: "Baru saja",
    };
    setAuditTrails((prev) => [entry, ...prev]);
    toast.success("Keputusan HITL disetujui & dieksekusi", {
      description: "Grafik diperbarui dan unduhan PDF PMK 37/2025 telah dibuka.",
    });
  };

  const handleRejectHitl = () => {
    setRunState("rejected");
    const entry: AuditTrailEntry = {
      logId: `LOG-${auditTrails.length + 1}`,
      actionId: `ACT-DEC2026-0${auditTrails.length + 1}`,
      decision: "REJECTED",
      actor: "Pemilik Toko (HITL)",
      summary: "Menolak usulan intervensi — nol perubahan pada SKU & Escrow.",
      profitDeltaProjected: 0,
      timestampLabel: "Baru saja",
    };
    setAuditTrails((prev) => [entry, ...prev]);
    toast.info("Usulan ditolak", {
      description: "Tidak ada perubahan pada database SKU maupun Escrow.",
    });
  };

  const handleDownloadPdf = async () => {
    await generatePmk37Pdf({
      profile: DEMO_DASHBOARD_DATA.storeProfile,
      ytdRevenue: DEMO_DASHBOARD_DATA.summary.ytdRevenue2026,
      signingDateLabel: "18 Desember 2026",
    });
    toast.success("PDF Surat Pernyataan PMK 37/2025 berhasil dibuat di peramban", {
      description: `Surat_Pernyataan_PMK37_${DEMO_DASHBOARD_DATA.storeProfile.nikNpwp16}.pdf`,
    });
  };

  const handleCopySapaSkus = async () => {
    const text = DEMO_DASHBOARD_DATA.skus
      .map((s) => `${s.sku} | ${s.name} | ${s.channel} | 100% PDN`)
      .join("\n");
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
    toast.success("Daftar 5 SKU lokal disalin ke clipboard", {
      description: "Siap ditempel pada pengajuan sapa.umkm.go.id sebelum Kamis malam.",
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9]">
      <DashboardNavbar
        storeName={DEMO_DASHBOARD_DATA.storeProfile.storeName}
        isDemoActive={isDemoActive}
        isExecuted={isExecuted}
        isRunning={runState === "running"}
        onActivateDemo={handleActivateDemo}
        onResetDemo={handleResetDemo}
        onRunAudit={startTraceSequence}
      />

      <FinancialLedgerStrip
        summary={DEMO_DASHBOARD_DATA.summary}
        isSimulated={isExecuted}
        optimalProfitOverride={projection.totalOptimal}
        profitLiftOverride={projection.totalLift}
        profitLiftPctOverride={projection.totalLiftPct}
      />

      <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_390px]">
        {/* Kolom Kiri: Analitik & Tabel SKU */}
        <section aria-label="Workspace Analitik Margin dan Pajak" className="min-w-0 space-y-4">
          <Tabs defaultValue="analytics" className="w-full">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
              <TabsList className="border border-[#E5E7EB] bg-white shadow-xs">
                <TabsTrigger value="analytics" className="cursor-pointer text-xs font-semibold">
                  Analitik &amp; 5 SKU
                </TabsTrigger>
                <TabsTrigger value="audit-trail" className="cursor-pointer text-xs font-semibold">
                  Audit Trail ({auditTrails.length})
                </TabsTrigger>
              </TabsList>

              <button
                type="button"
                onClick={() => setRunState("rate_limited_429")}
                className="cursor-pointer text-xs font-medium text-[#475569] underline-offset-2 hover:text-[#111111] hover:underline"
              >
                Simulasi Error 429
              </button>
            </div>

            <TabsContent value="analytics" className="mt-0 space-y-4">
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <SkuProfitBarChart
                  skus={DEMO_DASHBOARD_DATA.skus}
                  isSimulated={isExecuted}
                />
                <ProfitWaterfallChart rawSteps={DEMO_DASHBOARD_DATA.waterfallSteps} />
              </div>

              <SkuTable skus={DEMO_DASHBOARD_DATA.skus} isExecuted={isExecuted} />
            </TabsContent>

            <TabsContent value="audit-trail" className="mt-0">
              <AuditTrailPanel entries={auditTrails} />
            </TabsContent>
          </Tabs>
        </section>

        {/* Kolom Kanan: Agentic Cockpit & Gerbang HITL */}
        <aside
          aria-label="Agentic Cockpit dan Gerbang Persetujuan HITL"
          className="h-fit divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white px-4 py-4 shadow-xs lg:sticky lg:top-[76px]"
        >
          <div className="flex items-center justify-between gap-2 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#111111]">
                Agentic Cockpit &amp; Gerbang HITL
              </h2>
              <p className="text-xs text-[#475569]">
                Alur misi audit tunggal • Bukan chatbot bebas
              </p>
            </div>
            <Badge
              variant="outline"
              className="inline-flex items-center gap-1.5 border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#334155]"
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${
                  runState === "running"
                    ? "animate-pulse bg-[#1A73E8]"
                    : runState === "awaiting_approval"
                      ? "bg-[#D97706]"
                      : runState === "executed"
                        ? "bg-[#15803D]"
                        : runState === "rejected" || runState === "rate_limited_429"
                          ? "bg-[#B91C1C]"
                          : "bg-slate-400"
                }`}
              />
              {runState.toUpperCase()}
            </Badge>
          </div>

          <LiveAgentTracePanel
            runState={runState}
            steps={DEMO_DASHBOARD_DATA.initialTraceSteps}
            activeStepCount={activeStepCount}
            onRetryAfter429={startTraceSequence}
          />

          <HitlApprovalCard
            runState={runState}
            params={hitlParams}
            isEditedManually={isEditedManually}
            onUpdateParams={setHitlParams}
            onApprove={handleApproveHitl}
            onReject={handleRejectHitl}
            onDownloadPdf={handleDownloadPdf}
            onCopySapaSkus={handleCopySapaSkus}
          />
        </aside>
      </main>
    </div>
  );
}
