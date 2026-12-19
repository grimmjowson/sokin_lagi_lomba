export type TaxpayerType = "OP" | "BADAN";
export type BusinessScale = "MIKRO" | "KECIL" | "MENENGAH";
export type MarketplaceChannel = "TikTok Shop" | "Shopee";

export type ScreenState =
  | "entry"
  | "onboarding-1"
  | "onboarding-2"
  | "dashboard-idle"
  | "dashboard-trace"
  | "dashboard-hitl"
  | "dashboard-executed";

export interface StoreProfile {
  id: string;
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
  sapaUmkmStatus: string;
  pph22ExemptSubmitted: boolean;
  ytdRevenueJanNov: number;
  ytdRevenue2026?: number;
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
