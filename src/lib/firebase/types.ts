export type MarketplaceChannel = "TikTok Shop" | "Shopee";

export interface StoreProfile {
  storeName: string;
  ownerName: string;
  nikNpwp16: string;
  address: string;
  city: string;
  taxpayerType: "OP" | "BADAN";
  hasNib: boolean;
  businessScale: "MIKRO" | "KECIL" | "MENENGAH";
  allProductsLocal: boolean;
  hasExcludedCategory: boolean;
  sapaUmkmStatus: "NOT_REGISTERED" | "PENDING" | "ACTIVE";
  pph22ExemptSubmitted: boolean;
  ytdRevenueJanNov: number;
}

export interface SkuItem {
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

export interface EscrowSkuBreakdown {
  sku: string;
  expectedPayout: number;
  actualPayout: number;
  discrepancyAmount: number;
  discrepancyReason: string;
}

export interface SettlementBatch {
  batchId: string;
  channel: MarketplaceChannel;
  period: string;
  skuBreakdowns: EscrowSkuBreakdown[];
  totalDiscrepancy: number;
  claimStatus: "OPEN" | "DRAFTED";
}

export interface ReturnCreditItem {
  sku: string;
  returnedOrders: number;
  creditAmount: number;
}

export interface TaxComplianceLedger {
  period: string;
  gmvSuccessMonthly: number;
  ytdTotalRevenue: number;
  remainingThreshold500M: number;
  pph22DeductedMonthly: number;
  negativeCreditNoteTotal: number;
  returnCreditItems: ReturnCreditItem[];
  suratPernyataanStatus: "NOT_SUBMITTED" | "READY_TO_DOWNLOAD";
  sapaEligibility: {
    eligible: boolean;
    estimatedMonthlySaving: number;
    nextFridayCutoff: string;
  };
}

export type AgentActionStatus = "pending" | "approved" | "rejected" | "executed";

export interface AgentActionRecord {
  actionId: string;
  interactionId: string;
  callId: string;
  modelUsed: string;
  toolName: string;
  status: AgentActionStatus;
  proposedChanges: Record<string, unknown>;
  userEditedParams: Record<string, unknown> | null;
  createdAt: string;
  decidedAt: string | null;
}

export interface AuditTrailRecord {
  logId: string;
  actionId: string;
  decision: "APPROVED" | "REJECTED";
  actor: string;
  summary: string;
  profitDeltaProjected: number;
  timestamp: string;
}