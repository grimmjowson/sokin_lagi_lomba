import type { SkuItem } from "@/types/schema";
import type { SettlementBatch } from "@/lib/firebase/types";

export type SkuAuditStatus = "RUGI" | "KRITIS" | "SEHAT";

export interface SkuAuditResult {
  sku: string;
  name: string;
  channel: SkuItem["channel"];
  monthlyOrders: number;
  successfulOrders: number;
  returnedOrders: number;
  grossGmv: number;
  successGmv: number;
  returnedGmv: number;
  tier1BaseCommFee: number;
  tier23OtherFees: number;
  pph22Fee: number;
  pph22ReturnCredit: number;
  cogsAndPackaging: number;
  returnLoss: number;
  monthlyNetProfit: number;
  effectiveTakeRatePct: number;
  marginPct: number;
  escrowDiscrepancy: number;
  status: SkuAuditStatus;
  recommendedAction: string;
}

export interface StoreAuditResult {
  skuResults: SkuAuditResult[];
  totalGrossGmv: number;
  totalSuccessGmv: number;
  totalReturnedGmv: number;
  totalReturnedOrders: number;
  baselineMonthlyProfit: number;
  totalTier1BaseComm: number;
  totalPph22Deducted: number;
  totalEscrowDiscrepancy: number;
  bleedingSkus: string[];
  criticalSkus: string[];
  healthySkus: string[];
}

export function computeSkuMetrics(
  item: SkuItem,
  escrowDiscrepancy = 0,
  options?: { pph22Exempt?: boolean; sapaTier1Discount?: boolean }
): SkuAuditResult {
  const successfulOrders = item.monthlyOrders * (1 - item.returnRate);
  const returnedOrders = item.monthlyOrders * item.returnRate;

  const grossGmv = item.price * item.monthlyOrders;
  const successGmv = item.price * successfulOrders;
  const returnedGmv = item.price * returnedOrders;

  // Lapis 1 (eligible diskon 50% SAPA UMKM)
  const effectiveTier1Pct = options?.sapaTier1Discount
    ? item.platformCommPct * 0.5
    : item.platformCommPct;
  const tier1BaseCommFee = successGmv * (effectiveTier1Pct / 100);

  // Lapis 2 & 3 (tidak mendapat diskon SAPA UMKM)
  const dynamicCommFee = successGmv * (item.dynamicCommPct / 100);
  const promoFee = successGmv * (item.promoXtraPct / 100);
  const affiliateFee = successGmv * (item.affiliatePct / 100);
  const fixedOrderFees = successfulOrders * (item.orderProcFee + item.logisticsFee);
  const tier23OtherFees = dynamicCommFee + promoFee + affiliateFee + fixedOrderFees;

  // PPh 22 PMK 37/2025 (0,5% dari omzet bruto sukses)
  const effectivePphPct = options?.pph22Exempt ? 0 : item.pph22Pct;
  const pph22Fee = successGmv * (effectivePphPct / 100);
  const pph22ReturnCredit = -(returnedGmv * (effectivePphPct / 100));

  // HPP, kemasan, dan kerugian retur COD
  const cogsAndPackaging = successfulOrders * (item.hpp + item.packaging);
  const returnLoss =
    returnedOrders *
    (item.packaging + item.returnShipPenalty + item.hpp * item.damagedReturnRatio);

  const totalPlatformFees = tier1BaseCommFee + tier23OtherFees + pph22Fee;
  const monthlyNetProfit = Math.round(
    successGmv - totalPlatformFees - cogsAndPackaging - returnLoss
  );

  const effectiveTakeRatePct = Number(
    (
      ((totalPlatformFees + returnedOrders * item.returnShipPenalty) /
        Math.max(1, grossGmv)) *
      100
    ).toFixed(2)
  );

  const marginPct = Number(
    ((monthlyNetProfit / Math.max(1, grossGmv)) * 100).toFixed(2)
  );

  let status: SkuAuditStatus = "SEHAT";
  if (monthlyNetProfit < 0) {
    status = "RUGI";
  } else if (marginPct < 10 || effectiveTakeRatePct >= 28) {
    status = "KRITIS";
  }

  let recommendedAction = "Layak Diskon 50% Biaya Layanan SAPA UMKM Lapis 1";
  if (status === "RUGI") {
    recommendedAction =
      escrowDiscrepancy > 0
        ? `Bundle 2-Pack & matikan promo rugi • Klaim Escrow Rp${escrowDiscrepancy.toLocaleString("id-ID")}`
        : "Bundle 2-Pack / naikkan harga & matikan promo rugi";
  } else if (status === "KRITIS") {
    recommendedAction = "Repricing untuk mempertebal margin bersih";
  } else if (escrowDiscrepancy > 0) {
    recommendedAction = `Klaim Selisih Escrow Rp${escrowDiscrepancy.toLocaleString("id-ID")} + Diskon SAPA UMKM`;
  }

  return {
    sku: item.sku,
    name: item.name,
    channel: item.channel,
    monthlyOrders: item.monthlyOrders,
    successfulOrders: Number(successfulOrders.toFixed(2)),
    returnedOrders: Number(returnedOrders.toFixed(2)),
    grossGmv: Math.round(grossGmv),
    successGmv: Math.round(successGmv),
    returnedGmv: Math.round(returnedGmv),
    tier1BaseCommFee: Math.round(tier1BaseCommFee),
    tier23OtherFees: Math.round(tier23OtherFees),
    pph22Fee: Math.round(pph22Fee),
    pph22ReturnCredit: Math.round(pph22ReturnCredit),
    cogsAndPackaging: Math.round(cogsAndPackaging),
    returnLoss: Math.round(returnLoss),
    monthlyNetProfit,
    effectiveTakeRatePct,
    marginPct,
    escrowDiscrepancy: Math.round(escrowDiscrepancy),
    status,
    recommendedAction,
  };
}

