import {
  checkTaxAndSapa,
  computeStoreAudit,
  simulateRescue,
} from "@/lib/engine";
import type { SettlementBatch } from "@/lib/firebase/types";
import type { MarketplaceChannel, SkuItem, StoreProfile } from "@/types/schema";

export interface DashboardSkuRow extends SkuItem {
  monthlyProfitBaseline: number;
  monthlyProfitProjected: number;
  effectiveTakeRatePct: number;
  marginPct: number;
  escrowDiscrepancy: number;
  status: "RUGI" | "KRITIS" | "SEHAT";
  auditActionLabel: string;
}

export interface WaterfallStepInput {
  name: string;
  value: number;
  isBaseline?: boolean;
  isTotal?: boolean;
  subtitle?: string;
}

export interface TraceStep {
  id: string;
  order: number;
  toolName: string;
  access: "READ" | "COMPUTE" | "HITL-LOCKED WRITE";
  status: "pending" | "running" | "done" | "paused" | "rejected";
  durationMs?: number;
  summary: string;
}

export interface EditableHitlParams {
  accBundlePrice: number;
  fshReprice: number;
  generatePmk37Pdf: boolean;
  prepareSapaChecklist: boolean;
}

export interface AuditTrailEntry {
  logId: string;
  actionId: string;
  decision: "APPROVED" | "REJECTED";
  actor: string;
  summary: string;
  changes?: string[];
  profitDeltaProjected: number;
  beforeTotal?: string;
  afterTotal?: string;
  timestampLabel: string;
  timestampIso?: string;
  agentNarrative?: string;
}

export interface DashboardMockPayload {
  storeProfile: StoreProfile;
  summary: {
    ytdRevenue2026: number;
    pmk37Threshold: number;
    remainingThreshold500M: number;
    baselineMonthlyProfit: number;
    projectedOptimalProfit: number;
    totalProfitLift: number;
    totalProfitLiftPct: number;
    escrowDiscrepancyTotal: number;
    pph22NegativeCreditTotal: number;
    pph22MonthlySaving: number;
    sapaBaselineSaving: number;
    sapaPostInterventionSaving: number;
    heldFundsTotal: number;
    returnOrdersCount: number;
  };
  skus: DashboardSkuRow[];
  waterfallSteps: WaterfallStepInput[];
  initialTraceSteps: TraceStep[];
  defaultHitlParams: EditableHitlParams;
}

const CANONICAL_STORE_PROFILE: StoreProfile = {
  id: "demo-cantika",
  storeName: "Toko Cantika Lokal",
  ownerName: "Cantika Putri Maharani",
  nikNpwp16: "3374010000000001",
  address: "Jl. Pandanaran No. 128, Kel. Pekunden, Kec. Semarang Tengah",
  city: "Kota Semarang",
  taxpayerType: "OP",
  hasNib: true,
  businessScale: "MIKRO",
  allProductsLocal: true,
  hasExcludedCategory: false,
  sapaUmkmStatus: "NOT_REGISTERED",
  pph22ExemptSubmitted: false,
  ytdRevenueJanNov: 342_500_000,
};

