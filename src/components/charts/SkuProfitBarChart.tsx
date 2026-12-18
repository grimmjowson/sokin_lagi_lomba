"use client";

import {
  Bar,
  BarChart,
  type BarShapeProps,
  CartesianGrid,
  LabelList,
  Rectangle,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah, type DashboardSkuRow } from "@/components/dashboard/mock-data";

interface SkuChartPoint {
  sku: string;
  name: string;
  channel: string;
  profitMillions: number;
  profitRaw: number;
  takeRateLabel: string;
  status: DashboardSkuRow["status"];
}

const SkuBarShape = (props: BarShapeProps) => {
  const entry = props.payload as SkuChartPoint | undefined;
  const profit = entry?.profitRaw ?? 0;
  const fill =
    profit < 0
      ? "#D93025"
      : entry?.status === "KRITIS"
        ? "#E37400"
        : "#64748B";

  return (
    <Rectangle
      x={props.x}
      y={props.y}
      width={props.width}
      height={props.height}
      fill={fill}
      radius={profit < 0 ? [4, 0, 0, 4] : [0, 4, 4, 0]}
    />
  );
};

interface SkuProfitBarChartProps {
  skus: DashboardSkuRow[];
  isSimulated: boolean;
}

export function SkuProfitBarChart({ skus, isSimulated }: SkuProfitBarChartProps) {
  const data: SkuChartPoint[] = skus.map((item) => {
    const profit = isSimulated ? item.monthlyProfitProjected : item.monthlyProfitBaseline;
    return {
      sku: item.sku,
      name: item.name,
      channel: item.channel,
      profitMillions: Number((profit / 1_000_000).toFixed(3)),
      profitRaw: profit,
      takeRateLabel: `${item.effectiveTakeRatePct.toFixed(2).replace(".", ",")}%`,
      status: isSimulated ? "SEHAT" : item.status,
    };
  });

  return (
    <Card className="border-border bg-white shadow-none">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base font-semibold text-[#111111]">
              Laba Bersih Bulanan vs Take-Rate Efektif per SKU
            </CardTitle>
            <CardDescription className="text-xs text-[#575B5F]">
              {isSimulated
                ? "Kondisi pasca-intervensi: seluruh SKU berbalik positif"
                : "Baseline Des 2026 • ACC-JPT-01 rugi -Rp189.438 (Take-Rate 37,95%)"}
            </CardDescription>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-[#575B5F]">
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-xs bg-[#D93025]" /> Rugi
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-xs bg-[#E37400]" /> Kritis
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-xs bg-[#64748B]" /> Sehat
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_92px]">
          <div className="block h-[320px] w-full min-w-0">
            <BarChart
              data={data}
              layout="vertical"
              responsive
              style={{ width: "100%", height: "100%" }}
              margin={{ top: 12, right: 64, bottom: 8, left: 16 }}
            >
              <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis
                type="number"
                domain={[-0.6, 5.2]}
                tickFormatter={(v: number) => `Rp${v} Jt`}
                tick={{ fontSize: 12, fill: "#575B5F" }}
                axisLine={{ stroke: "#E5E7EB" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="sku"
                width={96}
                tick={{ fontSize: 12, fontWeight: 600, fill: "#111111" }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine x={0} stroke="#575B5F" strokeWidth={1.5} />
              <Tooltip
                formatter={(_value, _name, item) => {
                  const d = item.payload as SkuChartPoint | undefined;
                  if (!d) return ["", ""];
                  return [
                    `${formatRupiah(d.profitRaw)} (Take-Rate ${d.takeRateLabel})`,
                    `${d.sku} • ${d.channel}`,
                  ];
                }}
              />
              <Bar
                dataKey="profitMillions"
                shape={SkuBarShape}
                barSize={24}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey="profitRaw"
                  position="right"
                  formatter={(val: unknown) => formatRupiah(Number(val))}
                  style={{ fontSize: 11, fontWeight: 600, fill: "#111111" }}
                />
              </Bar>
            </BarChart>
          </div>

          <div
            aria-label="Kolom Take-Rate Efektif per SKU"
            className="hidden h-[320px] flex-col justify-between border-l border-border/70 py-4 pl-3 md:flex"
          >
            <span className="text-[11px] font-semibold tracking-wide text-[#575B5F] uppercase">
              Take-Rate
            </span>
            <div className="flex flex-1 flex-col justify-around py-2">
              {data.map((row) => (
                <div
                  key={row.sku}
                  className={`rounded-md px-2 py-1 text-right text-xs font-semibold tabular-nums ${
                    row.profitRaw < 0
                      ? "bg-[#FEF2F2] text-[#D93025]"
                      : row.status === "KRITIS"
                        ? "bg-[#FFFBEB] text-[#E37400]"
                        : "bg-[#F8FAFC] text-[#334155]"
                  }`}
                >
                  {row.takeRateLabel}
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
