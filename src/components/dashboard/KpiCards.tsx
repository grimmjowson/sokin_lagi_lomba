"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatCompactJuta,
  formatRupiah,
  type DashboardMockPayload,
} from "./mock-data";

interface KpiCardsProps {
  summary: DashboardMockPayload["summary"];
  isSimulated: boolean;
}

export function KpiCards({ summary, isSimulated }: KpiCardsProps) {
  const activeProfit = isSimulated
    ? summary.projectedOptimalProfit
    : summary.baselineMonthlyProfit;

  return (
    <section
      aria-label="Ringkasan KPI Margin dan Pajak"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <Card className="border-border bg-white shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-semibold tracking-wide text-[#575B5F] uppercase">
            Omzet YTD 2026
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="text-2xl font-bold tracking-tight text-[#111111] tabular-nums">
            {formatCompactJuta(summary.ytdRevenue2026)}
          </p>
          <p className="text-xs text-[#575B5F] tabular-nums">
            Sisa batas bebas PPh 22: {formatCompactJuta(summary.remainingThreshold500M)} (maks Rp500 Jt)
          </p>
        </CardContent>
      </Card>

      <Card className="border-border bg-white shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-semibold tracking-wide text-[#575B5F] uppercase">
            {isSimulated ? "Laba Aktif (Pasca-Simulasi)" : "Laba Baseline Des"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p
            className={`text-2xl font-bold tracking-tight tabular-nums ${
              isSimulated ? "text-[#1E8E3E]" : "text-[#111111]"
            }`}
          >
            {formatCompactJuta(activeProfit)}
          </p>
          <p
            className={`text-xs font-medium ${
              isSimulated ? "text-[#1E8E3E]" : "text-[#D93025]"
            }`}
          >
            {isSimulated
              ? "0 SKU Rugi • Bebas PPh 22 + SAPA UMKM"
              : "1 SKU Rugi (ACC-JPT-01) • 1 SKU Kritis"}
          </p>
        </CardContent>
      </Card>

      <Card className="border-border bg-white shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-semibold tracking-wide text-[#575B5F] uppercase">
            Proyeksi Laba Optimal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="text-2xl font-bold tracking-tight text-[#1E8E3E] tabular-nums">
            {formatCompactJuta(summary.projectedOptimalProfit)}
          </p>
          <p className="text-xs font-medium text-[#1E8E3E] tabular-nums">
            +{formatCompactJuta(summary.totalProfitLift)}/bln (+
            {summary.totalProfitLiftPct.toFixed(1).replace(".", ",")}%)
          </p>
        </CardContent>
      </Card>

      <Card className="border-border bg-white shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-xs font-semibold tracking-wide text-[#575B5F] uppercase">
            Dana &amp; Kredit Tertahan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className="text-2xl font-bold tracking-tight text-[#E37400] tabular-nums">
            {formatRupiah(summary.heldFundsTotal)}
          </p>
          <p className="text-xs text-[#575B5F] tabular-nums">
            Escrow {formatRupiah(summary.escrowDiscrepancyTotal)} + Retur PPh 22{" "}
            {formatRupiah(summary.pph22NegativeCreditTotal)}
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