const CANONICAL_RAW_SKUS: SkuItem[] = [
  {
    sku: "ACC-JPT-01",
    name: "Jepit Rambut Mutiara Korean Style",
    category: "Aksesoris Rambut",
    origin: "local",
    channel: "TikTok Shop",
    price: 25_000,
    hpp: 14_000,
    packaging: 2_000,
    monthlyOrders: 280,
    returnRate: 0.15,
    platformCommPct: 9.25,
    dynamicCommPct: 5.0,
    promoXtraPct: 4.0,
    affiliatePct: 5.0,
    pph22Pct: 0.5,
    orderProcFee: 1_250,
    logisticsFee: 800,
    returnShipPenalty: 10_000,
    damagedReturnRatio: 0.09,
    isBundled: false,
    promoActive: true,
  },
  {
    sku: "FSH-BLS-02",
    name: "Blouse Katun Lengan Puff",
    category: "Fashion Wanita",
    origin: "local",
    channel: "TikTok Shop",
    price: 99_000,
    hpp: 61_000,
    packaging: 3_000,
    monthlyOrders: 136,
    returnRate: 0.1765,
    platformCommPct: 9.25,
    dynamicCommPct: 5.0,
    promoXtraPct: 4.0,
    affiliatePct: 5.0,
    pph22Pct: 0.5,
    orderProcFee: 1_250,
    logisticsFee: 2_400,
    returnShipPenalty: 10_000,
    damagedReturnRatio: 0.2,
    isBundled: false,
    promoActive: true,
  },
  {
    sku: "ACC-TTB-04",
    name: "Tote Bag Kanvas Lokal",
    category: "Tas & Aksesoris",
    origin: "local",
    channel: "Shopee",
    price: 65_000,
    hpp: 39_000,
    packaging: 2_850,
    monthlyOrders: 123,
    returnRate: 0.0407,
    platformCommPct: 8.0,
    dynamicCommPct: 0,
    promoXtraPct: 4.5,
    affiliatePct: 3.0,
    pph22Pct: 0.5,
    orderProcFee: 1_250,
    logisticsFee: 0,
    returnShipPenalty: 5_000,
    damagedReturnRatio: 0.1,
    isBundled: false,
    promoActive: true,
  },
  {
    sku: "FSH-BTK-03",
    name: "Tunik Batik Print Pekalongan",
    category: "Fashion Wanita",
    origin: "local",
    channel: "Shopee",
    price: 125_000,
    hpp: 65_000,
    packaging: 3_000,
    monthlyOrders: 100,
    returnRate: 0.08,
    platformCommPct: 8.25,
    dynamicCommPct: 0,
    promoXtraPct: 4.5,
    affiliatePct: 3.0,
    pph22Pct: 0.5,
    orderProcFee: 1_250,
    logisticsFee: 0,
    returnShipPenalty: 5_000,
    damagedReturnRatio: 0.15,
    isBundled: false,
    promoActive: true,
  },
  {
    sku: "FSH-RYN-05",
    name: "Blouse Rayon Viscose Premium",
    category: "Fashion Wanita",
    origin: "local",
    channel: "Shopee",
    price: 155_000,
    hpp: 86_000,
    packaging: 2_800,
    monthlyOrders: 100,
    returnRate: 0.06,
    platformCommPct: 8.25,
    dynamicCommPct: 0,
    promoXtraPct: 4.5,
    affiliatePct: 3.0,
    pph22Pct: 0.5,
    orderProcFee: 1_250,
    logisticsFee: 0,
    returnShipPenalty: 5_000,
    damagedReturnRatio: 0.1,
    isBundled: false,
    promoActive: true,
  },
];

const CANONICAL_SETTLEMENT_BATCHES: Pick<SettlementBatch, "skuBreakdowns">[] = [
  {
    skuBreakdowns: [
      {
        sku: "ACC-JPT-01",
        expectedPayout: 4_343_500,
        actualPayout: 4_208_500,
        discrepancyAmount: 135_000,
        discrepancyReason:
          "Penalti ongkir retur ganda pada pesanan COD & selisih pembulatan komisi dinamis",
      },
      {
        sku: "FSH-BLS-02",
        expectedPayout: 9_529_900,
        actualPayout: 9_379_900,
        discrepancyAmount: 150_000,
        discrepancyReason:
          "Selisih potongan biaya layanan logistik & subsidi voucher platform belum kembali",
      },
    ],
  },
  {
    skuBreakdowns: [
      {
        sku: "ACC-TTB-04",
        expectedPayout: 6_537_050,
        actualPayout: 6_472_050,
        discrepancyAmount: 65_000,
        discrepancyReason: "Kelebihan potong biaya Promo Xtra pada pesanan di luar kampanye",
      },
      {
        sku: "FSH-BTK-03",
        expectedPayout: 10_303_750,
        actualPayout: 10_178_750,
        discrepancyAmount: 125_000,
        discrepancyReason: "Selisih berat volumetrik ekspedisi & klaim retur tertunda",
      },
      {
        sku: "FSH-RYN-05",
        expectedPayout: 12_826_250,
        actualPayout: 12_701_250,
        discrepancyAmount: 125_000,
        discrepancyReason:
          "Pengembalian biaya layanan pesanan batal otomatis belum masuk saldo escrow",
      },
    ],
  },
];

const DEFAULT_HITL_PARAMS: EditableHitlParams = {
  accBundlePrice: 49_000,
  fshReprice: 115_000,
  generatePmk37Pdf: true,
  prepareSapaChecklist: true,
};

