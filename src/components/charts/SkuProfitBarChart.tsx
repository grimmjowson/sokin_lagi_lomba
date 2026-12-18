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
      ? "#B91C1C"
      : entry?.status === "KRITIS"
        ? "#B45309"
        : "#475569";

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

interface SkuBarLabelProps {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  height?: number | string;
  value?: unknown;
}

function SkuProfitBarLabel({ x, y, width, height, value }: SkuBarLabelProps) {
  const numVal = Number(value ?? 0);
  const nx = Number(x ?? 0);
  const ny = Number(y ?? 0);
  const nw = Number(width ?? 0);
  const nh = Number(height ?? 0);

  // Untuk batang negatif (kiri nol), label diletakkan di kanan garis x=0 (nx + nw + 8)
  // agar tidak pernah bertumpuk dengan label SKU pada sumbu-Y.
  const labelX = nx + nw + 8;
  const labelY = ny + nh / 2 + 4;
  const fill = numVal < 0 ? "#B91C1C" : "#0F172A";

  return (
    <text
      x={labelX}
      y={labelY}
      textAnchor="start"
      fill={fill}
      fontSize={12}
      fontWeight={600}
      fontFamily="var(--font-public-sans), sans-serif"
    >
      {formatRupiah(numVal)}
    </text>
  );
}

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
    <Card className="rounded-xl border-[#E5E7EB] bg-white py-4 shadow-xs">
      <CardHeader className="px-5 pb-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-sm font-semibold text-[#111111]">
              Laba Bersih Bulanan vs Take-Rate Efektif per SKU
            </CardTitle>
            <CardDescription className="text-xs text-[#475569]">
              {isSimulated
                ? "Kondisi pasca-intervensi: seluruh SKU berbalik positif"
                : "Baseline Des 2026 • ACC-JPT-01 rugi -Rp189.438 (37,95%)"}
            </CardDescription>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-[#B91C1C]" /> Rugi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-[#B45309]" /> Kritis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-xs bg-[#475569]" /> Sehat
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-0">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_86px]">
          <div className="block h-[268px] w-full min-w-0">
            <BarChart
              data={data}
              layout="vertical"
              responsive
              style={{ width: "100%", height: "100%" }}
              margin={{ top: 6, right: 76, bottom: 4, left: 2 }}
            >
              <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis
                type="number"
                domain={[-0.6, 5.2]}
                tickFormatter={(v: number) => `Rp${v} Jt`}
                tick={{ fontSize: 12, fill: "#475569" }}
                axisLine={{ stroke: "#E5E7EB" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="sku"
                width={90}
                tick={{ fontSize: 12, fontWeight: 600, fill: "#111111" }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine x={0} stroke="#475569" strokeWidth={1.5} />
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
                barSize={20}
                isAnimationActive={false}
              >
                <LabelList dataKey="profitRaw" content={SkuProfitBarLabel} />
              </Bar>
            </BarChart>
          </div>

          <div
            aria-label="Kolom Take-Rate Efektif per SKU"
            className="hidden h-[268px] flex-col justify-between border-l border-[#E5E7EB] py-2 pl-2.5 md:flex"
          >
            <span className="text-xs font-semibold tracking-wide text-[#475569] uppercase">
              Take-Rate
            </span>
            <div className="flex flex-1 flex-col justify-around py-1">
              {data.map((row) => (
                <div
                  key={row.sku}
                  className={`rounded-md px-2 py-0.5 text-right text-xs font-semibold tabular-nums ${
                    row.profitRaw < 0
                      ? "bg-[#FEE2E2] text-[#B91C1C]"
                      : row.status === "KRITIS"
                        ? "bg-[#FEF3C7] text-[#92400E]"
                        : "bg-[#F1F5F9] text-[#334155]"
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
