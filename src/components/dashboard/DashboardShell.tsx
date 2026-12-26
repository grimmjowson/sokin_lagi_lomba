"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  FileClock,
  Landmark,
  LayoutGrid,
  List,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MoreHorizontal,
  MoreVertical,
  Package,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  UploadCloud,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { AgentMarkdown } from "@/components/dashboard/AgentMarkdown";
import {
  AnimatedDisclosure,
  MOTION_EASE,
  MOTION_SPRING,
  MaterializeCard,
  OpticalView,
  SlidingPill,
  StaggerSection,
} from "@/components/motion/MotionPrimitives";
import {
  AnimatedBellIcon,
  AnimatedGridIcon,
  AnimatedHistoryIcon,
  AnimatedLandmarkIcon,
  AnimatedPackageIcon,
} from "@/components/motion/AnimatedNavIcons";
import {
  RollingCompactJuta,
  RollingPercent,
  RollingRupiah,
} from "@/components/motion/RollingNumbers";
import {
  DashboardTour,
  TourGuideMenu,
  type TourModuleId,
} from "@/components/dashboard/DashboardTour";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  analyzeAuditPeriod,
  AuditPeriodPicker,
  DEFAULT_AUDIT_PERIOD,
  type AuditPeriodRange,
} from "@/components/ui/AuditPeriodPicker";
import { MarketplaceLogo } from "@/components/ui/MarketplaceLogo";
import { EntryGate, type DemoDeepLinkTarget } from "@/components/dashboard/EntryGate";
import { HitlApprovalCard } from "@/components/dashboard/HitlApprovalCard";
import {
  computeDynamicSummary,
  DEMO_DASHBOARD_DATA,
  formatCompactIdr,
  formatCompactJuta,
  formatRupiah,
  parseCsvToSkus,
  type AuditTrailEntry,
  type DashboardSkuRow,
  type EditableHitlParams,
  type TraceStep,
} from "@/components/dashboard/mock-data";
import { OnboardingStep1 } from "@/components/dashboard/OnboardingStep1";
import { OnboardingStep2 } from "@/components/dashboard/OnboardingStep2";
import {
  resetDemoRequest,
  runAgentAuditRequest,
  submitHitlDecisionRequest,
  type AgentRunProposal,
} from "@/lib/api/kawalmarginClient";
import { getClientAuth, logoutSession } from "@/lib/firebase/client";
import { generatePmk37Pdf } from "@/lib/pdf/generatePmk37Pdf";
import type { BusinessScale, MarketplaceChannel, ScreenState, StoreProfile } from "@/types/schema";

function ChartSkeleton() {
  return (
    <div className="h-[346px] w-full animate-pulse rounded-[18px] border border-border-subtle bg-bg-surface p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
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

interface ActiveAgentRunState {
  source: "api" | "local";
  actionId?: string;
  interactionId?: string;
  callId?: string;
  modelUsed?: string;
  traceSteps?: TraceStep[];
  proposal?: AgentRunProposal;
}

function formatAuditTimestampWib(date: Date): string {
  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  })
    .format(date)
    .replace(".", ":");
  return `${datePart} · ${timePart} WIB`;
}