const BASELINE_AUDIT = computeStoreAudit(CANONICAL_RAW_SKUS, CANONICAL_SETTLEMENT_BATCHES);
const BASELINE_COMPLIANCE = checkTaxAndSapa(CANONICAL_STORE_PROFILE, BASELINE_AUDIT);
const BASELINE_SIMULATION = simulateRescue(
  CANONICAL_RAW_SKUS,
  CANONICAL_STORE_PROFILE,
  DEFAULT_HITL_PARAMS
);

function buildAuditActionLabel(sku: SkuItem, auditRow: (typeof BASELINE_AUDIT.skuResults)[number]): string {
  if (sku.sku === "ACC-JPT-01") {
    return `Paket hemat 2 pcs Rp49.000 (stop Promo Xtra) dan klaim escrow ${formatRupiah(auditRow.escrowDiscrepancy)}`;
  }
  if (sku.sku === "FSH-BLS-02") {
    return `Sesuaikan harga ke Rp115.000 (estimasi volume -10%) dan klaim escrow ${formatRupiah(auditRow.escrowDiscrepancy)}`;
  }
  return auditRow.recommendedAction;
}

const CANONICAL_DASHBOARD_SKUS: DashboardSkuRow[] = CANONICAL_RAW_SKUS.map((sku, idx) => {
  const auditRow = BASELINE_AUDIT.skuResults[idx]!;
  const projRow = BASELINE_SIMULATION.projectedSkus[idx]!;
  return {
    ...sku,
    monthlyProfitBaseline: auditRow.monthlyNetProfit,
    monthlyProfitProjected: projRow.monthlyNetProfit,
    effectiveTakeRatePct: auditRow.effectiveTakeRatePct,
    marginPct: auditRow.marginPct,
    escrowDiscrepancy: auditRow.escrowDiscrepancy,
    status: auditRow.status,
    auditActionLabel: buildAuditActionLabel(sku, auditRow),
  };
});

export const DEMO_DASHBOARD_DATA: DashboardMockPayload = {
  storeProfile: {
    ...CANONICAL_STORE_PROFILE,
    ytdRevenue2026: BASELINE_COMPLIANCE.pmk37.ytdTotalRevenue,
  },
  summary: {
    ytdRevenue2026: BASELINE_COMPLIANCE.pmk37.ytdTotalRevenue,
    pmk37Threshold: BASELINE_COMPLIANCE.pmk37.threshold500M,
    remainingThreshold500M: BASELINE_COMPLIANCE.pmk37.remainingThreshold500M,
    baselineMonthlyProfit: BASELINE_AUDIT.baselineMonthlyProfit,
    projectedOptimalProfit: BASELINE_SIMULATION.stage2OptimalProfit,
    totalProfitLift: BASELINE_SIMULATION.totalProfitLift,
    totalProfitLiftPct: BASELINE_SIMULATION.totalProfitLiftPct,
    escrowDiscrepancyTotal: BASELINE_AUDIT.totalEscrowDiscrepancy,
    pph22NegativeCreditTotal: Math.abs(BASELINE_COMPLIANCE.pmk37.negativeCreditNoteTotal),
    pph22MonthlySaving: BASELINE_COMPLIANCE.pmk37.pph22MonthlySaving,
    sapaBaselineSaving: BASELINE_COMPLIANCE.sapaUmkm.estimatedMonthlySaving,
    sapaPostInterventionSaving: BASELINE_SIMULATION.sapaPostRescueGain,
    heldFundsTotal:
      BASELINE_AUDIT.totalEscrowDiscrepancy +
      Math.abs(BASELINE_COMPLIANCE.pmk37.negativeCreditNoteTotal),
    returnOrdersCount: BASELINE_AUDIT.totalReturnedOrders,
  },
  skus: CANONICAL_DASHBOARD_SKUS,
  waterfallSteps: BASELINE_SIMULATION.waterfallSteps,
  initialTraceSteps: [
    {
      id: "step-1",
      order: 1,
      toolName: "fetch_store_and_settlement_data",
      access: "READ",
      status: "done",
      durationMs: 184,
      summary: "Memuat profil Toko Cantika Lokal, 5 SKU, dan 2 batch escrow Desember 2026.",
    },
    {
      id: "step-2",
      order: 2,
      toolName: "run_margin_and_escrow_audit",
      access: "COMPUTE",
      status: "done",
      durationMs: 42,
      summary: `Terdeteksi 1 SKU rugi [ACC-JPT-01], 1 SKU kritis [FSH-BLS-02], dan selisih escrow ${formatRupiah(BASELINE_AUDIT.totalEscrowDiscrepancy)}.`,
    },
    {
      id: "step-3",
      order: 3,
      toolName: "evaluate_tax_and_sapa_compliance",
      access: "COMPUTE",
      status: "done",
      durationMs: 39,
      summary: `Omzet YTD ${formatCompactJuta(BASELINE_COMPLIANCE.pmk37.ytdTotalRevenue)} < Rp500 Jt (Hemat PPh 22 ${formatRupiah(BASELINE_COMPLIANCE.pmk37.pph22MonthlySaving)}/bln), Retur -${formatRupiah(Math.abs(BASELINE_COMPLIANCE.pmk37.negativeCreditNoteTotal))}, Lolos 4 syarat SAPA UMKM.`,
    },
    {
      id: "step-4",
      order: 4,
      toolName: "simulate_margin_rescue_scenarios",
      access: "COMPUTE",
      status: "done",
      durationMs: 56,
      summary: `Simulasi selesai: Laba naik dari ${formatCompactJuta(BASELINE_AUDIT.baselineMonthlyProfit)} → ${formatCompactJuta(BASELINE_SIMULATION.stage2OptimalProfit)}/bln (+${BASELINE_SIMULATION.totalProfitLiftPct.toFixed(1).replace(".", ",")}%).`,
    },
    {
      id: "step-5",
      order: 5,
      toolName: "propose_and_apply_rescue_bundle",
      access: "HITL-LOCKED WRITE",
      status: "paused",
      summary: "Menunggu verifikasi angka dan persetujuan pemilik toko.",
    },
  ],
  defaultHitlParams: DEFAULT_HITL_PARAMS,
};

