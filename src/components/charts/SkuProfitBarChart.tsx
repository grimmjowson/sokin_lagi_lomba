"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { formatRupiah, type DashboardSkuRow } from "@/components/dashboard/mock-data";

const LIGHT_HATCH_GRADIENTS = {
  green:
    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.20) 0 3px, transparent 3px 7px), linear-gradient(90deg, #0E5338 0%, #15803D 100%)",
  blue:
    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0 3px, transparent 3px 7px), linear-gradient(90deg, #D97706 0%, #F59E0B 100%)",
  pink:
    "repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0 3px, transparent 3px 7px), linear-gradient(90deg, #DC2626 0%, #EF4444 100%)",
} as const;

const DARK_HATCH_GRADIENTS = {
  green:
    "repeating-linear-gradient(-45deg, rgba(10,11,10,0.16) 0 3px, transparent 3px 7px), linear-gradient(90deg, #84CC16 0%, #B8F952 100%)",
  blue:
    "repeating-linear-gradient(-45deg, rgba(10,11,10,0.16) 0 3px, transparent 3px 7px), linear-gradient(90deg, #CA8A04 0%, #FACC15 100%)",
  pink:
    "repeating-linear-gradient(-45deg, rgba(10,11,10,0.16) 0 3px, transparent 3px 7px), linear-gradient(90deg, #DC2626 0%, #F87171 100%)",
} as const;

interface SkuProfitBarChartProps {
  skus: DashboardSkuRow[];
  isSimulated: boolean;
}

export function SkuProfitBarChart({ skus, isSimulated }: SkuProfitBarChartProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const HATCH_GRADIENTS = isDark ? DARK_HATCH_GRADIENTS : LIGHT_HATCH_GRADIENTS;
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
    <div className="bg-bg-surface rounded-[14px] border border-border-subtle p-5 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-text-primary">
              Laba Bersih vs Total Potongan ({skus.length} SKU)
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              {isSimulated
                ? `Setelah diterapkan • Seluruh ${skus.length} SKU sehat`
                : `Kondisi awal • ${rugiCount} SKU rugi, ${kritisCount} margin tipis`}
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#0E5338] dark:bg-[#B8F952]" /> Sehat
            </span>
            {!isSimulated && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#D97706] dark:bg-[#FACC15]" /> Tipis
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#DC2626] dark:bg-[#F87171]" /> Rugi
                </span>
              </>
            )}
          </div>
        </div>

        <div
          className="space-y-3.5"
          role="img"
          aria-label="Grafik Laba Bersih dan Total Potongan 5 SKU"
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
            const takeRateText = `${s.effectiveTakeRatePct.toFixed(1).replace(".", ",")}%`;

            return (
              <div
                key={s.sku}
                onMouseEnter={() => setHoveredCode(s.sku)}
                onMouseLeave={() => setHoveredCode(null)}
                className="group rounded-[10px] px-1.5 py-1 -mx-1.5 transition-colors duration-150 hover:bg-bg-subtle/60"
              >
                <div className="flex items-baseline justify-between gap-2 mb-1.5 tabular-nums">
                  <div className="min-w-0 flex items-center gap-1.5 truncate">
                    <span className="text-[12px] font-medium text-text-secondary truncate">
                      {s.name}
                    </span>
                    <span className="font-data text-[10px] font-semibold text-text-muted bg-bg-subtle px-1.5 py-0.5 rounded shrink-0">
                      {s.sku}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5 shrink-0">
                    <span
                      className={`text-[12.5px] font-bold ${
                        profit < 0
                          ? "text-status-pink-text"
                          : isSimulated && (s.sku === "ACC-JPT-01" || s.sku === "FSH-BLS-02")
                            ? "text-status-mint-text"
                            : "text-text-primary"
                      }`}
                    >
                      {formatRupiah(profit)}
                    </span>
                    <span className="text-[10.5px] font-medium text-text-muted w-11 text-right">
                      {takeRateText}
                    </span>
                  </div>
                </div>

                <div className="w-full h-3.5 rounded-full bg-bg-subtle overflow-hidden p-[1px]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      isHovered ? "brightness-110 shadow-xs" : ""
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

      <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between text-[11px] text-text-muted">
        <span>
          Potongan marketplace tertinggi:{" "}
          {topTakeRateSku
            ? `${topTakeRateSku.sku} (${topTakeRateSku.effectiveTakeRatePct
                .toFixed(1)
                .replace(".", ",")}%)`
            : "-"}
        </span>
        <span className="font-medium text-accent-primary-text">{skus.length} SKU aktif</span>
      </div>
    </div>
  );
}
