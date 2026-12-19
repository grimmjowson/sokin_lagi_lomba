"use client";

import {
  formatCompactJuta,
  formatRupiah,
  type DashboardMockPayload,
} from "./mock-data";

interface FinancialLedgerStripProps {
  summary: DashboardMockPayload["summary"];
  isSimulated: boolean;
  optimalProfitOverride?: number;
  profitLiftOverride?: number;
  profitLiftPctOverride?: number;
}

export function FinancialLedgerStrip({
  summary,
  isSimulated,
  optimalProfitOverride,
  profitLiftOverride,
  profitLiftPctOverride,
}: FinancialLedgerStripProps) {
  const optimalProfit = optimalProfitOverride ?? summary.projectedOptimalProfit;
  const totalLift = profitLiftOverride ?? summary.totalProfitLift;
  const liftPct = profitLiftPctOverride ?? summary.totalProfitLiftPct;
  const pmkUsagePct = Math.min(
    100,
    Math.round((summary.ytdRevenue2026 / summary.pmk37Threshold) * 1000) / 10
  );

  return (
    <section
      aria-label="Ringkasan Metrik Keuangan dan Kepatuhan"
      className="mx-auto w-full max-w-[1440px] px-4 pt-4 sm:px-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-5 py-4 shadow-xs">
          <span className="text-xs font-semibold tracking-wide text-[#475569] uppercase">
            Laba Bersih / Bln
          </span>
          <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums">
            <span
              className={`text-2xl font-semibold tracking-tight ${
                isSimulated ? "text-[#475569] line-through" : "text-[#111111]"
              }`}
            >
              {formatCompactJuta(summary.baselineMonthlyProfit)}
            </span>
            <span className="text-sm text-[#64748B]">→</span>
            <span className="text-2xl font-semibold tracking-tight text-[#15803D]">
              {formatCompactJuta(optimalProfit)}
            </span>
          </div>
          <span className="text-xs font-medium text-[#15803D] tabular-nums">
            +{formatRupiah(totalLift)}/bln (+{liftPct.toFixed(1).replace(".", ",")}%)
          </span>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-xl border border-[#E5E7EB] bg-white px-5 py-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-[#475569] uppercase">
              Omzet YTD • PMK 37/2025
            </span>
            <span className="text-xs font-semibold text-[#1D4ED8] tabular-nums">
              {pmkUsagePct.toFixed(1).replace(".", ",")}%
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums">
            <span className="text-2xl font-semibold tracking-tight text-[#111111]">
              {formatCompactJuta(summary.ytdRevenue2026)}
            </span>
            <span className="text-xs text-[#475569]">/ Rp500 Jt</span>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                className="h-full rounded-full bg-[#1A73E8] transition-all duration-300"
                style={{ width: `${pmkUsagePct}%` }}
              />
            </div>
            <span className="block text-xs text-[#475569] tabular-nums">
              Sisa ruang bebas PPh 22: {formatCompactJuta(summary.remainingThreshold500M)}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-5 py-4 shadow-xs">
          <span className="text-xs font-semibold tracking-wide text-[#475569] uppercase">
            Dana &amp; Kredit Tertahan
          </span>
          <span className="text-2xl font-semibold tracking-tight text-[#B45309] tabular-nums">
            {formatRupiah(summary.heldFundsTotal)}
          </span>
          <span className="text-xs text-[#475569] tabular-nums">
            Escrow {formatRupiah(summary.escrowDiscrepancyTotal)} • Retur PPh 22{" "}
            {formatRupiah(-summary.pph22NegativeCreditTotal)}
          </span>
        </div>

        <div className="flex flex-col justify-between gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-5 py-4 shadow-xs">
          <span className="text-xs font-semibold tracking-wide text-[#475569] uppercase">
            Diskon SAPA UMKM (Lapis 1)
          </span>
          <div className="flex flex-wrap items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-semibold tracking-tight text-[#15803D]">
              Layak 50%
            </span>
            <span className="text-xs font-semibold text-[#15803D]">
              +{formatCompactJuta(summary.sapaPostInterventionSaving)}/bln
            </span>
          </div>
          <span className="text-xs text-[#475569]">
            Ajukan sebelum Kamis malam • Tarik data Jumat
          </span>
        </div>
      </div>
    </section>
  );
}