export function computeAdjustedProjection(params: EditableHitlParams) {
  const sim = simulateRescue(CANONICAL_RAW_SKUS, CANONICAL_STORE_PROFILE, params);
  const accProjected =
    sim.projectedSkus.find((s) => s.sku === "ACC-JPT-01")?.monthlyNetProfit ?? 0;
  const fshProjected =
    sim.projectedSkus.find((s) => s.sku === "FSH-BLS-02")?.monthlyNetProfit ?? 0;

  return {
    accProjected,
    fshProjected,
    totalOptimal: sim.stage2OptimalProfit,
    totalLift: sim.totalProfitLift,
    totalLiftPct: sim.totalProfitLiftPct,
  };
}

export interface ComputedAuditSummary {
  isDefaultDemo: boolean;
  isBadan: boolean;
  isTaxExempt: boolean;
  monthlySuccessGmv: number;
  ytdRevenue: number;
  ytdSource: "demo_combined" | "period_only" | "profile_ytd";
  ytdProvenanceLabel: string;
  remainingTaxFree: number;
  sapaEligible: boolean;
  baselineProfit: number;
  totalEscrow: number;
  returCredit: number;
  heldTotal: number;
  pmkSaving: number;
  sapaSaving: number;
  accProfitEst: number;
  fshProfitEst: number;
  rescueGain: number;
  bundleAndTaxGain: number;
  optimalProfit: number;
  lift: number;
  liftPctStr: string;
  displayedSkus: DashboardSkuRow[];
  waterfallSteps: WaterfallStepInput[];
}

