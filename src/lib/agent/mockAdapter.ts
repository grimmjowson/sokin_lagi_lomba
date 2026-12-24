import type {
  ActionStatus,
  AgentPorts,
  AppendAuditTrailInput,
  AuditTrailRecord,
  MarginAndEscrowAuditResult,
  MarginRescueSimulationResult,
  PendingActionRecord,
  SavePendingActionInput,
  SettlementBatchRecord,
  SkuAuditEntry,
  SkuRecord,
  SkuRescueScenario,
  SkuUpdateInput,
  StoreProfileRecord,
  TaxAndSapaComplianceResult,
} from "./ports.js";

const DEFAULT_STORE_ID = "demo-cantika";
const DEFAULT_PERIOD = "DEC-2026";
const DEFAULT_AUDIT_PERIOD_LABEL = "Desember 2026";
const DEFAULT_YTD_PERIOD_LABEL = "Jan–Nov 2026";
const DEFAULT_MARGIN_THRESHOLD_PCT = 10;
const PMK37_THRESHOLD = 500_000_000;

const INITIAL_PROFILE: StoreProfileRecord = {
  storeId: DEFAULT_STORE_ID,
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
  sapaUmkmStatus: "NOT_REGISTERED",
  pph22ExemptSubmitted: false,
  suratPernyataanStatus: "NOT_SUBMITTED",
  ytdRevenueJanNov: 342_500_000,
  ytdPeriodLabel: DEFAULT_YTD_PERIOD_LABEL,
  decemberRevenue: 56_459_000,
  auditPeriodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
  ytdTotalRevenue: 398_959_000,
  remainingThreshold500M: 101_041_000,
};

const INITIAL_SKUS: SkuRecord[] = [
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
  },
];

const INITIAL_SETTLEMENT_BATCHES: SettlementBatchRecord[] = [
  {
    batchId: "BATCH-DEC-2026-TT",
    period: DEFAULT_PERIOD,
    channel: "TikTok Shop",
    skuBreakdowns: [
      {
        sku: "ACC-JPT-01",
        expectedPayout: 4_343_500,
        actualPayout: 4_058_500,
        discrepancyAmount: 285_000,
        discrepancyReason: "Potongan ganda biaya proses & penalti retur COD pada batch Desember 2026",
      },
    ],
    totalDiscrepancy: 285_000,
    claimStatus: "OPEN",
  },
  {
    batchId: "BATCH-DEC-2026-SP",
    period: DEFAULT_PERIOD,
    channel: "Shopee",
    skuBreakdowns: [
      {
        sku: "FSH-BTK-03",
        expectedPayout: 11_472_500,
        actualPayout: 11_157_500,
        discrepancyAmount: 315_000,
        discrepancyReason: "Selisih pencairan subsidi ongkir & penyesuaian escrow batch Desember 2026",
      },
    ],
    totalDiscrepancy: 315_000,
    claimStatus: "OPEN",
  },
];

const BASELINE_SKU_AUDITS: SkuAuditEntry[] = [
  {
    sku: "ACC-JPT-01",
    name: "Jepit Rambut Mutiara",
    channel: "TikTok Shop",
    price: 25_000,
    monthlyOrders: 280,
    effectiveTakeRatePct: 37.95,
    netMarginPct: -2.71,
    netProfitMonthly: -189_438,
    status: "BLEEDING",
    escrowDiscrepancy: 285_000,
  },
  {
    sku: "FSH-BLS-02",
    name: "Blouse Linen Casual",
    channel: "TikTok Shop",
    price: 99_000,
    monthlyOrders: 136,
    effectiveTakeRatePct: 29.23,
    netMarginPct: 3.95,
    netProfitMonthly: 531_340,
    status: "CRITICAL",
    escrowDiscrepancy: 0,
  },
  {
    sku: "ACC-TTB-04",
    name: "Tote Bag Kanvas Lokal",
    channel: "Shopee",
    price: 75_000,
    monthlyOrders: 112,
    effectiveTakeRatePct: 23.03,
    netMarginPct: 16.31,
    netProfitMonthly: 1_370_000,
    status: "HEALTHY",
    escrowDiscrepancy: 0,
  },
  {
    sku: "FSH-BTK-03",
    name: "Outer Batik Cap Lokal",
    channel: "Shopee",
    price: 149_000,
    monthlyOrders: 94,
    effectiveTakeRatePct: 18.08,
    netMarginPct: 24.49,
    netProfitMonthly: 3_430_000,
    status: "HEALTHY",
    escrowDiscrepancy: 315_000,
  },
  {
    sku: "FSH-RYN-05",
    name: "Gamis Rayon Premium",
    channel: "Shopee",
    price: 165_000,
    monthlyOrders: 88,
    effectiveTakeRatePct: 13.84,
    netMarginPct: 26.78,
    netProfitMonthly: 3_888_875,
    status: "HEALTHY",
    escrowDiscrepancy: 0,
  },
];

