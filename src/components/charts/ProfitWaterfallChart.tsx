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
    ? "#1A73E8"
    : entry?.isBaseline
      ? "#AAAAAA"
      : (entry?.value ?? 0) >= 0
        ? "#1E8E3E"
        : "#D93025";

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

interface ProfitWaterfallChartProps {
  rawSteps: WaterfallStepInput[];
}

export function ProfitWaterfallChart({ rawSteps }: ProfitWaterfallChartProps) {
  const data = computeWaterfallData(rawSteps);

  return (
    <Card className="border-border bg-white shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-[#111111]">
          Progresi Laba Bersih Bulanan (Waterfall)
        </CardTitle>
        <CardDescription className="text-xs text-[#575B5F]">
          Simulasi bundling/repricing, bebas PPh 22 (PMK 37/2025), dan diskon 50% Lapis 1 SAPA UMKM
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="block h-[320px] w-full min-w-0">
          <BarChart
            data={data}
            responsive
            style={{ width: "100%", height: "100%" }}
            margin={{ top: 28, right: 20, bottom: 8, left: 4 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: "#575B5F" }}
              axisLine={{ stroke: "#E5E7EB" }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 16]}
              tickFormatter={(v: number) => `Rp${v} Jt`}
              tick={{ fontSize: 12, fill: "#575B5F" }}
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
                position="top"
                formatter={(val: unknown, index?: number) => {
                  const num = Number(val);
                  const step = typeof index === "number" ? data[index] : undefined;
                  const prefix = step && !step.isTotal && !step.isBaseline && num > 0 ? "+" : "";
                  return `${prefix}Rp${num.toFixed(2).replace(".", ",")} Jt`;
                }}
                style={{ fontSize: 12, fontWeight: 600, fill: "#111111" }}
              />
            </Bar>
          </BarChart>
        </div>
      </CardContent>
    </Card>
  );
}