export function computeDynamicSummary(
  skus: DashboardSkuRow[],
  profile: StoreProfile,
  params: EditableHitlParams,
  isExecuted: boolean
): ComputedAuditSummary {
  const isDefaultDemo =
    skus.length === DEMO_DASHBOARD_DATA.skus.length &&
    skus.every(
      (s, idx) =>
        s.sku === DEMO_DASHBOARD_DATA.skus[idx].sku &&
        s.monthlyProfitBaseline === DEMO_DASHBOARD_DATA.skus[idx].monthlyProfitBaseline
    );
  const engineAudit = computeStoreAudit(
    skus,
    isDefaultDemo ? CANONICAL_SETTLEMENT_BATCHES : undefined
  );
  const monthlySuccessGmv = Math.round(engineAudit.totalSuccessGmv);

  const demoDefaultYtd = DEMO_DASHBOARD_DATA.summary.ytdRevenue2026;
  const rawProfileYtd = profile.ytdRevenue2026;
  let ytdRevenue: number;
  let ytdSource: "demo_combined" | "period_only" | "profile_ytd";
  let ytdProvenanceLabel: string;

  if (isDefaultDemo) {
    if (rawProfileYtd === undefined || rawProfileYtd === demoDefaultYtd) {
      ytdRevenue = demoDefaultYtd;
      ytdSource = "demo_combined";
      ytdProvenanceLabel = `Jan–Nov ${formatCompactJuta(profile.ytdRevenueJanNov)} + Des ${formatCompactJuta(monthlySuccessGmv)}`;
    } else {
      ytdRevenue = Math.max(0, rawProfileYtd);
      ytdSource = "profile_ytd";
      ytdProvenanceLabel = "Sesuai input Profil (online + offline)";
    }
  } else if (
    rawProfileYtd === undefined ||
    rawProfileYtd <= 0 ||
    rawProfileYtd === demoDefaultYtd
  ) {
    ytdRevenue = monthlySuccessGmv;
    ytdSource = "period_only";
    ytdProvenanceLabel = "Baru dari data periode ini · tambah omzet sebelumnya";
  } else {
    ytdRevenue = Math.max(rawProfileYtd, monthlySuccessGmv);
    ytdSource = "profile_ytd";
    ytdProvenanceLabel = "Sesuai input Profil (gabungan online + offline)";
  }

  const effectiveProfile: StoreProfile = {
    ...profile,
    ytdRevenue2026: ytdRevenue,
  };
  const isBadan = effectiveProfile.taxpayerType === "BADAN";
  const isTaxExempt = !isBadan && ytdRevenue <= 500_000_000;
  const remainingTaxFree = isBadan ? 0 : Math.max(0, 500_000_000 - ytdRevenue);
  const sapaEligible =
    effectiveProfile.hasNib &&
    effectiveProfile.allProductsLocal &&
    effectiveProfile.businessScale !== "MENENGAH" &&
    !effectiveProfile.hasExcludedCategory;

  const baselineProfit = skus.reduce((acc, s) => acc + s.monthlyProfitBaseline, 0);
  const totalEscrow = skus.reduce((acc, s) => acc + s.escrowDiscrepancy, 0);

  let pmkSaving = 0;
  let sapaSaving = 0;
  let accProfitEst = 0;
  let fshProfitEst = 0;
  let rescueGain = 0;
  let returCredit = 0;
  let bundleAndTaxGain = 0;
  let optimalProfit = baselineProfit;
  let lift = 0;
  let liftPctStr = "0,0";
  let waterfallSteps: WaterfallStepInput[];
  let projectedMap: Map<string, ReturnType<typeof simulateRescue>["projectedSkus"][number]> | null =
    null;

  const engineCompliance = checkTaxAndSapa(effectiveProfile, engineAudit);

  if (isDefaultDemo) {
    const engineSim = simulateRescue(skus, effectiveProfile, {
      ...params,
      generatePmk37Pdf: isTaxExempt && params.generatePmk37Pdf,
      prepareSapaChecklist: sapaEligible && params.prepareSapaChecklist,
    });

    accProfitEst =
      engineSim.projectedSkus.find((s) => s.sku === "ACC-JPT-01")?.monthlyNetProfit ?? 0;
    fshProfitEst =
      engineSim.projectedSkus.find((s) => s.sku === "FSH-BLS-02")?.monthlyNetProfit ?? 0;
    pmkSaving =
      isTaxExempt && params.generatePmk37Pdf
        ? engineCompliance.pmk37.pph22MonthlySaving
        : 0;
    sapaSaving = engineSim.sapaPostRescueGain;
    rescueGain = Math.max(0, engineSim.stage1Gain - pmkSaving);
    bundleAndTaxGain = engineSim.stage1Gain;
    optimalProfit = engineSim.stage2OptimalProfit;
    lift = engineSim.totalProfitLift;
    liftPctStr = engineSim.totalProfitLiftPct.toFixed(1).replace(".", ",");
    returCredit = Math.abs(engineCompliance.pmk37.negativeCreditNoteTotal);
    waterfallSteps = engineSim.waterfallSteps;
    projectedMap = new Map(engineSim.projectedSkus.map((p) => [p.sku, p]));
  } else {
    // Gunakan kalkulator regulasi deterministik (PMK 37/2025, saldo negatif retur DJP, & SAPA Lapis 1)
    pmkSaving = engineCompliance.pmk37.pph22MonthlySaving;
    sapaSaving = engineCompliance.sapaUmkm.estimatedMonthlySaving;
    returCredit = Math.abs(engineCompliance.pmk37.negativeCreditNoteTotal);
    rescueGain = Math.round(
      skus.reduce((acc, s) => {
        if (s.monthlyProfitBaseline < 0) {
          return (
            acc +
            Math.abs(s.monthlyProfitBaseline) +
            Math.max(120_000, Math.round(s.price * s.monthlyOrders * 0.08))
          );
        }
        if (s.status === "KRITIS") {
          return acc + Math.max(150_000, Math.round(s.monthlyProfitBaseline * 0.65));
        }
        return acc;
      }, 0)
    );
    bundleAndTaxGain = rescueGain + pmkSaving;
    optimalProfit = baselineProfit + bundleAndTaxGain + sapaSaving;
    lift = optimalProfit - baselineProfit;
    const denom = Math.abs(baselineProfit) > 0 ? Math.abs(baselineProfit) : 1;
    liftPctStr = ((lift / denom) * 100).toFixed(1).replace(".", ",");
    waterfallSteps = [
      {
        name: "Baseline",
        value: Number((baselineProfit / 1_000_000).toFixed(2)),
        isBaseline: true,
      },
      {
        name: "+ Bundle & Tax",
        value: Number((bundleAndTaxGain / 1_000_000).toFixed(2)),
      },
      {
        name: "+ SAPA 50%",
        value: Number((sapaSaving / 1_000_000).toFixed(2)),
      },
      {
        name: "Laba Optimal",
        value: Number((optimalProfit / 1_000_000).toFixed(2)),
        isTotal: true,
      },
    ];
  }

  const heldTotal = totalEscrow + returCredit;

  const displayedSkus: DashboardSkuRow[] = isExecuted
    ? skus.map((s) => {
        const proj = projectedMap?.get(s.sku);
        if (isDefaultDemo && proj) {
          const escrowNote =
            s.escrowDiscrepancy > 0
              ? `, escrow ${formatCompactIdr(s.escrowDiscrepancy)} diklaim`
              : "";
          const actionText =
            s.sku === "ACC-JPT-01"
              ? `Bundle 2-Pack ${formatRupiah(params.accBundlePrice)} aktif${escrowNote}`
              : s.sku === "FSH-BLS-02"
                ? `Repricing ${formatRupiah(params.fshReprice)} aktif${escrowNote}`
                : s.escrowDiscrepancy > 0
                  ? `Klaim escrow ${formatRupiah(s.escrowDiscrepancy)} diproses (Sehat)`
                  : s.auditActionLabel;
          return {
            ...s,
            price:
              s.sku === "ACC-JPT-01"
                ? params.accBundlePrice
                : s.sku === "FSH-BLS-02"
                  ? params.fshReprice
                  : s.price,
            monthlyProfitBaseline: proj.monthlyNetProfit,
            effectiveTakeRatePct: proj.effectiveTakeRatePct,
            marginPct: proj.marginPct,
            status: "SEHAT",
            auditActionLabel: actionText,
          };
        }
        const boosted =
          s.monthlyProfitBaseline < 0
            ? Math.round(
                Math.abs(s.monthlyProfitBaseline) + s.price * s.monthlyOrders * 0.08
              )
            : s.status === "KRITIS"
              ? Math.round(s.monthlyProfitBaseline * 1.65)
              : s.monthlyProfitProjected || s.monthlyProfitBaseline;
        return {
          ...s,
          monthlyProfitBaseline: boosted,
          status: "SEHAT",
          auditActionLabel:
            s.escrowDiscrepancy > 0
              ? `Klaim escrow ${formatRupiah(s.escrowDiscrepancy)} diproses (Sehat)`
              : s.auditActionLabel,
        };
      })
    : skus;

  return {
    isDefaultDemo,
    isBadan,
    isTaxExempt,
    monthlySuccessGmv,
    ytdRevenue,
    ytdSource,
    ytdProvenanceLabel,
    remainingTaxFree,
    sapaEligible,
    baselineProfit,
    totalEscrow,
    returCredit,
    heldTotal,
    pmkSaving,
    sapaSaving,
    accProfitEst,
    fshProfitEst,
    rescueGain,
    bundleAndTaxGain,
    optimalProfit,
    lift,
    liftPctStr,
    displayedSkus,
    waterfallSteps,
  };
}

