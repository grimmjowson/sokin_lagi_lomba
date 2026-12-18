import type { SkuItem, StoreProfile } from "@/types/schema";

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
  profitDeltaProjected: number;
  timestampLabel: string;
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

export const DEMO_DASHBOARD_DATA: DashboardMockPayload = {
  storeProfile: {
    id: "demo-cantika",
    storeName: "Toko Cantika Lokal",
    ownerName: "Cantika Putri",
    nikNpwp16: "3271045208910003",
    address:
      "Jl. Pajajaran Indah No. 48, Kel. Baranangsiang, Kec. Bogor Timur, Kota Bogor 16143",
    city: "Bogor",
    taxpayerType: "OP",
    hasNib: true,
    businessScale: "MIKRO",
    allProductsLocal: true,
    hasExcludedCategory: false,
    sapaUmkmStatus: "ELIGIBLE_NOT_REGISTERED",
    pph22ExemptSubmitted: false,
    ytdRevenueJanNov: 342_500_000,
  },
  summary: {
    ytdRevenue2026: 398_959_000,
    pmk37Threshold: 500_000_000,
    remainingThreshold500M: 101_041_000,
    baselineMonthlyProfit: 9_030_777,
    projectedOptimalProfit: 14_298_542,
    totalProfitLift: 5_267_765,
    totalProfitLiftPct: 58.3,
    escrowDiscrepancyTotal: 600_000,
    pph22NegativeCreditTotal: 28_405,
    pph22MonthlySaving: 282_295,
    sapaBaselineSaving: 2_426_878,
    sapaPostInterventionSaving: 2_446_257,
    heldFundsTotal: 628_405,
    returnOrdersCount: 85,
  },
  skus: [
    {
      sku: "ACC-JPT-01",
      name: "Jepit Rambut Mutiara",
      category: "Aksesoris",
      origin: "local",
      channel: "TikTok Shop",
      price: 25_000,
      hpp: 11_000,
      packaging: 1_500,
      monthlyOrders: 280,
      returnRate: 0.14,
      platformCommPct: 8.5,
      dynamicCommPct: 6.0,
      orderProcFee: 1_250,
      logisticsFee: 1_200,
      promoXtraPct: 4.5,
      affiliatePct: 5.0,
      pph22Pct: 0.5,
      returnShipPenalty: 10_000,
      damagedReturnRatio: 0.25,
      isBundled: false,
      promoActive: true,
      monthlyProfitBaseline: -189_438,
      monthlyProfitProjected: 605_235,
      effectiveTakeRatePct: 37.95,
      marginPct: -2.71,
      escrowDiscrepancy: 285_000,
      status: "RUGI",
      auditActionLabel: "Bundle 2-Pack Rp49.000 (stop Growth Xtra) • Klaim Escrow Rp285rb",
    },
    {
      sku: "FSH-BLS-02",
      name: "Blouse Linen Casual",
      category: "Fashion Wanita",
      origin: "local",
      channel: "TikTok Shop",
      price: 99_000,
      hpp: 58_000,
      packaging: 2_500,
      monthlyOrders: 136,
      returnRate: 0.08,
      platformCommPct: 8.5,
      dynamicCommPct: 5.5,
      orderProcFee: 1_250,
      logisticsFee: 1_500,
      promoXtraPct: 4.5,
      affiliatePct: 5.0,
      pph22Pct: 0.5,
      returnShipPenalty: 10_000,
      damagedReturnRatio: 0.15,
      isBundled: false,
      promoActive: true,
      monthlyProfitBaseline: 531_340,
      monthlyProfitProjected: 2_373_825,
      effectiveTakeRatePct: 29.23,
      marginPct: 3.95,
      escrowDiscrepancy: 0,
      status: "KRITIS",
      auditActionLabel: "Repricing Rp115.000 (asumsi volume -10%)",
    },
    {
      sku: "ACC-TTB-04",
      name: "Tote Bag Kanvas Lokal",
      category: "Tas & Aksesoris",
      origin: "local",
      channel: "Shopee",
      price: 75_000,
      hpp: 41_000,
      packaging: 2_000,
      monthlyOrders: 112,
      returnRate: 0.04,
      platformCommPct: 7.5,
      dynamicCommPct: 4.0,
      orderProcFee: 1_250,
      logisticsFee: 1_200,
      promoXtraPct: 3.0,
      affiliatePct: 3.0,
      pph22Pct: 0.5,
      returnShipPenalty: 8_500,
      damagedReturnRatio: 0.1,
      isBundled: false,
      promoActive: false,
      monthlyProfitBaseline: 1_368_875,
      monthlyProfitProjected: 2_095_120,
      effectiveTakeRatePct: 23.03,
      marginPct: 16.3,
      escrowDiscrepancy: 0,
      status: "SEHAT",
      auditActionLabel: "Layak Diskon 50% Biaya Layanan SAPA UMKM Lapis 1",
    },
    {
      sku: "FSH-BTK-03",
      name: "Outer Batik Cap Lokal",
      category: "Fashion Wanita",
      origin: "local",
      channel: "Shopee",
      price: 149_000,
      hpp: 79_000,
      packaging: 3_000,
      monthlyOrders: 94,
      returnRate: 0.03,
      platformCommPct: 7.5,
      dynamicCommPct: 3.5,
      orderProcFee: 1_250,
      logisticsFee: 1_500,
      promoXtraPct: 2.5,
      affiliatePct: 2.0,
      pph22Pct: 0.5,
      returnShipPenalty: 9_000,
      damagedReturnRatio: 0.05,
      isBundled: false,
      promoActive: false,
      monthlyProfitBaseline: 3_430_000,
      monthlyProfitProjected: 4_392_100,
      effectiveTakeRatePct: 18.08,
      marginPct: 24.49,
      escrowDiscrepancy: 315_000,
      status: "SEHAT",
      auditActionLabel: "Klaim Selisih Escrow Rp315.000 + Diskon SAPA UMKM",
    },
    {
      sku: "FSH-RYN-05",
      name: "Gamis Rayon Premium",
      category: "Busana Muslim",
      origin: "local",
      channel: "Shopee",
      price: 165_000,
      hpp: 92_000,
      packaging: 3_500,
      monthlyOrders: 88,
      returnRate: 0.02,
      platformCommPct: 7.5,
      dynamicCommPct: 2.5,
      orderProcFee: 1_250,
      logisticsFee: 1_500,
      promoXtraPct: 0,
      affiliatePct: 1.5,
      pph22Pct: 0.5,
      returnShipPenalty: 9_000,
      damagedReturnRatio: 0.05,
      isBundled: false,
      promoActive: false,
      monthlyProfitBaseline: 3_890_000,
      monthlyProfitProjected: 4_832_262,
      effectiveTakeRatePct: 13.84,
      marginPct: 26.79,
      escrowDiscrepancy: 0,
      status: "SEHAT",
      auditActionLabel: "Bebas PPh 22 (PMK 37/2025) + Diskon SAPA UMKM",
    },
  ],
  waterfallSteps: [
    { name: "Baseline", value: 9.03, isBaseline: true },
    { name: "Bundle+PPh22", value: 2.82 },
    { name: "SAPA 50%", value: 2.45 },
    { name: "Optimal", value: 14.3, isTotal: true },
  ],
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
      summary: "Terdeteksi 1 SKU rugi [ACC-JPT-01], 1 SKU kritis [FSH-BLS-02], dan selisih escrow Rp600.000.",
    },
    {
      id: "step-3",
      order: 3,
      toolName: "evaluate_tax_and_sapa_compliance",
      access: "COMPUTE",
      status: "done",
      durationMs: 39,
      summary:
        "Omzet YTD Rp398,96 Jt < Rp500 Jt (Hemat PPh 22 Rp282.295/bln), Retur -Rp28.405, Lolos 4 syarat SAPA UMKM.",
    },
    {
      id: "step-4",
      order: 4,
      toolName: "simulate_margin_rescue_scenarios",
      access: "COMPUTE",
      status: "done",
      durationMs: 56,
      summary: "Simulasi selesai: Laba naik dari Rp9,03 Jt → Rp14,30 Jt/bln (+58,3%).",
    },
    {
      id: "step-5",
      order: 5,
      toolName: "propose_and_apply_rescue_bundle",
      access: "HITL-LOCKED WRITE",
      status: "paused",
      summary: "Berhenti otomatis — menunggu verifikasi angka dan otorisasi manusia.",
    },
  ],
  defaultHitlParams: {
    accBundlePrice: 49_000,
    fshReprice: 115_000,
    generatePmk37Pdf: true,
    prepareSapaChecklist: true,
  },
};

