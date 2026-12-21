/**
 * Kontrak Ports & Adapters untuk AI Agent KawalMargin AI.
 * Seluruh lapisan agen hanya bergantung pada interface ini (nol impor DB/Firebase).
 */

export type TaxpayerType = "OP" | "BADAN";
export type BusinessScale = "MIKRO" | "KECIL" | "MENENGAH";
export type MarketplaceChannel = "TikTok Shop" | "Shopee";
export type SkuAuditStatus = "BLEEDING" | "CRITICAL" | "HEALTHY";
export type EscrowClaimStatus = "OPEN" | "DRAFTED";
export type SuratPernyataanStatus = "NOT_SUBMITTED" | "READY_TO_DOWNLOAD";
export type SapaRegistrationStatus = "NOT_REGISTERED" | "PENDING" | "ACTIVE";
export type ActionStatus = "pending" | "approved" | "rejected" | "executed";
export type AuditDecision = "APPROVED" | "REJECTED";

export interface StoreProfileRecord {
  storeId: string;
  storeName: string;
  ownerName: string;
  nikNpwp16: string;
  address: string;
  city: string;
  taxpayerType: TaxpayerType;
  hasNib: boolean;
  businessScale: BusinessScale;
  allProductsLocal: boolean;
  hasExcludedCategory: boolean;
  sapaUmkmStatus: SapaRegistrationStatus;
  pph22ExemptSubmitted: boolean;
  suratPernyataanStatus: SuratPernyataanStatus;
  ytdRevenueJanNov: number;
  ytdPeriodLabel?: string;
  decemberRevenue: number;
  auditPeriodLabel?: string;
  ytdTotalRevenue: number;
  remainingThreshold500M: number;
}

export interface SkuRecord {
  sku: string;
  name: string;
  category: string;
  origin: "local" | "import";
  channel: MarketplaceChannel;
  price: number;
  hpp: number;
  packaging: number;
  monthlyOrders: number;
  returnRate: number;
  platformCommPct: number;
  dynamicCommPct: number;
  orderProcFee: number;
  logisticsFee: number;
  promoXtraPct: number;
  affiliatePct: number;
  pph22Pct: number;
  returnShipPenalty: number;
  damagedReturnRatio: number;
  isBundled: boolean;
  promoActive: boolean;
}

export interface SettlementSkuBreakdown {
  sku: string;
  expectedPayout: number;
  actualPayout: number;
  discrepancyAmount: number;
  discrepancyReason: string;
}

export interface SettlementBatchRecord {
  batchId: string;
  period: string;
  channel: MarketplaceChannel;
  skuBreakdowns: SettlementSkuBreakdown[];
  totalDiscrepancy: number;
  claimStatus: EscrowClaimStatus;
}

export interface StoreAndSettlementSnapshot {
  storeId: string;
  period: string;
  periodLabel?: string;
  ytdPeriodLabel?: string;
  profile: StoreProfileRecord;
  skus: SkuRecord[];
  settlementBatches: SettlementBatchRecord[];
}

export interface SkuUpdateInput {
  sku: string;
  newPrice: number;
  isBundled: boolean;
  promoActive: boolean;
  rationale?: string;
}

/** Port akses data toko, SKU, settlement batches, dan mutasi pasca-persetujuan HITL. */
export interface AgentDataPort {
  getStoreAndSettlementData(params?: {
    storeId?: string;
    period?: string;
  }): Promise<StoreAndSettlementSnapshot>;
  updateSkus(updates: SkuUpdateInput[], storeId?: string): Promise<SkuRecord[]>;
  markEscrowClaimsDrafted(
    batchIds: string[],
    storeId?: string,
  ): Promise<SettlementBatchRecord[]>;
  markSuratPernyataanReady(storeId?: string): Promise<{
    storeId: string;
    suratPernyataanStatus: "READY_TO_DOWNLOAD";
  }>;
}

export interface SkuAuditEntry {
  sku: string;
  name: string;
  channel: MarketplaceChannel;
  price: number;
  monthlyOrders: number;
  effectiveTakeRatePct: number;
  netMarginPct: number;
  netProfitMonthly: number;
  status: SkuAuditStatus;
  escrowDiscrepancy: number;
}

export interface MarginAndEscrowAuditResult {
  storeId: string;
  period: string;
  periodLabel?: string;
  marginThresholdPct: number;
  totalNetProfitMonthly: number;
  totalEscrowDiscrepancy: number;
  bleedingSkus: SkuAuditEntry[];
  criticalSkus: SkuAuditEntry[];
  skuAudits: SkuAuditEntry[];
  discrepancyBatchIds: string[];
}

