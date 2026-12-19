"use client";

import {
  Bar,
  BarChart,
  type BarShapeProps,
  CartesianGrid,
  LabelList,
  Rectangle,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WaterfallStepInput } from "@/components/dashboard/mock-data";

interface WaterfallDatum extends WaterfallStepInput {
  waterfallRange: [number, number];
}

export function computeWaterfallData(
  raw: ReadonlyArray<WaterfallStepInput>
): WaterfallDatum[] {
  let runningTotal = 0;
  return raw.map((entry) => {
    const { value, isTotal = false } = entry;
    const barBottom = isTotal
      ? Math.min(0, value)
      : value >= 0
        ? runningTotal
        : runningTotal + value;
    const barTop = isTotal
      ? Math.max(0, value)
      : value >= 0
        ? runningTotal + value
        : runningTotal;
    if (!isTotal) {
      runningTotal += value;
    }
    return { ...entry, isTotal, waterfallRange: [barBottom, barTop] };
  });
}

const WaterfallBarShape = (props: BarShapeProps) => {
  const entry = props.payload as WaterfallDatum | undefined;
  const fill = entry?.isTotal
    ? "url(#km-wf-solid)"
    : entry?.isBaseline
      ? "url(#km-wf-hatch-muted)"
      : (entry?.value ?? 0) >= 0
        ? "url(#km-wf-hatch-blue)"
        : "url(#km-wf-hatch-pink)";

  return (
    <Rectangle
      x={props.x}
      y={props.y}
      width={props.width}
      height={props.height}
      fill={fill}
      radius={[6, 6, 0, 0]}
    />
  );
};

interface WaterfallLabelProps {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  value?: unknown;
  index?: number;
}

function renderWaterfallLabel(
  { x, y, width, value, index }: WaterfallLabelProps,
  data: WaterfallDatum[]
) {
  const num = Number(value ?? 0);
  const nx = Number(x ?? 0);
  const ny = Number(y ?? 0);
  const nw = Number(width ?? 0);
  const step = typeof index === "number" ? data[index] : undefined;
  const prefix = step && !step.isTotal && !step.isBaseline && num > 0 ? "+" : "";
  const fill = step?.isTotal
    ? "#1D4ED8"
    : step && !step.isBaseline && num > 0
      ? "#0369A1"
      : "#0F172A";

  return (
    <text
      x={nx + nw / 2}
      y={ny - 8}
      textAnchor="middle"
      fill={fill}
      fontSize={11.5}
      fontWeight={700}
      fontFamily="var(--font-plus-jakarta), sans-serif"
    >
      {`${prefix}Rp${num.toFixed(2).replace(".", ",")} Jt`}
    </text>
  );
}

interface ProfitWaterfallChartProps {
  rawSteps: WaterfallStepInput[];
  isExecuted?: boolean;
}

export function ProfitWaterfallChart({
  rawSteps,
  isExecuted = false,
}: ProfitWaterfallChartProps) {
  const data = computeWaterfallData(rawSteps);
  const peak = Math.max(
    14,
    ...data.map((d) => Math.max(d.waterfallRange[0], d.waterfallRange[1]))
  );
  const yCeiling = Math.ceil((peak + 2) / 4) * 4;
  const step = yCeiling / 4;
  const ticks = [0, step, step * 2, step * 3, yCeiling];

  return (
    <div className="bg-white rounded-[18px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-text-primary">
            Waterfall Progresi Laba Bersih / Bln
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            Bundel penyelamatan, bebas PPh 22 (PMK 37/2025), &amp; SAPA UMKM 50%
          </p>
        </div>
        <span
          className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
            isExecuted
              ? "bg-status-mint-bg text-status-mint-text"
              : "bg-status-sky-bg text-status-sky-text"
          }`}
        >
          {isExecuted ? "EXECUTED" : "SIMULASI"}
        </span>
      </div>

      <div className="block h-[256px] w-full min-w-0">
        <BarChart
          data={data}
          responsive
          style={{ width: "100%", height: "100%" }}
          margin={{ top: 26, right: 16, bottom: 4, left: 2 }}
        >
          <defs>
            <linearGradient id="km-wf-solid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E90FF" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <pattern
              id="km-wf-hatch-blue"
              width="7"
              height="7"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="7" height="7" fill="#3B82F6" />
              <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255,255,255,0.34)" strokeWidth="2.5" />
            </pattern>
            <pattern
              id="km-wf-hatch-muted"
              width="7"
              height="7"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="7" height="7" fill="#94A3B8" />
              <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255,255,255,0.32)" strokeWidth="2.5" />
            </pattern>
            <pattern
              id="km-wf-hatch-pink"
              width="7"
              height="7"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="7" height="7" fill="#EC4899" />
              <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255,255,255,0.32)" strokeWidth="2.5" />
            </pattern>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#E6ECF2" />
          <XAxis
            dataKey="name"
            interval={0}
            tick={{ fontSize: 11.5, fill: "#475569", fontWeight: 500 }}
            axisLine={{ stroke: "#E6ECF2" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, yCeiling]}
            ticks={ticks}
            tickFormatter={(v: number) => `Rp${v} Jt`}
            tick={{ fontSize: 11, fill: "#526075" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #E6ECF2",
              fontSize: "12px",
              boxShadow: "0 10px 24px rgba(15,23,42,0.08)",
            }}
            formatter={(_value, _name, item) => {
              const d = item.payload as WaterfallDatum | undefined;
              if (!d) return ["", ""];
              const prefix = !d.isTotal && !d.isBaseline && d.value > 0 ? "+" : "";
              return [`${prefix}Rp${d.value.toFixed(2).replace(".", ",")} Jt`, d.name];
            }}
          />
          <Bar
            dataKey="waterfallRange"
            shape={WaterfallBarShape}
            barSize={44}
            isAnimationActive={true}
            animationDuration={450}
          >
            <LabelList
              dataKey="value"
              content={(labelProps) => renderWaterfallLabel(labelProps, data)}
            />
          </Bar>
        </BarChart>
      </div>

      <div className="mt-3 pt-2.5 border-t border-bg-subtle flex items-center justify-between text-[11px] text-text-muted">
        <span>Hover tiap kolom untuk melihat rincian delta</span>
        <span className="font-semibold text-status-mint-text">4 tahap progresi</span>
      </div>
    </div>
  );
}