export function computeAdjustedProjection(params: EditableHitlParams) {
  const defaultAcc = 49_000;
  const defaultFsh = 115_000;

  // Proyeksi deterministik lokal mengikuti perubahan parameter inline HITL
  const accOrders = 140; // 280 unit -> 140 bundle 2-pack
  const accDelta = Math.round((params.accBundlePrice - defaultAcc) * accOrders * 0.72);
  const accProjected = 605_235 + accDelta;

  const fshOrders = 122; // asumsi -10% volume dari 136
  const fshDelta = Math.round((params.fshReprice - defaultFsh) * fshOrders * 0.72);
  const fshProjected = 2_373_825 + fshDelta;

  const taxAdjustment = params.generatePmk37Pdf ? 0 : -282_295;
  const sapaAdjustment = params.prepareSapaChecklist ? 0 : -2_446_257;

  const totalOptimal =
    14_298_542 + accDelta + fshDelta + taxAdjustment + sapaAdjustment;
  const totalLift = totalOptimal - 9_030_777;

  return {
    accProjected,
    fshProjected,
    totalOptimal,
    totalLift,
    totalLiftPct: (totalLift / 9_030_777) * 100,
  };
}

export function formatRupiah(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat("id-ID").format(abs);
  return amount < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function formatCompactJuta(amount: number): string {
  const millions = amount / 1_000_000;
  return `Rp${millions.toFixed(2).replace(".", ",")} Jt`;
}