const BASELINE_TOTAL_NET_PROFIT = 9_030_777;
const BASELINE_TOTAL_ESCROW_DISCREPANCY = 600_000;
const PPH22_MONTHLY_SAVING = 282_295;
const NEGATIVE_CREDIT_NOTE_TOTAL = -28_405;
const RETURNED_PACKAGES_COUNT = 85;
const SAPA_BASELINE_SAVING = 2_426_878;
const SAPA_POST_SKU_SAVING = 2_446_257;
const STAGE1_MONTHLY_PROFIT = 11_852_285;
const STAGE1_GROWTH_PCT = 31.2;
const STAGE2_MONTHLY_PROFIT = 14_298_542;
const STAGE2_GROWTH_PCT = 58.3;
const TOTAL_MONTHLY_PROFIT_DELTA = 5_267_765;

const RESCUE_SCENARIOS: Record<string, SkuRescueScenario> = {
  "ACC-JPT-01": {
    sku: "ACC-JPT-01",
    actionType: "Bundle 2-Pack tanpa Growth Xtra",
    newPrice: 49_000,
    isBundled: true,
    promoActive: false,
    volumeAssumption: "140 paket bundle 2-pack/bulan",
    baselineMonthlyProfit: -189_438,
    projectedMonthlyProfit: 605_235,
    profitDeltaMonthly: 794_673,
  },
  "FSH-BLS-02": {
    sku: "FSH-BLS-02",
    actionType: "Repricing ke Rp115.000",
    newPrice: 115_000,
    isBundled: false,
    promoActive: true,
    volumeAssumption: "Asumsi volume -10%",
    baselineMonthlyProfit: 531_340,
    projectedMonthlyProfit: 2_373_825,
    profitDeltaMonthly: 1_842_485,
  },
};

function resolveStoreId(storeId?: string): string {
  return typeof storeId === "string" && storeId.trim().length > 0
    ? storeId.trim()
    : DEFAULT_STORE_ID;
}

function resolvePeriod(period?: string): string {
  return typeof period === "string" && period.trim().length > 0
    ? period.trim()
    : DEFAULT_PERIOD;
}

function nowIso(): string {
  return new Date().toISOString();
}

/**
 * Membuat adapter mock in-memory untuk dataset sintetis "Toko Cantika Lokal"
 * (storeId: "demo-cantika", periode: "DEC-2026") dengan angka deterministik terkunci.
 */