function parseCsvNumber(raw: string | undefined, isPct = false): number {
  if (!raw) return NaN;
  let s = raw.trim().replace(/Rp/gi, "").replace(/%/g, "").replace(/\s+/g, "");
  if (!s) return NaN;
  if (isPct || /^-?\d+[.,]\d{1,2}$/.test(s)) {
    s =
      s.includes(",") && s.includes(".")
        ? s.replace(/\./g, "").replace(",", ".")
        : s.replace(",", ".");
    const v = parseFloat(s);
    return Number.isFinite(v) ? v : NaN;
  }
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) {
    s = s.replace(/,/g, "");
  } else if (s.includes(",") && !s.includes(".")) {
    s = s.replace(",", ".");
  }
  const v = parseFloat(s);
  return Number.isFinite(v) ? v : NaN;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const res: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      res.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  res.push(cur.trim());
  return res;
}

export function parseCsvToSkus(csvText: string): DashboardSkuRow[] {
  const lines = csvText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const headerLine = lines[0];
  const delimiter =
    (headerLine.match(/;/g) || []).length > (headerLine.match(/,/g) || []).length
      ? ";"
      : ",";
  const headers = splitCsvLine(headerLine, delimiter).map((h) =>
    h.toLowerCase().replace(/\s+/g, "_")
  );
  const idxOf = (...names: string[]) =>
    names.map((n) => headers.indexOf(n)).find((i) => i >= 0) ?? -1;

  const iSku = idxOf("sku_code", "sku", "kode_sku");
  const iName = idxOf("product_name", "nama_produk", "name", "produk");
  const iChan = idxOf("channel", "kanal", "marketplace");
  const iPrice = idxOf("selling_price_idr", "price", "harga", "harga_jual");
  const iCogs = idxOf("cogs_idr", "cogs", "hpp");
  const iPack = idxOf("packaging_idr", "packaging", "kemasan");
  const iOrders = idxOf("monthly_orders", "orders_per_month", "orders", "order_per_bln", "qty");
  const iCod = idxOf("cod_return_rate_pct", "cod_return_pct", "retur_cod_pct", "retur_cod");
  const iL1 = idxOf("layer1_base_commission_pct", "layer1_pct", "komisi_dasar_pct");
  const iL23 = idxOf("layer2_3_promo_ads_aff_pct", "promo_ads_pct", "komisi_tambahan_pct");
  const iProc = idxOf("order_processing_fee_idr", "processing_fee_idr", "biaya_proses");
  const iEscrow = idxOf("escrow_discrepancy_idr", "escrow_diff", "selisih_escrow", "escrow");
  const iProfit = idxOf("monthly_net_profit_idr", "monthly_profit", "net_profit", "laba_bersih", "laba");
  const iTr = idxOf("effective_take_rate_pct", "take_rate_pct", "take_rate");
  const iStatus = idxOf("audit_status", "status");

  const parsed: DashboardSkuRow[] = [];
  for (let r = 1; r < lines.length; r++) {
    const cols = splitCsvLine(lines[r], delimiter);
    if (cols.every((c) => !c)) continue;

    const seqCode = `SKU-${String(parsed.length + 1).padStart(2, "0")}`;
    const rawName = iName >= 0 ? cols[iName] : "";
    const rawSku = iSku >= 0 ? cols[iSku] : "";
    const sku = rawSku || rawName || seqCode;
    const name = rawName || sku;
    const rawChan = (iChan >= 0 ? cols[iChan] : "").toLowerCase();
    const channel: MarketplaceChannel = rawChan.includes("tiktok")
      ? "TikTok Shop"
      : "Shopee";

    const price = Math.max(0, parseCsvNumber(iPrice >= 0 ? cols[iPrice] : "") || 50_000);
    const hpp = Math.max(0, parseCsvNumber(iCogs >= 0 ? cols[iCogs] : "") || 0);
    const packaging = Math.max(0, parseCsvNumber(iPack >= 0 ? cols[iPack] : "") || 1_500);
    const monthlyOrders = Math.max(1, parseCsvNumber(iOrders >= 0 ? cols[iOrders] : "") || 1);
    const codRaw = Math.max(0, parseCsvNumber(iCod >= 0 ? cols[iCod] : "", true) || 0);
    const returnRate = codRaw > 1 ? codRaw / 100 : codRaw;
    const l1Pct = Math.max(0, parseCsvNumber(iL1 >= 0 ? cols[iL1] : "", true) || 6.5);
    const l23Pct = Math.max(0, parseCsvNumber(iL23 >= 0 ? cols[iL23] : "", true) || 0);
    const orderProcFee = Math.max(0, parseCsvNumber(iProc >= 0 ? cols[iProc] : "") || 1_250);
    const escrowDiscrepancy = Math.max(
      0,
      Math.round(parseCsvNumber(iEscrow >= 0 ? cols[iEscrow] : "") || 0)
    );

    const csvProfit = parseCsvNumber(iProfit >= 0 ? cols[iProfit] : "");
    const monthlyProfitBaseline = Number.isFinite(csvProfit)
      ? Math.round(csvProfit)
      : Math.round(
          (price - hpp - packaging - orderProcFee) * monthlyOrders -
            price * monthlyOrders * ((l1Pct + l23Pct) / 100)
        );

    const csvTr = parseCsvNumber(iTr >= 0 ? cols[iTr] : "", true);
    const effectiveTakeRatePct = Number.isFinite(csvTr)
      ? csvTr
      : Number((l1Pct + l23Pct + (price > 0 ? (orderProcFee / price) * 100 : 0)).toFixed(2));

    const rawStatus = (iStatus >= 0 ? cols[iStatus] : "").toUpperCase();
    let status: "RUGI" | "KRITIS" | "SEHAT" = "SEHAT";
    if (
      rawStatus.includes("RUGI") ||
      rawStatus.includes("LOSS") ||
      (!rawStatus && monthlyProfitBaseline < 0)
    ) {
      status = "RUGI";
    } else if (
      rawStatus.includes("KRITIS") ||
      rawStatus.includes("WARN") ||
      (!rawStatus && effectiveTakeRatePct >= 28)
    ) {
      status = "KRITIS";
    }

    const trLabel = `${effectiveTakeRatePct.toFixed(2).replace(".", ",")}%`;
    let auditActionLabel = `Total potongan ${trLabel} (${monthlyOrders} terjual/bln)`;
    if (escrowDiscrepancy > 0) {
      auditActionLabel = `Klaim Selisih Escrow ${formatRupiah(escrowDiscrepancy)}`;
    } else if (status === "RUGI") {
      auditActionLabel = `Produk rugi (potongan ${trLabel}), perlu atur ulang harga atau hentikan iklan`;
    } else if (status === "KRITIS") {
      auditActionLabel = `Margin tipis (potongan ${trLabel}), perlu optimasi biaya layanan`;
    }

    const grossRev = Math.max(1, price * monthlyOrders);
    const marginPct = Number(((monthlyProfitBaseline / grossRev) * 100).toFixed(2));

    parsed.push({
      sku,
      name,
      category: "UMKM",
      origin: "local",
      channel,
      price,
      hpp,
      packaging,
      monthlyOrders,
      returnRate,
      platformCommPct: l1Pct,
      dynamicCommPct: l23Pct,
      orderProcFee,
      logisticsFee: 1_200,
      promoXtraPct: l23Pct,
      affiliatePct: 0,
      pph22Pct: 0.5,
      returnShipPenalty: 9_000,
      damagedReturnRatio: 0.1,
      isBundled: false,
      promoActive: l23Pct > 0,
      monthlyProfitBaseline,
      monthlyProfitProjected:
        monthlyProfitBaseline < 0
          ? Math.round(Math.abs(monthlyProfitBaseline) + grossRev * 0.08)
          : status === "KRITIS"
            ? Math.round(monthlyProfitBaseline * 1.65)
            : monthlyProfitBaseline,
      effectiveTakeRatePct,
      marginPct,
      escrowDiscrepancy,
      status,
      auditActionLabel,
    });
  }
  return parsed;
}

export function formatRupiah(amount: number, withPlus = false): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat("id-ID").format(abs);
  if (amount < 0) return `-Rp${formatted}`;
  if (withPlus && amount > 0) return `+Rp${formatted}`;
  return `Rp${formatted}`;
}

export function formatCompactJuta(amount: number): string {
  const millions = amount / 1_000_000;
  return `Rp${millions.toFixed(2).replace(".", ",")} Jt`;
}

export function formatCompactIdr(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    const sign = value < 0 ? "-" : "";
    return `${sign}Rp${(Math.abs(value) / 1_000_000).toFixed(2).replace(".", ",")} Jt`;
  }
  return formatRupiah(value);
}
