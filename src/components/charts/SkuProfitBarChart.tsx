"use client";

import { useState } from "react";
import { m, useReducedMotion } from "motion/react";
import {
  MOTION_DURATION,
  MOTION_EASE,
  MaterializeCard,
} from "@/components/motion/MotionPrimitives";
import { RollingRupiah } from "@/components/motion/RollingNumbers";
import { type DashboardSkuRow } from "@/components/dashboard/mock-data";

const BAR_FILLS = {
  green: "#0E5338",
  amber: "#D97706",
  red: "#DC2626",
} as const;

interface SkuProfitBarChartProps {
  skus: DashboardSkuRow[];
  isSimulated: boolean;
  periodLabel?: string;
}

export function SkuProfitBarChart({
  skus,
  isSimulated,
  periodLabel,
}: SkuProfitBarChartProps) {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();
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
    <MaterializeCard
      index={6}
      hoverLift={false}
      className="bg-bg-surface rounded-2xl border border-border-subtle p-5 flex flex-col justify-between"
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              Peringkat Laba per Produk
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              {isSimulated
                ? `Seluruh ${skus.length} produk sehat${periodLabel ? ` (${periodLabel})` : ""}`
                : `${rugiCount} rugi dan ${kritisCount} margin tipis${periodLabel ? ` pada ${periodLabel}` : ""}`}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-normal text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-xs bg-[#0E5338]" /> Sehat
            </span>
            {!isSimulated && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-xs bg-[#D97706]" /> Tipis
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-xs bg-[#DC2626]" /> Rugi
                </span>
              </>
            )}
          </div>
        </div>

        <div
          className="space-y-3"
          role="img"
          aria-label="Grafik Laba Bersih dan Total Potongan 5 SKU"
        >
          {displayed.map((s, idx) => {
            const profit = s.monthlyProfitBaseline;
            const status = isSimulated ? "SEHAT" : s.status;
            const pct =
              profit < 0
                ? 14
                : Math.min(96, Math.max(18, Math.round((profit / maxProfit) * 96)));
            const variant =
              status === "RUGI" ? "red" : status === "KRITIS" ? "amber" : "green";
            const isHovered = hoveredCode === s.sku;
            const takeRateText = `${s.effectiveTakeRatePct.toFixed(1).replace(".", ",")}%`;

            return (
              <m.div
                key={s.sku}
                initial={prefersReduced ? false : { opacity: 0, y: 10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{
                  duration: 0.32,
                  delay: prefersReduced ? 0 : 0.32 + idx * 0.075,
                  ease: MOTION_EASE.out,
                }}
                onMouseEnter={() => setHoveredCode(s.sku)}
                onMouseLeave={() => setHoveredCode(null)}
                className="group rounded-lg px-2 py-1.5 -mx-2 transition-colors duration-150 hover:bg-bg-subtle/60"
              >
                <div className="flex items-baseline justify-between gap-2 mb-1.5 tabular-nums">
                  <div className="min-w-0 flex items-center gap-2 truncate">
                    <span className="text-xs font-medium text-text-primary truncate">
                      {s.name}
                    </span>
                    <span className="font-data text-[11px] font-normal text-text-muted shrink-0">
                      {s.sku}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 shrink-0">
                    <span
                      className={`text-xs font-semibold ${
                        profit < 0
                          ? "text-status-pink-text"
                          : isSimulated && (s.sku === "ACC-JPT-01" || s.sku === "FSH-BLS-02")
                            ? "text-status-mint-text"
                            : "text-text-primary"
                      }`}
                    >
                      <RollingRupiah value={profit} delayMs={380 + idx * 80} />
                    </span>
                    <span className="font-data text-[11px] text-text-muted w-11 text-right">
                      {takeRateText}
                    </span>
                  </div>
                </div>

                <div className="w-full h-2 rounded-full bg-bg-subtle overflow-hidden">
                  <m.div
                    initial={prefersReduced ? false : { scaleX: 0 }}
                    animate={{ scaleX: pct / 100 }}
                    transition={{
                      duration: MOTION_DURATION.chartBar,
                      delay: prefersReduced ? 0 : 0.38 + idx * 0.085,
                      ease: MOTION_EASE.out,
                    }}
                    className={`h-full w-full rounded-full origin-left transition-opacity duration-150 ${
                      isHovered ? "opacity-90" : "opacity-100"
                    }`}
                    style={{
                      backgroundColor: BAR_FILLS[variant],
                    }}
                  />
                </div>
              </m.div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between text-xs text-text-muted">
        <span>
          Potongan tertinggi:{" "}
          <span className="font-data text-text-secondary">
            {topTakeRateSku
              ? `${topTakeRateSku.sku} (${topTakeRateSku.effectiveTakeRatePct
                  .toFixed(1)
                  .replace(".", ",")}%)`
              : "-"}
          </span>
        </span>
        <span className="font-data text-text-secondary">{skus.length} SKU aktif</span>
      </div>
    </MaterializeCard>
  );
}