export interface TaxAndSapaComplianceResult {
  storeId: string;
  period: string;
  periodLabel?: string;
  ytdPeriodLabel?: string;
  revenuePeriodBreakdown?: string;
  taxpayerType: TaxpayerType;
  businessScale: BusinessScale;
  hasNib: boolean;
  allProductsLocal: boolean;
  hasExcludedCategory: boolean;
  ytdRevenueJanNov: number;
  decemberRevenue: number;
  ytdTotalRevenue: number;
  pmk37Threshold: number;
  remainingThreshold500M: number;
  pmk37ExemptEligible: boolean;
  pph22MonthlySaving: number;
  negativeCreditNoteTotal: number;
  returnedPackagesCount: number;
  negativeCreditNoteExplanation?: string;
  suratPernyataanStatus: SuratPernyataanStatus;
  sapaEligible: boolean;
  sapaDiscountLayer1Pct: number;
  layer1Only?: boolean;
  sapaDiscountScope?: {
    layer1Only: boolean;
    regulation: string;
    discountedFees: string[];
    excludedFeesAt100Pct: string[];
  };
  sapaMonthlySavingBaseline: number;
  sapaMonthlySavingPostSku: number;
  nextFridayCutoff: string;
}

export interface SkuRescueScenario {
  sku: string;
  actionType: string;
  newPrice: number;
  isBundled: boolean;
  promoActive: boolean;
  volumeAssumption: string;
  baselineMonthlyProfit: number;
  projectedMonthlyProfit: number;
  profitDeltaMonthly: number;
}

export interface MarginRescueSimulationResult {
  storeId: string;
  period: string;
  periodLabel?: string;
  simulatedSkuIds: string[];
  includeTaxExempt: boolean;
  includeSapaDiscount: boolean;
  baselineMonthlyProfit: number;
  skuScenarios: SkuRescueScenario[];
  pph22MonthlySaving: number;
  sapaMonthlySavingPostSku: number;
  stage1MonthlyProfit: number;
  stage1GrowthPct: number;
  stage2MonthlyProfit: number;
  stage2GrowthPct: number;
  totalMonthlyProfitDelta: number;
}

/** Port mesin kalkulasi deterministik (nol hitung manual oleh LLM). */
export interface AgentEnginePort {
  runMarginAndEscrowAudit(params?: {
    storeId?: string;
    marginThresholdPct?: number;
  }): Promise<MarginAndEscrowAuditResult>;
  evaluateTaxAndSapaCompliance(params?: {
    storeId?: string;
  }): Promise<TaxAndSapaComplianceResult>;
  simulateMarginRescueScenarios(params?: {
    skuIds?: string[];
    includeTaxExempt?: boolean;
    includeSapaDiscount?: boolean;
    storeId?: string;
  }): Promise<MarginRescueSimulationResult>;
}

export interface PendingActionRecord {
  actionId: string;
  interactionId: string;
  callId: string;
  modelUsed?: string;
  toolName: string;
  proposedChanges: Record<string, unknown>;
  status: ActionStatus;
  createdAt: string;
  decidedAt: string | null;
}

export interface SavePendingActionInput {
  actionId?: string;
  interactionId: string;
  callId: string;
  modelUsed?: string;
  toolName: string;
  proposedChanges: Record<string, unknown>;
}

export interface AuditTrailRecord {
  logId: string;
  actionId: string;
  actor: string;
  decision: AuditDecision;
  summary: string;
  profitDeltaProjected?: number;
  timestamp: string;
}

export interface AppendAuditTrailInput {
  actionId: string;
  actor: string;
  decision: AuditDecision;
  summary: string;
  profitDeltaProjected?: number;
}

/** Port penyimpanan state pause-and-resume HITL serta log audit keputusan manusia. */
export interface AgentActionStorePort {
  savePendingAction(input: SavePendingActionInput): Promise<PendingActionRecord>;
  getAction(actionId: string): Promise<PendingActionRecord | null>;
  updateActionStatus(actionId: string, status: ActionStatus): Promise<PendingActionRecord>;
  appendAuditTrail(entry: AppendAuditTrailInput): Promise<AuditTrailRecord>;
  listAuditTrails?(): Promise<AuditTrailRecord[]>;
}

/** Kumpulan port lengkap yang disuntikkan ke factory tool dan runner agen. */
export interface AgentPorts {
  data: AgentDataPort;
  engine: AgentEnginePort;
  actionStore: AgentActionStorePort;
}
