"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_SPRING,
  MaterializeCard,
} from "@/components/motion/MotionPrimitives";
import {
  formatCompactJuta,
  type ComputedAuditSummary,
  type WaterfallStepInput,
} from "@/components/dashboard/mock-data";

interface WaterfallStage {
  id: string;
  label: string;
  displayValue: string;
  amount: number;
  tooltipMain: string;
  tooltipMetric: string;
  tooltipDelta: string;
  deltaPositive: boolean;
}

const DEFAULT_WATERFALL_STAGES: WaterfallStage[] = [
  {
    id: "baseline",
    label: "Laba Awal",
    displayValue: "Rp8,01 Jt",
    amount: 8.01,
    tooltipMain: "Rp8,01 Jt laba awal",
    tooltipMetric: "5 produk aktif",
    tooltipDelta: "1 produk rugi",
    deltaPositive: false,
  },
  {
    id: "bundle-tax",
    label: "+ Harga & Pajak",
    displayValue: "Rp10,62 Jt",
    amount: 10.62,
    tooltipMain: "Rp10,62 Jt",
    tooltipMetric: "Naik: +Rp2,61 Jt",
    tooltipDelta: "+32,5%",
    deltaPositive: true,
  },
  {
    id: "sapa",
    label: "+ Diskon Admin",
    displayValue: "Rp12,83 Jt",
    amount: 12.83,
    tooltipMain: "Rp12,83 Jt",
    tooltipMetric: "Hemat admin: +Rp2,21 Jt",
    tooltipDelta: "+20,9%",
    deltaPositive: true,
  },
  {
    id: "optimal",
    label: "Target Laba",
    displayValue: "Rp12,83 Jt",
    amount: 12.83,
    tooltipMain: "Rp12,83 Jt target",
    tooltipMetric: "Naik: +Rp4,82 Jt",
    tooltipDelta: "+60,2%",
    deltaPositive: true,
  },
];

interface ProfitWaterfallChartProps {
  rawSteps?: WaterfallStepInput[];
  isExecuted?: boolean;
  summary?: ComputedAuditSummary;
  periodLabel?: string;
}