export function computeStoreAudit(
  skus: SkuItem[],
  settlementBatches: Pick<SettlementBatch, "skuBreakdowns">[] = []
): StoreAuditResult {
  const escrowBySku = new Map<string, number>();
  for (const batch of settlementBatches) {
    for (const row of batch.skuBreakdowns ?? []) {
      escrowBySku.set(row.sku, (escrowBySku.get(row.sku) ?? 0) + row.discrepancyAmount);
    }
  }

  const skuResults = skus.map((item) =>
    computeSkuMetrics(item, escrowBySku.get(item.sku) ?? 0)
  );

  return {
    skuResults,
    totalGrossGmv: skuResults.reduce((acc, s) => acc + s.grossGmv, 0),
    totalSuccessGmv: skuResults.reduce((acc, s) => acc + s.successGmv, 0),
    totalReturnedGmv: skuResults.reduce((acc, s) => acc + s.returnedGmv, 0),
    totalReturnedOrders: Math.round(
      skuResults.reduce((acc, s) => acc + s.returnedOrders, 0)
    ),
    baselineMonthlyProfit: skuResults.reduce((acc, s) => acc + s.monthlyNetProfit, 0),
    totalTier1BaseComm: skuResults.reduce((acc, s) => acc + s.tier1BaseCommFee, 0),
    totalPph22Deducted: skuResults.reduce((acc, s) => acc + s.pph22Fee, 0),
    totalEscrowDiscrepancy: skuResults.reduce((acc, s) => acc + s.escrowDiscrepancy, 0),
    bleedingSkus: skuResults.filter((s) => s.status === "RUGI").map((s) => s.sku),
    criticalSkus: skuResults.filter((s) => s.status === "KRITIS").map((s) => s.sku),
    healthySkus: skuResults.filter((s) => s.status === "SEHAT").map((s) => s.sku),
  };
}