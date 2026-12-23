import type { SkuItem } from "@/types/schema";
import { computeSkuMetrics, computeStoreAudit, type SkuAuditResult } from "./audit";
import { checkTaxAndSapa, type ComplianceProfileInput } from "./compliance";

export interface RescueSimulationParams {
  accBundlePrice: number;
  fshReprice: number;
  generatePmk37Pdf: boolean;
  prepareSapaChecklist: boolean;
}

export interface WaterfallStep {
  name: string;
  value: number;
  isBaseline?: boolean;
  isTotal?: boolean;
}

export interface RescueSimulationResult {
  baselineMonthlyProfit: number;
  stage1Profit: number;
  stage2OptimalProfit: number;
  stage1Gain: number;
  sapaPostRescueGain: number;
  totalProfitLift: number;
  totalProfitLiftPct: number;
  projectedSkus: SkuAuditResult[];
  waterfallSteps: WaterfallStep[];
}

function applyRescueTransform(
  sku: SkuItem,
  params: RescueSimulationParams
): SkuItem {
  if (sku.sku === "ACC-JPT-01") {
    return {
      ...sku,
      price: params.accBundlePrice,
      hpp: sku.hpp * 2,
      monthlyOrders: Math.max(1, Math.round(sku.monthlyOrders / 2)),
      returnRate: Math.min(sku.returnRate, 0.06),
      promoXtraPct: 0,
      promoActive: false,
      isBundled: true,
    };
  }

  if (sku.sku === "FSH-BLS-02") {
    return {
      ...sku,
      price: params.fshReprice,
      monthlyOrders: Math.max(1, Math.round(sku.monthlyOrders * 0.9)),
    };
  }

  return sku;
}

export function simulateRescue(
  skus: SkuItem[],
  profile: ComplianceProfileInput,
  params: RescueSimulationParams
): RescueSimulationResult {
  const baselineAudit = computeStoreAudit(skus);
  const compliance = checkTaxAndSapa(profile, baselineAudit);

  const applyPmk37 = params.generatePmk37Pdf && compliance.pmk37.isExemptEligible;
  const applySapa = params.prepareSapaChecklist && compliance.sapaUmkm.eligible;

  const transformedSkus = skus.map((sku) => applyRescueTransform(sku, params));

  // Tahap 1: Bundle + Repricing + Bebas PPh 22
  const stage1Results = transformedSkus.map((sku) =>
    computeSkuMetrics(sku, 0, {
      pph22Exempt: applyPmk37,
      sapaTier1Discount: false,
    })
  );
  const stage1Profit = stage1Results.reduce((acc, s) => acc + s.monthlyNetProfit, 0);

  // Tahap 2: + Diskon 50% Biaya Layanan Lapis 1 SAPA UMKM
  const stage2Results = transformedSkus.map((sku) =>
    computeSkuMetrics(sku, 0, {
      pph22Exempt: applyPmk37,
      sapaTier1Discount: applySapa,
    })
  );
  const stage2OptimalProfit = stage2Results.reduce(
    (acc, s) => acc + s.monthlyNetProfit,
    0
  );

  const baselineMonthlyProfit = baselineAudit.baselineMonthlyProfit;
  const stage1Gain = stage1Profit - baselineMonthlyProfit;
  const sapaPostRescueGain = stage2OptimalProfit - stage1Profit;
  const totalProfitLift = stage2OptimalProfit - baselineMonthlyProfit;
  const denom = Math.abs(baselineMonthlyProfit) > 0 ? Math.abs(baselineMonthlyProfit) : 1;
  const totalProfitLiftPct = Number(((totalProfitLift / denom) * 100).toFixed(1));

  const waterfallSteps: WaterfallStep[] = [
    {
      name: "Baseline Des",
      value: Number((baselineMonthlyProfit / 1_000_000).toFixed(2)),
      isBaseline: true,
    },
    {
      name: "+ Bundle & Tax",
      value: Number((stage1Gain / 1_000_000).toFixed(2)),
    },
    {
      name: "+ SAPA 50%",
      value: Number((sapaPostRescueGain / 1_000_000).toFixed(2)),
    },
    {
      name: "Laba Optimal",
      value: Number((stage2OptimalProfit / 1_000_000).toFixed(2)),
      isTotal: true,
    },
  ];

  return {
    baselineMonthlyProfit,
    stage1Profit,
    stage2OptimalProfit,
    stage1Gain,
    sapaPostRescueGain,
    totalProfitLift,
    totalProfitLiftPct,
    projectedSkus: stage2Results,
    waterfallSteps,
  };
}