export function ProfitWaterfallChart({
  isExecuted = false,
  summary,
  periodLabel,
}: ProfitWaterfallChartProps) {
  const [activeIdx, setActiveIdx] = useState<number>(3);
  const prefersReduced = useReducedMotion();

  const stages: WaterfallStage[] = summary
    ? [
        {
          id: "baseline",
          label: "Laba Awal",
          displayValue: formatCompactJuta(summary.baselineProfit),
          amount: Math.max(0, summary.baselineProfit / 1_000_000),
          tooltipMain: `${formatCompactJuta(summary.baselineProfit)} laba awal`,
          tooltipMetric: `${summary.displayedSkus.length} produk aktif`,
          tooltipDelta: `${summary.displayedSkus.filter((s) => s.status === "RUGI").length} produk rugi`,
          deltaPositive: false,
        },
        {
          id: "bundle-tax",
          label: "+ Harga & Pajak",
          displayValue: formatCompactJuta(
            summary.baselineProfit + summary.bundleAndTaxGain
          ),
          amount: Math.max(
            0,
            (summary.baselineProfit + summary.bundleAndTaxGain) / 1_000_000
          ),
          tooltipMain: `${formatCompactJuta(
            summary.baselineProfit + summary.bundleAndTaxGain
          )}`,
          tooltipMetric: `Naik: +${formatCompactJuta(summary.bundleAndTaxGain)}`,
          tooltipDelta: `+${
            summary.baselineProfit > 0
              ? ((summary.bundleAndTaxGain / summary.baselineProfit) * 100)
                  .toFixed(1)
                  .replace(".", ",")
              : "0,0"
          }%`,
          deltaPositive: true,
        },
        {
          id: "sapa",
          label: "+ Diskon Admin",
          displayValue: formatCompactJuta(summary.optimalProfit),
          amount: Math.max(0, summary.optimalProfit / 1_000_000),
          tooltipMain: `${formatCompactJuta(summary.optimalProfit)}`,
          tooltipMetric: summary.sapaEligible
            ? `Hemat admin: +${formatCompactJuta(summary.sapaSaving)}`
            : "Tanpa diskon (+Rp0)",
          tooltipDelta: `+${summary.liftPctStr}% total`,
          deltaPositive: true,
        },
        {
          id: "optimal",
          label: "Target Laba",
          displayValue: formatCompactJuta(summary.optimalProfit),
          amount: Math.max(0, summary.optimalProfit / 1_000_000),
          tooltipMain: `${formatCompactJuta(summary.optimalProfit)} target`,
          tooltipMetric: `Naik: +${formatCompactJuta(summary.lift)}`,
          tooltipDelta: `+${summary.liftPctStr}%`,
          deltaPositive: true,
        },
      ]
    : DEFAULT_WATERFALL_STAGES;

  const rawPeak = Math.max(...stages.map((s) => s.amount), 1);
  const tickStep =
    rawPeak <= 6 ? 2 : rawPeak <= 12 ? 4 : rawPeak <= 18 ? 5 : Math.ceil(rawPeak / 3);
  const yTicks = [
    { val: 0, label: "0" },
    { val: tickStep, label: `${tickStep} Jt` },
    { val: tickStep * 2, label: `${tickStep * 2} Jt` },
    { val: tickStep * 3, label: `${tickStep * 3} Jt` },
  ];

  const svgWidth = 460;
  const svgHeight = 236;
  const axisLeft = 40;
  const plotWidth = svgWidth - axisLeft - 8;
  const colWidth = plotWidth / stages.length;
  const baselineY = 218;
  const topPlotY = 104;
  const maxVal = tickStep * 3 * 1.07;

  const getBarTopY = (val: number) =>
    baselineY - (val / maxVal) * (baselineY - topPlotY);
  const barWidth = 68;

  const activeStage = stages[activeIdx] || stages[3];
  const activeColCenter = axisLeft + activeIdx * colWidth + colWidth / 2;
  const tooltipX = Math.min(Math.max(activeColCenter, axisLeft + 128), svgWidth - 128);

  return (
    <MaterializeCard
      index={5}
      hoverLift={false}
      className="bg-bg-surface rounded-2xl border border-border-subtle p-5 flex flex-col justify-between"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Simulasi Kenaikan Laba</h3>
          <p className="text-xs text-text-muted mt-0.5">
            {isExecuted
              ? `Target ${stages[3].displayValue} tercapai${periodLabel ? ` (${periodLabel})` : ""}`
              : `Proyeksi ${stages[0].displayValue} menuju ${stages[3].displayValue}${periodLabel ? ` (${periodLabel})` : ""}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveIdx((prev) => (prev + 1) % stages.length)}
          title="Lihat tahap progresi laba berikutnya"
          aria-label="Lihat tahap progresi laba berikutnya"
          className="h-8 px-2.5 rounded-lg border border-border-subtle hover:bg-bg-subtle text-text-secondary hover:text-text-primary text-xs font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors tabular-nums"
        >
          <span>
            Tahap {activeIdx + 1}/{stages.length}
          </span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-[222px] select-none overflow-visible"
          role="img"
          aria-label="Waterfall Progresi Laba Bulanan"
        >
          <defs>
            <linearGradient id="wf-col-glow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E5338" stopOpacity="0.10" />
              <stop offset="70%" stopColor="#0E5338" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#0E5338" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="wf-col-glow-executed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#15803D" stopOpacity="0.14" />
              <stop offset="70%" stopColor="#15803D" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#15803D" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="wf-hatched-base" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#68B98E" />
              <stop offset="65%" stopColor="#86C7A3" />
              <stop offset="100%" stopColor="#C6E7D4" />
            </linearGradient>

            <pattern
              id="wf-diagonal-hatch"
              width="7"
              height="7"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="7"
                stroke="#FFFFFF"
                strokeOpacity="0.34"
                strokeWidth="2.2"
              />
            </pattern>

            <linearGradient id="wf-solid-active" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#15803D" />
              <stop offset="100%" stopColor="#0E5338" />
            </linearGradient>

            <linearGradient id="wf-solid-executed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16A34A" />
              <stop offset="100%" stopColor="#0E5338" />
            </linearGradient>

            <linearGradient id="wf-bridge-wash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#68B98E" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#E8F7EE" stopOpacity="0.04" />
            </linearGradient>

            <filter id="wf-pill-shadow" x="-12%" y="-25%" width="124%" height="165%">
              <feDropShadow
                dx="0"
                dy="4"
                stdDeviation="5"
                floodColor="#0F172A"
                floodOpacity="0.09"
              />
            </filter>
          </defs>

          {yTicks.map((tick) => {
            const y = getBarTopY(tick.val);
            return (
              <g key={tick.label}>
                <line
                  x1={axisLeft}
                  y1={y}
                  x2={svgWidth - 8}
                  y2={y}
                  stroke="var(--km-border-subtle)"
                  strokeDasharray={tick.val === 0 ? undefined : "3 3"}
                />
                <text
                  x={axisLeft - 7}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--km-text-muted)"
                  className="tabular-nums"
                >
                  {tick.label}
                </text>
              </g>
            );
          })}

          {stages.slice(0, -1).map((stage, idx) => {
            const next = stages[idx + 1];
            const x1 = axisLeft + idx * colWidth + (colWidth + barWidth) / 2;
            const y1 = getBarTopY(stage.amount);
            const x2 = axisLeft + (idx + 1) * colWidth + (colWidth - barWidth) / 2;
            const y2 = getBarTopY(next.amount);

            return (
              <m.polygon
                key={`${stage.id}-bridge`}
                points={`${x1},${y1} ${x2},${y2} ${x2},${baselineY} ${x1},${baselineY}`}
                fill="url(#wf-bridge-wash)"
                initial={prefersReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: 0.42,
                  delay: prefersReduced ? 0 : 0.42 + idx * 0.095,
                  ease: MOTION_EASE.out,
                }}
              />
            );
          })}

          {stages.map((stage, idx) => {
            const colX = axisLeft + idx * colWidth;
            const centerX = colX + colWidth / 2;
            const barX = centerX - barWidth / 2;
            const barTopY = getBarTopY(stage.amount);
            const barHeight = Math.max(0, baselineY - barTopY);
            const isActive = idx === activeIdx;

            return (
              <g
                key={stage.id}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className="cursor-pointer"
              >
                {isActive && (
                  <m.rect
                    x={colX + 1}
                    y={6}
                    width={colWidth - 2}
                    height={baselineY - 6}
                    rx="10"
                    fill={
                      isExecuted && idx === 3
                        ? "url(#wf-col-glow-executed)"
                        : "url(#wf-col-glow)"
                    }
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE.out }}
                  />
                )}

                {idx > 0 && (
                  <line
                    x1={colX}
                    y1={8}
                    x2={colX}
                    y2={baselineY}
                    stroke="var(--km-border-subtle)"
                    strokeWidth="1"
                  />
                )}

                <text
                  x={colX + 10}
                  y={22}
                  fontSize="10.5"
                  fontWeight={isExecuted && idx === 3 ? "700" : isActive ? "600" : "500"}
                  fill={
                    isExecuted && idx === 3
                      ? "var(--km-status-mint-text)"
                      : isActive
                        ? "var(--km-text-primary)"
                        : "var(--km-text-muted)"
                  }
                >
                  {isExecuted && idx === 3 ? "Diterapkan" : stage.label}
                </text>
                <text
                  x={colX + 10}
                  y={44}
                  fontSize="16"
                  fontWeight="700"
                  fill={isActive ? "var(--km-text-primary)" : "var(--km-text-muted)"}
                  className="tabular-nums"
                >
                  {stage.displayValue}
                </text>

                {isActive ? (
                  <m.rect
                    x={barX}
                    y={barTopY}
                    width={barWidth}
                    height={barHeight}
                    rx="2"
                    fill={
                      isExecuted && idx === 3
                        ? "url(#wf-solid-executed)"
                        : "url(#wf-solid-active)"
                    }
                    style={{ transformOrigin: `${centerX}px ${baselineY}px` }}
                    initial={prefersReduced ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: MOTION_DURATION.chartBar,
                      delay: prefersReduced ? 0 : 0.32 + idx * 0.095,
                      ease: MOTION_EASE.out,
                    }}
                  />
                ) : (
                  <m.g
                    style={{ transformOrigin: `${centerX}px ${baselineY}px` }}
                    initial={prefersReduced ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: MOTION_DURATION.chartBar,
                      delay: prefersReduced ? 0 : 0.32 + idx * 0.095,
                      ease: MOTION_EASE.out,
                    }}
                  >
                    <rect
                      x={barX}
                      y={barTopY}
                      width={barWidth}
                      height={barHeight}
                      rx="2"
                      fill="url(#wf-hatched-base)"
                    />
                    <rect
                      x={barX}
                      y={barTopY}
                      width={barWidth}
                      height={barHeight}
                      rx="2"
                      fill="url(#wf-diagonal-hatch)"
                    />
                    <rect
                      x={centerX - 10}
                      y={barTopY - 8}
                      width="20"
                      height="4.5"
                      rx="2.25"
                      fill="#DBEAFE"
                      stroke="#60A5FA"
                      strokeWidth="0.7"
                    />
                  </m.g>
                )}

                <rect x={colX} y={0} width={colWidth} height={baselineY} fill="transparent" />
              </g>
            );
          })}

          <m.g
            initial={prefersReduced ? false : { opacity: 0, x: tooltipX, y: Math.max(60, getBarTopY(activeStage.amount) - 34) }}
            animate={{
              opacity: 1,
              x: tooltipX,
              y: Math.max(60, getBarTopY(activeStage.amount) - 42),
            }}
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : {
                    ...MOTION_SPRING.popover,
                    opacity: { duration: 0.3, delay: 0.56, ease: MOTION_EASE.out },
                  }
            }
            filter="url(#wf-pill-shadow)"
          >
            <rect
              x="-126"
              y="0"
              width="252"
              height="28"
              rx="14"
              fill="var(--km-bg-surface)"
              stroke="var(--km-border-strong)"
              strokeWidth="1"
            />
            <text
              x="0"
              y="17.5"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="500"
              fill="var(--km-text-secondary)"
              className="tabular-nums"
            >
              <tspan fontWeight="700" fill="var(--km-text-primary)">
                {activeStage.tooltipMain}
              </tspan>
              <tspan fill="var(--km-border-strong)"> | </tspan>
              <tspan>{activeStage.tooltipMetric}</tspan>
              <tspan fill="var(--km-border-strong)"> | </tspan>
              <tspan
                fontWeight="700"
                fill={
                  activeStage.deltaPositive
                    ? "var(--km-status-mint-text)"
                    : "var(--km-status-pink-text)"
                }
              >
                {activeStage.tooltipDelta}
              </tspan>
            </text>
          </m.g>
        </svg>
      </div>
    </MaterializeCard>
  );
}