function mapProposalToHitlParams(
  proposal: AgentRunProposal | undefined,
  fallback: EditableHitlParams
): EditableHitlParams {
  if (!proposal) return { ...fallback };
  const accUpdate = proposal.skuUpdates?.find((u) => u.sku === "ACC-JPT-01");
  const fshUpdate = proposal.skuUpdates?.find((u) => u.sku === "FSH-BLS-02");
  return {
    accBundlePrice:
      accUpdate && accUpdate.newPrice > 0 ? accUpdate.newPrice : fallback.accBundlePrice,
    fshReprice:
      fshUpdate && fshUpdate.newPrice > 0 ? fshUpdate.newPrice : fallback.fshReprice,
    generatePmk37Pdf:
      typeof proposal.generatePmk37Pdf === "boolean"
        ? proposal.generatePmk37Pdf
        : fallback.generatePmk37Pdf,
    prepareSapaChecklist:
      typeof proposal.prepareSapaChecklist === "boolean"
        ? proposal.prepareSapaChecklist
        : fallback.prepareSapaChecklist,
  };
}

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
  const [overviewFilter, setOverviewFilter] = useState<
    "all" | "RUGI" | "KRITIS" | "SEHAT" | "escrow"
  >("all");
  const [overviewSearch, setOverviewSearch] = useState("");
  const [overviewSortBy, setOverviewSortBy] = useState<"profit" | "sku">("profit");
  const [overviewSortDir, setOverviewSortDir] = useState<"asc" | "desc">("asc");
  const [overviewPage, setOverviewPage] = useState(1);
  const [overviewMenuOpen, setOverviewMenuOpen] = useState(false);
  const [auditPeriodRange, setAuditPeriodRange] = useState<AuditPeriodRange>(DEFAULT_AUDIT_PERIOD);
  const periodMeta = analyzeAuditPeriod(auditPeriodRange);
  const [skuChannelFilter, setSkuChannelFilter] = useState<
    "all" | "Shopee" | "Tokopedia" | "TikTok Shop"
  >("all");
  const [skuSortBy, setSkuSortBy] = useState<"profit" | "sku" | "takeRate">("profit");
  const [skuSortDir, setSkuSortDir] = useState<"asc" | "desc">("asc");
  const [skuPage, setSkuPage] = useState(1);
  const [skuMenuOpen, setSkuMenuOpen] = useState(false);
  const [selectedOverviewSkus, setSelectedOverviewSkus] = useState<string[]>([]);
  const [detailSkuCode, setDetailSkuCode] = useState<string | null>(null);
  const [editingSkuCode, setEditingSkuCode] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [draftProfile, setDraftProfile] = useState<StoreProfile>(DEMO_DASHBOARD_DATA.storeProfile);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [addProductTab, setAddProductTab] = useState<"manual" | "csv">("manual");
  const [quickNewSku, setQuickNewSku] = useState({
    sku: "",
    name: "",
    channel: "Shopee" as MarketplaceChannel | "Tokopedia",
    price: "",
    hpp: "",
    monthlyOrders: "",
    escrowDiscrepancy: "",
  });
  const quickCsvInputRef = useRef<HTMLInputElement>(null);
  const [show429, setShow429] = useState(false);
  const [copiedSapa, setCopiedSapa] = useState(false);
  const [visibleTraceCount, setVisibleTraceCount] = useState(5);
  const [animatedProfit, setAnimatedProfit] = useState<number | null>(null);
  const [heroFlashRing, setHeroFlashRing] = useState(false);
  const [isRunningAudit, setIsRunningAudit] = useState(false);
  const [submittingAction, setSubmittingAction] = useState<"approving" | "rejecting" | null>(
    null
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [activeAgentRun, setActiveAgentRun] = useState<ActiveAgentRunState | null>(null);
  const [resumeFinalText, setResumeFinalText] = useState<string | null>(null);
  const [fallbackModelUsed, setFallbackModelUsed] = useState<string | null>(null);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);
  const [activeTourModule, setActiveTourModule] = useState<TourModuleId | null>(null);
  const [hoveredNav, setHoveredNav] = useState<NavTab | null>(null);
  const [bellHovered, setBellHovered] = useState(false);
  const prefersReduced = useReducedMotion();

  const traceTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const auditInFlightRef = useRef(false);
  const countUpRafRef = useRef<number>(0);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openHitlModal = () => {
    toast.dismiss();
    setScreen("dashboard-hitl");
  };

  const clearTraceTimers = () => {
    traceTimersRef.current.forEach(clearTimeout);
    traceTimersRef.current = [];
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [screen, activeNav]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("onboarding") === "1") {
        const pendingStore = window.sessionStorage.getItem("netto_onboarding_store");
        if (pendingStore) {
          setProfile((prev) => ({ ...prev, storeName: pendingStore }));
          window.sessionStorage.removeItem("netto_onboarding_store");
        }
        setScreen("onboarding-1");
      } else if (params.get("demo") === "1") {
        setScreen("dashboard-idle");
      }
    }
    let unsub: (() => void) | undefined;
    try {
      const auth = getClientAuth();
      unsub = onAuthStateChanged(auth, (user) => {
        if (user && !user.isAnonymous && user.email) {
          setSignedInEmail(user.email);
        } else {
          setSignedInEmail(null);
        }
      });
    } catch {
      // Firebase env vars not configured yet — stay in local demo mode cleanly
    }
    return () => {
      unsub?.();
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

  const handleEnterDemo = (target?: DemoDeepLinkTarget) => {
    clearTraceTimers();
    cancelAnimationFrame(countUpRafRef.current);
    auditInFlightRef.current = false;
    setIsRunningAudit(false);
    setSubmittingAction(null);
    setShow429(false);
    setMobileDrawerOpen(false);
    setActiveAgentRun(null);
    setResumeFinalText(null);
    setFallbackModelUsed(null);
    setAnimatedProfit(null);
    setHeroFlashRing(false);
    setProfile(DEMO_DASHBOARD_DATA.storeProfile);
    setSkus(DEMO_DASHBOARD_DATA.skus);
    setAuditLogs([]);
    setHitlParams({ ...DEMO_DASHBOARD_DATA.defaultHitlParams });
    setActiveNav(target?.tab ?? "overview");
    setTableFilter(target?.skuFilter ?? "all");
    setScreen("dashboard-idle");
    toast.success("Mode Demo aktif", {
      description: `Data contoh ${DEMO_DASHBOARD_DATA.storeProfile.storeName} siap dijelajahi.`,
    });
  };

  const handleResetDemo = () => {
    clearTraceTimers();
    cancelAnimationFrame(countUpRafRef.current);
    auditInFlightRef.current = false;
    setIsRunningAudit(false);
    setSubmittingAction(null);
    setShow429(false);
    setMobileDrawerOpen(false);
    setActiveAgentRun(null);
    setResumeFinalText(null);
    setFallbackModelUsed(null);
    setAnimatedProfit(null);
    setHeroFlashRing(false);
    void resetDemoRequest();
    setProfile(DEMO_DASHBOARD_DATA.storeProfile);
    setSkus(DEMO_DASHBOARD_DATA.skus);
    setAuditLogs([]);
    setHitlParams({ ...DEMO_DASHBOARD_DATA.defaultHitlParams });
    setActiveNav("overview");
    setScreen("dashboard-idle");
    toast.info("Data demo direset ke kondisi awal");
  };

  const handleRunAudit = async () => {
    if (auditInFlightRef.current || submittingAction !== null) return;
    auditInFlightRef.current = true;
    setIsRunningAudit(true);
    setResumeFinalText(null);
    setFallbackModelUsed(null);
    clearTraceTimers();
    setActiveNav("overview");
    setScreen("dashboard-trace");
    setVisibleTraceCount(1);

    traceTimersRef.current = [
      setTimeout(() => setVisibleTraceCount((c) => Math.max(c, 2)), 200),
      setTimeout(() => setVisibleTraceCount((c) => Math.max(c, 3)), 400),
      setTimeout(() => setVisibleTraceCount((c) => Math.max(c, 4)), 600),
    ];

    try {
      const [res] = await Promise.all([
        runAgentAuditRequest(profile.id, "DEC-2026"),
        new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, 800);
          traceTimersRef.current.push(timer);
        }),
      ]);

      clearTraceTimers();
      setVisibleTraceCount(5);

      if (res.fallbackTriggered) {
        setShow429(true);
        setFallbackModelUsed(res.modelUsed || "gemini-3.5-flash-lite");
      } else {
        setShow429(false);
      }

      if (res.source === "api") {
        setActiveAgentRun({
          source: "api",
          actionId: res.actionId,
          interactionId: res.interactionId,
          callId: res.callId,
          modelUsed: res.modelUsed,
          traceSteps: res.traceSteps,
          proposal: res.proposal,
        });

        if (res.proposal) {
          setHitlParams((prev) => mapProposalToHitlParams(res.proposal, prev));
        }

        if (res.status === "completed") {
          setResumeFinalText(res.finalText ?? null);
          setScreen("dashboard-idle");
          toast.info("Audit selesai", {
            description: "Ringkasan hasil audit sudah tampil di halaman Ringkasan.",
          });
          return;
        }
      } else {
        setActiveAgentRun({ source: "local" });
      }

      toast.warning(
        res.code === "CLIENT_TIMEOUT"
          ? "Audit selesai (mode cepat lokal)"
          : "Audit selesai, siap ditinjau",
        {
          description:
            res.code === "CLIENT_TIMEOUT"
              ? "Server AI sedang padat (>15 dtk). Hasil dihitung dengan engine lokal & siap ditinjau."
              : "Cek saran perbaikan harga & klaim escrow sebelum diterapkan.",
          action: {
            label: "Tinjau",
            onClick: () => openHitlModal(),
          },
        }
      );
    } finally {
      auditInFlightRef.current = false;
      setIsRunningAudit(false);
    }
  };

  const handleApproveHitl = async () => {
    if (submittingAction !== null) return;
    const pinnedParams: EditableHitlParams = { ...hitlParams };
    const preExec = computeDynamicSummary(skus, profile, pinnedParams, false);
    const escrowNote =
      preExec.totalEscrow > 0
        ? `Klaim Escrow ${formatRupiah(preExec.totalEscrow)}`
        : "Escrow bersih";
    const summaryText = preExec.isDefaultDemo
      ? `Paket hemat 2 pcs untuk ACC-JPT-01 (${formatRupiah(pinnedParams.accBundlePrice)}), penyesuaian harga FSH-BLS-02 (${formatRupiah(pinnedParams.fshReprice)}), ${escrowNote}, dan surat bebas pajak.`
      : `Optimasi ${skus.length} produk (${profile.storeName}), ${escrowNote}, dengan target laba ${formatCompactJuta(preExec.optimalProfit)} (+${preExec.liftPctStr}%).`;

    const now = new Date();
    const actionId = activeAgentRun?.actionId || `KM-2026-12-00${auditLogs.length + 1}`;
    const fallbackChanges = preExec.isDefaultDemo
      ? [
          `Paket hemat ACC-JPT-01 diatur ke ${formatRupiah(pinnedParams.accBundlePrice)} (Promo Xtra dinonaktifkan)`,
          `Harga FSH-BLS-02 disesuaikan ke ${formatRupiah(pinnedParams.fshReprice)}`,
          preExec.totalEscrow > 0
            ? `Draf klaim selisih escrow ${formatRupiah(preExec.totalEscrow)} disiapkan`
            : "Rekonsiliasi escrow bersih (tidak ada selisih)",
          ...(pinnedParams.generatePmk37Pdf
            ? ["Surat Bebas Pajak 0,5% (PMK 37/2025) siap diunduh"]
            : []),
        ]
      : [
          `Optimasi margin ${skus.length} produk (${profile.storeName})`,
          preExec.totalEscrow > 0
            ? `Draf klaim selisih escrow ${formatRupiah(preExec.totalEscrow)} disiapkan`
            : "Rekonsiliasi escrow bersih",
          `Target laba diperbarui ke ${formatCompactJuta(preExec.optimalProfit)} (+${preExec.liftPctStr}%)`,
        ];

    const fallbackLog: AuditTrailEntry = {
      logId: actionId,
      actionId,
      decision: "APPROVED",
      actor: profile.ownerName,
      summary: summaryText,
      changes: fallbackChanges,
      profitDeltaProjected: preExec.lift,
      beforeTotal: formatCompactJuta(preExec.baselineProfit),
      afterTotal: formatCompactJuta(preExec.optimalProfit),
      timestampLabel: formatAuditTimestampWib(now),
      timestampIso: now.toISOString(),
    };

    setSubmittingAction("approving");
    try {
      const res = await submitHitlDecisionRequest({
        actionId,
        decision: "APPROVED",
        userEditedParams: pinnedParams,
        interactionId: activeAgentRun?.interactionId,
      });

      if (res.fallbackTriggered) {
        setShow429(true);
        setFallbackModelUsed(res.modelUsed || "gemini-3.5-flash-lite");
      }

      if (res.source === "api" && res.finalText) {
        setResumeFinalText(res.finalText);
      }

      const resolvedLog: AuditTrailEntry =
        res.source === "api" && res.auditEntry
          ? {
              ...res.auditEntry,
              changes:
                res.auditEntry.changes && res.auditEntry.changes.length > 0
                  ? res.auditEntry.changes
                  : fallbackLog.changes,
              beforeTotal: res.auditEntry.beforeTotal ?? fallbackLog.beforeTotal,
              afterTotal: res.auditEntry.afterTotal ?? fallbackLog.afterTotal,
              timestampLabel: res.auditEntry.timestampLabel || fallbackLog.timestampLabel,
              timestampIso: res.auditEntry.timestampIso ?? fallbackLog.timestampIso,
              agentNarrative: res.finalText ?? res.auditEntry.agentNarrative,
            }
          : {
              ...fallbackLog,
              agentNarrative: res.finalText,
            };

      setActiveAgentRun(null);
      setAuditLogs((prev) => [resolvedLog, ...prev]);
      setScreen("dashboard-executed");
      startHeroCountUp(preExec.baselineProfit, preExec.optimalProfit);
      toast.success("Perubahan diterapkan", {
        description: `Estimasi laba bersih naik ke ${formatCompactIdr(preExec.optimalProfit)}/bln.`,
      });
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleRejectHitl = async () => {
    if (submittingAction !== null) return;
    const pinnedParams: EditableHitlParams = { ...hitlParams };
    const defaultParams: EditableHitlParams = { ...DEMO_DASHBOARD_DATA.defaultHitlParams };
    const defaultSummary = computeDynamicSummary(skus, profile, defaultParams, false);
    const now = new Date();
    const actionId = activeAgentRun?.actionId || `KM-2026-12-00${auditLogs.length + 1}`;
    const fallbackRejectedLog: AuditTrailEntry = {
      logId: actionId,
      actionId,
      decision: "REJECTED",
      actor: profile.ownerName,
      summary: "Ditolak oleh pemilik toko. Tidak ada perubahan pada data produk dan escrow.",
      changes: ["Tidak ada perubahan pada harga produk, promo, escrow, maupun status pajak"],
      profitDeltaProjected: 0,
      beforeTotal: formatCompactJuta(defaultSummary.baselineProfit),
      afterTotal: formatCompactJuta(defaultSummary.baselineProfit),
      timestampLabel: formatAuditTimestampWib(now),
      timestampIso: now.toISOString(),
    };

    setSubmittingAction("rejecting");
    try {
      const res = await submitHitlDecisionRequest({
        actionId,
        decision: "REJECTED",
        userEditedParams: pinnedParams,
        interactionId: activeAgentRun?.interactionId,
      });

      if (res.fallbackTriggered) {
        setShow429(true);
        setFallbackModelUsed(res.modelUsed || "gemini-3.5-flash-lite");
      }

      if (res.source === "api" && res.finalText) {
        setResumeFinalText(res.finalText);
      }

      const resolvedLog: AuditTrailEntry =
        res.source === "api" && res.auditEntry
          ? {
              ...res.auditEntry,
              changes:
                res.auditEntry.changes && res.auditEntry.changes.length > 0
                  ? res.auditEntry.changes
                  : fallbackRejectedLog.changes,
              beforeTotal: res.auditEntry.beforeTotal ?? fallbackRejectedLog.beforeTotal,
              afterTotal: res.auditEntry.afterTotal ?? fallbackRejectedLog.afterTotal,
              timestampLabel: res.auditEntry.timestampLabel || fallbackRejectedLog.timestampLabel,
              timestampIso: res.auditEntry.timestampIso ?? fallbackRejectedLog.timestampIso,
              agentNarrative: res.finalText ?? res.auditEntry.agentNarrative,
            }
          : {
              ...fallbackRejectedLog,
              agentNarrative: res.finalText,
            };

      setActiveAgentRun(null);
      setHitlParams(defaultParams);
      setAuditLogs((prev) => [resolvedLog, ...prev]);
      setScreen("dashboard-idle");
      toast.info("Saran ditolak", {
        description: "Tidak ada perubahan pada data produk toko Anda.",
      });
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!isExecuted) {
      toast.warning("Surat PDF belum terbuka", {
        description: "Setujui hasil audit terlebih dahulu untuk mengunduh surat.",
      });
      return;
    }
    await generatePmk37Pdf({
      profile,
      ytdRevenue: summary.ytdRevenue,
    });
    toast.success(
      isBadan
        ? "Surat Pernyataan berhasil diunduh"
        : "Surat Bebas Pajak (PDF) berhasil diunduh",
      {
        description: isBadan
          ? "Catatan: Usaha CV/PT tetap dikenakan potongan pajak 0,5%."
          : "Siap diunggah ke Shopee, Tokopedia, atau TikTok Shop.",
      }
    );
  };

  const handleQuickAddSku = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = quickNewSku.name.trim();
    const priceVal = Number(quickNewSku.price);
    const hppVal = Number(quickNewSku.hpp || 0);
    const ordersVal = Number(quickNewSku.monthlyOrders);
    const escrowVal = Number(quickNewSku.escrowDiscrepancy || 0);
    if (!trimmedName || !Number.isFinite(priceVal) || priceVal <= 0 || !Number.isFinite(ordersVal) || ordersVal <= 0) {
      toast.error("Lengkapi Nama Produk, Harga Jual, dan Total Terjual Bulan Ini.");
      return;
    }
    const autoCode = `PRD-${String(skus.length + 1).padStart(2, "0")}`;
    const resolvedSku = quickNewSku.sku.trim() ? quickNewSku.sku.trim().toUpperCase() : autoCode;
    const estFeeRate = quickNewSku.channel === "Shopee" ? 0.165 : 0.23;
    const gross = priceVal * ordersVal;
    const estProfit = Math.round(
      gross * (1 - estFeeRate) - (Number.isFinite(hppVal) ? hppVal : 0) * ordersVal - 3_250 * ordersVal
    );
    const marginPct = gross > 0 ? Number(((estProfit / gross) * 100).toFixed(2)) : 0;
    const status: DashboardSkuRow["status"] =
      estProfit < 0 ? "RUGI" : marginPct < 10 ? "KRITIS" : "SEHAT";

    const added: DashboardSkuRow = {
      sku: resolvedSku,
      name: trimmedName,
      category: "UMKM",
      origin: "local",
      channel: quickNewSku.channel as MarketplaceChannel,
      price: priceVal,
      hpp: Number.isFinite(hppVal) ? hppVal : 0,
      packaging: 2_000,
      monthlyOrders: ordersVal,
      returnRate: 0.02,
      platformCommPct: quickNewSku.channel === "Shopee" ? 6.5 : 7.5,
      dynamicCommPct: quickNewSku.channel === "Shopee" ? 3.5 : 5.5,
      orderProcFee: 1_250,
      logisticsFee: 1_200,
      promoXtraPct: 3.0,
      affiliatePct: 2.0,
      pph22Pct: 0.5,
      returnShipPenalty: 9_000,
      damagedReturnRatio: 0.1,
      isBundled: false,
      promoActive: false,
      monthlyProfitBaseline: estProfit,
      monthlyProfitProjected: Math.round(Math.max(estProfit * 1.35, estProfit + 350_000)),
      effectiveTakeRatePct: Number((estFeeRate * 100).toFixed(2)),
      marginPct,
      escrowDiscrepancy: Number.isFinite(escrowVal) && escrowVal > 0 ? escrowVal : 0,
      status,
      auditActionLabel: status === "SEHAT" ? "Margin sehat, siap diaudit" : "Perlu optimasi harga atau biaya",
    };

    if (editingSkuCode) {
      setSkus((prev) => prev.map((item) => (item.sku === editingSkuCode ? added : item)));
      setEditingSkuCode(null);
      setShowAddProductModal(false);
      toast.success(`Produk "${added.name}" diperbarui`, {
        description: `Rincian laba & potongan langsung dihitung ulang (#${added.sku}).`,
      });
    } else {
      setSkus((prev) => [...prev, added]);
      setShowAddProductModal(false);
      toast.success(`Produk "${added.name}" ditambahkan`, {
        description: `Tabel & grafik laba langsung diperbarui (#${added.sku}).`,
      });
    }
    setQuickNewSku({
      sku: "",
      name: "",
      channel: "Shopee",
      price: "",
      hpp: "",
      monthlyOrders: "",
      escrowDiscrepancy: "",
    });
  };

  const handleQuickCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || "");
      const parsed = parseCsvToSkus(text);
      if (parsed.length === 0) {
        toast.error(`File "${file.name}" tidak memiliki baris CSV produk yang valid.`);
        return;
      }
      setSkus(parsed);
      setOverviewPage(1);
      setShowAddProductModal(false);
      toast.success(`${parsed.length} produk dari CSV dimuat`, {
        description: `Data "${file.name}" langsung disinkronkan ke dashboard.`,
      });
    };
    reader.onerror = () => {
      toast.error(`Gagal membaca file "${file.name}".`);
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  };

  const handleCopySapa = () => {
    const text = skus.map((s) => `${s.sku} - ${s.name} (${s.channel})`).join("\n");
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedSapa(true);
    toast.success("Daftar produk diskon admin 50% disalin");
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
        auditPeriodRange={auditPeriodRange}
        onChangePeriodRange={setAuditPeriodRange}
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

  const totalReturnedOrders = Math.round(
    summary.displayedSkus.reduce((acc, s) => acc + s.monthlyOrders * s.returnRate, 0)
  );
  const problemSkus = summary.displayedSkus.filter((s) => s.status !== "SEHAT");

  const apiTrace = activeAgentRun?.traceSteps;
  const traceDescriptions = [
    {
      label: "Baca Data",
      title: "1. Baca Data Toko & Escrow",
      desc:
        apiTrace?.[0]?.summary ||
        `Memuat ${profile.storeName}, ${skus.length} produk & selisih pencairan ${formatRupiah(summary.totalEscrow)}`,
    },
    {
      label: "Hitung Rugi",
      title: "2. Cek Produk Rugi & Selisih Escrow",
      desc:
        apiTrace?.[1]?.summary ||
        (rugiSkus.length > 0 || kritisSkus.length > 0
          ? `${rugiSkus.length} produk rugi, ${kritisSkus.length} margin tipis, dan selisih escrow ${formatRupiah(summary.totalEscrow)}.`
          : `Seluruh ${skus.length} produk sehat dengan selisih escrow ${formatRupiah(summary.totalEscrow)}.`),
    },
    {
      label: "Cek Pajak",
      title: "3. Cek Bebas Pajak 0,5% & Diskon Admin",
      desc:
        apiTrace?.[2]?.summary ||
        (isTaxExempt
          ? `Penjualan ${formatCompactJuta(summary.ytdRevenue)} (di bawah Rp500 Jt, bebas pajak 0,5%) dan ${summary.sapaEligible ? "memenuhi syarat diskon admin 50%." : "belum memenuhi syarat diskon admin."}`
          : `Penjualan ${formatCompactJuta(summary.ytdRevenue)} dikenakan pajak 0,5%, ${summary.sapaEligible ? "memenuhi syarat diskon admin 50%." : "belum memenuhi syarat diskon admin."}`),
    },
    {
      label: "Simulasi",
      title: "4. Simulasi Perbaikan Laba",
      desc:
        apiTrace?.[3]?.summary ||
        `Laba naik ${formatCompactJuta(summary.baselineProfit)} → ${formatCompactJuta(summary.optimalProfit)} (+${summary.liftPctStr}%)`,
    },
  ];

  const activeTraceStepIndex = Math.min(visibleTraceCount, 4) - 1;
  const traceReadyForHitl = (isTrace && visibleTraceCount >= 5) || isHitl;

  const pageHeading =
    activeNav === "overview"
      ? "Ringkasan Toko"
      : activeNav === "sku"
        ? `Rincian ${summary.displayedSkus.length} Produk & Uang Tertahan`
        : activeNav === "tax"
          ? "Hemat Pajak 0,5% & Diskon Admin 50%"
          : "Riwayat Perubahan";

  const pageSubheading =
    activeNav === "overview"
      ? `${profile.storeName}, ${shortCity}`
      : activeNav === "sku"
        ? `Pantau margin produk dan selisih escrow ${formatRupiah(isExecuted ? 0 : summary.totalEscrow)}`
        : activeNav === "tax"
          ? "Surat bebas pajak 0,5% dan diskon admin 50% untuk Shopee, Tokopedia, dan TikTok Shop"
          : `Catatan rekomendasi yang Anda setujui atau tolak di ${profile.storeName}`;

  return (
    <div className="min-h-screen bg-bg-canvas text-text-primary">
      <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[248px_1fr] anim-view-enter">
        {/* Left Sidebar (Desktop lg+ — Quiet Ledger Chrome) */}
        <aside className="hidden lg:flex lg:flex-col sidebar-surface border-r border-border-subtle px-4 py-5 justify-between gap-4 lg:sticky lg:top-0 lg:h-screen lg:self-start z-40">
          <div className="space-y-4">
            {/* Brand Row */}
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2 min-w-0 shrink-0">
                <div className="w-8 h-8 rounded-lg bg-accent-primary text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <span className="font-semibold text-[17px] tracking-tight text-text-primary whitespace-nowrap">
                  Netto<span className="text-accent-primary">.</span>
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <ThemeToggle variant="icon" />
                <button
                  type="button"
                  onMouseEnter={() => setBellHovered(true)}
                  onMouseLeave={() => setBellHovered(false)}
                  onClick={() =>
                    toast.info("Pengingat Toko", {
                      description: `${
                        summary.totalEscrow > 0 && !isExecuted
                          ? `Escrow ${formatRupiah(summary.totalEscrow)} bisa diklaim`
                          : "Seluruh escrow aman"
                      } · Batas ajuan diskon admin 50% tiap Kamis malam`,
                      action: {
                        label: "Cek Pajak & Admin",
                        onClick: () => setActiveNav("tax"),
                      },
                    })
                  }
                  aria-label="Buka notifikasi toko"
                  title="Notifikasi"
                  className="w-8 h-8 rounded-lg bg-bg-surface border border-border-subtle text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors"
                >
                  <AnimatedBellIcon hovered={bellHovered} className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Workspace Switcher Card (Opens In-Place Profile Modal) */}
            <button
              type="button"
              data-tour="tour-profile"
              onClick={() => {
                setDraftProfile({ ...profile });
                setShowProfileModal(true);
              }}
              title="Ubah profil & legalitas toko"
              className="w-full text-left rounded-xl bg-bg-surface hover:bg-bg-subtle/60 border border-border-subtle hover:border-border-strong px-3 py-2 flex items-center gap-2.5 transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-bg-subtle text-text-primary font-data font-medium text-xs flex items-center justify-center shrink-0">
                {storeInitials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-text-primary truncate">
                  {profile.storeName}
                </div>
                <div className="text-xs text-text-muted truncate">
                  {summary.isDefaultDemo ? "Mode Demo" : "Toko Saya"} · {shortCity}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-text-muted shrink-0" strokeWidth={1.75} />
            </button>

            <div className="space-y-1 pt-2">
              <div className="px-3 pb-1 text-xs font-normal text-text-muted">
                Menu Utama
              </div>
              <nav className="space-y-1" aria-label="Menu utama">
                <button
                  type="button"
                  onMouseEnter={() => setHoveredNav("overview")}
                  onMouseLeave={() => setHoveredNav(null)}
                  onClick={() => setActiveNav("overview")}
                  className={`relative w-full h-9 px-3 rounded-lg text-[13px] flex items-center gap-2.5 whitespace-nowrap transition-colors duration-150 cursor-pointer border border-transparent ${
                    activeNav === "overview"
                      ? "text-text-primary font-medium"
                      : "text-text-secondary hover:bg-bg-surface/60 hover:text-text-primary font-normal"
                  }`}
                >
                  {activeNav === "overview" && (
                    <SlidingPill
                      layoutId="netto-sidebar-active-pill"
                      className="absolute inset-0 rounded-lg bg-bg-sidebar-active border border-border-subtle shadow-[0_1px_2px_rgba(17,24,20,0.04)]"
                    />
                  )}
                  <AnimatedGridIcon
                    active={activeNav === "overview"}
                    hovered={hoveredNav === "overview"}
                    className={`relative z-10 w-4 h-4 shrink-0 transition-colors duration-150 ${activeNav === "overview" ? "text-accent-primary-text" : "text-text-muted"}`}
                  />
                  <span className="relative z-10">Ringkasan</span>
                </button>

                <button
                  type="button"
                  onMouseEnter={() => setHoveredNav("sku")}
                  onMouseLeave={() => setHoveredNav(null)}
                  onClick={() => setActiveNav("sku")}
                  className={`relative w-full h-9 px-3 rounded-lg text-[13px] flex items-center justify-between whitespace-nowrap transition-colors duration-150 cursor-pointer border border-transparent ${
                    activeNav === "sku"
                      ? "text-text-primary font-medium"
                      : "text-text-secondary hover:bg-bg-surface/60 hover:text-text-primary font-normal"
                  }`}
                >
                  {activeNav === "sku" && (
                    <SlidingPill
                      layoutId="netto-sidebar-active-pill"
                      className="absolute inset-0 rounded-lg bg-bg-sidebar-active border border-border-subtle shadow-[0_1px_2px_rgba(17,24,20,0.04)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <AnimatedPackageIcon
                      active={activeNav === "sku"}
                      hovered={hoveredNav === "sku"}
                      className={`w-4 h-4 shrink-0 transition-colors duration-150 ${activeNav === "sku" ? "text-accent-primary-text" : "text-text-muted"}`}
                    />
                    <span>Produk</span>
                  </span>
                  <span className="relative z-10 font-data text-xs text-text-muted">
                    {summary.displayedSkus.length}
                  </span>
                </button>

                <button
                  type="button"
                  onMouseEnter={() => setHoveredNav("tax")}
                  onMouseLeave={() => setHoveredNav(null)}
                  onClick={() => setActiveNav("tax")}
                  className={`relative w-full h-9 px-3 rounded-lg text-[13px] flex items-center gap-2.5 whitespace-nowrap transition-colors duration-150 cursor-pointer border border-transparent ${
                    activeNav === "tax"
                      ? "text-text-primary font-medium"
                      : "text-text-secondary hover:bg-bg-surface/60 hover:text-text-primary font-normal"
                  }`}
                >
                  {activeNav === "tax" && (
                    <SlidingPill
                      layoutId="netto-sidebar-active-pill"
                      className="absolute inset-0 rounded-lg bg-bg-sidebar-active border border-border-subtle shadow-[0_1px_2px_rgba(17,24,20,0.04)]"
                    />
                  )}
                  <AnimatedLandmarkIcon
                    active={activeNav === "tax"}
                    hovered={hoveredNav === "tax"}
                    className={`relative z-10 w-4 h-4 shrink-0 transition-colors duration-150 ${activeNav === "tax" ? "text-accent-primary-text" : "text-text-muted"}`}
                  />
                  <span className="relative z-10">Hemat Pajak &amp; Admin</span>
                </button>

                <button
                  type="button"
                  onMouseEnter={() => setHoveredNav("audit")}
                  onMouseLeave={() => setHoveredNav(null)}
                  onClick={() => setActiveNav("audit")}
                  className={`relative w-full h-9 px-3 rounded-lg text-[13px] flex items-center justify-between whitespace-nowrap transition-colors duration-150 cursor-pointer border border-transparent ${
                    activeNav === "audit"
                      ? "text-text-primary font-medium"
                      : "text-text-secondary hover:bg-bg-surface/60 hover:text-text-primary font-normal"
                  }`}
                >
                  {activeNav === "audit" && (
                    <SlidingPill
                      layoutId="netto-sidebar-active-pill"
                      className="absolute inset-0 rounded-lg bg-bg-sidebar-active border border-border-subtle shadow-[0_1px_2px_rgba(17,24,20,0.04)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <AnimatedHistoryIcon
                      active={activeNav === "audit"}
                      hovered={hoveredNav === "audit"}
                      className={`w-4 h-4 shrink-0 transition-colors duration-150 ${activeNav === "audit" ? "text-accent-primary-text" : "text-text-muted"}`}
                    />
                    <span>Riwayat</span>
                  </span>
                  <span
                    className={`relative z-10 font-data text-xs ${
                      auditLogs.some((l) => l.decision === "APPROVED")
                        ? "text-status-mint-text font-medium"
                        : auditLogs.length > 0
                          ? "text-status-pink-text font-medium"
                          : "text-text-muted"
                    }`}
                  >
                    {auditLogs.length}
                  </span>
                </button>
              </nav>
            </div>
          </div>

          <div className="space-y-3">
            {/* Quiet Neutral Sidebar Action Card (keeps Main Hero as the single rich Moment) */}
            <div className="bg-bg-surface rounded-xl p-4 space-y-3 border border-border-subtle">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-text-primary">Audit Margin AI</span>
                <span className="font-data text-[11px] text-text-muted">Lokal</span>
              </div>
              <p className="text-xs text-text-secondary leading-snug">
                Cek produk rugi, selisih escrow, dan surat bebas pajak dalam 1 klik
              </p>
              <button
                type="button"
                disabled={isRunningAudit}
                onClick={handleRunAudit}
                className="w-full h-9 rounded-lg bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-70 disabled:cursor-not-allowed text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {isRunningAudit ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-white" />
                )}
                <span>{isRunningAudit ? "Mengaudit..." : "Jalankan Audit"}</span>
              </button>
            </div>

            <div data-tour="tour-sidebar-footer" className="space-y-0.5 pt-2 border-t border-border-subtle">
              {signedInEmail ? (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await logoutSession();
                      setSignedInEmail(null);
                      toast.info("Anda telah keluar dari akun");
                    } catch {
                      toast.error("Gagal keluar dari sesi");
                    }
                  }}
                  title={signedInEmail}
                  className="w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-text-secondary hover:text-status-pink-text hover:bg-bg-surface/70 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <span className="truncate">{signedInEmail}</span>
                  <span className="text-[11px] font-semibold shrink-0">Keluar</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-accent-primary-text hover:bg-bg-surface/70 flex items-center gap-2 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Masuk / Daftar Akun</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleResetDemo}
                className="w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-bg-surface/70 flex items-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Data Demo</span>
              </button>
              <button
                type="button"
                onClick={() => setScreen("entry")}
                className="w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-bg-surface/70 flex items-center gap-2 cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Kembali ke Beranda</span>
              </button>
              <details className="pt-1">
                <summary className="px-2.5 py-1 text-[11px] font-medium text-text-muted hover:text-text-secondary cursor-pointer select-none list-none flex items-center justify-between">
                  <span>Opsi Pengujian / Juri</span>
                  <span className="text-[10px]">▾</span>
                </summary>
                <button
                  type="button"
                  onClick={() => setShow429((v) => !v)}
                  className="mt-1 w-full h-8 px-2.5 rounded-[8px] text-xs font-medium text-text-muted hover:text-status-pink-text hover:bg-bg-surface flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{show429 ? "Tutup Simulasi 429" : "Uji Fallback 429"}</span>
                </button>
              </details>
            </div>
          </div>
        </aside>

        {/* Main Column Wrapper (Sticky Mobile Bar + Content) */}
        <div className="min-w-0 flex flex-col">
          {/* Compact Sticky Mobile/Tablet Header (< lg) */}
          <header className="lg:hidden sticky top-0 z-30 bg-bg-surface/95 backdrop-blur-xs border-b border-border-subtle px-4 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  aria-label="Buka menu navigasi"
                  className="w-8 h-8 rounded-lg bg-bg-subtle text-text-primary flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Menu className="w-4 h-4" />
                </button>
                <div className="w-7 h-7 rounded-[8px] bg-accent-primary text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <span className="font-bold text-[15px] tracking-tight text-text-primary truncate">
                  Netto<span className="text-accent-primary">.</span>
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <ThemeToggle variant="icon" />
                <TourGuideMenu
                  activeTab={activeNav}
                  onSelectModule={(mod) => {
                    setActiveNav(mod);
                    setActiveTourModule(mod);
                  }}
                  align="right"
                />
                <button
                  type="button"
                  disabled={isRunningAudit}
                  onClick={handleRunAudit}
                  className="h-8 px-3.5 rounded-full bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-75 text-white font-semibold text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {isRunningAudit ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3 h-3 fill-white" />
                  )}
                  <span>{isRunningAudit ? "Mengaudit..." : "Jalankan Audit"}</span>
                </button>
              </div>
            </div>

            <nav
              aria-label="Navigasi ringkas"
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs"
            >
              {(
                [
                  { id: "overview", label: "Ringkasan" },
                  { id: "sku", label: `Produk (${summary.displayedSkus.length})` },
                  { id: "tax", label: "Hemat Pajak" },
                  { id: "audit", label: `Riwayat (${auditLogs.length})` },
                ] as { id: NavTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveNav(tab.id)}
                  className={`relative h-7 px-3 rounded-full whitespace-nowrap transition-colors shrink-0 cursor-pointer ${
                    activeNav === tab.id
                      ? "text-accent-primary-text font-semibold"
                      : "bg-bg-canvas text-text-secondary font-medium hover:text-text-primary"
                  }`}
                >
                  {activeNav === tab.id && (
                    <SlidingPill
                      layoutId="netto-mobile-tab-pill"
                      className="absolute inset-0 rounded-full bg-bg-sidebar-active border border-border-subtle"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}
            </nav>
          </header>

          {/* Desktop Editorial Header Bar (Finora Pattern) */}
          <div className="hidden lg:flex pt-6 pb-2 px-7 items-end justify-between gap-4 bg-bg-canvas">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={activeNav}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 5 }}
                animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.16, ease: MOTION_EASE.out }}
                className="min-w-0 space-y-0.5"
              >
                <div className="text-xs font-medium text-text-muted">
                  Dashboard <span className="mx-1">/</span>{" "}
                  <span className="text-text-secondary">{pageHeading}</span>
                </div>
                <h1 className="text-[24px] font-semibold tracking-tight text-text-primary leading-tight">
                  {pageHeading}
                </h1>
                <p className="text-xs text-text-muted pt-0.5 truncate">
                  {pageSubheading}
                </p>
              </m.div>
            </AnimatePresence>
            <div className="flex items-center gap-2.5 shrink-0">
              <div data-tour="tour-period">
                <AuditPeriodPicker
                  range={auditPeriodRange}
                  onChange={setAuditPeriodRange}
                  align="right"
                />
              </div>
              <TourGuideMenu
                activeTab={activeNav}
                onSelectModule={(mod) => {
                  setActiveNav(mod);
                  setActiveTourModule(mod);
                }}
                align="right"
              />
              {summary.isDefaultDemo && (
                <button
                  type="button"
                  onClick={() => setScreen("onboarding-1")}
                  className="h-9 px-3.5 rounded-[10px] bg-bg-surface hover:bg-bg-subtle border border-border-strong text-text-primary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Pakai Data Toko Saya</span>
                  <ArrowRight className="w-3.5 h-3.5 text-accent-primary-text" />
                </button>
              )}
              <button
                type="button"
                disabled={isRunningAudit}
                onClick={handleRunAudit}
                className="h-9 px-4 rounded-[10px] bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-70 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {isRunningAudit ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-white" />
                )}
                <span>{isRunningAudit ? "Mengaudit..." : "Jalankan Audit"}</span>
              </button>
            </div>
          </div>

          {/* Main Workspace */}
          <main className="p-4 sm:p-6 lg:p-6 space-y-4 min-w-0 overflow-x-hidden flex-1 max-w-[1320px] w-full">
            {/* Mobile Page Header */}
            <div className="lg:hidden flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-lg font-semibold tracking-tight text-text-primary">
                  {pageHeading}
                </h1>
                <p className="text-xs text-text-muted truncate mt-0.5">{pageSubheading}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <AuditPeriodPicker
                  range={auditPeriodRange}
                  onChange={setAuditPeriodRange}
                  align="left"
                  compact
                />
                {summary.isDefaultDemo && (
                  <button
                    type="button"
                    onClick={() => setScreen("onboarding-1")}
                    className="h-8 px-2.5 rounded-[8px] bg-bg-subtle border border-border-strong text-text-primary text-xs font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <span>Pakai Data Toko Saya</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Fallback Model Info Banner (Semantic Tokens) */}
            {show429 && (
              <div
                role="status"
                className="rounded-2xl bg-status-amber-bg border border-status-amber-text/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-status-amber-text anim-card-in"
              >
                <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                  <span className="font-semibold shrink-0">Fallback aktif</span>
                  <span className="leading-relaxed text-text-primary">
                    Model utama <code className="font-data">gemini-4-hydrogen</code> sedang padat.
                    Dialihkan otomatis ke{" "}
                    <code className="font-data font-medium">
                      {fallbackModelUsed || "gemini-3.5-flash-lite"}
                    </code>{" "}
                    agar audit tetap berjalan normal.
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isRunningAudit}
                    onClick={() => {
                      setShow429(false);
                      handleRunAudit();
                    }}
                    className="h-8 px-3 rounded-lg bg-status-amber-text hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-opacity"
                  >
                    {isRunningAudit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isRunningAudit ? "Menjalankan..." : "Coba Lagi"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShow429(false)}
                    className="font-medium hover:underline cursor-pointer px-2 py-1"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}

          <AnimatePresence mode="wait" initial={false}>
          {/* OVERVIEW TAB */}
          {activeNav === "overview" && (
            <OpticalView key="tab-overview" className="space-y-5">
              {/* Quiet Single-Surface 3-Step Hairline Stepper */}
              <MaterializeCard
                index={0}
                hoverLift={false}
                aria-label="Panduan 3 langkah audit"
                className="bg-bg-surface rounded-2xl border border-border-subtle"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border-subtle">
                  <div className="flex items-center gap-3 px-4 py-3">
                    <span
                      className={`w-6 h-6 rounded-full font-data text-xs font-medium flex items-center justify-center shrink-0 ${
                        isExecuted || traceReadyForHitl
                          ? "bg-status-mint-bg text-status-mint-text"
                          : "bg-accent-primary text-white"
                      }`}
                    >
                      {isExecuted || traceReadyForHitl ? <Check className="w-3.5 h-3.5" /> : "1"}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-text-primary">
                        Jalankan Audit Otomatis
                      </div>
                      <div className="text-xs text-text-muted truncate">
                        Cek produk rugi, selisih escrow, dan pajak
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 px-4 py-3">
                    <span
                      className={`w-6 h-6 rounded-full font-data text-xs font-medium flex items-center justify-center shrink-0 ${
                        isExecuted
                          ? "bg-status-mint-bg text-status-mint-text"
                          : traceReadyForHitl
                            ? "bg-status-amber-bg text-status-amber-text"
                            : "bg-bg-subtle text-text-muted"
                      }`}
                    >
                      {isExecuted ? <Check className="w-3.5 h-3.5" /> : "2"}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-text-primary">
                        Tinjau &amp; Setujui Perbaikan
                      </div>
                      <div className="text-xs text-text-muted truncate">
                        Perubahan baru diterapkan setelah Anda setujui
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 px-4 py-3">
                    <span
                      className={`w-6 h-6 rounded-full font-data text-xs font-medium flex items-center justify-center shrink-0 ${
                        isExecuted
                          ? "bg-accent-primary text-white"
                          : "bg-bg-subtle text-text-muted"
                      }`}
                    >
                      3
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-text-primary">
                        Unduh PDF Pajak &amp; Terapkan
                      </div>
                      <div className="text-xs text-text-muted truncate">
                        Ambil surat bebas pajak dan daftar diskon admin
                      </div>
                    </div>
                  </div>
                </div>
              </MaterializeCard>

              {/* Top Row: Hero Moment + Tax/Escrow Summary */}
              <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <MaterializeCard
                  index={1}
                  veilTone="dark"
                  data-tour="tour-hero"
                  className={`xl:col-span-7 ${
                    isExecuted ? "hero-mint-wash" : "hero-cyan-wash"
                  } ${
                    heroFlashRing ? "ring-2 ring-[#4ADE80]/60" : ""
                  } rounded-2xl border border-[#1E3F2E] p-6 flex flex-col justify-between gap-5 transition-shadow text-white`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-[#A7BDB1]">
                        Laba Bersih {periodMeta.unitHeading}
                      </div>
                      <div className="text-3xl sm:text-[32px] font-semibold tracking-[-0.025em] text-white mt-1.5 tabular-nums leading-none">
                        {isExecuted ? (
                          <>
                            <RollingCompactJuta value={summary.optimalProfit} delayMs={160} />{" "}
                            <span className="text-sm font-medium text-[#4ADE80]">
                              {periodMeta.unitSuffix}
                            </span>
                          </>
                        ) : (
                          <>
                            <RollingCompactJuta value={summary.baselineProfit} delayMs={160} />{" "}
                            <span className="text-[#7E9689] font-normal text-2xl">→</span>{" "}
                            <span className="text-[#4ADE80]">
                              <RollingCompactJuta value={summary.optimalProfit} delayMs={250} />
                            </span>
                          </>
                        )}
                      </div>
                      {periodMeta.shouldShowMonthlyNormalized && (
                        <div className="text-xs text-[#A7BDB1] mt-2 tabular-nums">
                          Setara ±
                          {formatCompactIdr(
                            periodMeta.normalizeTo30Days(
                              isExecuted ? displayHeroProfit : summary.baselineProfit
                            )
                          )}
                          /30 hari (estimasi skala bulanan)
                        </div>
                      )}
                      {periodMeta.isShortEvent && (
                        <div className="text-xs text-[#A7BDB1] mt-2">
                          Periode singkat ({periodMeta.days} hari): angka aktual tanpa proyeksi 30
                          hari
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="text-xs font-normal text-[#A7BDB1]">
                        Sekarang → Estimasi Baru
                      </span>
                      <span className="font-data inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium tabular-nums bg-white/12 text-[#4ADE80]">
                        <RollingPercent
                          value={Number(summary.liftPctStr.replace(",", ".")) || 0}
                          prefix={isExecuted ? "Diterapkan +" : "+"}
                          delayMs={310}
                        />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-white tabular-nums">
                        {isExecuted
                          ? `Perubahan diterapkan · naik +${formatRupiah(summary.lift)}${periodMeta.unitSuffix}`
                          : `Potensi naik +${formatCompactIdr(summary.lift)}${periodMeta.unitSuffix}`}
                      </div>
                      <div className="text-xs text-[#A7BDB1] mt-1">
                        {isBadan
                          ? `Atur ulang harga ${summary.displayedSkus.length} produk dan tarik escrow ${formatRupiah(summary.totalEscrow)}`
                          : `Paket hemat produk rugi, atur ulang harga, klaim escrow ${formatRupiah(summary.totalEscrow)}, dan bebas pajak`}
                      </div>
                    </div>

                    {isExecuted ? (
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="h-9 px-4 rounded-lg bg-[#FFFFFF] hover:bg-[#F2F3F0] text-[#111814] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <span>Unduh PDF PMK 37 (A4)</span>
                        <Download className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    ) : traceReadyForHitl ? (
                      <button
                        type="button"
                        onClick={openHitlModal}
                        className="h-9 px-4 rounded-lg bg-[#FFFFFF] hover:bg-[#F2F3F0] text-[#111814] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <span>Tinjau &amp; Setujui Rekomendasi</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isRunningAudit}
                        onClick={handleRunAudit}
                        className="h-9 px-4 rounded-lg bg-[#FFFFFF] hover:bg-[#F2F3F0] disabled:opacity-75 disabled:cursor-not-allowed text-[#111814] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        {isRunningAudit ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                        )}
                        <span>
                          {isRunningAudit ? "Menjalankan Audit..." : "Jalankan Audit Margin & Pajak"}
                        </span>
                      </button>
                    )}
                  </div>
                </MaterializeCard>

                {/* Tax & Admin Discount Summary Card (Flattened Hairline — No Nested Boxes) */}
                <MaterializeCard
                  index={2}
                  data-tour="tour-tax-summary"
                  className="xl:col-span-5 bg-bg-surface rounded-2xl border border-border-subtle p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-text-primary">
                      Pajak &amp; Uang Tertahan
                    </h2>
                    <span className="font-data text-xs text-text-muted">
                      {periodMeta.compactWithDays}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-1 tabular-nums">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-text-muted">Penjualan Tahun Ini</span>
                        <button
                          type="button"
                          onClick={() => {
                            setDraftProfile({ ...profile, ytdRevenue2026: summary.ytdRevenue });
                            setShowProfileModal(true);
                          }}
                          className="text-[11px] font-medium text-accent-primary-text hover:underline cursor-pointer"
                        >
                          Ubah
                        </button>
                      </div>
                      <div className="text-sm font-semibold text-text-primary mt-1">
                        <RollingCompactJuta value={summary.ytdRevenue} delayMs={240} />{" "}
                        <span className="text-xs font-normal text-text-muted">
                          {isBadan ? "(kena 0,5%)" : "/ 500 Jt"}
                        </span>
                      </div>
                      <div className="h-1.5 bg-bg-subtle rounded-full mt-2 overflow-hidden">
                        <m.div
                          initial={prefersReduced ? false : { scaleX: 0 }}
                          animate={{ scaleX: Math.min(100, ytdPct) / 100 }}
                          transition={{
                            duration: 0.65,
                            delay: prefersReduced ? 0 : 0.28,
                            ease: MOTION_EASE.out,
                          }}
                          className={`h-full w-full origin-left rounded-full ${
                            isTaxExempt ? "bg-accent-primary" : "bg-[#D97706]"
                          }`}
                        />
                      </div>
                      <div className="text-xs text-text-muted mt-1.5 leading-snug">
                        {summary.ytdProvenanceLabel}
                      </div>
                    </div>

                    <div className="border-l border-border-subtle pl-4">
                      <div className="text-xs text-text-muted">Uang Tertahan</div>
                      <div className="text-sm font-semibold text-status-amber-text mt-1">
                        <RollingRupiah value={summary.heldTotal} delayMs={320} />
                      </div>
                      <div className="text-xs text-text-muted mt-1.5 space-y-0.5 leading-snug">
                        <div>
                          {isExecuted
                            ? "Klaim escrow sudah diajukan"
                            : `Escrow: ${formatRupiah(summary.totalEscrow)}`}
                        </div>
                        <div>Pajak retur: {formatCompactIdr(summary.returCredit)}</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-border-subtle space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-text-primary">
                        Jadwal Diskon Biaya Admin 50%
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveNav("tax")}
                        className="text-xs font-medium text-accent-primary-text hover:underline cursor-pointer shrink-0"
                      >
                        Cara Daftar →
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <div className="text-text-muted">Daftar paling lambat</div>
                        <div className="font-medium text-text-primary mt-0.5">
                          Setiap Kamis malam
                        </div>
                      </div>
                      <div className="border-l border-border-subtle pl-4">
                        <div className="text-text-muted">Diproses marketplace</div>
                        <div className="font-medium text-text-primary mt-0.5">
                          Otomatis setiap Jumat
                        </div>
                      </div>
                    </div>
                  </div>
                </MaterializeCard>
              </section>

              {/* Middle 3-Card Row */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Card 1: Progres Audit Otomatis */}
                <MaterializeCard
                  index={3}
                  className="bg-bg-surface rounded-2xl border border-border-subtle p-5 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-text-primary">
                      Progres Audit Otomatis
                    </span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                        isExecuted
                          ? "bg-status-mint-bg text-status-mint-text"
                          : traceReadyForHitl
                            ? "bg-status-amber-bg text-status-amber-text"
                            : isTrace
                              ? "bg-status-sky-bg text-status-sky-text"
                              : "bg-bg-subtle text-text-muted"
                      }`}
                    >
                      {isExecuted
                        ? "Selesai"
                        : traceReadyForHitl
                          ? "Perlu persetujuan"
                          : isTrace
                            ? "Menghitung"
                            : "Siap"}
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
                              className={`w-6 h-6 rounded-full font-data text-[11px] font-medium flex items-center justify-center transition-colors duration-200 ${
                                done
                                  ? "bg-status-mint-bg text-status-mint-text"
                                  : running
                                    ? "bg-status-sky-bg text-status-sky-text trace-running"
                                    : "bg-bg-subtle text-text-muted"
                              }`}
                            >
                              {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                            </span>
                            <span className="text-[11px] font-normal text-text-secondary">
                              {st.label}
                            </span>
                          </div>
                          <div className="flex-1 h-0.5 bg-border-subtle overflow-hidden rounded-full">
                            <m.div
                              initial={false}
                              animate={{ scaleX: done ? 1 : 0 }}
                              transition={{
                                duration: prefersReduced ? 0.01 : 0.32,
                                ease: MOTION_EASE.out,
                              }}
                              className={`h-full w-full origin-left ${
                                idx === 3 && !isExecuted
                                  ? "bg-status-amber-text"
                                  : "bg-status-mint-text"
                              }`}
                            />
                          </div>
                        </React.Fragment>
                      );
                    })}
                    <div className="flex flex-col items-center gap-1">
                      <span
                        className={`w-6 h-6 rounded-full text-[11px] font-medium flex items-center justify-center transition-colors duration-200 ${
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
                        className={`text-[11px] font-medium ${
                          isExecuted ? "text-status-mint-text" : "text-status-amber-text"
                        }`}
                      >
                        Setujui
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-medium text-accent-primary-text truncate">
                      {isExecuted
                        ? "Rekomendasi sudah diterapkan"
                        : traceReadyForHitl
                          ? "Menunggu persetujuan Anda"
                          : isTrace
                            ? traceDescriptions[activeTraceStepIndex].title
                            : "Siap diaudit"}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <span className="text-xs text-text-muted leading-snug min-w-0">
                        {isExecuted
                          ? `Tercatat di riwayat (${auditLogs[0]?.logId || "KM-2026-12-001"})`
                          : traceReadyForHitl
                            ? "Semua hitungan siap ditinjau"
                            : isTrace
                              ? traceDescriptions[activeTraceStepIndex].desc
                              : "Periksa produk rugi, escrow, dan pajak"}
                      </span>
                      {traceReadyForHitl ? (
                        <button
                          type="button"
                          onClick={openHitlModal}
                          className="text-xs font-medium text-status-amber-text hover:underline shrink-0 cursor-pointer"
                        >
                          Tinjau
                        </button>
                      ) : isExecuted ? (
                        <button
                          type="button"
                          onClick={() => setActiveNav("audit")}
                          className="text-xs font-medium text-status-mint-text hover:underline shrink-0 cursor-pointer"
                        >
                          Riwayat
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isRunningAudit}
                          onClick={handleRunAudit}
                          className="text-xs font-medium text-accent-primary-text hover:underline disabled:opacity-60 disabled:cursor-not-allowed shrink-0 cursor-pointer"
                        >
                          {isRunningAudit ? "Menghitung..." : "Mulai Audit"}
                        </button>
                      )}
                    </div>
                  </div>
                </MaterializeCard>

                {/* Card 2: Diskon Admin 50% Summary (Numbers-first, No Decorative Circle) */}
                <MaterializeCard
                  index={4}
                  className="bg-bg-surface rounded-2xl border border-border-subtle p-5 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-text-primary">
                      Diskon Biaya Admin 50%
                    </span>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                        summary.sapaEligible
                          ? "bg-status-mint-bg text-status-mint-text"
                          : "bg-status-amber-bg text-status-amber-text"
                      }`}
                    >
                      {summary.sapaEligible ? "Memenuhi syarat" : "Belum memenuhi"}
                    </span>
                  </div>
                  <div className="tabular-nums">
                    <div className="text-2xl font-semibold tracking-[-0.02em] text-text-primary">
                      <RollingCompactJuta value={summary.sapaSaving} withPlus delayMs={390} />
                      <span className="text-xs font-normal text-text-muted">
                        {periodMeta.unitSuffix}
                      </span>
                    </div>
                    <div className="text-xs text-text-muted mt-1">
                      Potongan separuh biaya admin dasar produk lokal
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs px-2 py-0.5 rounded-md bg-bg-subtle text-text-secondary">
                      {profile.hasNib ? "NIB aktif" : "Belum ada NIB"}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-bg-subtle text-text-secondary">
                      {profile.allProductsLocal ? "Produk lokal" : "Bukan 100% lokal"}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-bg-subtle text-text-secondary">
                      {profile.businessScale === "MIKRO"
                        ? "Usaha Mikro"
                        : profile.businessScale === "KECIL"
                          ? "Usaha Kecil"
                          : "Usaha Menengah"}
                    </span>
                  </div>
                </MaterializeCard>

                {/* Card 3: Quick Action Surat Bebas Pajak (Unified Control Radius rounded-lg) */}
                <MaterializeCard
                  index={5}
                  className="bg-bg-surface rounded-2xl border border-border-subtle p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-text-primary">
                      Surat Bebas Pajak 0,5% (PDF)
                    </div>
                    <div className="text-xs text-text-muted mt-1 leading-relaxed">
                      {isExecuted
                        ? "Siap diunggah ke Shopee, Tokopedia, dan TikTok Shop (format A4)"
                        : traceReadyForHitl
                          ? "Setujui rekomendasi audit untuk membuka unduhan surat"
                          : "Unggah ke marketplace agar tidak dipotong pajak 0,5%"}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    {isExecuted ? (
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="h-9 px-3.5 rounded-lg bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" strokeWidth={1.75} />
                        <span>Unduh PDF PMK 37</span>
                      </button>
                    ) : traceReadyForHitl ? (
                      <button
                        type="button"
                        onClick={openHitlModal}
                        className="h-9 px-3.5 rounded-lg bg-bg-surface hover:bg-bg-subtle text-text-primary border border-border-strong text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Setujui untuk Buka PDF</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isRunningAudit}
                        onClick={handleRunAudit}
                        className="h-9 px-3.5 rounded-lg bg-bg-surface hover:bg-bg-subtle disabled:opacity-60 text-text-primary border border-border-strong text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5 text-text-muted" strokeWidth={1.75} />
                        <span>{isRunningAudit ? "Mengaudit..." : "Jalankan Audit Dulu"}</span>
                      </button>
                    )}
                    <span
                      className={`font-data text-xs ${
                        isExecuted ? "text-status-mint-text font-medium" : "text-text-muted"
                      }`}
                    >
                      {isExecuted ? "Siap unduh" : "Langkah 3"}
                    </span>
                  </div>
                </MaterializeCard>
              </section>

              {/* Asymmetric Charts Row: Main Waterfall Moment (7 cols) + Ranked SKU Companion (5 cols) */}
              <section
                data-tour="tour-charts"
                className="grid grid-cols-1 lg:grid-cols-12 gap-5"
              >
                <div className="lg:col-span-7 flex flex-col [&>*]:flex-1">
                  <ProfitWaterfallChart
                    rawSteps={summary.waterfallSteps}
                    isExecuted={isExecuted}
                    summary={summary}
                    periodLabel={periodMeta.compactWithDays}
                  />
                </div>
                <div className="lg:col-span-5 flex flex-col [&>*]:flex-1">
                  <SkuProfitBarChart
                    skus={summary.displayedSkus}
                    isSimulated={isExecuted}
                    periodLabel={periodMeta.compactWithDays}
                  />
                </div>
              </section>

              {/* Finora-Style Bottom Product Audit Table */}
              <StaggerSection index={4}>
              {(() => {
                const allDisplayed = summary.displayedSkus;
                const countRugi = allDisplayed.filter((s) => s.status === "RUGI").length;
                const countTipis = allDisplayed.filter((s) => s.status === "KRITIS").length;
                const countSehat = allDisplayed.filter((s) => s.status === "SEHAT").length;
                const countEscrow = allDisplayed.filter((s) => s.escrowDiscrepancy > 0).length;

                const q = overviewSearch.trim().toLowerCase();
                const overviewRows = allDisplayed
                  .filter((s) => {
                    if (overviewFilter === "RUGI") return s.status === "RUGI";
                    if (overviewFilter === "KRITIS") return s.status === "KRITIS";
                    if (overviewFilter === "SEHAT") return s.status === "SEHAT";
                    if (overviewFilter === "escrow") return s.escrowDiscrepancy > 0;
                    return true;
                  })
                  .filter((s) => {
                    if (!q) return true;
                    return (
                      s.sku.toLowerCase().includes(q) ||
                      s.name.toLowerCase().includes(q) ||
                      s.channel.toLowerCase().includes(q)
                    );
                  })
                  .slice()
                  .sort((a, b) => {
                    if (overviewSortBy === "sku") {
                      return overviewSortDir === "asc"
                        ? a.sku.localeCompare(b.sku)
                        : b.sku.localeCompare(a.sku);
                    }
                    const profA = isExecuted ? a.monthlyProfitProjected : a.monthlyProfitBaseline;
                    const profB = isExecuted ? b.monthlyProfitProjected : b.monthlyProfitBaseline;
                    return overviewSortDir === "asc" ? profA - profB : profB - profA;
                  });

                const PAGE_SIZE = 5;
                const totalPages = Math.max(1, Math.ceil(overviewRows.length / PAGE_SIZE));
                const safePage = Math.min(overviewPage, totalPages);
                const pageStartIdx = (safePage - 1) * PAGE_SIZE;
                const pagedOverviewRows = overviewRows.slice(
                  pageStartIdx,
                  pageStartIdx + PAGE_SIZE
                );

                const handleExportOverviewCsv = () => {
                  const headers = [
                    "sku_code",
                    "product_name",
                    "channel",
                    "price_idr",
                    "take_rate_pct",
                    "monthly_profit_idr",
                    "escrow_idr",
                    "status",
                  ];
                  const csvRows = overviewRows.map((s) =>
                    [
                      s.sku,
                      `"${s.name.replace(/"/g, '""')}"`,
                      s.channel,
                      s.price,
                      s.effectiveTakeRatePct,
                      isExecuted ? s.monthlyProfitProjected : s.monthlyProfitBaseline,
                      isExecuted ? 0 : s.escrowDiscrepancy,
                      isExecuted ? "SEHAT" : s.status,
                    ].join(",")
                  );
                  const blob = new Blob(["\uFEFF" + [headers.join(","), ...csvRows].join("\n")], {
                    type: "text/csv;charset=utf-8;",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `Daftar_Produk_${profile.storeName.replace(/\s+/g, "_")}.csv`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  toast.success("Daftar produk diekspor ke CSV");
                };

                const allVisibleSelected =
                  pagedOverviewRows.length > 0 &&
                  pagedOverviewRows.every((r) => selectedOverviewSkus.includes(r.sku));

                const toggleSelectAllOverview = () => {
                  if (allVisibleSelected) {
                    setSelectedOverviewSkus([]);
                  } else {
                    setSelectedOverviewSkus(pagedOverviewRows.map((r) => r.sku));
                  }
                };

                const toggleSelectRow = (skuCode: string) => {
                  setSelectedOverviewSkus((prev) =>
                    prev.includes(skuCode)
                      ? prev.filter((id) => id !== skuCode)
                      : [...prev, skuCode]
                  );
                };

                const filterTabs: Array<{
                  key: "all" | "RUGI" | "KRITIS" | "SEHAT" | "escrow";
                  label: string;
                  count: number;
                }> = [
                  { key: "all", label: "Semua", count: allDisplayed.length },
                  { key: "RUGI", label: "Rugi", count: countRugi },
                  { key: "KRITIS", label: "Margin Tipis", count: countTipis },
                  { key: "SEHAT", label: "Sehat", count: countSehat },
                  { key: "escrow", label: "Ada Escrow", count: countEscrow },
                ];

                return (
                  <section
                    data-tour="tour-overview-table"
                    className="bg-white rounded-[14px] border border-border-subtle overflow-hidden"
                  >
                    {/* Top Header Row */}
                    <div className="px-5 pt-4 pb-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-[7px] bg-bg-subtle border border-border-subtle text-text-secondary flex items-center justify-center shrink-0">
                          <List className="w-3.5 h-3.5" />
                        </span>
                        <div>
                          <h2 className="text-[15px] font-semibold text-text-primary tracking-[-0.02em] leading-tight">
                            Daftar Produk &amp; Laba
                          </h2>
                          <p className="text-xs text-text-muted mt-0.5">
                            Klik nama produk atau ikon ⋯ untuk rincian potongan tiap barang
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-56">
                          <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={overviewSearch}
                            onChange={(e) => {
                              setOverviewSearch(e.target.value);
                              setOverviewPage(1);
                            }}
                            placeholder="Cari produk atau SKU"
                            aria-label="Cari produk atau SKU"
                            className="w-full h-9 rounded-[9px] border border-border-subtle bg-white pl-8 pr-7 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none transition-colors"
                          />
                          {overviewSearch && (
                            <button
                              type="button"
                              onClick={() => setOverviewSearch("")}
                              aria-label="Hapus pencarian"
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAddProductTab("manual");
                            setShowAddProductModal(true);
                          }}
                          className="h-9 px-3.5 rounded-[9px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0"
                        >
                          <span>Tambah Produk</span>
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <div className="relative shrink-0">
                          <button
                            type="button"
                            onClick={() => setOverviewMenuOpen((v) => !v)}
                            aria-expanded={overviewMenuOpen}
                            aria-haspopup="menu"
                            title="Opsi tabel produk"
                            aria-label="Opsi tabel produk"
                            className="w-9 h-9 rounded-[9px] border border-border-subtle bg-white hover:bg-bg-subtle text-text-secondary flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          {overviewMenuOpen && (
                            <div
                              role="menu"
                              className="absolute right-0 mt-1.5 w-52 rounded-[10px] border border-border-subtle bg-bg-surface shadow-[0_12px_30px_-8px_rgba(0,0,0,0.22)] py-1 z-30 text-xs anim-dropdown-in"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOverviewMenuOpen(false);
                                  setActiveNav("sku");
                                }}
                                className="w-full text-left px-3 py-2 text-text-primary hover:bg-bg-subtle transition-colors cursor-pointer"
                              >
                                Buka Tab Produk Lengkap
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOverviewMenuOpen(false);
                                  handleExportOverviewCsv();
                                }}
                                className="w-full text-left px-3 py-2 text-text-primary hover:bg-bg-subtle transition-colors cursor-pointer"
                              >
                                Ekspor Tabel ke CSV
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOverviewMenuOpen(false);
                                  setOverviewFilter("all");
                                  setOverviewSearch("");
                                  setOverviewSortBy("profit");
                                  setOverviewSortDir("asc");
                                  setOverviewPage(1);
                                  setSelectedOverviewSkus([]);
                                  toast.info("Filter & urutan tabel direset");
                                }}
                                className="w-full text-left px-3 py-2 text-text-secondary hover:bg-bg-subtle transition-colors cursor-pointer"
                              >
                                Reset Filter &amp; Urutan
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Filter Pill Tabs Row (Finora Signature) */}
                    <div className="px-5 pb-3.5 flex items-center gap-2 overflow-x-auto">
                      {filterTabs.map((tab) => {
                        const active = overviewFilter === tab.key;
                        return (
                          <button
                            key={tab.key}
                            type="button"
                            onClick={() => {
                              setOverviewFilter(tab.key);
                              setOverviewPage(1);
                            }}
                            className={`relative h-8 px-3 rounded-full text-xs inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                              active
                                ? "text-[#FFFFFF] dark:text-[#0A0B0A] font-semibold"
                                : "bg-bg-subtle/75 hover:bg-bg-subtle text-text-secondary font-medium"
                            }`}
                          >
                            {active && (
                              <SlidingPill
                                layoutId="netto-overview-filter-pill"
                                className="absolute inset-0 rounded-full bg-[#111814] dark:bg-[#F5F6F5]"
                              />
                            )}
                            <span className="relative z-10">{tab.label}</span>
                            <span
                              className={`relative z-10 font-data text-[10.5px] px-1.5 py-0.5 rounded-full leading-none tabular-nums ${
                                active
                                  ? "bg-[#15803D]/35 text-[#4ADE80] dark:bg-[#0E5338]/15 dark:text-[#0E5338]"
                                  : "bg-white border border-border-subtle text-text-muted"
                              }`}
                            >
                              {tab.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Finora Clean Data Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[760px] text-left text-xs tabular-nums">
                        <thead>
                          <tr className="bg-bg-canvas/75 border-y border-border-subtle text-[11.5px] font-medium text-text-muted">
                            <th className="pl-5 pr-2 py-2.5 w-10">
                              <button
                                type="button"
                                onClick={toggleSelectAllOverview}
                                aria-label="Pilih semua produk"
                                className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors cursor-pointer ${
                                  allVisibleSelected
                                    ? "bg-accent-primary border-accent-primary text-white"
                                    : "bg-white border-border-strong hover:border-accent-primary"
                                }`}
                              >
                                {allVisibleSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                              </button>
                            </th>
                            <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  if (overviewSortBy === "sku") {
                                    setOverviewSortDir((d) => (d === "asc" ? "desc" : "asc"));
                                  } else {
                                    setOverviewSortBy("sku");
                                    setOverviewSortDir("asc");
                                  }
                                }}
                                className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                  overviewSortBy === "sku"
                                    ? "font-semibold text-text-primary"
                                    : "text-text-muted hover:text-text-primary"
                                }`}
                              >
                                <span>Kode SKU</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </button>
                            </th>
                            <th className="px-3 py-2.5 font-medium whitespace-nowrap">Produk</th>
                            <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                              Marketplace
                            </th>
                            <th className="px-3 py-2.5 font-medium whitespace-nowrap">Potongan</th>
                            <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  if (overviewSortBy === "profit") {
                                    setOverviewSortDir((d) => (d === "asc" ? "desc" : "asc"));
                                  } else {
                                    setOverviewSortBy("profit");
                                    setOverviewSortDir("asc");
                                  }
                                }}
                                className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                  overviewSortBy === "profit"
                                    ? "font-semibold text-text-primary"
                                    : "text-text-muted hover:text-text-primary"
                                }`}
                              >
                                <span>Laba / Bln</span>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 transition-transform ${
                                    overviewSortBy === "profit" && overviewSortDir === "desc"
                                      ? "rotate-180"
                                      : ""
                                  }`}
                                />
                              </button>
                            </th>
                            <th className="px-3 py-2.5 font-medium whitespace-nowrap">Escrow</th>
                            <th className="pl-3 pr-5 py-2.5 font-medium whitespace-nowrap text-right">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-subtle">
                          {pagedOverviewRows.length === 0 ? (
                            <tr>
                              <td
                                colSpan={8}
                                className="px-5 py-8 text-center text-xs text-text-muted"
                              >
                                Tidak ada produk yang cocok dengan filter atau pencarian ini.
                              </td>
                            </tr>
                          ) : (
                            pagedOverviewRows.map((sku) => {
                              const selected = selectedOverviewSkus.includes(sku.sku);
                              const profitVal = isExecuted
                                ? sku.monthlyProfitProjected
                                : sku.monthlyProfitBaseline;
                              const isRugi = !isExecuted && sku.status === "RUGI";
                              const isTipis = !isExecuted && sku.status === "KRITIS";
                              const isShopee = sku.channel === "Shopee";
                              const isTokped = String(sku.channel).toLowerCase().includes("tokopedia");
                              const badgeBg = isShopee
                                ? "bg-[#EE4D2D] text-white"
                                : isTokped
                                  ? "bg-[#03AC0E] text-white"
                                  : "bg-[#111814] text-white dark:bg-[#2A332E]";
                              const badgeText = isShopee ? "S" : isTokped ? "Tp" : "T";

                              return (
                                <tr
                                  key={sku.sku}
                                  className={`transition-colors ${
                                    selected
                                      ? "bg-[#E8F7EE]/55 dark:bg-[#0E5338]/20"
                                      : "bg-white hover:bg-bg-canvas/55"
                                  }`}
                                >
                                  <td className="pl-5 pr-2 py-3.5">
                                    <button
                                      type="button"
                                      onClick={() => toggleSelectRow(sku.sku)}
                                      aria-label={`Pilih ${sku.sku}`}
                                      className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors cursor-pointer ${
                                        selected
                                          ? "bg-accent-primary border-accent-primary text-white"
                                          : "bg-white border-border-strong hover:border-accent-primary"
                                      }`}
                                    >
                                      {selected && <Check className="w-3 h-3 stroke-[2.5]" />}
                                    </button>
                                  </td>
                                  <td className="px-3 py-3.5 whitespace-nowrap">
                                    <span className="font-data text-xs font-medium text-text-primary">
                                      #{sku.sku}
                                    </span>
                                  </td>
                                  <td className="px-3 py-3.5">
                                    <button
                                      type="button"
                                      onClick={() => setDetailSkuCode(sku.sku)}
                                      className="text-left group cursor-pointer"
                                    >
                                      <div className="font-medium text-text-primary group-hover:text-accent-primary-text transition-colors truncate max-w-[210px]">
                                        {sku.name}
                                      </div>
                                      <div className="text-[11px] text-text-muted">
                                        {formatRupiah(sku.price)} · {sku.monthlyOrders} terjual/bln
                                      </div>
                                    </button>
                                  </td>
                                  <td className="px-3 py-3.5 whitespace-nowrap">
                                    <span className="inline-flex items-center gap-2 text-text-primary font-medium">
                                      <MarketplaceLogo channel={sku.channel} size="md" />
                                      <span>{sku.channel}</span>
                                    </span>
                                  </td>
                                  <td className="px-3 py-3.5 whitespace-nowrap text-text-secondary">
                                    {sku.effectiveTakeRatePct.toFixed(1).replace(".", ",")}%
                                  </td>
                                  <td
                                    className={`px-3 py-3.5 whitespace-nowrap font-semibold ${
                                      isRugi
                                        ? "text-status-pink-text"
                                        : isTipis
                                          ? "text-text-primary"
                                          : "text-status-mint-text"
                                    }`}
                                  >
                                    {profitVal >= 0 ? "+" : ""}
                                    {formatRupiah(profitVal)}
                                  </td>
                                  <td className="px-3 py-3.5 whitespace-nowrap text-text-secondary">
                                    {sku.escrowDiscrepancy > 0 && !isExecuted
                                      ? formatRupiah(sku.escrowDiscrepancy)
                                      : "—"}
                                  </td>
                                  <td className="pl-3 pr-5 py-3.5 whitespace-nowrap text-right">
                                    <div className="inline-flex items-center justify-end gap-2">
                                      <span
                                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                          isRugi
                                            ? "bg-status-pink-bg text-status-pink-text"
                                            : isTipis
                                              ? "bg-status-amber-bg text-status-amber-text"
                                              : "bg-status-mint-bg text-status-mint-text"
                                        }`}
                                      >
                                        {isRugi
                                          ? "Rugi"
                                          : isTipis
                                            ? "Margin Tipis"
                                            : "Sehat"}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setDetailSkuCode(sku.sku)}
                                        title={`Lihat rincian ${sku.name}`}
                                        aria-label={`Lihat rincian ${sku.name}`}
                                        className="w-7 h-7 rounded-[7px] hover:bg-bg-subtle text-text-muted hover:text-text-primary inline-flex items-center justify-center transition-colors cursor-pointer"
                                      >
                                        <MoreHorizontal className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Selection Summary Strip (when rows are checked) */}
                    {selectedOverviewSkus.length > 0 && (() => {
                      const pickedRows = allDisplayed.filter((s) =>
                        selectedOverviewSkus.includes(s.sku)
                      );
                      const pickedProfit = pickedRows.reduce(
                        (acc, s) =>
                          acc + (isExecuted ? s.monthlyProfitProjected : s.monthlyProfitBaseline),
                        0
                      );
                      const pickedEscrow = isExecuted
                        ? 0
                        : pickedRows.reduce((acc, s) => acc + s.escrowDiscrepancy, 0);
                      return (
                        <div className="px-5 py-2.5 bg-bg-subtle/70 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-text-secondary">
                            <span className="font-semibold text-text-primary">
                              {pickedRows.length} produk dipilih
                            </span>
                            <span>
                              Total Laba:{" "}
                              <strong
                                className={
                                  pickedProfit < 0
                                    ? "text-status-pink-text"
                                    : "text-status-mint-text"
                                }
                              >
                                {pickedProfit >= 0 ? "+" : ""}
                                {formatRupiah(pickedProfit)}/bln
                              </strong>
                            </span>
                            <span>
                              Escrow:{" "}
                              <strong className="text-text-primary">
                                {formatRupiah(pickedEscrow)}
                              </strong>
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedOverviewSkus([])}
                            className="text-[11px] font-medium text-text-muted hover:text-text-primary cursor-pointer"
                          >
                            Batal pilih
                          </button>
                        </div>
                      );
                    })()}

                    {/* Finora Footer Pagination Strip */}
                    <div className="px-5 py-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted">
                      <span className="tabular-nums">
                        Menampilkan{" "}
                        <strong className="font-medium text-text-primary">
                          {overviewRows.length > 0
                            ? `${pageStartIdx + 1}–${Math.min(
                                pageStartIdx + PAGE_SIZE,
                                overviewRows.length
                              )}`
                            : "0"}
                        </strong>{" "}
                        dari {overviewRows.length} produk
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveNav("sku")}
                          className="text-xs font-medium text-accent-primary-text hover:underline inline-flex items-center gap-1 mr-2 cursor-pointer"
                        >
                          <span>Rincian Lengkap</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => setOverviewPage((p) => Math.max(1, p - 1))}
                          aria-label="Halaman sebelumnya"
                          className="w-7 h-7 rounded-[7px] border border-border-subtle bg-white hover:bg-bg-subtle disabled:opacity-45 disabled:cursor-not-allowed text-text-secondary flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                          <button
                            key={pg}
                            type="button"
                            onClick={() => setOverviewPage(pg)}
                            aria-label={`Halaman ${pg}`}
                            className={`w-7 h-7 rounded-[7px] text-xs font-semibold flex items-center justify-center tabular-nums cursor-pointer transition-colors ${
                              pg === safePage
                                ? "bg-[#111814] text-[#FFFFFF] dark:bg-[#F4F5F2] dark:text-[#111814]"
                                : "border border-border-subtle bg-white hover:bg-bg-subtle text-text-secondary"
                            }`}
                          >
                            {pg}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => setOverviewPage((p) => Math.min(totalPages, p + 1))}
                          aria-label="Halaman berikutnya"
                          className="w-7 h-7 rounded-[7px] border border-border-subtle bg-white hover:bg-bg-subtle disabled:opacity-45 disabled:cursor-not-allowed text-text-secondary flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </section>
                );
              })()}
              </StaggerSection>

              {resumeFinalText && (
                <section className="bg-white rounded-[14px] border border-border-subtle p-5 space-y-2.5 anim-card-in">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-bold text-text-primary">
                      Ringkasan Keputusan Audit
                    </h2>
                    <button
                      type="button"
                      onClick={() => setResumeFinalText(null)}
                      className="text-[11px] font-medium text-text-muted hover:text-text-primary cursor-pointer"
                    >
                      Sembunyikan
                    </button>
                  </div>
                  <div className="rounded-[12px] bg-bg-canvas border border-border-subtle px-4 py-3">
                    <AgentMarkdown content={resumeFinalText} />
                  </div>
                </section>
              )}
            </OpticalView>
          )}

          {/* RINCIAN SKU TAB */}
          {activeNav === "sku" && (
            <OpticalView key="tab-sku" className="space-y-5">
              <SkuCardsSection
                displayedSkus={summary.displayedSkus}
                filteredSkus={filteredSkus}
                tableFilter={tableFilter}
                isExecuted={isExecuted}
                onChangeFilter={setTableFilter}
                onInspectSku={(skuCode) => setDetailSkuCode(skuCode)}
                onOpenHitl={traceReadyForHitl ? openHitlModal : handleRunAudit}
              />

              {/* Supercharged Full Product & Margin Ledger on Produk Tab */}
              {(() => {
                const allDisplayed = summary.displayedSkus;
                const countRugi = allDisplayed.filter((s) => !isExecuted && s.status === "RUGI").length;
                const countTipis = allDisplayed.filter((s) => !isExecuted && s.status === "KRITIS").length;
                const countSehat = allDisplayed.filter((s) => isExecuted || s.status === "SEHAT").length;
                const countEscrow = allDisplayed.filter((s) => !isExecuted && s.escrowDiscrepancy > 0).length;
                const totalMonthlyOrders = allDisplayed.reduce((acc, s) => acc + s.monthlyOrders, 0);

                const q = overviewSearch.trim().toLowerCase();
                const fullRows = allDisplayed
                  .filter((s) => {
                    if (overviewFilter === "RUGI") return !isExecuted && s.status === "RUGI";
                    if (overviewFilter === "KRITIS") return !isExecuted && s.status === "KRITIS";
                    if (overviewFilter === "SEHAT") return isExecuted || s.status === "SEHAT";
                    if (overviewFilter === "escrow") return !isExecuted && s.escrowDiscrepancy > 0;
                    return true;
                  })
                  .filter((s) => {
                    if (skuChannelFilter === "all") return true;
                    return s.channel === skuChannelFilter;
                  })
                  .filter((s) => {
                    if (!q) return true;
                    return (
                      s.sku.toLowerCase().includes(q) ||
                      s.name.toLowerCase().includes(q) ||
                      s.channel.toLowerCase().includes(q) ||
                      s.auditActionLabel.toLowerCase().includes(q)
                    );
                  })
                  .slice()
                  .sort((a, b) => {
                    if (skuSortBy === "sku") {
                      return skuSortDir === "asc"
                        ? a.sku.localeCompare(b.sku)
                        : b.sku.localeCompare(a.sku);
                    }
                    if (skuSortBy === "takeRate") {
                      return skuSortDir === "asc"
                        ? a.effectiveTakeRatePct - b.effectiveTakeRatePct
                        : b.effectiveTakeRatePct - a.effectiveTakeRatePct;
                    }
                    const profA = isExecuted ? a.monthlyProfitProjected : a.monthlyProfitBaseline;
                    const profB = isExecuted ? b.monthlyProfitProjected : b.monthlyProfitBaseline;
                    return skuSortDir === "asc" ? profA - profB : profB - profA;
                  });

                const PAGE_SIZE = 8;
                const totalPages = Math.max(1, Math.ceil(fullRows.length / PAGE_SIZE));
                const safePage = Math.min(skuPage, totalPages);
                const pageStartIdx = (safePage - 1) * PAGE_SIZE;
                const pagedFullRows = fullRows.slice(pageStartIdx, pageStartIdx + PAGE_SIZE);

                const allPageSelected =
                  pagedFullRows.length > 0 &&
                  pagedFullRows.every((r) => selectedOverviewSkus.includes(r.sku));

                const toggleSelectAllSkuPage = () => {
                  if (allPageSelected) {
                    setSelectedOverviewSkus([]);
                  } else {
                    setSelectedOverviewSkus(pagedFullRows.map((r) => r.sku));
                  }
                };

                const toggleSelectSkuRow = (skuCode: string) => {
                  setSelectedOverviewSkus((prev) =>
                    prev.includes(skuCode)
                      ? prev.filter((id) => id !== skuCode)
                      : [...prev, skuCode]
                  );
                };

                const handleExportFullCsv = () => {
                  const headers = [
                    "sku_code",
                    "product_name",
                    "channel",
                    "price_idr",
                    "hpp_idr",
                    "monthly_orders",
                    "return_rate_pct",
                    "take_rate_pct",
                    "monthly_profit_idr",
                    "escrow_idr",
                    "status",
                    "recommendation",
                  ];
                  const csvRows = fullRows.map((s) =>
                    [
                      s.sku,
                      `"${s.name.replace(/"/g, '""')}"`,
                      s.channel,
                      s.price,
                      s.hpp,
                      s.monthlyOrders,
                      Number((s.returnRate * 100).toFixed(1)),
                      s.effectiveTakeRatePct,
                      isExecuted ? s.monthlyProfitProjected : s.monthlyProfitBaseline,
                      isExecuted ? 0 : s.escrowDiscrepancy,
                      isExecuted ? "SEHAT" : s.status,
                      `"${s.auditActionLabel.replace(/"/g, '""')}"`,
                    ].join(",")
                  );
                  const blob = new Blob(["\uFEFF" + [headers.join(","), ...csvRows].join("\n")], {
                    type: "text/csv;charset=utf-8;",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `Daftar_Lengkap_Produk_${profile.storeName.replace(/\s+/g, "_")}.csv`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  toast.success("Daftar lengkap produk diekspor ke CSV");
                };

                const handleBulkDeleteSelected = () => {
                  if (selectedOverviewSkus.length === 0) return;
                  if (selectedOverviewSkus.length >= skus.length) {
                    toast.error("Minimal sisakan 1 produk di daftar audit.");
                    return;
                  }
                  const removeCount = selectedOverviewSkus.length;
                  setSkus((prev) => prev.filter((s) => !selectedOverviewSkus.includes(s.sku)));
                  setSelectedOverviewSkus([]);
                  toast.info(`${removeCount} produk dihapus dari daftar`);
                };

                const skuFilterTabs: Array<{
                  key: "all" | "RUGI" | "KRITIS" | "SEHAT" | "escrow";
                  label: string;
                  count: number;
                }> = [
                  { key: "all", label: "Semua", count: allDisplayed.length },
                  { key: "RUGI", label: "Rugi", count: countRugi },
                  { key: "KRITIS", label: "Margin Tipis", count: countTipis },
                  { key: "SEHAT", label: "Sehat", count: countSehat },
                  { key: "escrow", label: "Ada Escrow", count: countEscrow },
                ];

                return (
                  <div className="space-y-4">
                    {/* 4-KPI Summary Strip for Produk Page */}
                    <div
                      data-tour="tour-sku-kpi"
                      className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums"
                    >
                      <div className="bg-white rounded-[14px] border border-border-subtle p-4">
                        <div className="text-[11px] font-medium text-text-muted">Total Produk</div>
                        <div className="text-xl font-bold text-text-primary mt-1">
                          {allDisplayed.length} SKU
                        </div>
                        <div className="text-[11px] text-text-secondary mt-0.5">
                          {totalMonthlyOrders} paket terjual ({periodMeta.days} hr)
                        </div>
                      </div>
                      <div className="bg-white rounded-[14px] border border-border-subtle p-4">
                        <div className="text-[11px] font-medium text-text-muted">
                          Perlu Perbaikan
                        </div>
                        <div
                          className={`text-xl font-bold mt-1 ${
                            countRugi + countTipis > 0
                              ? "text-status-pink-text"
                              : "text-status-mint-text"
                          }`}
                        >
                          {countRugi + countTipis} Produk
                        </div>
                        <div className="text-[11px] text-text-secondary mt-0.5">
                          {countRugi} rugi, {countTipis} margin tipis
                        </div>
                      </div>
                      <div className="bg-white rounded-[14px] border border-border-subtle p-4">
                        <div className="text-[11px] font-medium text-text-muted">
                          Total {periodMeta.tableProfitCol}
                        </div>
                        <div className="text-xl font-bold text-status-mint-text mt-1">
                          {formatCompactJuta(
                            isExecuted ? summary.optimalProfit : summary.baselineProfit
                          )}
                        </div>
                        <div className="text-[11px] text-text-secondary mt-0.5">
                          {isExecuted ? "Setelah optimasi" : "Kondisi saat ini"}
                        </div>
                      </div>
                      <div className="bg-white rounded-[14px] border border-border-subtle p-4">
                        <div className="text-[11px] font-medium text-text-muted">
                          Selisih Escrow
                        </div>
                        <div className="text-xl font-bold text-text-primary mt-1">
                          {formatRupiah(isExecuted ? 0 : summary.totalEscrow)}
                        </div>
                        <div className="text-[11px] text-text-secondary mt-0.5">
                          {isExecuted ? "Klaim sudah diajukan" : `${countEscrow} produk bisa diklaim`}
                        </div>
                      </div>
                    </div>

                    {/* Full-Featured Finora Product Ledger */}
                    <section
                      data-tour="tour-sku-table"
                      className="bg-white rounded-[14px] border border-border-subtle overflow-hidden"
                    >
                      {/* Header Toolbar */}
                      <div
                        data-tour="tour-sku-toolbar"
                        className="px-5 pt-4 pb-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-[7px] bg-bg-subtle border border-border-subtle text-text-secondary flex items-center justify-center shrink-0">
                            <List className="w-3.5 h-3.5" />
                          </span>
                          <div>
                            <h2 className="text-[15px] font-semibold text-text-primary tracking-[-0.02em] leading-tight">
                              Daftar Lengkap Produk &amp; Laba
                            </h2>
                            <p className="text-xs text-text-muted mt-0.5">
                              Kelola harga, HPP, potongan, retur COD, escrow, dan saran aksi tiap
                              barang
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                          <div className="relative flex-1 sm:w-52">
                            <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              value={overviewSearch}
                              onChange={(e) => {
                                setOverviewSearch(e.target.value);
                                setSkuPage(1);
                              }}
                              placeholder="Cari produk, SKU, saran..."
                              aria-label="Cari produk, SKU, atau saran"
                              className="w-full h-9 rounded-[9px] border border-border-subtle bg-white pl-8 pr-7 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none transition-colors"
                            />
                            {overviewSearch && (
                              <button
                                type="button"
                                onClick={() => {
                                  setOverviewSearch("");
                                  setSkuPage(1);
                                }}
                                aria-label="Hapus pencarian"
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <select
                            aria-label="Filter kanal marketplace"
                            value={skuChannelFilter}
                            onChange={(e) => {
                              setSkuChannelFilter(
                                e.target.value as "all" | "Shopee" | "Tokopedia" | "TikTok Shop"
                              );
                              setSkuPage(1);
                            }}
                            className="h-9 px-3 rounded-[9px] border border-border-subtle bg-white text-xs font-medium text-text-primary focus:border-accent-primary focus:outline-none cursor-pointer"
                          >
                            <option value="all">Semua Kanal</option>
                            <option value="Shopee">Shopee</option>
                            <option value="Tokopedia">Tokopedia</option>
                            <option value="TikTok Shop">TikTok Shop</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => {
                              setAddProductTab("manual");
                              setShowAddProductModal(true);
                            }}
                            className="h-9 px-3.5 rounded-[9px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer shrink-0"
                          >
                            <span>Tambah Produk</span>
                            <Plus className="w-3.5 h-3.5" />
                          </button>

                          <div className="relative shrink-0">
                            <button
                              type="button"
                              onClick={() => setSkuMenuOpen((v) => !v)}
                              aria-expanded={skuMenuOpen}
                              aria-haspopup="menu"
                              title="Opsi daftar produk"
                              aria-label="Opsi daftar produk"
                              className="w-9 h-9 rounded-[9px] border border-border-subtle bg-white hover:bg-bg-subtle text-text-secondary flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {skuMenuOpen && (
                              <div
                                role="menu"
                                className="absolute right-0 mt-1.5 w-52 rounded-[10px] border border-border-subtle bg-bg-surface shadow-[0_12px_30px_-8px_rgba(0,0,0,0.22)] py-1 z-30 text-xs anim-dropdown-in"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setSkuMenuOpen(false);
                                    handleExportFullCsv();
                                  }}
                                  className="w-full text-left px-3 py-2 text-text-primary hover:bg-bg-subtle transition-colors cursor-pointer"
                                >
                                  Ekspor Lengkap ke CSV
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setSkuMenuOpen(false);
                                    setAddProductTab("csv");
                                    setShowAddProductModal(true);
                                  }}
                                  className="w-full text-left px-3 py-2 text-text-primary hover:bg-bg-subtle transition-colors cursor-pointer"
                                >
                                  Impor File CSV Baru
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setSkuMenuOpen(false);
                                    setOverviewFilter("all");
                                    setSkuChannelFilter("all");
                                    setOverviewSearch("");
                                    setSkuSortBy("profit");
                                    setSkuSortDir("asc");
                                    setSkuPage(1);
                                    setSelectedOverviewSkus([]);
                                    toast.info("Filter & urutan produk direset");
                                  }}
                                  className="w-full text-left px-3 py-2 text-text-secondary hover:bg-bg-subtle transition-colors cursor-pointer"
                                >
                                  Reset Filter &amp; Urutan
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Filter Pill Bar */}
                      <div className="px-5 pb-3.5 flex items-center gap-2 overflow-x-auto">
                        {skuFilterTabs.map((tab) => {
                          const active = overviewFilter === tab.key;
                          return (
                            <button
                              key={tab.key}
                              type="button"
                              onClick={() => {
                                setOverviewFilter(tab.key);
                                setSkuPage(1);
                              }}
                              className={`h-8 px-3 rounded-full text-xs inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                                active
                                  ? "bg-[#111814] text-[#FFFFFF] dark:bg-[#F5F6F5] dark:text-[#0A0B0A] font-semibold"
                                  : "bg-bg-subtle/75 hover:bg-bg-subtle text-text-secondary font-medium"
                              }`}
                            >
                              <span>{tab.label}</span>
                              <span
                                className={`font-data text-[10.5px] px-1.5 py-0.5 rounded-full leading-none tabular-nums ${
                                  active
                                    ? "bg-[#15803D]/35 text-[#4ADE80] dark:bg-[#0E5338]/15 dark:text-[#0E5338]"
                                    : "bg-white border border-border-subtle text-text-muted"
                                }`}
                              >
                                {tab.count}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Full Data Table */}
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[960px] text-left text-xs tabular-nums">
                          <thead>
                            <tr className="bg-bg-canvas/75 border-y border-border-subtle text-[11.5px] font-medium text-text-muted">
                              <th className="pl-5 pr-2 py-2.5 w-10">
                                <button
                                  type="button"
                                  onClick={toggleSelectAllSkuPage}
                                  aria-label="Pilih semua produk"
                                  className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors cursor-pointer ${
                                    allPageSelected
                                      ? "bg-accent-primary border-accent-primary text-white"
                                      : "bg-white border-border-strong hover:border-accent-primary"
                                  }`}
                                >
                                  {allPageSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                                </button>
                              </th>
                              <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (skuSortBy === "sku") {
                                      setSkuSortDir((d) => (d === "asc" ? "desc" : "asc"));
                                    } else {
                                      setSkuSortBy("sku");
                                      setSkuSortDir("asc");
                                    }
                                  }}
                                  className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                    skuSortBy === "sku"
                                      ? "font-semibold text-text-primary"
                                      : "text-text-muted hover:text-text-primary"
                                  }`}
                                >
                                  <span>Kode SKU</span>
                                  <ArrowUpDown className="w-3 h-3" />
                                </button>
                              </th>
                              <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                                Produk &amp; HPP
                              </th>
                              <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                                Marketplace
                              </th>
                              <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (skuSortBy === "takeRate") {
                                      setSkuSortDir((d) => (d === "asc" ? "desc" : "asc"));
                                    } else {
                                      setSkuSortBy("takeRate");
                                      setSkuSortDir("desc");
                                    }
                                  }}
                                  className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                    skuSortBy === "takeRate"
                                      ? "font-semibold text-text-primary"
                                      : "text-text-muted hover:text-text-primary"
                                  }`}
                                >
                                  <span>Potongan &amp; Retur</span>
                                  <ArrowUpDown className="w-3 h-3" />
                                </button>
                              </th>
                              <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (skuSortBy === "profit") {
                                      setSkuSortDir((d) => (d === "asc" ? "desc" : "asc"));
                                    } else {
                                      setSkuSortBy("profit");
                                      setSkuSortDir("asc");
                                    }
                                  }}
                                  className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                    skuSortBy === "profit"
                                      ? "font-semibold text-text-primary"
                                      : "text-text-muted hover:text-text-primary"
                                  }`}
                                >
                                  <span>{periodMeta.tableProfitCol}</span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 transition-transform ${
                                      skuSortBy === "profit" && skuSortDir === "desc"
                                        ? "rotate-180"
                                        : ""
                                    }`}
                                  />
                                </button>
                              </th>
                              <th className="px-3 py-2.5 font-medium whitespace-nowrap">Escrow</th>
                              <th className="px-3 py-2.5 font-medium whitespace-nowrap">
                                Saran Aksi
                              </th>
                              <th className="pl-3 pr-5 py-2.5 font-medium whitespace-nowrap text-right">
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border-subtle">
                            {pagedFullRows.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={9}
                                  className="px-5 py-8 text-center text-xs text-text-muted"
                                >
                                  Tidak ada produk yang cocok dengan filter atau pencarian ini.
                                </td>
                              </tr>
                            ) : (
                              pagedFullRows.map((sku) => {
                                const selected = selectedOverviewSkus.includes(sku.sku);
                                const profitVal = isExecuted
                                  ? sku.monthlyProfitProjected
                                  : sku.monthlyProfitBaseline;
                                const isRugi = !isExecuted && sku.status === "RUGI";
                                const isTipis = !isExecuted && sku.status === "KRITIS";
                                const returnPct = (sku.returnRate * 100).toFixed(1).replace(".", ",");

                                return (
                                  <tr
                                    key={sku.sku}
                                    className={`transition-colors ${
                                      selected
                                        ? "bg-[#E8F7EE]/55 dark:bg-[#0E5338]/20"
                                        : "bg-white hover:bg-bg-canvas/55"
                                    }`}
                                  >
                                    <td className="pl-5 pr-2 py-3.5">
                                      <button
                                        type="button"
                                        onClick={() => toggleSelectSkuRow(sku.sku)}
                                        aria-label={`Pilih ${sku.sku}`}
                                        className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors cursor-pointer ${
                                          selected
                                            ? "bg-accent-primary border-accent-primary text-white"
                                            : "bg-white border-border-strong hover:border-accent-primary"
                                        }`}
                                      >
                                        {selected && <Check className="w-3 h-3 stroke-[2.5]" />}
                                      </button>
                                    </td>
                                    <td className="px-3 py-3.5 whitespace-nowrap">
                                      <span className="font-data text-xs font-medium text-text-primary">
                                        #{sku.sku}
                                      </span>
                                    </td>
                                    <td className="px-3 py-3.5">
                                      <button
                                        type="button"
                                        onClick={() => setDetailSkuCode(sku.sku)}
                                        className="text-left group cursor-pointer"
                                      >
                                        <div className="font-medium text-text-primary group-hover:text-accent-primary-text transition-colors truncate max-w-[195px]">
                                          {sku.name}
                                        </div>
                                        <div className="text-[11px] text-text-muted">
                                          Jual {formatRupiah(sku.price)} · HPP{" "}
                                          {formatRupiah(sku.hpp)} · {sku.monthlyOrders} pcs
                                        </div>
                                      </button>
                                    </td>
                                    <td className="px-3 py-3.5 whitespace-nowrap">
                                      <span className="inline-flex items-center gap-2 text-text-primary font-medium">
                                        <MarketplaceLogo channel={sku.channel} size="md" />
                                        <span>{sku.channel}</span>
                                      </span>
                                    </td>
                                    <td className="px-3 py-3.5 whitespace-nowrap">
                                      <div className="font-medium text-text-primary">
                                        {sku.effectiveTakeRatePct.toFixed(1).replace(".", ",")}%
                                      </div>
                                      <div className="text-[11px] text-text-muted">
                                        Retur {returnPct}%
                                      </div>
                                    </td>
                                    <td
                                      className={`px-3 py-3.5 whitespace-nowrap font-semibold ${
                                        isRugi
                                          ? "text-status-pink-text"
                                          : isTipis
                                            ? "text-text-primary"
                                            : "text-status-mint-text"
                                      }`}
                                    >
                                      {profitVal >= 0 ? "+" : ""}
                                      {formatRupiah(profitVal)}
                                    </td>
                                    <td className="px-3 py-3.5 whitespace-nowrap text-text-secondary">
                                      {sku.escrowDiscrepancy > 0 && !isExecuted
                                        ? formatRupiah(sku.escrowDiscrepancy)
                                        : "Rp0"}
                                    </td>
                                    <td className="px-3 py-3.5 max-w-[210px]">
                                      <div className="text-[11.5px] text-text-secondary truncate" title={sku.auditActionLabel}>
                                        {sku.auditActionLabel}
                                      </div>
                                    </td>
                                    <td className="pl-3 pr-5 py-3.5 whitespace-nowrap text-right">
                                      <div className="inline-flex items-center justify-end gap-2">
                                        <span
                                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                            isRugi
                                              ? "bg-status-pink-bg text-status-pink-text"
                                              : isTipis
                                                ? "bg-status-amber-bg text-status-amber-text"
                                                : "bg-status-mint-bg text-status-mint-text"
                                          }`}
                                        >
                                          {isRugi
                                            ? "Rugi"
                                            : isTipis
                                              ? "Margin Tipis"
                                              : "Sehat"}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => setDetailSkuCode(sku.sku)}
                                          title={`Lihat rincian ${sku.name}`}
                                          aria-label={`Lihat rincian ${sku.name}`}
                                          className="w-7 h-7 rounded-[7px] hover:bg-bg-subtle text-text-muted hover:text-text-primary inline-flex items-center justify-center transition-colors cursor-pointer"
                                        >
                                          <MoreHorizontal className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Selection Summary + Bulk Delete Bar */}
                      {selectedOverviewSkus.length > 0 && (() => {
                        const pickedRows = allDisplayed.filter((s) =>
                          selectedOverviewSkus.includes(s.sku)
                        );
                        const pickedProfit = pickedRows.reduce(
                          (acc, s) =>
                            acc +
                            (isExecuted ? s.monthlyProfitProjected : s.monthlyProfitBaseline),
                          0
                        );
                        const pickedEscrow = isExecuted
                          ? 0
                          : pickedRows.reduce((acc, s) => acc + s.escrowDiscrepancy, 0);
                        return (
                          <div className="px-5 py-2.5 bg-bg-subtle/70 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-text-secondary">
                              <span className="font-semibold text-text-primary">
                                {pickedRows.length} produk dipilih
                              </span>
                              <span>
                                Total Laba:{" "}
                                <strong
                                  className={
                                    pickedProfit < 0
                                      ? "text-status-pink-text"
                                      : "text-status-mint-text"
                                  }
                                >
                                  {pickedProfit >= 0 ? "+" : ""}
                                  {formatRupiah(pickedProfit)}/bln
                                </strong>
                              </span>
                              <span>
                                Escrow:{" "}
                                <strong className="text-text-primary">
                                  {formatRupiah(pickedEscrow)}
                                </strong>
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={handleBulkDeleteSelected}
                                className="text-[11px] font-semibold text-status-pink-text hover:underline cursor-pointer"
                              >
                                Hapus terpilih
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedOverviewSkus([])}
                                className="text-[11px] font-medium text-text-muted hover:text-text-primary cursor-pointer"
                              >
                                Batal pilih
                              </button>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Pagination Footer */}
                      <div className="px-5 py-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted">
                        <span className="tabular-nums">
                          Menampilkan{" "}
                          <strong className="font-medium text-text-primary">
                            {fullRows.length > 0
                              ? `${pageStartIdx + 1}–${Math.min(
                                  pageStartIdx + PAGE_SIZE,
                                  fullRows.length
                                )}`
                              : "0"}
                          </strong>{" "}
                          dari {fullRows.length} produk
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setSkuPage((p) => Math.max(1, p - 1))}
                            aria-label="Halaman sebelumnya"
                            className="w-7 h-7 rounded-[7px] border border-border-subtle bg-white hover:bg-bg-subtle disabled:opacity-45 disabled:cursor-not-allowed text-text-secondary flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                            <button
                              key={pg}
                              type="button"
                              onClick={() => setSkuPage(pg)}
                              aria-label={`Halaman ${pg}`}
                              className={`w-7 h-7 rounded-[7px] text-xs font-semibold flex items-center justify-center tabular-nums cursor-pointer transition-colors ${
                                pg === safePage
                                  ? "bg-[#111814] text-[#FFFFFF] dark:bg-[#F4F5F2] dark:text-[#111814]"
                                  : "border border-border-subtle bg-white hover:bg-bg-subtle text-text-secondary"
                              }`}
                            >
                              {pg}
                            </button>
                          ))}
                          <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setSkuPage((p) => Math.min(totalPages, p + 1))}
                            aria-label="Halaman berikutnya"
                            className="w-7 h-7 rounded-[7px] border border-border-subtle bg-white hover:bg-bg-subtle disabled:opacity-45 disabled:cursor-not-allowed text-text-secondary flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </section>
                  </div>
                );
              })()}
            </OpticalView>
          )}

          {/* HEMAT PAJAK & DISKON ADMIN TAB */}
          {activeNav === "tax" && (
            <OpticalView key="tab-tax" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <MaterializeCard
                index={0}
                hoverLift={false}
                className="lg:col-span-7 bg-white rounded-[14px] border border-border-subtle p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 max-w-[440px]">
                    <div className="flex items-center gap-2 text-[11px] font-medium text-text-muted">
                      <span>PMK 37/2025</span>
                      <span>·</span>
                      <span
                        className={
                          isBadan
                            ? "text-status-amber-text"
                            : isTaxExempt
                              ? "text-text-secondary"
                              : "text-status-pink-text"
                        }
                      >
                        {isBadan
                          ? "Badan Usaha (CV/PT) · Kena 0,5%"
                          : isTaxExempt
                            ? "Memenuhi syarat bebas pajak 0,5%"
                            : "Omzet melewati Rp500 Jt · Kena 0,5%"}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-text-primary tracking-[-0.02em]">
                      Surat Bebas Potongan Pajak 0,5%
                    </h2>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      {isBadan
                        ? "Usaha berbentuk CV/PT tetap dipotong pajak 0,5% oleh marketplace, namun Anda tetap bisa mengajukan diskon admin 50% di sebelah kanan."
                        : isTaxExempt
                          ? "Karena total penjualan tahun ini masih di bawah Rp500 Juta, Anda berhak tidak dipotong pajak 0,5%. Unduh surat ini lalu unggah ke Shopee, Tokopedia, atau TikTok Shop."
                          : "Total penjualan tahun ini sudah melewati Rp500 Juta. Perbarui surat pernyataan ke marketplace paling lambat akhir bulan."}
                    </p>
                  </div>

                  {isExecuted ? (
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      className="h-9 px-3.5 rounded-[9px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh Surat PDF</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isRunningAudit}
                      onClick={traceReadyForHitl ? openHitlModal : handleRunAudit}
                      className="h-9 px-3.5 rounded-[9px] bg-bg-surface hover:bg-bg-subtle text-text-primary border border-border-strong text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5 text-text-muted" />
                      <span>
                        {traceReadyForHitl
                          ? "Setujui Audit untuk Buka PDF"
                          : isRunningAudit
                            ? "Mengaudit..."
                            : "Jalankan Audit untuk Buka PDF"}
                      </span>
                    </button>
                  )}
                </div>

                {/* 3 Crisp Metric Columns separated by subtle hairlines */}
                <div
                  data-tour="tour-tax-limit"
                  className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-border-subtle tabular-nums"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-text-muted">Total Penjualan Tahun Ini</span>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftProfile({ ...profile, ytdRevenue2026: summary.ytdRevenue });
                          setShowProfileModal(true);
                        }}
                        className="text-[11px] font-medium text-accent-primary-text hover:underline cursor-pointer"
                      >
                        Ubah
                      </button>
                    </div>
                    <div className="text-base font-semibold text-text-primary mt-1">
                      <RollingRupiah value={summary.ytdRevenue} delayMs={180} />
                    </div>
                    <div className="text-[11px] text-text-secondary mt-0.5">
                      {isBadan
                        ? "CV/PT tanpa batas Rp500 Jt"
                        : remainingTaxFree > 0
                          ? `Sisa batas ${formatRupiah(remainingTaxFree)}`
                          : `Melebihi +${formatRupiah(summary.ytdRevenue - 500_000_000)}`}
                    </div>
                    <div className="text-[11px] text-text-muted mt-1 leading-snug">
                      {summary.ytdProvenanceLabel}
                    </div>
                  </div>

                  <div className="sm:border-l sm:border-border-subtle sm:pl-4">
                    <div className="text-[11px] text-text-muted">
                      Hemat Pajak ({periodMeta.isFullCalendarMonth ? "Bulanan" : `${periodMeta.days} hr`})
                    </div>
                    <div className="text-base font-semibold text-text-primary mt-1">
                      <RollingRupiah value={summary.pmkSaving} delayMs={260} />
                    </div>
                    <div className="text-[11px] text-text-secondary mt-0.5">
                      {isBadan
                        ? "Dipotong pajak 0,5% final"
                        : isTaxExempt
                          ? "Bebas potongan 0,5%"
                          : "Kena potongan 0,5%"}
                    </div>
                  </div>

                  <div className="sm:border-l sm:border-border-subtle sm:pl-4">
                    <div className="text-[11px] text-text-muted">
                      Pajak Retur ({totalReturnedOrders} Paket)
                    </div>
                    <div className="text-base font-semibold text-text-primary mt-1">
                      <RollingRupiah value={-summary.returCredit} delayMs={340} />
                    </div>
                    <div className="text-[11px] text-text-secondary mt-0.5">
                      Dikurangkan bulan depan
                    </div>
                  </div>
                </div>

                {/* Single Flat Editorial Document Preview (No Nested Boxes) */}
                <div data-tour="tour-tax-pdf" className="space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-text-primary">
                      Pratinjau Isi Surat Pernyataan
                    </span>
                    <span className="text-[11px] text-text-muted">
                      Format resmi A4 · Siap cetak
                    </span>
                  </div>

                  <div className="rounded-[10px] border border-border-subtle bg-bg-canvas/50 px-4 py-3 divide-y divide-border-subtle text-[12px]">
                    <div className="py-2 flex flex-wrap justify-between gap-2">
                      <span className="text-text-muted">Nama Pemilik</span>
                      <span className="font-medium text-text-primary">{profile.ownerName}</span>
                    </div>
                    <div className="py-2 flex flex-wrap justify-between gap-2">
                      <span className="text-text-muted">NIK / NPWP (16 Digit)</span>
                      <span className="font-data text-text-primary">{profile.nikNpwp16}</span>
                    </div>
                    <div className="py-2 flex flex-wrap justify-between gap-2">
                      <span className="text-text-muted">Alamat</span>
                      <span className="text-text-primary text-right max-w-[320px]">
                        {profile.address}
                      </span>
                    </div>
                    <div className="py-2 flex flex-wrap justify-between gap-2">
                      <span className="text-text-muted">Status Omzet</span>
                      <span className="font-medium text-text-primary">
                        {isBadan
                          ? "WP Badan (tidak berlaku batas Rp500 Jt)"
                          : isTaxExempt
                            ? "Sampai dengan Rp500.000.000"
                            : "Melebihi Rp500.000.000"}
                      </span>
                    </div>
                    <div className="pt-2.5 pb-1 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-[11px] text-text-muted">
                        {shortCity},{" "}
                        <time suppressHydrationWarning>
                          {new Intl.DateTimeFormat("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            timeZone: "Asia/Jakarta",
                          }).format(new Date())}
                        </time>{" "}
                        · {profile.ownerName}
                      </div>
                      <span className="text-[11px] text-text-muted border border-dashed border-border-strong rounded-[6px] px-2.5 py-1">
                        Meterai Rp10.000 / e-Meterai
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-text-muted leading-relaxed">
                    Total penjualan dihitung dari gabungan toko online dan offline. Jika omzet
                    melewati Rp500 Jt, perbarui surat paling lambat akhir bulan.
                  </p>
                </div>
              </MaterializeCard>

              <div data-tour="tour-tax-sapa" className="lg:col-span-5 space-y-5">
                <MaterializeCard
                  index={1}
                  className="bg-white rounded-[14px] border border-border-subtle p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-text-primary tracking-[-0.01em]">
                        Diskon 50% Biaya Admin Marketplace
                      </h2>
                      <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                        Program SAPA UMKM untuk memotong separuh biaya admin dasar produk buatan
                        lokal.
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-sm font-semibold text-text-primary">
                        <RollingCompactJuta value={summary.sapaSaving} withPlus delayMs={280} />
                      </div>
                      <div className="text-[11px] text-text-muted">
                        {periodMeta.isFullCalendarMonth ? "per bulan" : `per ${periodMeta.days} hari`}
                      </div>
                    </div>
                  </div>

                  <ul className="divide-y divide-border-subtle border-y border-border-subtle text-xs text-text-secondary">
                    <li className="py-2.5 flex items-center gap-2.5">
                      {profile.hasNib ? (
                        <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      ) : (
                        <X className="w-3.5 h-3.5 text-status-pink-text shrink-0" />
                      )}
                      <span className={profile.hasNib ? "" : "text-status-pink-text font-medium"}>
                        {profile.hasNib
                          ? "Punya izin usaha (NIB) aktif"
                          : "Belum punya izin usaha (NIB) aktif"}
                      </span>
                    </li>
                    <li className="py-2.5 flex items-center gap-2.5">
                      {profile.allProductsLocal ? (
                        <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      ) : (
                        <X className="w-3.5 h-3.5 text-status-pink-text shrink-0" />
                      )}
                      <span
                        className={profile.allProductsLocal ? "" : "text-status-pink-text font-medium"}
                      >
                        {profile.allProductsLocal
                          ? "100% produk buatan lokal Indonesia"
                          : "Belum 100% produk buatan lokal"}
                      </span>
                    </li>
                    <li className="py-2.5 flex items-center gap-2.5">
                      {profile.businessScale !== "MENENGAH" ? (
                        <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      ) : (
                        <X className="w-3.5 h-3.5 text-status-pink-text shrink-0" />
                      )}
                      <span
                        className={
                          profile.businessScale !== "MENENGAH"
                            ? ""
                            : "text-status-pink-text font-medium"
                        }
                      >
                        {profile.businessScale !== "MENENGAH"
                          ? `Termasuk usaha ${profile.businessScale === "MIKRO" ? "Mikro" : "Kecil"} (memenuhi syarat)`
                          : "Usaha Menengah belum masuk kuota Mikro/Kecil"}
                      </span>
                    </li>
                    <li className="py-2.5 flex items-center gap-2.5">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>Memotong 50% biaya admin dasar marketplace</span>
                    </li>
                  </ul>

                  <button
                    type="button"
                    onClick={handleCopySapa}
                    className="w-full h-9 rounded-[9px] border border-border-strong bg-bg-surface hover:bg-bg-subtle text-text-primary text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-text-muted" />
                    <span>
                      {copiedSapa
                        ? `Daftar ${skus.length} Produk Tersalin`
                        : `Salin Daftar ${skus.length} Produk untuk Daftar`}
                    </span>
                  </button>
                </MaterializeCard>

                <MaterializeCard
                  index={2}
                  className="bg-white rounded-[14px] border border-border-subtle p-5 space-y-3"
                >
                  <h3 className="text-sm font-semibold text-text-primary tracking-[-0.01em]">
                    Cara Unggah Surat ke Marketplace
                  </h3>
                  <div className="divide-y divide-border-subtle text-xs">
                    <div className="pb-3 space-y-0.5">
                      <div className="font-medium text-text-primary">1. Shopee Seller Centre</div>
                      <div className="text-text-secondary leading-relaxed">
                        Toko → Profil Toko → Data Diri → Unggah Surat Pernyataan Omzet (validasi
                        ~1×24 jam).
                      </div>
                    </div>
                    <div className="pt-3 space-y-0.5">
                      <div className="font-medium text-text-primary">
                        2. Tokopedia / TikTok Shop Seller Center
                      </div>
                      <div className="text-text-secondary leading-relaxed">
                        Finance/Keuangan → Tax Exemption → Surat Pernyataan Omzet.
                      </div>
                    </div>
                  </div>
                </MaterializeCard>
              </div>
            </OpticalView>
          )}

          {/* AUDIT TRAIL TAB */}
          {activeNav === "audit" && (
            <OpticalView key="tab-audit">
              <AuditTrailSection
                auditLogs={auditLogs}
                onRunAudit={handleRunAudit}
                isRunningAudit={isRunningAudit}
              />
            </OpticalView>
          )}
          </AnimatePresence>
        </main>
        </div>
      </div>

      {/* Mobile Navigation Drawer (< lg) */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <m.div
            key="mobile-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: MOTION_EASE.out }}
            className="fixed inset-0 z-40 lg:hidden bg-[#0F172A]/40 backdrop-blur-[2px] flex"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileDrawerOpen(false);
            }}
          >
            <m.aside
              initial={prefersReduced ? { opacity: 0 } : { x: -270 }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: -270 }}
              transition={prefersReduced ? { duration: 0.12 } : MOTION_SPRING.drawer}
              className="w-[270px] max-w-[85vw] sidebar-surface h-full p-5 flex flex-col justify-between gap-4 shadow-2xl border-r border-border-subtle"
            >
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-[10px] bg-accent-primary text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-[16px] tracking-tight text-text-primary">
                    Netto<span className="text-accent-primary">.</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Tutup menu"
                  className="w-8 h-8 rounded-lg bg-bg-subtle text-text-secondary flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="space-y-1.5" aria-label="Menu mobile">
                {(
                  [
                    { id: "overview", label: "Ringkasan", icon: LayoutGrid },
                    {
                      id: "sku",
                      label: `Produk (${summary.displayedSkus.length})`,
                      icon: Package,
                    },
                    { id: "tax", label: "Hemat Pajak & Admin", icon: Landmark },
                    {
                      id: "audit",
                      label: `Riwayat (${auditLogs.length})`,
                      icon: FileClock,
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveNav(item.id);
                        setMobileDrawerOpen(false);
                      }}
                      className={`w-full h-10 px-3 rounded-[10px] text-[13px] flex items-center gap-2.5 cursor-pointer ${
                        activeNav === item.id
                          ? "bg-bg-sidebar-active text-accent-primary-text font-semibold"
                          : "text-text-secondary hover:bg-bg-subtle font-medium"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-2 border-t border-border-subtle pt-4">
              {signedInEmail ? (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await logoutSession();
                      setSignedInEmail(null);
                      setMobileDrawerOpen(false);
                      toast.info("Anda telah keluar dari akun");
                    } catch {
                      toast.error("Gagal keluar dari sesi");
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg text-xs font-medium text-text-secondary hover:text-status-pink-text flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="truncate">{signedInEmail}</span>
                  <span className="text-[11px] font-semibold shrink-0">Keluar</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="w-full px-3 py-2 rounded-lg text-xs font-medium text-accent-primary-text hover:bg-bg-subtle flex items-center gap-2.5 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Masuk / Daftar Akun</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleResetDemo}
                className="w-full px-3 py-2 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary flex items-center gap-2.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Data Demo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  setScreen("entry");
                }}
                className="w-full px-3 py-2 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary flex items-center gap-2.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Kembali ke Beranda</span>
              </button>
              <details className="pt-1.5 mt-1 border-t border-border-subtle/70">
                <summary className="px-3 py-1 text-[11px] font-medium text-text-muted hover:text-text-secondary cursor-pointer select-none list-none flex items-center justify-between">
                  <span>Opsi Pengujian / Juri</span>
                  <span className="text-[10px]">▾</span>
                </summary>
                <button
                  type="button"
                  onClick={() => {
                    setShow429((v) => !v);
                    setMobileDrawerOpen(false);
                  }}
                  className="mt-1 w-full px-3 py-2 rounded-lg text-xs font-medium text-text-muted hover:text-status-pink-text hover:bg-bg-subtle flex items-center gap-2.5 cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{show429 ? "Tutup Simulasi 429" : "Uji Fallback 429"}</span>
                </button>
              </details>

              <button
                type="button"
                onClick={() => {
                  setDraftProfile({ ...profile });
                  setMobileDrawerOpen(false);
                  setShowProfileModal(true);
                }}
                className="w-full text-left pt-2.5 border-t border-border-subtle flex items-center gap-2.5 min-w-0 hover:opacity-85 transition-opacity cursor-pointer"
              >
                <div className="w-8 h-8 rounded-[8px] bg-bg-sidebar-active text-accent-primary-text font-data font-bold text-xs flex items-center justify-center shrink-0">
                  {storeInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-text-primary truncate">
                    {profile.storeName}
                  </div>
                  <div className="text-[11px] text-text-muted truncate">
                    {summary.isDefaultDemo ? "Mode Demo" : "Toko Saya"} · {shortCity}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-text-muted shrink-0" />
              </button>
            </div>
            </m.aside>
          </m.div>
        )}
      </AnimatePresence>

      {/* In-Place Store Profile Modal (No Redirect Back to Onboarding) */}
      {showProfileModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4 anim-backdrop-in"
          onClick={() => setShowProfileModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Profil dan Legalitas Toko"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] max-h-[90vh] overflow-y-auto bg-bg-surface border border-border-subtle rounded-[16px] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] anim-modal-in"
          >
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-3 sticky top-0 bg-bg-surface z-10">
              <div>
                <h3 className="text-base font-semibold text-text-primary tracking-[-0.01em]">
                  Profil &amp; Legalitas Toko
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Perubahan langsung memperbarui hitungan pajak 0,5% dan diskon admin 50%.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                aria-label="Tutup profil toko"
                className="w-8 h-8 rounded-[8px] hover:bg-bg-subtle text-text-muted hover:text-text-primary flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draftProfile.storeName.trim() || !draftProfile.ownerName.trim()) {
                  toast.error("Nama toko dan nama pemilik tidak boleh kosong.");
                  return;
                }
                setProfile({
                  ...draftProfile,
                  storeName: draftProfile.storeName.trim(),
                  ownerName: draftProfile.ownerName.trim(),
                  city: draftProfile.city.trim() || profile.city,
                });
                setShowProfileModal(false);
                toast.success("Profil toko diperbarui", {
                  description: `Dashboard dan status pajak ${draftProfile.storeName.trim()} disinkronkan.`,
                });
              }}
              className="p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-text-secondary">Nama Toko *</label>
                  <input
                    type="text"
                    required
                    value={draftProfile.storeName}
                    onChange={(e) => setDraftProfile({ ...draftProfile, storeName: e.target.value })}
                    className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary focus:border-accent-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-text-secondary">
                    {draftProfile.taxpayerType === "BADAN"
                      ? "Nama Direktur / Penanggung Jawab *"
                      : "Nama Pemilik (KTP) *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={draftProfile.ownerName}
                    onChange={(e) => setDraftProfile({ ...draftProfile, ownerName: e.target.value })}
                    className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary focus:border-accent-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-text-secondary">
                    {draftProfile.taxpayerType === "BADAN"
                      ? "NPWP Badan (16 / 22 Digit)"
                      : "NIK / NPWP Pribadi (16 Digit)"}
                  </label>
                  <input
                    type="text"
                    value={draftProfile.nikNpwp16}
                    onChange={(e) =>
                      setDraftProfile({
                        ...draftProfile,
                        nikNpwp16: e.target.value
                          .replace(/\D/g, "")
                          .slice(0, draftProfile.taxpayerType === "BADAN" ? 22 : 16),
                      })
                    }
                    className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs font-data text-text-primary focus:border-accent-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-text-secondary">Kota</label>
                  <input
                    type="text"
                    value={draftProfile.city}
                    onChange={(e) => setDraftProfile({ ...draftProfile, city: e.target.value })}
                    className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary focus:border-accent-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-text-secondary">
                    Jenis Usaha
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["OP", "BADAN"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDraftProfile({ ...draftProfile, taxpayerType: t })}
                        className={`h-9 rounded-[9px] text-xs font-semibold border transition-colors cursor-pointer ${
                          draftProfile.taxpayerType === t
                            ? "bg-accent-primary text-white border-accent-primary"
                            : "bg-bg-canvas text-text-secondary border-border-strong hover:text-text-primary"
                        }`}
                      >
                        {t === "OP" ? "Perorangan" : "CV / PT"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-text-secondary">
                    Skala Usaha
                  </label>
                  <select
                    value={draftProfile.businessScale}
                    onChange={(e) =>
                      setDraftProfile({
                        ...draftProfile,
                        businessScale: e.target.value as BusinessScale,
                      })
                    }
                    className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary focus:border-accent-primary focus:outline-none"
                  >
                    <option value="MIKRO">Mikro (≤ Rp2 Miliar/thn)</option>
                    <option value="KECIL">Kecil (Rp2–15 Miliar/thn)</option>
                    <option value="MENENGAH">Menengah (&gt; Rp15 Miliar/thn)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-medium text-text-secondary">
                  Total Penjualan Tahun Ini (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={draftProfile.ytdRevenue2026 ?? 0}
                  onChange={(e) =>
                    setDraftProfile({
                      ...draftProfile,
                      ytdRevenue2026: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs tabular-nums text-text-primary focus:border-accent-primary focus:outline-none"
                />
                <p className="text-[11px] text-text-muted leading-snug">
                  Perkiraan omzet kumulatif Januari–sekarang (gabungan semua marketplace + offline).
                  Jika baru punya data 1 bulan, isi 0 agar Netto otomatis memakai omzet periode aktif.
                </p>
                {(() => {
                  const ytd = draftProfile.ytdRevenue2026 ?? 0;
                  const draftIsBadan = draftProfile.taxpayerType === "BADAN";
                  const draftOver = ytd > 500_000_000;
                  return (
                    <div
                      key={`${draftProfile.taxpayerType}-${draftOver}`}
                      className={`rounded-[10px] border px-3 py-2.5 text-[11.5px] leading-snug anim-panel-switch ${
                        draftIsBadan
                          ? "bg-status-amber-bg/60 border-status-amber-text/25 text-text-primary"
                          : draftOver
                            ? "bg-status-pink-bg/60 border-status-pink-text/25 text-text-primary"
                            : "bg-status-mint-bg/60 border-status-mint-text/25 text-text-primary"
                      }`}
                    >
                      <div
                        className={`font-semibold ${
                          draftIsBadan
                            ? "text-status-amber-text"
                            : draftOver
                              ? "text-status-pink-text"
                              : "text-status-mint-text"
                        }`}
                      >
                        {draftIsBadan
                          ? "CV / PT: Tetap dikenakan potongan pajak 0,5%"
                          : draftOver
                            ? "Omzet melewati Rp500 Jt: Kena potongan pajak 0,5%"
                            : "Perorangan: Bebas potongan pajak 0,5%"}
                      </div>
                      <p className="text-text-secondary mt-0.5 tabular-nums">
                        {draftIsBadan
                          ? "Batas bebas pajak Rp500 Jt hanya berlaku untuk usaha Perorangan. Usaha CV / PT tetap berhak mengajukan Diskon Admin 50% jika memenuhi syarat."
                          : draftOver
                            ? `Total penjualan melebihi batas Rp500 Jt sebesar ${formatRupiah(ytd - 500_000_000)}. Perbarui surat pernyataan ke marketplace.`
                            : `Sisa batas bebas pajak tahun ini ${formatRupiah(Math.max(0, 500_000_000 - ytd))}. Berhak cetak Surat Bebas Pajak A4.`}
                      </p>
                    </div>
                  );
                })()}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setDraftProfile({ ...draftProfile, hasNib: !draftProfile.hasNib })}
                  className={`px-3 py-2.5 rounded-[10px] border text-left flex items-center justify-between text-xs cursor-pointer transition-colors ${
                    draftProfile.hasNib
                      ? "bg-status-mint-bg/50 border-status-mint-text/30 text-text-primary font-medium"
                      : "bg-bg-canvas border-border-subtle text-text-secondary"
                  }`}
                >
                  <span>Punya Izin Usaha (NIB)</span>
                  <span className="text-[11px] font-semibold">
                    {draftProfile.hasNib ? "Aktif" : "Belum"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDraftProfile({
                      ...draftProfile,
                      allProductsLocal: !draftProfile.allProductsLocal,
                    })
                  }
                  className={`px-3 py-2.5 rounded-[10px] border text-left flex items-center justify-between text-xs cursor-pointer transition-colors ${
                    draftProfile.allProductsLocal
                      ? "bg-status-mint-bg/50 border-status-mint-text/30 text-text-primary font-medium"
                      : "bg-bg-canvas border-border-subtle text-text-secondary"
                  }`}
                >
                  <span>100% Produk Lokal</span>
                  <span className="text-[11px] font-semibold">
                    {draftProfile.allProductsLocal ? "Ya" : "Tidak"}
                  </span>
                </button>
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="h-9 px-4 rounded-[9px] bg-bg-subtle hover:bg-border-subtle text-xs font-medium text-text-primary cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-[9px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* In-Place Add Product Modal (No Page Navigation) */}
      {showAddProductModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4 anim-backdrop-in"
          onClick={() => {
            setShowAddProductModal(false);
            setEditingSkuCode(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingSkuCode ? "Edit Data Produk" : "Tambah Produk Baru"}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] bg-bg-surface border border-border-subtle rounded-[16px] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] overflow-hidden anim-modal-in"
          >
            <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-text-primary tracking-[-0.01em]">
                  {editingSkuCode ? `Edit Produk #${editingSkuCode}` : "Tambah Produk ke Daftar Audit"}
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  {editingSkuCode
                    ? "Perubahan harga, modal, atau volume langsung memperbarui hitungan laba."
                    : "Langsung masuk ke tabel & grafik tanpa keluar dari dashboard."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddProductModal(false);
                  setEditingSkuCode(null);
                }}
                aria-label="Tutup modal produk"
                className="w-8 h-8 rounded-[8px] hover:bg-bg-subtle text-text-muted hover:text-text-primary flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher: Manual vs CSV (only when adding new product) */}
            {!editingSkuCode && (
              <div className="px-5 pt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAddProductTab("manual")}
                  className={`h-8 px-3.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                    addProductTab === "manual"
                      ? "bg-[#111814] text-[#FFFFFF] dark:bg-[#F5F6F5] dark:text-[#0A0B0A]"
                      : "bg-bg-subtle text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Input Manual
                </button>
                <button
                  type="button"
                  onClick={() => setAddProductTab("csv")}
                  className={`h-8 px-3.5 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                    addProductTab === "csv"
                      ? "bg-[#111814] text-[#FFFFFF] dark:bg-[#F5F6F5] dark:text-[#0A0B0A]"
                      : "bg-bg-subtle text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Unggah File CSV
                </button>
              </div>
            )}

            {addProductTab === "manual" ? (
              <form onSubmit={handleQuickAddSku} className="p-5 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">
                      Nama Produk *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Mis. Kerudung Voal Premium"
                      value={quickNewSku.name}
                      onChange={(e) => setQuickNewSku({ ...quickNewSku, name: e.target.value })}
                      className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">
                      Kode SKU (Opsional)
                    </label>
                    <input
                      type="text"
                      placeholder={`Otomatis (PRD-${String(skus.length + 1).padStart(2, "0")})`}
                      value={quickNewSku.sku}
                      onChange={(e) => setQuickNewSku({ ...quickNewSku, sku: e.target.value })}
                      className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs font-data text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">
                      Marketplace
                    </label>
                    <select
                      value={quickNewSku.channel}
                      onChange={(e) =>
                        setQuickNewSku({
                          ...quickNewSku,
                          channel: e.target.value as MarketplaceChannel | "Tokopedia",
                        })
                      }
                      className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary focus:border-accent-primary focus:outline-none"
                    >
                      <option value="Shopee">Shopee</option>
                      <option value="Tokopedia">Tokopedia</option>
                      <option value="TikTok Shop">TikTok Shop</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">
                      Harga Jual (Rp) *
                    </label>
                    <input
                      type="number"
                      min={1000}
                      required
                      placeholder="Mis. 89000"
                      value={quickNewSku.price}
                      onChange={(e) => setQuickNewSku({ ...quickNewSku, price: e.target.value })}
                      className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs tabular-nums text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">
                      Modal / HPP per Pcs (Rp) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      placeholder="Mis. 42000"
                      value={quickNewSku.hpp}
                      onChange={(e) => setQuickNewSku({ ...quickNewSku, hpp: e.target.value })}
                      className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs tabular-nums text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-text-secondary">
                      {periodMeta.ordersLabel} *
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      placeholder="Mis. 100"
                      value={quickNewSku.monthlyOrders}
                      onChange={(e) =>
                        setQuickNewSku({ ...quickNewSku, monthlyOrders: e.target.value })
                      }
                      className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs tabular-nums text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
                    />
                    <p className="text-[10.5px] text-text-muted">
                      Periode {periodMeta.shortLabel} ({periodMeta.days} hari)
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-text-secondary">
                    Selisih Escrow (Opsional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="0 (biarkan kosong jika tidak tahu)"
                    value={quickNewSku.escrowDiscrepancy}
                    onChange={(e) =>
                      setQuickNewSku({ ...quickNewSku, escrowDiscrepancy: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-[9px] bg-bg-canvas border border-border-strong text-xs tabular-nums text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none"
                  />
                  <p className="text-[11px] text-text-muted">
                    Isi jika ada selisih pencairan dari Shopee / Tokopedia / TikTok Shop.
                  </p>
                </div>

                <div className="pt-2 border-t border-border-subtle flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddProductModal(false);
                      setEditingSkuCode(null);
                    }}
                    className="h-9 px-4 rounded-[9px] bg-bg-subtle hover:bg-border-subtle text-xs font-medium text-text-primary cursor-pointer transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-[9px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    {editingSkuCode ? "Simpan Perubahan" : "Simpan Produk"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-5 space-y-4">
                <input
                  ref={quickCsvInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleQuickCsvUpload}
                  className="hidden"
                />
                <div className="rounded-[12px] border border-dashed border-border-strong bg-bg-canvas p-6 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-bg-subtle text-text-secondary mx-auto flex items-center justify-center">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-text-primary">
                      Unggah Laporan Penjualan (.csv)
                    </div>
                    <p className="text-[11px] text-text-muted max-w-[360px] mx-auto">
                      Diproses 100% lokal di browser. Daftar produk di dashboard langsung diperbarui
                      dari file CSV Anda.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quickCsvInputRef.current?.click()}
                    className="h-9 px-4 rounded-[9px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Pilih File CSV
                  </button>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddProductModal(false);
                      setScreen("onboarding-2");
                    }}
                    className="text-xs font-medium text-accent-primary-text hover:underline cursor-pointer"
                  >
                    Kelola semua data di halaman Setup →
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddProductModal(false)}
                    className="h-9 px-4 rounded-[9px] bg-bg-subtle hover:bg-border-subtle text-xs font-medium text-text-primary cursor-pointer transition-colors"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Per-Product Detail Modal (triggered by clicking row or ⋯) */}
      {detailSkuCode && (() => {
        const sku = summary.displayedSkus.find((s) => s.sku === detailSkuCode);
        if (!sku) return null;
        const profitVal = isExecuted ? sku.monthlyProfitProjected : sku.monthlyProfitBaseline;
        const isRugi = !isExecuted && sku.status === "RUGI";
        const isTipis = !isExecuted && sku.status === "KRITIS";
        const promoAffTotalPct = Number(
          (sku.dynamicCommPct + sku.promoXtraPct + sku.affiliatePct).toFixed(1)
        );
        const returnPct = Number((sku.returnRate * 100).toFixed(1));
        const marginPct =
          sku.price * sku.monthlyOrders > 0
            ? Number(((profitVal / (sku.price * sku.monthlyOrders)) * 100).toFixed(1))
            : sku.marginPct;

        return (
          <div
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4 anim-backdrop-in"
            onClick={() => setDetailSkuCode(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Rincian Produk ${sku.name}`}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[540px] bg-bg-surface border border-border-subtle rounded-[16px] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] overflow-hidden anim-modal-in"
            >
              {/* Header */}
              <div className="px-5 py-4 border-b border-border-subtle flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-data text-[11px] font-medium text-text-muted">
                      #{sku.sku}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-bg-subtle text-text-secondary">
                      <MarketplaceLogo channel={sku.channel} size="sm" className="!w-4 !h-4 !rounded-[4px]" />
                      <span>{sku.channel}</span>
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        isRugi
                          ? "bg-status-pink-bg text-status-pink-text"
                          : isTipis
                            ? "bg-status-amber-bg text-status-amber-text"
                            : "bg-status-mint-bg text-status-mint-text"
                      }`}
                    >
                      {isRugi ? "Rugi" : isTipis ? "Margin Tipis" : "Sehat"}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-text-primary truncate">{sku.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailSkuCode(null)}
                  aria-label="Tutup rincian produk"
                  className="w-8 h-8 rounded-[8px] hover:bg-bg-subtle text-text-muted hover:text-text-primary flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 space-y-4">
                {/* 3 Key Product Metrics */}
                <div className="grid grid-cols-3 gap-3 tabular-nums">
                  <div className="rounded-[12px] bg-bg-canvas border border-border-subtle p-3">
                    <div className="text-[11px] text-text-muted">Harga Jual</div>
                    <div className="text-sm font-bold text-text-primary mt-0.5">
                      {formatRupiah(sku.price)}
                    </div>
                    <div className="text-[11px] text-text-muted mt-0.5">
                      Modal {formatRupiah(sku.hpp)}
                    </div>
                  </div>
                  <div className="rounded-[12px] bg-bg-canvas border border-border-subtle p-3">
                    <div className="text-[11px] text-text-muted">{periodMeta.tableProfitCol}</div>
                    <div
                      className={`text-sm font-bold mt-0.5 ${
                        isRugi
                          ? "text-status-pink-text"
                          : isTipis
                            ? "text-status-amber-text"
                            : "text-status-mint-text"
                      }`}
                    >
                      {profitVal >= 0 ? "+" : ""}
                      {formatRupiah(profitVal)}
                    </div>
                    <div className="text-[11px] text-text-muted mt-0.5">
                      Margin {String(marginPct).replace(".", ",")}% · {sku.monthlyOrders} pcs
                    </div>
                  </div>
                  <div className="rounded-[12px] bg-bg-canvas border border-border-subtle p-3">
                    <div className="text-[11px] text-text-muted">Selisih Escrow</div>
                    <div className="text-sm font-bold text-text-primary mt-0.5">
                      {sku.escrowDiscrepancy > 0 && !isExecuted
                        ? formatRupiah(sku.escrowDiscrepancy)
                        : "Rp0"}
                    </div>
                    <div className="text-[11px] text-text-muted mt-0.5">
                      {sku.escrowDiscrepancy > 0 && !isExecuted
                        ? "Bisa diklaim"
                        : "Pencairan aman"}
                    </div>
                  </div>
                </div>

                {/* Bedah Potongan Per Paket */}
                <div className="rounded-[12px] border border-border-subtle bg-bg-canvas p-4 space-y-2 text-xs tabular-nums">
                  <div className="font-semibold text-text-primary pb-1 border-b border-border-subtle flex items-center justify-between">
                    <span>Rincian Potongan &amp; Biaya per Paket</span>
                    <span className="text-text-muted font-medium">
                      Total {sku.effectiveTakeRatePct.toFixed(1).replace(".", ",")}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-text-secondary">
                    <span>Biaya admin dasar {sku.channel}</span>
                    <span className="font-medium text-text-primary">
                      {sku.platformCommPct.toFixed(1).replace(".", ",")}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-text-secondary">
                    <span>Biaya promo, afiliasi &amp; layanan</span>
                    <span className="font-medium text-text-primary">
                      {promoAffTotalPct.toFixed(1).replace(".", ",")}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-text-secondary">
                    <span>Biaya proses pesanan &amp; kemasan</span>
                    <span className="font-medium text-text-primary">
                      {formatRupiah(sku.orderProcFee + sku.packaging)} / paket
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-text-secondary">
                    <span>Estimasi retur paket (COD)</span>
                    <span className="font-medium text-text-primary">
                      {returnPct.toFixed(1).replace(".", ",")}%
                    </span>
                  </div>
                </div>

                {/* Context-Aware Recommendation for THIS Product */}
                <div
                  className={`rounded-[12px] border p-3.5 text-xs space-y-1.5 ${
                    isRugi
                      ? "bg-status-pink-bg/50 border-status-pink-text/25"
                      : isTipis
                        ? "bg-status-amber-bg/50 border-status-amber-text/25"
                        : "bg-status-mint-bg/45 border-status-mint-text/25"
                  }`}
                >
                  <div className="font-semibold text-text-primary">
                    {isRugi
                      ? "Perlu Perbaikan Harga / Paket"
                      : isTipis
                        ? "Saran Optimasi Margin"
                        : "Kondisi Produk Sudah Sehat"}
                  </div>
                  <p className="text-text-secondary leading-relaxed">
                    {isRugi || isTipis ? (
                      <>
                        Saran untuk produk ini: <strong>{sku.auditActionLabel}</strong>. Estimasi
                        laba bisa naik dari{" "}
                        <strong className="tabular-nums">
                          {formatRupiah(sku.monthlyProfitBaseline)}
                        </strong>{" "}
                        menjadi{" "}
                        <strong className="tabular-nums text-status-mint-text">
                          {formatRupiah(sku.monthlyProfitProjected)}/bln
                        </strong>
                        .
                      </>
                    ) : sku.escrowDiscrepancy > 0 && !isExecuted ? (
                      <>
                        Margin produk ini sudah aman. Masih ada selisih escrow sebesar{" "}
                        <strong className="tabular-nums">
                          {formatRupiah(sku.escrowDiscrepancy)}
                        </strong>{" "}
                        yang otomatis masuk daftar klaim saat Anda menjalankan audit.
                      </>
                    ) : (
                      "Harga jual, biaya admin, dan margin produk ini sudah optimal. Tidak perlu perubahan harga."
                    )}
                  </p>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-5 py-3.5 border-t border-border-subtle flex items-center justify-between gap-2 bg-bg-canvas/50">
                <button
                  type="button"
                  onClick={() => {
                    setEditingSkuCode(sku.sku);
                    setQuickNewSku({
                      sku: sku.sku,
                      name: sku.name,
                      channel: sku.channel,
                      price: String(sku.price),
                      hpp: String(sku.hpp),
                      monthlyOrders: String(sku.monthlyOrders),
                      escrowDiscrepancy: sku.escrowDiscrepancy > 0 ? String(sku.escrowDiscrepancy) : "",
                    });
                    setAddProductTab("manual");
                    setDetailSkuCode(null);
                    setShowAddProductModal(true);
                  }}
                  className="h-9 px-3.5 rounded-[9px] border border-border-strong bg-bg-surface hover:bg-bg-subtle text-xs font-medium text-text-primary cursor-pointer transition-colors"
                >
                  Edit Data Produk
                </button>
                <div className="flex items-center gap-2">
                  {(isRugi || isTipis) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDetailSkuCode(null);
                        if (traceReadyForHitl) {
                          openHitlModal();
                        } else {
                          handleRunAudit();
                        }
                      }}
                      className="h-9 px-4 rounded-[9px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <span>{traceReadyForHitl ? "Tinjau Paket Perbaikan" : "Jalankan Audit"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDetailSkuCode(null)}
                    className="h-9 px-3.5 rounded-[9px] bg-bg-subtle hover:bg-border-subtle text-xs font-medium text-text-primary cursor-pointer transition-colors"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Contextual Interactive Spotlight Product Tour (4 Modules, 15 Steps) */}
      <DashboardTour
        activeTab={activeNav}
        activeTourModule={activeTourModule}
        onStartModule={(mod) => {
          setActiveNav(mod);
          setActiveTourModule(mod);
        }}
        onCloseTour={() => setActiveTourModule(null)}
        isBlockedByModal={
          isHitl || showProfileModal || showAddProductModal || detailSkuCode !== null
        }
      />

      {/* HITL Modal */}
      <AnimatePresence>
        {isHitl && (
          <HitlApprovalCard
            key="hitl-approval-modal"
            summary={summary}
            profile={profile}
            params={hitlParams}
            isEditedManually={isEditedManually}
            submittingAction={submittingAction}
            proposal={activeAgentRun?.proposal ?? null}
            modelUsed={activeAgentRun?.modelUsed ?? null}
            onUpdateParams={setHitlParams}
            onApprove={handleApproveHitl}
            onReject={handleRejectHitl}
            onDismiss={() => setScreen(activeAgentRun ? "dashboard-trace" : "dashboard-idle")}
            periodLabel={periodMeta.compactWithDays}
            periodUnitSuffix={periodMeta.unitSuffix}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

interface SkuCardsSectionProps {
  displayedSkus: DashboardSkuRow[];
  filteredSkus: DashboardSkuRow[];
  tableFilter: "all" | "risk" | "escrow";
  isExecuted: boolean;
  onChangeFilter: (next: "all" | "risk" | "escrow") => void;
  onInspectSku: (skuCode: string) => void;
  onOpenHitl: () => void;
}

function SkuCardsSection({
  displayedSkus,
  filteredSkus,
  tableFilter,
  isExecuted,
  onChangeFilter,
  onInspectSku,
  onOpenHitl,
}: SkuCardsSectionProps) {
  const riskCount = displayedSkus.filter((s) => s.status !== "SEHAT").length;
  const escrowCount = displayedSkus.filter((s) => s.escrowDiscrepancy > 0).length;
  const useFiveGrid = filteredSkus.length === 5;

  return (
    <section
      data-tour="tour-sku-cards"
      className="bg-white rounded-[14px] border border-border-subtle p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-text-primary">
            Rincian {displayedSkus.length} Produk &amp; Klaim Escrow
          </h2>
          <p className="text-xs text-text-muted">
            Klik kartu produk mana pun untuk melihat bedah rincian potongan &amp; saran khusus produk
            tersebut.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-bg-canvas border border-border-subtle rounded-full p-1 text-xs">
          <button
            type="button"
            onClick={() => onChangeFilter("all")}
            className={`relative px-3 py-1 rounded-full transition-colors cursor-pointer ${
              tableFilter === "all"
                ? "font-semibold text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tableFilter === "all" && (
              <SlidingPill
                layoutId="netto-sku-filter-pill"
                className="absolute inset-0 rounded-full bg-white shadow-xs"
              />
            )}
            <span className="relative z-10">Semua ({displayedSkus.length})</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeFilter("risk")}
            className={`relative px-3 py-1 rounded-full transition-colors cursor-pointer ${
              tableFilter === "risk"
                ? "font-semibold text-status-pink-text"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tableFilter === "risk" && (
              <SlidingPill
                layoutId="netto-sku-filter-pill"
                className="absolute inset-0 rounded-full bg-white shadow-xs"
              />
            )}
            <span className="relative z-10">Rugi &amp; Kritis ({riskCount})</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeFilter("escrow")}
            className={`relative px-3 py-1 rounded-full transition-colors cursor-pointer ${
              tableFilter === "escrow"
                ? "font-semibold text-status-sky-text"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tableFilter === "escrow" && (
              <SlidingPill
                layoutId="netto-sku-filter-pill"
                className="absolute inset-0 rounded-full bg-white shadow-xs"
              />
            )}
            <span className="relative z-10">Escrow ({escrowCount})</span>
          </button>
        </div>
      </div>

      {filteredSkus.length === 0 ? (
        <div className="rounded-[14px] border border-dashed border-border-strong bg-bg-canvas py-8 px-4 text-center space-y-2.5">
          <p className="text-xs font-medium text-text-secondary">
            Tidak ada SKU yang cocok dengan filter{" "}
            <strong className="text-text-primary">
              {tableFilter === "risk" ? "Rugi & Kritis" : "Escrow"}
            </strong>
            .
          </p>
          <button
            type="button"
            onClick={() => onChangeFilter("all")}
            className="h-8 px-4 rounded-full bg-white border border-border-subtle hover:border-border-strong text-xs font-semibold text-accent-primary-text cursor-pointer transition-colors"
          >
            Tampilkan Semua ({displayedSkus.length} SKU)
          </button>
        </div>
      ) : (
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

          const stripLeft = `${sku.sku} (${sku.channel})`;

          const stripRight =
            isRescuedSku || isPostEscrow
              ? "Diterapkan"
              : isEscrowHighlight
                ? `Escrow Rp${Math.round(sku.escrowDiscrepancy / 1000)}rb`
                : sku.status === "RUGI"
                  ? "Rugi"
                  : sku.status === "KRITIS"
                    ? "Margin Tipis"
                    : "Sehat";

          return (
            <MaterializeCard
              key={sku.sku}
              index={idx}
              onClick={() => onInspectSku(sku.sku)}
              className={`${spanCls} rounded-2xl border border-border-subtle bg-bg-surface cursor-pointer`}
            >
              <div
                className={`${stripCls} px-4 py-2 flex items-center justify-between gap-2 text-xs font-semibold`}
              >
                <span className="inline-flex items-center gap-1.5 font-data truncate">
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
                      <RollingRupiah value={sku.monthlyProfitBaseline} delayMs={160 + idx * 80} />
                    </strong>{" "}
                    {" "}
                    (Potongan {sku.effectiveTakeRatePct.toFixed(1).replace(".", ",")}%)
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
                    className="h-8 px-3 rounded-lg bg-status-mint-bg text-status-mint-text border border-status-mint-text/20 text-xs font-medium shrink-0 cursor-pointer"
                  >
                    Escrow Diajukan
                  </button>
                ) : isEscrowHighlight ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectSku(sku.sku);
                    }}
                    className="h-8 px-3 rounded-lg bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-medium shrink-0 cursor-pointer transition-colors"
                  >
                    Cek Escrow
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
            </MaterializeCard>
          );
        })}
        </div>
      )}
    </section>
  );
}

function AuditTrailSection({
  auditLogs,
  onRunAudit,
  isRunningAudit,
}: {
  auditLogs: AuditTrailEntry[];
  onRunAudit: () => void;
  isRunningAudit: boolean;
}) {
  const approvedCount = auditLogs.filter((l) => l.decision === "APPROVED").length;
  const rejectedCount = auditLogs.length - approvedCount;

  return (
    <section
      data-tour="tour-audit-log"
      className="bg-bg-surface rounded-2xl border border-border-subtle p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-text-primary tracking-[-0.015em]">
            Riwayat Persetujuan
          </h2>
          <p className="text-xs text-text-muted">
            Catatan waktu dan rincian perubahan yang Anda setujui atau tolak
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          {auditLogs.length === 0 ? (
            <span className="font-data text-text-muted">Belum ada catatan</span>
          ) : (
            <>
              {approvedCount > 0 && (
                <span className="px-2.5 py-1 rounded-md bg-status-mint-bg text-status-mint-text font-medium tabular-nums">
                  {approvedCount} diterapkan
                </span>
              )}
              {rejectedCount > 0 && (
                <span className="px-2.5 py-1 rounded-md bg-status-pink-bg text-status-pink-text font-medium tabular-nums">
                  {rejectedCount} ditolak
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {auditLogs.length === 0 ? (
        <div className="py-10 px-4 text-center bg-bg-canvas rounded-xl border border-dashed border-border-strong space-y-3">
          <div className="w-10 h-10 rounded-full bg-bg-surface border border-border-subtle text-accent-primary-text flex items-center justify-center mx-auto">
            <FileClock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-sm font-semibold text-text-primary">
              Belum ada perubahan tercatat
            </div>
            <p className="text-xs text-text-muted max-w-md mx-auto leading-relaxed">
              Jalankan audit terlebih dahulu, lalu setujui atau tolak rekomendasi agar waktu dan
              daftar perubahannya tersimpan di sini
            </p>
          </div>
          <button
            type="button"
            disabled={isRunningAudit}
            onClick={onRunAudit}
            className="h-9 px-4 rounded-lg bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-75 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {isRunningAudit ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-white" />
            )}
            <span>{isRunningAudit ? "Menjalankan Audit..." : "Jalankan Audit Sekarang"}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {auditLogs.map((log, idx) => {
            const isExec = log.decision === "APPROVED";
            const changeItems =
              log.changes && log.changes.length > 0
                ? log.changes
                : log.summary
                    .replace(/^Disetujui:\s*/i, "")
                    .split(/,\s+(?=[A-Z]|klaim|penyesuaian|dan\s)/i)
                    .map((item) => item.replace(/\.$/, "").trim())
                    .filter(Boolean);
            const cleanActor = log.actor
              .replace(/\s*\(Verified\)\s*/gi, "")
              .replace(/\s*\(Persetujuan Manual\)\s*/gi, "")
              .trim();

            return (
              <MaterializeCard
                key={log.logId}
                index={idx}
                className="rounded-xl border border-border-subtle bg-bg-canvas/60 p-4 sm:p-5 space-y-4"
              >
                {/* Tier 1 (Primary Highlight): Timestamp + Status & Profit Delta */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <time
                        dateTime={log.timestampIso}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-primary font-data tabular-nums"
                      >
                        <Clock className="w-3.5 h-3.5 text-accent-primary-text shrink-0" strokeWidth={1.75} />
                        <span>{log.timestampLabel}</span>
                      </time>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                          isExec
                            ? "bg-status-mint-bg text-status-mint-text"
                            : "bg-status-pink-bg text-status-pink-text"
                        }`}
                      >
                        {isExec ? "Diterapkan" : "Ditolak"}
                      </span>
                    </div>
                    <div className="text-xs text-text-muted">
                      {isExec ? "Paket Perbaikan Margin diterapkan" : "Paket Perbaikan Margin ditolak"}
                    </div>
                  </div>

                  <div className="text-left sm:text-right tabular-nums shrink-0">
                    <div
                      className={`text-sm font-semibold ${
                        isExec ? "text-status-mint-text" : "text-text-secondary"
                      }`}
                    >
                      {isExec ? (
                        <>
                          <RollingRupiah
                            value={log.profitDeltaProjected}
                            withPlus
                            delayMs={180 + idx * 80}
                          />
                          /bln
                        </>
                      ) : (
                        "Rp0/bln"
                      )}
                    </div>
                    {log.beforeTotal && log.afterTotal && (
                      <div className="text-xs text-text-muted mt-0.5">
                        {log.beforeTotal} → {log.afterTotal}
                      </div>
                    )}
                  </div>
                </div>
                {/* Tier 2 (Secondary Highlight): Clear Scannable List of Changes */}
                <div className="space-y-2 pt-3 border-t border-border-subtle/80">
                  <div className="text-xs font-medium text-text-secondary">
                    {isExec ? "Perubahan yang diterapkan" : "Status perubahan"}
                  </div>
                  <ul className="space-y-1.5">
                    {changeItems.map((item, i) => (
                      <li
                        key={`${log.logId}-chg-${i}`}
                        className="flex items-start gap-2 text-[13px] text-text-primary leading-relaxed"
                      >
                        <span
                          className={`mt-0.5 shrink-0 ${
                            isExec ? "text-status-mint-text" : "text-text-muted"
                          }`}
                        >
                          {isExec ? (
                            <Check className="w-3.5 h-3.5" strokeWidth={2} />
                          ) : (
                            <X className="w-3.5 h-3.5" strokeWidth={2} />
                          )}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {log.agentNarrative && (
                    <AnimatedDisclosure
                      label="Lihat catatan lengkap agen"
                      openLabel="Sembunyikan catatan agen"
                      className="pt-1"
                      contentClassName="mt-2.5 pt-2.5 border-t border-border-subtle/70"
                    >
                      <AgentMarkdown content={log.agentNarrative} />
                    </AnimatedDisclosure>
                  )}
                </div>

                {/* Tier 3 (Quiet Meta Footer): Actor & Log Reference */}
                <div className="pt-3 border-t border-border-subtle/70 flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                  <span>
                    {isExec ? "Disetujui oleh" : "Ditolak oleh"}{" "}
                    <span className="text-text-secondary font-medium">{cleanActor}</span>
                  </span>
                  <span className="font-data text-[11px]">{log.logId}</span>
                </div>
              </MaterializeCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
