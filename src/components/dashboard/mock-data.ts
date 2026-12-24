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
  profitDeltaProjected: number;
  beforeTotal?: string;
  afterTotal?: string;
  timestampLabel: string;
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

export const DEMO_DASHBOARD_DATA: DashboardMockPayload = {
  storeProfile: {
    id: "demo-cantika",
    storeName: "Toko Cantika Lokal",
    ownerName: "Cantika Putri",
    nikNpwp16: "3271045208910003",
    address:
      "Jl. Pajajaran Indah No. 48, Kel. Baranangsiang, Kec. Bogor Timur, Kota Bogor 16143",
    city: "Kota Bogor, Jawa Barat",
    taxpayerType: "OP",
    hasNib: true,
    businessScale: "MIKRO",
    allProductsLocal: true,
    hasExcludedCategory: false,
    sapaUmkmStatus: "ELIGIBLE_NOT_REGISTERED",
    pph22ExemptSubmitted: false,
    ytdRevenueJanNov: 342_500_000,
    ytdRevenue2026: 398_959_000,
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
    { name: "Baseline Des", value: 9.03, isBaseline: true },
    { name: "+ Bundle & Tax", value: 2.82 },
    { name: "+ SAPA 50%", value: 2.45 },
    { name: "Laba Optimal", value: 14.3, isTotal: true },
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

  const accOrders = 140;
  const accDelta = Math.round((params.accBundlePrice - defaultAcc) * accOrders * 0.72);
  const accProjected = 605_235 + accDelta;

  const fshOrders = 122;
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

export interface ComputedAuditSummary {
  isDefaultDemo: boolean;
  isBadan: boolean;
  isTaxExempt: boolean;
  ytdRevenue: number;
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
  const ytdRevenue = profile.ytdRevenue2026 ?? DEMO_DASHBOARD_DATA.summary.ytdRevenue2026;
  const isDefaultDemo =
    skus.length === DEMO_DASHBOARD_DATA.skus.length &&
    skus.every(
      (s, idx) =>
        s.sku === DEMO_DASHBOARD_DATA.skus[idx].sku &&
        s.monthlyProfitBaseline === DEMO_DASHBOARD_DATA.skus[idx].monthlyProfitBaseline
    );
  const isBadan = profile.taxpayerType === "BADAN";
  const isTaxExempt = !isBadan && ytdRevenue <= 500_000_000;
  const remainingTaxFree = isBadan ? 0 : Math.max(0, 500_000_000 - ytdRevenue);
  const sapaEligible =
    profile.hasNib &&
    profile.allProductsLocal &&
    profile.businessScale !== "MENENGAH" &&
    !profile.hasExcludedCategory;

  const baselineProfit = skus.reduce((acc, s) => acc + s.monthlyProfitBaseline, 0);
  const totalEscrow = skus.reduce((acc, s) => acc + s.escrowDiscrepancy, 0);

  let pmkSaving = 0;
  let sapaSaving = 0;
  let accProfitEst = 605_235;
  let fshProfitEst = 2_373_825;
  let rescueGain = 0;

  if (isDefaultDemo) {
    const adj = computeAdjustedProjection({
      ...params,
      generatePmk37Pdf: isTaxExempt && params.generatePmk37Pdf,
      prepareSapaChecklist: sapaEligible && params.prepareSapaChecklist,
    });
    accProfitEst = adj.accProjected;
    fshProfitEst = adj.fshProjected;
    pmkSaving = isTaxExempt ? 282_295 : 0;
    sapaSaving = sapaEligible ? 2_446_257 : 0;
    const rawDelta =
      adj.totalOptimal -
      9_030_777 -
      (isTaxExempt ? 282_295 : 0) -
      (sapaEligible ? 2_446_257 : 0);
    // Keep exact baseline math (2.539.213 + pmk 282.295 = 2.821.508)
    rescueGain = Math.max(0, rawDelta);
  } else {
    const monthlyGross = skus.reduce((acc, s) => acc + s.price * s.monthlyOrders, 0);
    pmkSaving = isTaxExempt ? Math.round(monthlyGross * 0.005) : 0;
    sapaSaving = sapaEligible ? Math.round(monthlyGross * 0.032) : 0;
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
  }

  const bundleAndTaxGain = rescueGain + pmkSaving;
  const optimalProfit = baselineProfit + bundleAndTaxGain + sapaSaving;
  const lift = optimalProfit - baselineProfit;
  const denom = Math.abs(baselineProfit) > 0 ? Math.abs(baselineProfit) : 1;
  const liftPctStr = ((lift / denom) * 100).toFixed(1).replace(".", ",");
  const returCredit = isTaxExempt
    ? isDefaultDemo
      ? 28_405
      : Math.round(pmkSaving * 0.1)
    : 0;
  const heldTotal = totalEscrow + returCredit;

  const displayedSkus: DashboardSkuRow[] = isExecuted
    ? skus.map((s) => {
        if (isDefaultDemo && s.sku === "ACC-JPT-01") {
          return {
            ...s,
            price: params.accBundlePrice,
            monthlyProfitBaseline: accProfitEst,
            effectiveTakeRatePct: 24.1,
            status: "SEHAT",
            auditActionLabel: `Bundle 2-Pack ${formatRupiah(params.accBundlePrice)} aktif • Escrow Rp285rb diklaim`,
          };
        }
        if (isDefaultDemo && s.sku === "FSH-BLS-02") {
          return {
            ...s,
            price: params.fshReprice,
            monthlyProfitBaseline: fshProfitEst,
            effectiveTakeRatePct: 19.8,
            status: "SEHAT",
            auditActionLabel: `Repricing ${formatRupiah(params.fshReprice)} aktif • Margin sehat`,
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
              ? `Klaim Escrow ${formatRupiah(s.escrowDiscrepancy)} diproses • Sehat`
              : s.auditActionLabel,
        };
      })
    : skus;

  const waterfallSteps: WaterfallStepInput[] = [
    {
      name: "Baseline Des",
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

  return {
    isDefaultDemo,
    isBadan,
    isTaxExempt,
    ytdRevenue,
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
    let auditActionLabel = `Take-rate ${trLabel} • ${monthlyOrders} order/bln`;
    if (escrowDiscrepancy > 0) {
      auditActionLabel = `Klaim Selisih Escrow ${formatRupiah(escrowDiscrepancy)}`;
    } else if (status === "RUGI") {
      auditActionLabel = `Margin negatif (${trLabel}) • Repricing / stop iklan`;
    } else if (status === "KRITIS") {
      auditActionLabel = `Margin tipis (${trLabel}) • Optimasi biaya layanan`;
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
