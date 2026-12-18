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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    ? "#1D4ED8"
    : entry?.isBaseline
      ? "#94A3B8"
      : (entry?.value ?? 0) >= 0
        ? "#15803D"
        : "#B91C1C";

  return (
    <Rectangle
      x={props.x}
      y={props.y}
      width={props.width}
      height={props.height}
      fill={fill}
      radius={[4, 4, 0, 0]}
    />
  );
};

interface WaterfallLabelProps {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  value?: unknown;
  index?: number;
  data: WaterfallDatum[];
}

function renderWaterfallLabel(
  { x, y, width, value, index }: Omit<WaterfallLabelProps, "data">,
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
      ? "#15803D"
      : "#0F172A";

  return (
    <text
      x={nx + nw / 2}
      y={ny - 8}
      textAnchor="middle"
      fill={fill}
      fontSize={12}
      fontWeight={600}
      fontFamily="var(--font-public-sans), sans-serif"
    >
      {`${prefix}Rp${num.toFixed(2).replace(".", ",")} Jt`}
    </text>
  );
}

interface ProfitWaterfallChartProps {
  rawSteps: WaterfallStepInput[];
}

export function ProfitWaterfallChart({ rawSteps }: ProfitWaterfallChartProps) {
  const data = computeWaterfallData(rawSteps);

  return (
    <Card className="rounded-xl border-[#E5E7EB] bg-white py-4 shadow-xs">
      <CardHeader className="px-5 pb-1">
        <CardTitle className="text-sm font-semibold text-[#111111]">
          Progresi Laba Bersih Bulanan (Waterfall)
        </CardTitle>
        <CardDescription className="text-xs text-[#475569]">
          Simulasi bundling/repricing, bebas PPh 22 (PMK 37/2025), &amp; SAPA UMKM
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4 pb-0">
        <div className="block h-[268px] w-full min-w-0">
          <BarChart
            data={data}
            responsive
            style={{ width: "100%", height: "100%" }}
            margin={{ top: 26, right: 16, bottom: 4, left: 2 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="name"
              interval={0}
              tick={{ fontSize: 12, fill: "#475569" }}
              axisLine={{ stroke: "#E5E7EB" }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 16]}
              ticks={[0, 4, 8, 12, 16]}
              tickFormatter={(v: number) => `Rp${v} Jt`}
              tick={{ fontSize: 12, fill: "#475569" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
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
              isAnimationActive={false}
            >
              <LabelList
                dataKey="value"
                content={(labelProps) => renderWaterfallLabel(labelProps, data)}
              />
            </Bar>
          </BarChart>
        </div>
      </CardContent>
    </Card>
  );
}