export function createMockPorts(): AgentPorts {
  const profile: StoreProfileRecord = structuredClone(INITIAL_PROFILE);
  const skus: SkuRecord[] = structuredClone(INITIAL_SKUS);
  const settlementBatches: SettlementBatchRecord[] = structuredClone(
    INITIAL_SETTLEMENT_BATCHES,
  );
  const actions = new Map<string, PendingActionRecord>();
  const auditTrails: AuditTrailRecord[] = [];
  let actionSeq = 1;
  let logSeq = 1;

  return {
    data: {
      async getStoreAndSettlementData(params) {
        const storeId = resolveStoreId(params?.storeId);
        const period = resolvePeriod(params?.period);
        return {
          storeId,
          period,
          periodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
          ytdPeriodLabel: DEFAULT_YTD_PERIOD_LABEL,
          profile: structuredClone(profile),
          skus: structuredClone(skus),
          settlementBatches: structuredClone(settlementBatches),
        };
      },

      async updateSkus(updates: SkuUpdateInput[]) {
        for (const update of updates ?? []) {
          const target = skus.find((item) => item.sku === update.sku);
          if (!target) continue;
          if (typeof update.newPrice === "number" && Number.isFinite(update.newPrice)) {
            target.price = update.newPrice;
          }
          if (typeof update.isBundled === "boolean") {
            target.isBundled = update.isBundled;
          }
          if (typeof update.promoActive === "boolean") {
            target.promoActive = update.promoActive;
          }
        }
        return structuredClone(skus);
      },

      async markEscrowClaimsDrafted(batchIds: string[]) {
        const targetIds = new Set(
          (batchIds ?? []).map((id) => id.trim()).filter(Boolean),
        );
        for (const batch of settlementBatches) {
          if (targetIds.has(batch.batchId)) {
            batch.claimStatus = "DRAFTED";
          }
        }
        return structuredClone(settlementBatches);
      },

      async markSuratPernyataanReady(storeId) {
        profile.suratPernyataanStatus = "READY_TO_DOWNLOAD";
        return {
          storeId: resolveStoreId(storeId),
          suratPernyataanStatus: "READY_TO_DOWNLOAD" as const,
        };
      },
    },

    engine: {
      async runMarginAndEscrowAudit(params): Promise<MarginAndEscrowAuditResult> {
        const storeId = resolveStoreId(params?.storeId);
        const marginThresholdPct =
          typeof params?.marginThresholdPct === "number" &&
          Number.isFinite(params.marginThresholdPct)
            ? params.marginThresholdPct
            : DEFAULT_MARGIN_THRESHOLD_PCT;

        const skuAudits = structuredClone(BASELINE_SKU_AUDITS);
        return {
          storeId,
          period: DEFAULT_PERIOD,
          periodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
          marginThresholdPct,
          totalNetProfitMonthly: BASELINE_TOTAL_NET_PROFIT,
          totalEscrowDiscrepancy: BASELINE_TOTAL_ESCROW_DISCREPANCY,
          bleedingSkus: skuAudits.filter((row) => row.status === "BLEEDING"),
          criticalSkus: skuAudits.filter((row) => row.status === "CRITICAL"),
          skuAudits,
          discrepancyBatchIds: settlementBatches
            .filter((batch) => batch.totalDiscrepancy > 0)
            .map((batch) => batch.batchId),
        };
      },

      async evaluateTaxAndSapaCompliance(params): Promise<TaxAndSapaComplianceResult> {
        const storeId = resolveStoreId(params?.storeId);
        const compliancePayload: TaxAndSapaComplianceResult = {
          storeId,
          period: DEFAULT_PERIOD,
          periodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
          ytdPeriodLabel: DEFAULT_YTD_PERIOD_LABEL,
          revenuePeriodBreakdown:
            "Omzet YTD Jan–Nov 2026 sebesar Rp342.500.000 ditambah omzet Desember 2026 sebesar Rp56.459.000 (total YTD 2026 Rp398.959.000).",
          taxpayerType: profile.taxpayerType,
          businessScale: profile.businessScale,
          hasNib: profile.hasNib,
          allProductsLocal: profile.allProductsLocal,
          hasExcludedCategory: profile.hasExcludedCategory,
          ytdRevenueJanNov: profile.ytdRevenueJanNov,
          decemberRevenue: profile.decemberRevenue,
          ytdTotalRevenue: profile.ytdTotalRevenue,
          pmk37Threshold: PMK37_THRESHOLD,
          remainingThreshold500M: profile.remainingThreshold500M,
          pmk37ExemptEligible: true,
          pph22MonthlySaving: PPH22_MONTHLY_SAVING,
          negativeCreditNoteTotal: NEGATIVE_CREDIT_NOTE_TOTAL,
          returnedPackagesCount: RETURNED_PACKAGES_COUNT,
          negativeCreditNoteExplanation:
            "Koreksi retur PPh 22 periode Desember 2026 berupa bukti pungut tambahan bersaldo negatif sebesar -Rp28.405 atas 85 paket retur (bukan restitusi tunai).",
          suratPernyataanStatus: profile.suratPernyataanStatus,
          sapaEligible: true,
          sapaDiscountLayer1Pct: 50,
          layer1Only: true,
          sapaDiscountScope: {
            layer1Only: true,
            regulation: "Permen UMKM No. 3/2026",
            discountedFees: [
              "biaya admin",
              "komisi dasar",
              "biaya aplikasi dasar toko",
            ],
            excludedFeesAt100Pct: [
              "biaya logistik/ongkir",
              "iklan",
              "promo/Growth Xtra",
              "afiliasi",
              "biaya pemrosesan pesanan",
            ],
          },
          sapaMonthlySavingBaseline: SAPA_BASELINE_SAVING,
          sapaMonthlySavingPostSku: SAPA_POST_SKU_SAVING,
          nextFridayCutoff: "2026-12-25",
        };
        return compliancePayload;
      },

      async simulateMarginRescueScenarios(params): Promise<MarginRescueSimulationResult> {
        const storeId = resolveStoreId(params?.storeId);
        const requestedSkuIds =
          Array.isArray(params?.skuIds) && params.skuIds.length > 0
            ? params.skuIds
            : ["ACC-JPT-01", "FSH-BLS-02"];
        const includeTaxExempt =
          typeof params?.includeTaxExempt === "boolean"
            ? params.includeTaxExempt
            : true;
        const includeSapaDiscount =
          typeof params?.includeSapaDiscount === "boolean"
            ? params.includeSapaDiscount
            : true;

        const matchedScenarios = requestedSkuIds
          .map((sku) => RESCUE_SCENARIOS[sku])
          .filter((item): item is SkuRescueScenario => Boolean(item));
        const skuScenarios =
          matchedScenarios.length > 0
            ? structuredClone(matchedScenarios)
            : structuredClone(Object.values(RESCUE_SCENARIOS));

        const stage1MonthlyProfit = includeTaxExempt
          ? STAGE1_MONTHLY_PROFIT
          : STAGE1_MONTHLY_PROFIT - PPH22_MONTHLY_SAVING;
        const stage1GrowthPct = includeTaxExempt
          ? STAGE1_GROWTH_PCT
          : Number(
              (
                ((stage1MonthlyProfit - BASELINE_TOTAL_NET_PROFIT) /
                  BASELINE_TOTAL_NET_PROFIT) *
                100
              ).toFixed(1),
            );

        const sapaAppliedSaving = includeSapaDiscount ? SAPA_POST_SKU_SAVING : 0;
        const stage2MonthlyProfit =
          includeTaxExempt && includeSapaDiscount
            ? STAGE2_MONTHLY_PROFIT
            : stage1MonthlyProfit + sapaAppliedSaving;
        const totalMonthlyProfitDelta =
          includeTaxExempt && includeSapaDiscount
            ? TOTAL_MONTHLY_PROFIT_DELTA
            : stage2MonthlyProfit - BASELINE_TOTAL_NET_PROFIT;
        const stage2GrowthPct =
          includeTaxExempt && includeSapaDiscount
            ? STAGE2_GROWTH_PCT
            : Number(
                ((totalMonthlyProfitDelta / BASELINE_TOTAL_NET_PROFIT) * 100).toFixed(1),
              );

        return {
          storeId,
          period: DEFAULT_PERIOD,
          periodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
          simulatedSkuIds: skuScenarios.map((item) => item.sku),
          includeTaxExempt,
          includeSapaDiscount,
          baselineMonthlyProfit: BASELINE_TOTAL_NET_PROFIT,
          skuScenarios,
          pph22MonthlySaving: includeTaxExempt ? PPH22_MONTHLY_SAVING : 0,
          sapaMonthlySavingPostSku: sapaAppliedSaving,
          stage1MonthlyProfit,
          stage1GrowthPct,
          stage2MonthlyProfit,
          stage2GrowthPct,
          totalMonthlyProfitDelta,
        };
      },
    },

    actionStore: {
      async savePendingAction(input: SavePendingActionInput): Promise<PendingActionRecord> {
        const actionId =
          input.actionId ?? `ACT-${String(actionSeq++).padStart(3, "0")}`;
        const record: PendingActionRecord = {
          actionId,
          interactionId: input.interactionId,
          callId: input.callId,
          modelUsed: input.modelUsed,
          toolName: input.toolName,
          proposedChanges: structuredClone(input.proposedChanges),
          status: "pending",
          createdAt: nowIso(),
          decidedAt: null,
        };
        actions.set(actionId, record);
        return structuredClone(record);
      },

      async getAction(actionId: string): Promise<PendingActionRecord | null> {
        const record = actions.get(actionId);
        return record ? structuredClone(record) : null;
      },

      async updateActionStatus(
        actionId: string,
        status: ActionStatus,
      ): Promise<PendingActionRecord> {
        const record = actions.get(actionId);
        if (!record) {
          throw new Error(`Action "${actionId}" tidak ditemukan di actionStore.`);
        }
        record.status = status;
        if (status !== "pending") {
          record.decidedAt = nowIso();
        }
        return structuredClone(record);
      },

      async appendAuditTrail(entry: AppendAuditTrailInput): Promise<AuditTrailRecord> {
        const record: AuditTrailRecord = {
          logId: `LOG-${String(logSeq++).padStart(3, "0")}`,
          actionId: entry.actionId,
          actor: entry.actor,
          decision: entry.decision,
          summary: entry.summary,
          profitDeltaProjected: entry.profitDeltaProjected,
          timestamp: nowIso(),
        };
        auditTrails.push(record);
        return structuredClone(record);
      },

      async listAuditTrails(): Promise<AuditTrailRecord[]> {
        return structuredClone(auditTrails);
      },
    },
  };
}
