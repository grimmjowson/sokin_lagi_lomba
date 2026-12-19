"use client";

import { useState } from "react";
import { formatRupiah, type DashboardSkuRow } from "@/components/dashboard/mock-data";

const HATCH_GRADIENTS = {
  green:
    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.28) 0 3px, transparent 3px 7px), linear-gradient(90deg, #16A34A 0%, #22C55E 100%)",
  blue:
    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.28) 0 3px, transparent 3px 7px), linear-gradient(90deg, #2563EB 0%, #60A5FA 100%)",
  pink:
    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.28) 0 3px, transparent 3px 7px), linear-gradient(90deg, #EC4899 0%, #F472B6 100%)",
} as const;

interface SkuProfitBarChartProps {
  skus: DashboardSkuRow[];
  isSimulated: boolean;
}

export function SkuProfitBarChart({ skus, isSimulated }: SkuProfitBarChartProps) {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const displayed = skus.slice(0, 5);
  const maxProfit = Math.max(
    ...displayed.map((s) => Math.abs(s.monthlyProfitBaseline)),
    100_000
  );
  const rugiCount = displayed.filter(
    (s) => !isSimulated && s.monthlyProfitBaseline < 0
  ).length;
  const kritisCount = displayed.filter(
    (s) => !isSimulated && s.status === "KRITIS"
  ).length;
  const topTakeRateSku = [...displayed].sort(
    (a, b) => b.effectiveTakeRatePct - a.effectiveTakeRatePct
  )[0];

  return (
    <div className="bg-white rounded-[18px] border border-[#E6ECF2] p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">
              Laba Bersih vs Take-Rate {skus.length} SKU
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              {isSimulated
                ? `Pasca-eksekusi Des 2026 • Seluruh ${skus.length} SKU sehat`
                : `Baseline Des 2026 • ${rugiCount} SKU rugi, ${kritisCount} SKU kritis`}
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" /> Sehat
            </span>
            {!isSimulated && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2563EB]" /> Kritis
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#EC4899]" /> Rugi
                </span>
              </>
            )}
          </div>
        </div>

        <div
          className="space-y-3.5"
          role="img"
          aria-label="Grafik Laba Bersih dan Take-Rate 5 SKU"
        >
          {displayed.map((s) => {
            const profit = s.monthlyProfitBaseline;
            const status = isSimulated ? "SEHAT" : s.status;
            const pct =
              profit < 0
                ? 15
                : Math.min(96, Math.max(18, Math.round((profit / maxProfit) * 96)));
            const variant =
              status === "RUGI" ? "pink" : status === "KRITIS" ? "blue" : "green";
            const isHovered = hoveredCode === s.sku;
            const takeRateText = `${s.effectiveTakeRatePct.toFixed(2).replace(".", ",")}%`;

            return (
              <div
                key={s.sku}
                onMouseEnter={() => setHoveredCode(s.sku)}
                onMouseLeave={() => setHoveredCode(null)}
                className="group rounded-[10px] px-1.5 py-1 -mx-1.5 transition-colors duration-150 hover:bg-[#F8FAFC]"
              >
                <div className="flex items-baseline justify-between gap-2 mb-1.5 tabular-nums">
                  <div className="min-w-0 flex items-center gap-1.5 truncate">
                    <span className="text-[12px] font-medium text-[#475569] truncate">
                      {s.name}
                    </span>
                    <span className="font-data text-[10px] font-semibold text-[#64748B] bg-[#F1F5F9] px-1.5 py-0.5 rounded shrink-0">
                      {s.sku}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5 shrink-0">
                    <span
                      className={`text-[12.5px] font-bold ${
                        profit < 0
                          ? "text-[#BE185D]"
                          : isSimulated && (s.sku === "ACC-JPT-01" || s.sku === "FSH-BLS-02")
                            ? "text-[#15803D]"
                            : "text-[#0F172A]"
                      }`}
                    >
                      {formatRupiah(profit)}
                    </span>
                    <span className="text-[10.5px] font-medium text-[#64748B] w-11 text-right">
                      {takeRateText}
                    </span>
                  </div>
                </div>

                <div className="w-full h-3.5 rounded-full bg-[#F1F5F9] overflow-hidden p-[1px]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      isHovered ? "brightness-105 shadow-xs" : ""
                    }`}
                    style={{
                      width: `${pct}%`,
                      background: HATCH_GRADIENTS[variant],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-[11px] text-[#64748B]">
        <span>
          Take-rate marketplace tertinggi:{" "}
          {topTakeRateSku
            ? `${topTakeRateSku.sku} (${topTakeRateSku.effectiveTakeRatePct
                .toFixed(2)
                .replace(".", ",")}%)`
            : "-"}
        </span>
        <span className="font-medium text-[#0369A1]">{skus.length} SKU aktif</span>
      </div>
    </div>
  );
}
