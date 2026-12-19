"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  Bell,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileClock,
  Landmark,
  LayoutGrid,
  LogOut,
  Package,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { EntryGate } from "@/components/dashboard/EntryGate";
import { HitlApprovalCard } from "@/components/dashboard/HitlApprovalCard";
import {
  computeDynamicSummary,
  DEMO_DASHBOARD_DATA,
  formatCompactIdr,
  formatCompactJuta,
  formatRupiah,
  type AuditTrailEntry,
  type DashboardSkuRow,
  type EditableHitlParams,
} from "@/components/dashboard/mock-data";
import { OnboardingStep1 } from "@/components/dashboard/OnboardingStep1";
import { OnboardingStep2 } from "@/components/dashboard/OnboardingStep2";
import {
  resetDemoRequest,
  runAgentAuditRequest,
  submitHitlDecisionRequest,
} from "@/lib/api/kawalmarginClient";
import { generatePmk37Pdf } from "@/lib/pdf/generatePmk37Pdf";
import type { ScreenState, StoreProfile } from "@/types/schema";

function ChartSkeleton() {
  return (
    <div className="h-[346px] w-full animate-pulse rounded-[18px] border border-border-subtle bg-white p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
      <div className="mb-2 h-4 w-52 rounded bg-bg-subtle" />
      <div className="mb-4 h-3.5 w-72 rounded bg-bg-subtle" />
      <div className="h-[250px] w-full rounded-xl bg-bg-canvas" />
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

type NavTab = "overview" | "sku" | "tax" | "audit";

export function DashboardShell() {
  const [screen, setScreen] = useState<ScreenState>("entry");
  const [profile, setProfile] = useState<StoreProfile>(DEMO_DASHBOARD_DATA.storeProfile);
  const [skus, setSkus] = useState<DashboardSkuRow[]>(DEMO_DASHBOARD_DATA.skus);
  const [auditLogs, setAuditLogs] = useState<AuditTrailEntry[]>([]);
  const [hitlParams, setHitlParams] = useState<EditableHitlParams>(
    DEMO_DASHBOARD_DATA.defaultHitlParams
  );

  const [activeNav, setActiveNav] = useState<NavTab>("overview");
  const [tableFilter, setTableFilter] = useState<"all" | "risk" | "escrow">("all");
  const [show429, setShow429] = useState(false);
  const [copiedSapa, setCopiedSapa] = useState(false);
  const [visibleTraceCount, setVisibleTraceCount] = useState(5);
  const [animatedProfit, setAnimatedProfit] = useState<number | null>(null);
  const [heroFlashRing, setHeroFlashRing] = useState(false);

  const traceTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const countUpRafRef = useRef<number>(0);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTraceTimers = () => {
    traceTimersRef.current.forEach(clearTimeout);
    traceTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTraceTimers();
      cancelAnimationFrame(countUpRafRef.current);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, []);

  const isTrace = screen === "dashboard-trace";
  const isHitl = screen === "dashboard-hitl";
  const isExecuted = screen === "dashboard-executed";

  const summary = computeDynamicSummary(skus, profile, hitlParams, isExecuted);
  const { isBadan, isTaxExempt, remainingTaxFree } = summary;
  const ytdPct = Number(((summary.ytdRevenue / 500_000_000) * 100).toFixed(1));
  const rugiSkus = skus.filter((s) => s.status === "RUGI");
  const kritisSkus = skus.filter((s) => s.status === "KRITIS");

  const isEditedManually =
    hitlParams.accBundlePrice !== DEMO_DASHBOARD_DATA.defaultHitlParams.accBundlePrice ||
    hitlParams.fshReprice !== DEMO_DASHBOARD_DATA.defaultHitlParams.fshReprice;

  const displayHeroProfit = isExecuted
    ? (animatedProfit ?? summary.optimalProfit)
    : summary.baselineProfit;

  const startHeroCountUp = (startVal: number, endVal: number) => {
    cancelAnimationFrame(countUpRafRef.current);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);

    setHeroFlashRing(true);
    setAnimatedProfit(startVal);
    const duration = 400;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setAnimatedProfit(Math.round(startVal + (endVal - startVal) * eased));
      if (elapsed < 1) {
        countUpRafRef.current = requestAnimationFrame(step);
      } else {
        setAnimatedProfit(null);
      }
    };
    countUpRafRef.current = requestAnimationFrame(step);
    flashTimerRef.current = setTimeout(() => setHeroFlashRing(false), 650);
  };

  const handleEnterDemo = () => {
    clearTraceTimers();
    cancelAnimationFrame(countUpRafRef.current);
    setAnimatedProfit(null);
    setHeroFlashRing(false);
    setProfile(DEMO_DASHBOARD_DATA.storeProfile);
    setSkus(DEMO_DASHBOARD_DATA.skus);
    setAuditLogs([]);
    setHitlParams(DEMO_DASHBOARD_DATA.defaultHitlParams);
    setActiveNav("overview");
    setScreen("dashboard-idle");
    toast.success("Mode Demo 1-Klik aktif", {
      description: "Dataset sintetis Toko Cantika Lokal (baseline Rp9,03 Jt) dimuat.",
    });
  };

  const handleResetDemo = () => {
    clearTraceTimers();
    cancelAnimationFrame(countUpRafRef.current);
    setAnimatedProfit(null);
    setHeroFlashRing(false);
    void resetDemoRequest();
    setProfile(DEMO_DASHBOARD_DATA.storeProfile);
    setSkus(DEMO_DASHBOARD_DATA.skus);
    setAuditLogs([]);
    setHitlParams(DEMO_DASHBOARD_DATA.defaultHitlParams);
    setActiveNav("overview");
    setScreen("dashboard-idle");
    toast.info("Data demo dikembalikan ke kondisi awal (Baseline)");
  };

  const handleRunAudit = () => {
    clearTraceTimers();
    setActiveNav("overview");
    setScreen("dashboard-trace");
    setVisibleTraceCount(1);

    void runAgentAuditRequest(profile.id).then((res) => {
      if (res.fallbackTriggered) {
        setShow429(true);
      }
    });

    traceTimersRef.current = [
      setTimeout(() => setVisibleTraceCount(2), 200),
      setTimeout(() => setVisibleTraceCount(3), 400),
      setTimeout(() => setVisibleTraceCount(4), 600),
      setTimeout(() => {
        setVisibleTraceCount(5);
        toast.warning("Agen berhenti di Gerbang HITL", {
          description: "Klik 'Buka HITL' untuk meninjau & menyetujui bundel.",
        });
      }, 800),
    ];
  };

  const handleApproveHitl = () => {
    const preExec = computeDynamicSummary(skus, profile, hitlParams, false);
    const escrowNote =
      preExec.totalEscrow > 0
        ? `Klaim Escrow ${formatRupiah(preExec.totalEscrow)}`
        : "Escrow bersih";
    const summaryText = preExec.isDefaultDemo
      ? `ACC-JPT-01 Bundle 2-Pack ${formatRupiah(hitlParams.accBundlePrice)} (stop Growth Xtra) • FSH-BLS-02 Repricing ${formatRupiah(hitlParams.fshReprice)} (vol -10%) • ${escrowNote} • Siapkan PDF PMK 37/2025`
      : `Optimasi ${skus.length} SKU (${profile.storeName}) • ${escrowNote} • Proyeksi laba ${formatCompactJuta(preExec.optimalProfit)} (+${preExec.liftPctStr}%)`;

    const actionId = `KM-2026-12-00${auditLogs.length + 1}`;
    const newLog: AuditTrailEntry = {
      logId: actionId,
      actionId,
      decision: "APPROVED",
      actor: `${profile.ownerName} • Manual HITL`,
      summary: summaryText,
      profitDeltaProjected: preExec.lift,
      beforeTotal: formatCompactJuta(preExec.baselineProfit),
      afterTotal: formatCompactJuta(preExec.optimalProfit),
      timestampLabel: "19 Des 2026 • 22:30",
    };

    void submitHitlDecisionRequest({
      actionId,
      decision: "APPROVED",
      userEditedParams: hitlParams,
    });

    setAuditLogs((prev) => [newLog, ...prev]);
    setScreen("dashboard-executed");
    startHeroCountUp(preExec.baselineProfit, preExec.optimalProfit);
    toast.success(
      `Bundel penyelamatan diterapkan • Laba naik ke ${formatCompactIdr(preExec.optimalProfit)}/bln`
    );
  };

  const handleRejectHitl = () => {
    const preExec = computeDynamicSummary(skus, profile, hitlParams, false);
    const actionId = `KM-2026-12-00${auditLogs.length + 1}`;
    const rejectedLog: AuditTrailEntry = {
      logId: actionId,
      actionId,
      decision: "REJECTED",
      actor: `${profile.ownerName} • Manual HITL`,
      summary: "Ditolak oleh pengguna • Nol perubahan pada database SKU & Escrow",
      profitDeltaProjected: 0,
      beforeTotal: formatCompactJuta(preExec.baselineProfit),
      afterTotal: formatCompactJuta(preExec.baselineProfit),
      timestampLabel: "19 Des 2026 • 22:31",
    };

    void submitHitlDecisionRequest({
      actionId,
      decision: "REJECTED",
      userEditedParams: hitlParams,
    });

    setAuditLogs((prev) => [rejectedLog, ...prev]);
    setScreen("dashboard-idle");
    toast.info("Ditolak (REJECTED) • Nol perubahan pada database SKU & Escrow");
  };

  const handleDownloadPdf = async () => {
    await generatePmk37Pdf({
      profile,
      ytdRevenue: summary.ytdRevenue,
      signingDateLabel: "18 Desember 2026",
    });
    toast.success(
      isBadan
        ? "Surat Pernyataan diunduh (Catatan: WP Badan tetap kena PPh 22 0,5%)"
        : "Surat Pernyataan PMK 37/2025 (A4 • 9 Kolom) diunduh lokal"
    );
  };

  const handleCopySapa = () => {
    const text = skus.map((s) => `${s.sku} - ${s.name} (${s.channel})`).join("\n");
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedSapa(true);
    toast.success("Daftar SKU SAPA UMKM berhasil disalin");
    setTimeout(() => setCopiedSapa(false), 2500);
  };

  if (screen === "entry") {
    return (
      <EntryGate
        onEnterDemo={handleEnterDemo}
        onStartOnboarding={() => setScreen("onboarding-1")}
      />
    );
  }

  if (screen === "onboarding-1") {
    return (
      <OnboardingStep1
        profile={profile}
        onChange={setProfile}
        onBack={() => setScreen("entry")}
        onNext={() => setScreen("onboarding-2")}
      />
    );
  }

  if (screen === "onboarding-2") {
    return (
      <OnboardingStep2
        skus={skus}
        onUpdateSkus={(nextSkus) => {
          setSkus(nextSkus);
          setHitlParams(DEMO_DASHBOARD_DATA.defaultHitlParams);
        }}
        onBack={() => setScreen("onboarding-1")}
        onFinish={() => {
          setActiveNav("overview");
          setScreen("dashboard-idle");
        }}
      />
    );
  }

  const filteredSkus = summary.displayedSkus.filter((s) => {
    if (tableFilter === "risk") return s.status === "RUGI" || s.status === "KRITIS";
    if (tableFilter === "escrow") return s.escrowDiscrepancy > 0;
    return true;
  });

  const shortCity = (profile.city.split(",")[0] || profile.city).replace(
    /^Kota\s+|^Kabupaten\s+|^Kab\.\s+/i,
    ""
  );
  const storeWords = profile.storeName.trim().split(/\s+/).filter(Boolean);
  const storeInitials = (
    storeWords.length >= 2 ? storeWords[0][0] + storeWords[1][0] : profile.storeName.slice(0, 2)
  ).toUpperCase();

  const traceDescriptions = [
    {
      label: "READ",
      title: "1. Muat Data Toko & Escrow (READ)",
      desc: `Memuat ${profile.storeName}, ${skus.length} SKU & escrow ${formatRupiah(summary.totalEscrow)}`,
    },
    {
      label: "COMPUTE",
      title: "2. Audit Margin & Selisih Escrow (COMPUTE)",
      desc:
        rugiSkus.length > 0 || kritisSkus.length > 0
          ? `${rugiSkus.length} SKU rugi, ${kritisSkus.length} SKU kritis • escrow ${formatRupiah(summary.totalEscrow)}`
          : `Seluruh ${skus.length} SKU teraudit • escrow ${formatRupiah(summary.totalEscrow)}`,
    },
    {
      label: "SAPA",
      title: "3. Evaluasi PMK 37/2025 & SAPA (COMPUTE)",
      desc: isTaxExempt
        ? `YTD ${formatCompactJuta(summary.ytdRevenue)} < Rp500 Jt (Hemat PPh ${formatRupiah(summary.pmkSaving)}) • ${summary.sapaEligible ? "SAPA Layak 50%" : "Non-SAPA"}`
        : `WP ${profile.taxpayerType} (${formatCompactJuta(summary.ytdRevenue)}) kena 0,5% • ${summary.sapaEligible ? "SAPA Layak 50%" : "Non-SAPA"}`,
    },
    {
      label: "SIM",
      title: "4. Simulasi Bundel Penyelamatan (COMPUTE)",
      desc: `Laba naik ${formatCompactJuta(summary.baselineProfit)} → ${formatCompactJuta(summary.optimalProfit)} (+${summary.liftPctStr}%)`,
    },
  ];

  const activeTraceStepIndex = Math.min(visibleTraceCount, 4) - 1;
  const traceReadyForHitl = (isTrace && visibleTraceCount >= 5) || isHitl;

  const pageHeading =
    activeNav === "overview"
      ? "Overview Audit"
      : activeNav === "sku"
        ? `Rincian ${summary.displayedSkus.length} SKU & Klaim Escrow`
        : activeNav === "tax"
          ? "Kepatuhan Pajak & SAPA UMKM"
          : "Audit Trail Eksekusi Lokal";

  const pageSubheading =
    activeNav === "overview"
      ? `${profile.storeName} (${shortCity}) • WP ${profile.taxpayerType} ${profile.businessScale} (${profile.hasNib ? "NIB Aktif" : "Non-NIB"}) • ${profile.allProductsLocal ? "100% PDN" : "Campuran"} • Des 2026`
      : activeNav === "sku"
        ? `${profile.storeName} • Deteksi SKU rugi/kritis & selisih escrow ${formatRupiah(isExecuted ? 0 : summary.totalEscrow)}`
        : activeNav === "tax"
          ? `${profile.storeName} • Evaluasi PMK 37/2025, koreksi retur PPh 22 & diskon 50% Lapis 1`
          : `${profile.storeName} • Riwayat keputusan HITL beserta dampak finansial`;

  return (
    <div className="min-h-screen bg-bg-outer p-3 sm:p-6">
      <div className="max-w-[1440px] mx-auto bg-bg-canvas rounded-[24px] shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-white overflow-clip grid grid-cols-1 lg:grid-cols-[240px_1fr] min-h-[860px] anim-view-enter">
        {/* Left Sidebar */}
        <aside className="bg-white border-r border-border-subtle p-4 lg:p-5 flex flex-col justify-between gap-4 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:max-h-[860px] lg:self-start">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-[10px] bg-accent-primary text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="font-bold text-[17px] tracking-tight text-text-primary">
                  KawalMargin<span className="text-accent-primary">.</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  toast.info(
                    `${summary.totalEscrow > 0 ? `Escrow ${formatRupiah(summary.totalEscrow)}` : "Escrow aman"} & tenggat SAPA Kamis malam`
                  )
                }
                aria-label="Buka notifikasi audit"
                title="Notifikasi"
                className="w-8 h-8 rounded-full bg-bg-subtle text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors"
              >
                <Bell className="w-4 h-4" />
              </button>
            </div>

            <nav className="space-y-1.5" aria-label="Menu utama">
              <button
                type="button"
                onClick={() => setActiveNav("overview")}
                className={`w-full h-10 px-3 rounded-[10px] text-[13px] flex items-center gap-2.5 whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  activeNav === "overview"
                    ? "bg-bg-sidebar-active text-accent-primary-text font-semibold"
                    : "text-text-secondary hover:bg-bg-subtle font-medium"
                }`}
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span>Overview Audit</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveNav("sku")}
                className={`w-full h-10 px-3 rounded-[10px] text-[13px] flex items-center gap-2.5 whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  activeNav === "sku"
                    ? "bg-bg-sidebar-active text-accent-primary-text font-semibold"
                    : "text-text-secondary hover:bg-bg-subtle font-medium"
                }`}
              >
                <Package className="w-4 h-4 shrink-0" />
                <span>Rincian {summary.displayedSkus.length} SKU</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveNav("tax")}
                className={`w-full h-10 px-3 rounded-[10px] text-[13px] flex items-center gap-2.5 whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  activeNav === "tax"
                    ? "bg-bg-sidebar-active text-accent-primary-text font-semibold"
                    : "text-text-secondary hover:bg-bg-subtle font-medium"
                }`}
              >
                <Landmark className="w-4 h-4 shrink-0" />
                <span>Kepatuhan Pajak &amp; SAPA</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveNav("audit")}
                className={`w-full h-10 px-3 rounded-[10px] text-[13px] flex items-center justify-between whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  activeNav === "audit"
                    ? "bg-bg-sidebar-active text-accent-primary-text font-semibold"
                    : "text-text-secondary hover:bg-bg-subtle font-medium"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <FileClock className="w-4 h-4 shrink-0" />
                  <span>Audit Trail</span>
                </span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    auditLogs.some((l) => l.decision === "APPROVED")
                      ? "bg-status-mint-bg text-status-mint-text"
                      : auditLogs.length > 0
                        ? "bg-status-pink-bg text-status-pink-text"
                        : "bg-bg-subtle text-text-muted"
                  }`}
                >
                  {auditLogs.length}
                </span>
              </button>
            </nav>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <button
                type="button"
                onClick={handleResetDemo}
                className="w-full px-3 py-1.5 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary flex items-center gap-2.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Data Demo</span>
              </button>
              <button
                type="button"
                onClick={() => setScreen("entry")}
                className="w-full px-3 py-1.5 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary flex items-center gap-2.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Kembali ke Gerbang</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleRunAudit}
              className="w-full h-11 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(31,182,232,0.28)] transition-all active:scale-[0.98] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Jalankan Audit</span>
            </button>

            <div className="pt-3 border-t border-border-subtle flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-bg-sidebar-active text-accent-primary-text font-bold text-xs flex items-center justify-center shrink-0">
                {storeInitials}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-text-primary truncate">
                  {profile.storeName}
                </div>
                <div className="text-[11px] text-text-muted truncate">
                  {summary.isDefaultDemo ? "Demo" : "Setup"} • {shortCity}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="p-5 sm:p-6 lg:p-7 space-y-5 overflow-x-hidden">
          {/* Page Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-[22px] font-bold tracking-tight text-text-primary">
                {pageHeading}
              </h1>
              <p className="text-xs text-text-muted truncate mt-0.5">{pageSubheading}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShow429((v) => !v)}
                className="px-3 py-1 rounded-full bg-white hover:bg-bg-subtle border border-border-subtle text-[11px] font-medium text-text-secondary cursor-pointer transition-colors"
              >
                Simulasi Error 429
              </button>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-border-subtle text-xs font-semibold">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isExecuted
                      ? "bg-status-mint-text"
                      : isTrace || isHitl
                        ? "bg-status-amber-text"
                        : "bg-text-muted"
                  }`}
                />
                <span
                  className={
                    isExecuted
                      ? "text-status-mint-text"
                      : isTrace || isHitl
                        ? "text-status-amber-text"
                        : "text-text-secondary"
                  }
                >
                  {isExecuted
                    ? "Status: EXECUTED"
                    : isTrace || isHitl
                      ? "Status: Menunggu HITL"
                      : "Status: Siap Diaudit"}
                </span>
              </div>
            </div>
          </div>

          {/* HTTP 429 Fallback Banner */}
          {show429 && (
            <div
              role="alert"
              className="rounded-[14px] bg-[#FEF2F2] border border-[#FCA5A5] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#991B1B] anim-card-in"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  <strong>HTTP 429 (RESOURCE_EXHAUSTED):</strong> Kuota{" "}
                  <code className="font-mono-data">gemini-4-hydrogen</code> penuh — dialihkan ke
                  fallback{" "}
                  <code className="font-mono-data font-semibold">gemini-3.5-flash-lite</code>{" "}
                  &amp; ledger lokal aman.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setShow429(false);
                    handleRunAudit();
                  }}
                  className="px-3 py-1 rounded-full bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-[11px] font-semibold cursor-pointer"
                >
                  Coba Lagi Aman
                </button>
                <button
                  type="button"
                  onClick={() => setShow429(false)}
                  className="font-semibold underline cursor-pointer px-1"
                >
                  Tutup
                </button>
              </div>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeNav === "overview" && (
            <div className="space-y-5 anim-view-enter">
              {/* Top Row: Hero + Tax/SAPA Schedule */}
              <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div
                  className={`xl:col-span-7 ${
                    isExecuted ? "hero-mint-wash" : "hero-cyan-wash"
                  } ${
                    heroFlashRing ? "ring-2 ring-status-mint-text/60" : ""
                  } rounded-[18px] border border-border-subtle p-6 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-5 transition-all`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-text-secondary">
                        Laba Bersih Bulanan
                      </div>
                      <div className="text-3xl sm:text-[34px] font-bold tracking-tight text-text-primary mt-1.5 tabular-nums">
                        {isExecuted ? (
                          <>
                            {formatCompactJuta(displayHeroProfit)}{" "}
                            <span className="text-sm font-semibold text-status-mint-text">
                              / bln
                            </span>
                          </>
                        ) : (
                          <>
                            {formatCompactJuta(summary.baselineProfit)}{" "}
                            <span className="text-text-muted font-medium text-2xl">→</span>{" "}
                            <span className="text-accent-primary-text">
                              {formatCompactJuta(summary.optimalProfit)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="text-xs font-medium text-text-secondary">
                        Baseline → Optimal
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${
                          isExecuted
                            ? "bg-status-mint-bg text-status-mint-text"
                            : "bg-status-amber-bg text-status-amber-text"
                        }`}
                      >
                        {isExecuted
                          ? `EXECUTED • +${summary.liftPctStr}%`
                          : `+${summary.liftPctStr}%`}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <div className="text-base font-bold text-text-primary tabular-nums">
                        {isExecuted
                          ? `Eksekusi selesai • Laba naik +${formatRupiah(summary.lift)}/bln`
                          : `Potensi naik +${formatCompactIdr(summary.lift)}/bln`}
                      </div>
                      <div className="text-xs text-text-secondary mt-0.5">
                        {isBadan
                          ? `Optimasi ${summary.displayedSkus.length} SKU & klaim escrow ${formatRupiah(summary.totalEscrow)} (WP Badan kena PPh 22 0,5%)`
                          : `Bundling SKU rugi, repricing, klaim escrow ${formatRupiah(summary.totalEscrow)} & insentif PMK 37/2025`}
                      </div>
                    </div>

                    {isExecuted ? (
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="h-10 px-5 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <span>Unduh PDF PMK 37/2025 (A4)</span>
                        <Download className="w-4 h-4" />
                      </button>
                    ) : traceReadyForHitl ? (
                      <button
                        type="button"
                        onClick={() => setScreen("dashboard-hitl")}
                        className="h-10 px-5 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <span>Buka Kartu Persetujuan HITL</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRunAudit}
                        className="h-10 px-5 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                      >
                        <span>Jalankan Audit Margin &amp; Pajak</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Tax & SAPA Schedule Card */}
                <div className="xl:col-span-5 bg-white rounded-[18px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-text-primary">
                      Status Pajak &amp; Jadwal SAPA
                    </h2>
                    <span className="text-xs font-semibold text-text-secondary bg-bg-canvas border border-border-subtle px-2.5 py-1 rounded-full">
                      Desember 2026
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 bg-bg-canvas rounded-[12px] p-3 tabular-nums">
                    <div>
                      <div className="text-[11px] text-text-muted">
                        {isBadan ? "Omzet YTD (WP Badan • 0,5%)" : "Omzet YTD (PMK 37/2025)"}
                      </div>
                      <div className="text-sm font-bold text-text-primary mt-0.5">
                        {formatCompactJuta(summary.ytdRevenue)}{" "}
                        <span className="text-[11px] font-normal text-text-muted">
                          {isBadan ? "• Kena PPh 22" : "/ 500 Jt"}
                        </span>
                      </div>
                      <div className="h-1.5 bg-border-subtle rounded-full mt-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isTaxExempt ? "bg-accent-primary" : "bg-[#D97706]"
                          }`}
                          style={{ width: `${Math.min(100, ytdPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="border-l border-border-subtle pl-3">
                      <div className="text-[11px] text-text-muted">Dana &amp; Kredit Tertahan</div>
                      <div className="text-sm font-bold text-status-amber-text mt-0.5">
                        {formatRupiah(summary.heldTotal)}
                      </div>
                      <div className="text-[11px] text-text-muted mt-1">
                        {isExecuted
                          ? `Escrow diklaim • Retur PPh -${formatCompactIdr(summary.returCredit)}`
                          : `Escrow ${formatRupiah(summary.totalEscrow)} • ${isTaxExempt ? "Retur PPh -28,4rb" : "PPh 0,5%"}`}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-text-muted">
                      <span>Sen</span>
                      <span>Sel</span>
                      <span>Rab</span>
                      <span>Kam</span>
                      <span>Jum</span>
                      <span>Sab</span>
                      <span>Min</span>
                    </div>
                    <div className="grid grid-cols-7 text-center text-xs tabular-nums items-center gap-y-1">
                      <span className="py-1 text-text-secondary">14</span>
                      <span className="py-1 text-text-secondary">15</span>
                      <span className="py-1 text-text-secondary">16</span>
                      <span
                        className="py-1 mx-auto w-7 h-7 rounded-full border border-accent-primary text-accent-primary-text font-bold flex items-center justify-center"
                        title="Batas ajukan SAPA Kamis malam"
                      >
                        17
                      </span>
                      <span
                        className="py-1 mx-auto w-7 h-7 rounded-full bg-status-sky-bg text-status-sky-text font-bold flex items-center justify-center"
                        title="Tarik data SAPA tiap Jumat"
                      >
                        18
                      </span>
                      <span className="py-1 text-text-secondary">19</span>
                      <span className="py-1 text-text-secondary">20</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-text-muted pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full border border-accent-primary" />
                        Batas Ajuan Kamis
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-status-sky-bg border border-status-sky-text" />
                        Tarik Data SAPA Tiap Jumat
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Middle 3-Card Row */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Card 1: Live Agent Trace Stepper */}
                <div className="bg-white rounded-[16px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-text-primary">
                      Live Agent Trace (4 Tool)
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isExecuted
                          ? "bg-status-mint-bg text-status-mint-text"
                          : traceReadyForHitl
                            ? "bg-status-amber-bg text-status-amber-text font-bold"
                            : isTrace
                              ? "bg-status-sky-bg text-status-sky-text"
                              : "bg-bg-subtle text-text-muted"
                      }`}
                    >
                      {isExecuted
                        ? "EXECUTED"
                        : traceReadyForHitl
                          ? "MENUNGGU HITL"
                          : isTrace
                            ? "BERJALAN"
                            : "SIAP"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-1 py-1">
                    {traceDescriptions.map((st, idx) => {
                      const done = isExecuted || (isTrace && visibleTraceCount > idx + 1) || isHitl;
                      const running = isTrace && visibleTraceCount === idx + 1;
                      return (
                        <React.Fragment key={st.label}>
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center transition-all duration-200 ${
                                done
                                  ? "bg-status-mint-bg text-status-mint-text"
                                  : running
                                    ? "bg-status-sky-bg text-status-sky-text trace-running"
                                    : "bg-bg-subtle text-text-muted"
                              }`}
                            >
                              {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                            </span>
                            <span className="text-[10px] font-medium text-text-secondary">
                              {st.label}
                            </span>
                          </div>
                          <div className="flex-1 h-0.5 bg-border-subtle overflow-hidden rounded-full">
                            <div
                              className={`h-full transition-all duration-300 ease-out ${
                                idx === 3 && !isExecuted
                                  ? "bg-status-amber-text"
                                  : "bg-status-mint-text"
                              }`}
                              style={{ width: done ? "100%" : "0%" }}
                            />
                          </div>
                        </React.Fragment>
                      );
                    })}
                    <div className="flex flex-col items-center gap-1">
                      <span
                        className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center transition-all duration-200 ${
                          isExecuted
                            ? "bg-status-mint-bg text-status-mint-text"
                            : traceReadyForHitl
                              ? "bg-status-amber-bg text-status-amber-text trace-running"
                              : "bg-status-amber-bg text-status-amber-text"
                        }`}
                      >
                        {isExecuted ? <Check className="w-3.5 h-3.5" /> : <Pause className="w-3 h-3" />}
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          isExecuted ? "text-status-mint-text" : "text-status-amber-text"
                        }`}
                      >
                        HITL
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-accent-primary-text truncate">
                      {isExecuted
                        ? "Bundel Penyelamatan Disetujui (EXECUTED)"
                        : traceReadyForHitl
                          ? "5. Gerbang Persetujuan Pemilik (HITL)"
                          : isTrace
                            ? traceDescriptions[activeTraceStepIndex].title
                            : "Siap • 4 langkah audit + 1 gerbang persetujuan"}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-text-muted truncate">
                        {isExecuted
                          ? `Eksekusi tercatat • ID: ${auditLogs[0]?.logId || "KM-2026-12-001"}`
                          : traceReadyForHitl
                            ? "4 langkah selesai • Menunggu persetujuan manusia"
                            : isTrace
                              ? traceDescriptions[activeTraceStepIndex].desc
                              : "Klik Jalankan Audit untuk verifikasi"}
                      </span>
                      {traceReadyForHitl ? (
                        <button
                          type="button"
                          onClick={() => setScreen("dashboard-hitl")}
                          className="text-xs font-bold text-status-amber-text hover:underline shrink-0 cursor-pointer"
                        >
                          Buka HITL →
                        </button>
                      ) : isExecuted ? (
                        <button
                          type="button"
                          onClick={() => setActiveNav("audit")}
                          className="text-xs font-bold text-status-mint-text hover:underline shrink-0 cursor-pointer"
                        >
                          Lihat Log →
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRunAudit}
                          className="text-xs font-bold text-accent-primary-text hover:underline shrink-0 cursor-pointer"
                        >
                          Mulai Audit →
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card 2: SAPA UMKM Summary */}
                <div className="bg-white rounded-[16px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-text-primary">
                      SAPA UMKM <span className="text-accent-primary-text">50% Lapis 1</span>
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        summary.sapaEligible
                          ? "bg-status-mint-bg text-status-mint-text"
                          : "bg-status-amber-bg text-status-amber-text"
                      }`}
                    >
                      {summary.sapaEligible ? "Layak" : "Tidak Layak"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-status-amber-bg text-[#B45309] flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="tabular-nums">
                      <div className="text-2xl font-bold text-text-primary">
                        +{formatCompactIdr(summary.sapaSaving)}
                        <span className="text-xs font-normal text-text-muted">/bln</span>
                      </div>
                      <div className="text-[11px] text-text-secondary">
                        Diskon 50% biaya layanan SKU PDN
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-text-muted truncate">
                    {summary.sapaEligible ? "Syarat terpenuhi" : "Cek syarat"}:{" "}
                    {profile.hasNib ? "NIB" : "Tanpa NIB"} •{" "}
                    {profile.allProductsLocal ? "100% PDN" : "Non-PDN"} • {profile.businessScale}{" "}
                    • YTD {formatCompactJuta(summary.ytdRevenue)}
                  </div>
                </div>

                {/* Card 3: Quick Action PDF PMK 37/2025 */}
                <div className="promo-cyan-wash rounded-[16px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-text-primary">
                      PDF PMK 37/2025 (9 Kolom)
                    </div>
                    <div className="text-xs text-text-secondary mt-0.5">
                      Surat Pernyataan Omzet • 100% Lokal jsPDF
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      className="h-9 px-4 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Surat Pernyataan</span>
                    </button>
                    <span className="text-[11px] font-medium text-accent-primary-text">
                      A4 Ready
                    </span>
                  </div>
                </div>
              </section>

              {/* Charts Row */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <SkuProfitBarChart skus={summary.displayedSkus} isSimulated={isExecuted} />
                <ProfitWaterfallChart
                  rawSteps={summary.waterfallSteps}
                  isExecuted={isExecuted}
                  summary={summary}
                />
              </section>

              {/* Pastel Status Header Strip SKU Cards */}
              <SkuCardsSection
                displayedSkus={summary.displayedSkus}
                filteredSkus={filteredSkus}
                tableFilter={tableFilter}
                isExecuted={isExecuted}
                onChangeFilter={setTableFilter}
                onOpenHitl={() => setScreen("dashboard-hitl")}
              />

              {auditLogs.length > 0 && <AuditTrailSection auditLogs={auditLogs} />}
            </div>
          )}

          {/* RINCIAN SKU TAB */}
          {activeNav === "sku" && (
            <div className="space-y-5 anim-view-enter">
              <SkuCardsSection
                displayedSkus={summary.displayedSkus}
                filteredSkus={filteredSkus}
                tableFilter={tableFilter}
                isExecuted={isExecuted}
                onChangeFilter={setTableFilter}
                onOpenHitl={() => setScreen("dashboard-hitl")}
              />

              <div className="bg-white rounded-[20px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-text-primary">
                      Tabel Lengkap {summary.displayedSkus.length} SKU — {profile.storeName} (Des
                      2026)
                    </h2>
                    <p className="text-xs text-text-muted tabular-nums mt-0.5">
                      {isExecuted
                        ? `Total pasca-eksekusi ${formatRupiah(summary.optimalProfit)}/bln • Selisih escrow diklaim`
                        : `Total baseline ${formatRupiah(summary.baselineProfit)}/bln • Selisih escrow tertahan ${formatRupiah(summary.totalEscrow)}`}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs tabular-nums border border-border-subtle rounded-[12px] overflow-hidden">
                    <thead className="bg-bg-canvas text-text-muted border-b border-border-subtle">
                      <tr className="h-9">
                        <th className="px-4">SKU &amp; Produk</th>
                        <th>Kanal</th>
                        <th>Harga</th>
                        <th>Take-Rate</th>
                        <th>Laba / Bln</th>
                        <th>Selisih Escrow</th>
                        <th>Rekomendasi Intervensi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSkus.map((sku) => (
                        <tr
                          key={sku.sku}
                          className="h-12 border-b border-border-subtle last:border-b-0 bg-white hover:bg-bg-canvas/60 transition-colors"
                        >
                          <td className="px-4">
                            <div className="font-mono-data font-semibold text-text-primary">
                              {sku.sku}
                            </div>
                            <div className="text-[11px] text-text-muted">{sku.name}</div>
                          </td>
                          <td className="text-text-secondary">{sku.channel}</td>
                          <td className="text-text-primary">{formatRupiah(sku.price)}</td>
                          <td className="font-semibold">
                            {sku.effectiveTakeRatePct.toFixed(2).replace(".", ",")}%
                          </td>
                          <td
                            className={`font-bold ${
                              sku.monthlyProfitBaseline < 0
                                ? "text-status-pink-text"
                                : sku.status === "KRITIS"
                                  ? "text-status-amber-text"
                                  : "text-status-mint-text"
                            }`}
                          >
                            {formatRupiah(sku.monthlyProfitBaseline)}
                          </td>
                          <td>
                            {sku.escrowDiscrepancy > 0 ? (
                              <span className="font-semibold text-status-sky-text">
                                {formatRupiah(sku.escrowDiscrepancy)}
                              </span>
                            ) : (
                              "Rp0"
                            )}
                          </td>
                          <td className="text-text-secondary">{sku.auditActionLabel}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* KEPATUHAN PAJAK & SAPA TAB */}
          {activeNav === "tax" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 anim-view-enter">
              <div className="lg:col-span-7 bg-white rounded-[20px] border border-border-subtle p-6 shadow-[0_6px_24px_rgba(15,23,42,0.04)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isBadan
                          ? "bg-status-amber-bg text-status-amber-text"
                          : isTaxExempt
                            ? "bg-status-mint-bg text-status-mint-text"
                            : "bg-status-pink-bg text-status-pink-text"
                      }`}
                    >
                      {isBadan
                        ? "PMK 37/2025 • WP BADAN KENA PPh 22 0,5%"
                        : isTaxExempt
                          ? "PMK 37/2025 • BEBAS PPh 22 0,5%"
                          : "PMK 37/2025 • MELEBIHI Rp500 JT (KENA 0,5%)"}
                    </span>
                    <h2 className="text-lg font-bold text-text-primary mt-1.5">
                      Evaluasi Batas Omzet &amp; Koreksi Retur PPh 22
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="h-9 px-4 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh PDF A4 (9 Kolom)</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                  <div className="bg-bg-canvas rounded-[12px] p-3.5 border border-border-subtle">
                    <div className="text-[11px] text-text-muted">Omzet YTD Des 2026</div>
                    <div className="text-base font-bold text-text-primary mt-0.5">
                      {formatRupiah(summary.ytdRevenue)}
                    </div>
                    <div className="text-[11px] text-accent-primary-text font-semibold mt-0.5">
                      {isBadan
                        ? "Badan tanpa batas Rp500 Jt"
                        : remainingTaxFree > 0
                          ? `Sisa ruang ${formatRupiah(remainingTaxFree)}`
                          : `Melebihi +${formatRupiah(summary.ytdRevenue - 500_000_000)}`}
                    </div>
                  </div>

                  <div className="bg-bg-canvas rounded-[12px] p-3.5 border border-border-subtle">
                    <div className="text-[11px] text-text-muted">Penghematan PPh 22</div>
                    <div
                      className={`text-base font-bold mt-0.5 ${
                        summary.pmkSaving > 0 ? "text-status-mint-text" : "text-text-secondary"
                      }`}
                    >
                      {formatRupiah(summary.pmkSaving)} / bln
                    </div>
                    <div className="text-[11px] text-text-muted mt-0.5">
                      {isBadan
                        ? "Dipotong PPh 22 0,5% final"
                        : isTaxExempt
                          ? 'Status: "sampai dengan" Rp500 Jt'
                          : 'Status: "melebihi" Rp500 Jt'}
                    </div>
                  </div>

                  <div className="bg-bg-canvas rounded-[12px] p-3.5 border border-border-subtle">
                    <div className="text-[11px] text-text-muted font-semibold">
                      Koreksi Retur (85 Paket)
                    </div>
                    <div className="text-base font-bold text-status-amber-text mt-0.5">
                      -{formatRupiah(summary.returCredit)}
                    </div>
                    <div className="text-[11px] text-text-muted mt-0.5">
                      Kurangi setoran masa berikutnya
                    </div>
                  </div>
                </div>

                <div className="rounded-[14px] border border-border-subtle bg-bg-canvas p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-text-primary">
                    <span>Pratinjau Surat Pernyataan Lampiran Huruf A PMK 37/2025</span>
                    <span className="text-[11px] font-mono-data text-text-muted">
                      jsPDF Pure Client-Side
                    </span>
                  </div>
                  <div className="bg-white rounded-[10px] border border-border-subtle p-4 grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-4 items-end">
                    <div className="space-y-1 text-[11px] text-text-secondary">
                      <div>
                        <strong>1. Nama:</strong> {profile.ownerName}
                      </div>
                      <div>
                        <strong>2. NIK/NPWP (16 Digit):</strong>{" "}
                        <span className="font-mono-data">{profile.nikNpwp16}</span>
                      </div>
                      <div>
                        <strong>3. Alamat:</strong> {profile.address}
                      </div>
                      <div>
                        <strong>4–6. Kuasa (Nama/NIK/Alamat):</strong>{" "}
                        <span className="font-mono-data">
                          {isBadan ? `${profile.storeName} / ${profile.nikNpwp16}` : "- / - / -"}
                        </span>
                      </div>
                      <div>
                        <strong>7. Status Omzet:</strong>{" "}
                        <strong>
                          {isBadan
                            ? "Tidak berlaku bebas Rp500 Jt (WP Badan)"
                            : isTaxExempt
                              ? "sampai dengan"
                              : "melebihi"}
                        </strong>{" "}
                        Rp500.000.000,00
                      </div>
                      <div>
                        <strong>8–9. Kota/Tanggal &amp; Nama:</strong> {shortCity}, 18 Des 2026 •{" "}
                        {profile.ownerName}
                      </div>
                    </div>
                    <div className="border border-dashed border-border-strong rounded-lg p-2.5 text-center bg-bg-canvas">
                      <div className="text-[10px] font-bold text-text-primary">Kotak Meterai</div>
                      <div className="font-mono-data text-[10px] text-text-secondary">
                        24 × 30 mm
                      </div>
                      <div className="text-[9.5px] text-text-muted mt-1">
                        Meterai Rp10.000 / e-Meterai
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] text-text-secondary bg-white border border-border-subtle rounded-lg px-3 py-2">
                    <strong>Catatan PMK 37/2025:</strong> Peredaran bruto mencakup gabungan toko{" "}
                    <em>online + offline</em>; wajib diperbarui &ldquo;melebihi&rdquo; paling
                    lambat akhir bulan jika melewati Rp500 Jt.
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white rounded-[20px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-text-primary">
                      Diskon 50% SAPA UMKM (Lapis 1)
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        summary.sapaEligible
                          ? "bg-status-mint-bg text-status-mint-text"
                          : "bg-status-amber-bg text-status-amber-text"
                      }`}
                    >
                      +{formatCompactIdr(summary.sapaSaving)}/bln
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-text-secondary">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>NIB Aktif OSS Berbasis Risiko</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>100% Produk Dalam Negeri (PDN)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>Skala Usaha {profile.businessScale} &amp; Rekam Jejak Bersih</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>Hanya memangkas Lapis 1 (konservatif)</span>
                    </li>
                  </ul>
                  <button
                    type="button"
                    onClick={handleCopySapa}
                    className="w-full h-9 rounded-full border border-accent-primary text-accent-primary-text hover:bg-bg-sidebar-active text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>
                      {copiedSapa
                        ? `Daftar ${skus.length} SKU Tersalin`
                        : `Salin Daftar ${skus.length} SKU SAPA`}
                    </span>
                  </button>
                </div>

                <div className="bg-white rounded-[20px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] space-y-3">
                  <h3 className="text-sm font-bold text-text-primary">
                    Panduan Unggah Singkat Marketplace
                  </h3>
                  <div className="bg-bg-canvas rounded-[10px] p-3 text-xs space-y-0.5 border border-border-subtle">
                    <div className="font-bold text-text-primary">1. Shopee Seller Centre</div>
                    <div className="text-text-secondary">
                      Toko → Profil Toko → Data Diri → Unggah Surat Pernyataan Omzet (validasi
                      ~1×24 jam).
                    </div>
                  </div>
                  <div className="bg-bg-canvas rounded-[10px] p-3 text-xs space-y-0.5 border border-border-subtle">
                    <div className="font-bold text-text-primary">
                      2. Tokopedia / TikTok Shop Seller Center
                    </div>
                    <div className="text-text-secondary">
                      Finance/Keuangan → Tax Exemption → Surat Pernyataan Omzet.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AUDIT TRAIL TAB */}
          {activeNav === "audit" && (
            <div className="anim-view-enter">
              <AuditTrailSection auditLogs={auditLogs} />
            </div>
          )}
        </main>
      </div>

      {/* HITL Modal */}
      {isHitl && (
        <HitlApprovalCard
          summary={summary}
          profile={profile}
          params={hitlParams}
          isEditedManually={isEditedManually}
          onUpdateParams={setHitlParams}
          onApprove={handleApproveHitl}
          onReject={handleRejectHitl}
        />
      )}
    </div>
  );
}

interface SkuCardsSectionProps {
  displayedSkus: DashboardSkuRow[];
  filteredSkus: DashboardSkuRow[];
  tableFilter: "all" | "risk" | "escrow";
  isExecuted: boolean;
  onChangeFilter: (next: "all" | "risk" | "escrow") => void;
  onOpenHitl: () => void;
}

function SkuCardsSection({
  displayedSkus,
  filteredSkus,
  tableFilter,
  isExecuted,
  onChangeFilter,
  onOpenHitl,
}: SkuCardsSectionProps) {
  const riskCount = displayedSkus.filter((s) => s.status !== "SEHAT").length;
  const escrowCount = displayedSkus.filter((s) => s.escrowDiscrepancy > 0).length;
  const useFiveGrid = filteredSkus.length === 5;

  return (
    <section className="bg-white rounded-[20px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-text-primary">
            Rincian {displayedSkus.length} SKU &amp; Klaim Escrow
          </h2>
          <p className="text-xs text-text-muted">
            Kartu dengan pastel status header strip (Pink = Rugi, Amber = Kritis, Mint = Sehat)
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-bg-canvas border border-border-subtle rounded-full p-1 text-xs">
          <button
            type="button"
            onClick={() => onChangeFilter("all")}
            className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
              tableFilter === "all"
                ? "bg-white shadow-xs font-semibold text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Semua ({displayedSkus.length})
          </button>
          <button
            type="button"
            onClick={() => onChangeFilter("risk")}
            className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
              tableFilter === "risk"
                ? "bg-white shadow-xs font-semibold text-status-pink-text"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Rugi &amp; Kritis ({riskCount})
          </button>
          <button
            type="button"
            onClick={() => onChangeFilter("escrow")}
            className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
              tableFilter === "escrow"
                ? "bg-white shadow-xs font-semibold text-status-sky-text"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Escrow ({escrowCount})
          </button>
        </div>
      </div>

      <div
        className={`grid grid-cols-1 md:grid-cols-2 ${
          useFiveGrid ? "xl:grid-cols-6" : "xl:grid-cols-3"
        } gap-4`}
      >
        {filteredSkus.map((sku, idx) => {
          const isEscrowHighlight = sku.status === "SEHAT" && sku.escrowDiscrepancy > 0;
          const isPostEscrow = isExecuted && sku.escrowDiscrepancy > 0;
          const isRescuedSku =
            isExecuted && (sku.sku === "ACC-JPT-01" || sku.sku === "FSH-BLS-02");

          const tone = isExecuted
            ? "mint"
            : sku.status === "RUGI"
              ? "pink"
              : sku.status === "KRITIS"
                ? "amber"
                : isEscrowHighlight
                  ? "sky"
                  : "mint";

          const stripCls =
            tone === "pink"
              ? "bg-status-pink-bg text-status-pink-text"
              : tone === "amber"
                ? "bg-status-amber-bg text-status-amber-text"
                : tone === "sky"
                  ? "bg-status-sky-bg text-status-sky-text"
                  : "bg-status-mint-bg text-status-mint-text";

          const spanCls = useFiveGrid
            ? idx < 3
              ? "xl:col-span-2"
              : "xl:col-span-3"
            : "";

          const stripLeft = isPostEscrow
            ? `${sku.sku} • ${sku.channel} • Escrow Rp${Math.round(
                sku.escrowDiscrepancy / 1000
              )}rb diaju`
            : isEscrowHighlight
              ? `${sku.sku} • ${sku.channel} • Escrow Rp${Math.round(
                  sku.escrowDiscrepancy / 1000
                )}rb`
              : `${sku.sku} • ${sku.channel}`;

          const stripRight =
            isRescuedSku || isPostEscrow
              ? "EXECUTED"
              : isEscrowHighlight
                ? "Sehat • Klaim"
                : sku.status === "RUGI"
                  ? "Rugi"
                  : sku.status === "KRITIS"
                    ? "Kritis"
                    : "Sehat";

          return (
            <div
              key={sku.sku}
              onClick={onOpenHitl}
              className={`${spanCls} anim-card-in rounded-[16px] border border-border-subtle bg-white overflow-hidden transition-all duration-150 hover:border-border-strong hover:shadow-xs active:scale-[0.98] cursor-pointer`}
            >
              <div
                className={`${stripCls} px-4 py-2 flex items-center justify-between gap-2 text-xs font-semibold`}
              >
                <span className="inline-flex items-center gap-1.5 font-mono-data truncate">
                  {tone === "pink" ? (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  ) : tone === "amber" ? (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  ) : tone === "sky" ? (
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">{stripLeft}</span>
                </span>
                <span className="shrink-0">{stripRight}</span>
              </div>

              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-[15px] text-text-primary truncate">{sku.name}</div>
                  <div className="text-xs text-text-secondary mt-0.5 tabular-nums">
                    <strong className="text-text-primary">
                      {formatRupiah(sku.monthlyProfitBaseline)}
                    </strong>{" "}
                    • TR {sku.effectiveTakeRatePct.toFixed(2).replace(".", ",")}%
                  </div>
                  <div className="text-[11px] text-text-muted mt-1 leading-snug truncate">
                    {sku.auditActionLabel}
                  </div>
                </div>

                {isPostEscrow ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenHitl();
                    }}
                    className="h-8 px-3 rounded-full bg-status-mint-bg text-status-mint-text border border-[#A7F3D0] text-[11px] font-bold shrink-0 cursor-pointer"
                  >
                    Escrow Diajukan
                  </button>
                ) : isEscrowHighlight ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenHitl();
                    }}
                    className="h-8 px-3.5 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-[11px] font-semibold shrink-0 cursor-pointer transition-colors"
                  >
                    Klaim Escrow
                  </button>
                ) : (
                  <span
                    aria-hidden="true"
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      tone === "pink"
                        ? "bg-status-pink-bg text-status-pink-text"
                        : tone === "amber"
                          ? "bg-status-amber-bg text-status-amber-text"
                          : "bg-status-mint-bg text-status-mint-text"
                    }`}
                  >
                    {tone === "pink" ? "!" : tone === "amber" ? "~" : "✓"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function AuditTrailSection({ auditLogs }: { auditLogs: AuditTrailEntry[] }) {
  const latestLabel = auditLogs[0]?.decision === "APPROVED" ? "EXECUTED" : "REJECTED";
  return (
    <section className="bg-white rounded-[20px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-text-primary">Audit Trail Eksekusi Lokal</h2>
        <span
          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
            auditLogs.some((l) => l.decision === "APPROVED")
              ? "bg-status-mint-bg text-status-mint-text"
              : auditLogs.length > 0
                ? "bg-status-pink-bg text-status-pink-text"
                : "bg-bg-subtle text-text-muted"
          }`}
        >
          {auditLogs.length === 0 ? "0 Log" : `${auditLogs.length} ${latestLabel}`}
        </span>
      </div>

      {auditLogs.length === 0 ? (
        <div className="text-xs text-text-muted py-5 text-center bg-bg-canvas rounded-[12px]">
          Belum ada eksekusi. Jalankan Audit → Buka Kartu Persetujuan HITL → Setujui atau Tolak.
        </div>
      ) : (
        <div className="space-y-2.5">
          {auditLogs.map((log) => {
            const isExec = log.decision === "APPROVED";
            return (
              <div
                key={log.logId}
                className={`rounded-[12px] p-4 flex flex-wrap items-center justify-between gap-3 text-xs border anim-card-in ${
                  isExec
                    ? "bg-status-mint-bg/40 border-status-mint-bg"
                    : "bg-[#FEF2F2] border-[#FECACA]"
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-bold text-text-primary">
                    Bundel Penyelamatan Margin (HITL){" "}
                    <span className="text-[11px] font-normal text-text-muted">
                      • {log.timestampLabel} • {log.actor} •{" "}
                      <span className="font-mono-data">{log.logId}</span>
                    </span>
                  </div>
                  <div className="text-text-secondary">{log.summary}</div>
                </div>

                <div className="flex items-center gap-3 shrink-0 tabular-nums">
                  <div className="text-right">
                    <div
                      className={`font-bold ${
                        isExec ? "text-status-mint-text" : "text-text-secondary"
                      }`}
                    >
                      {isExec ? `${formatRupiah(log.profitDeltaProjected, true)}/bln` : "Rp0/bln"}
                    </div>
                    {log.beforeTotal && log.afterTotal && (
                      <div className="text-[11px] text-text-muted">
                        {log.beforeTotal} → {log.afterTotal}
                      </div>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full font-bold ${
                      isExec
                        ? "bg-status-mint-bg text-status-mint-text"
                        : "bg-[#FEE2E2] text-[#991B1B]"
                    }`}
                  >
                    {isExec ? "EXECUTED" : "REJECTED"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
