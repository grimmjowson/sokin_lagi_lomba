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
      ? "url(#km-hatch-pink)"
      : entry?.status === "KRITIS"
        ? "url(#km-hatch-blue)"
        : "url(#km-hatch-green)";

  return (
    <Rectangle
      x={props.x}
      y={props.y}
      width={props.width}
      height={props.height}
      fill={fill}
      radius={profit < 0 ? [999, 0, 0, 999] : [0, 999, 999, 0]}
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

  const labelX = nx + nw + 8;
  const labelY = ny + nh / 2 + 4;
  const fill = numVal < 0 ? "#BE185D" : "#0F172A";

  return (
    <text
      x={labelX}
      y={labelY}
      textAnchor="start"
      fill={fill}
      fontSize={11.5}
      fontWeight={700}
      fontFamily="var(--font-plus-jakarta), sans-serif"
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
  const displayed = skus.slice(0, 6);
  const data: SkuChartPoint[] = displayed.map((item) => {
    const profit = item.monthlyProfitBaseline;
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

  const minMillions = Math.min(-0.4, ...data.map((d) => d.profitMillions * 1.15));
  const maxMillions = Math.max(4.6, ...data.map((d) => d.profitMillions * 1.18));
  const rugiCount = data.filter((d) => d.profitRaw < 0).length;
  const kritisCount = data.filter((d) => d.status === "KRITIS").length;
  const topTakeRateSku = [...displayed].sort(
    (a, b) => b.effectiveTakeRatePct - a.effectiveTakeRatePct
  )[0];

  return (
    <div className="bg-white rounded-[18px] border border-border-subtle p-5 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-text-primary">
            Laba Bersih vs Take-Rate {skus.length} SKU
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            {isSimulated
              ? `Pasca-eksekusi Des 2026 • Seluruh ${skus.length} SKU sehat`
              : `Baseline Des 2026 • ${rugiCount} SKU rugi, ${kritisCount} SKU kritis`}
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-text-secondary">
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

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_84px]">
        <div className="block h-[256px] w-full min-w-0">
          <BarChart
            data={data}
            layout="vertical"
            responsive
            style={{ width: "100%", height: "100%" }}
            margin={{ top: 6, right: 86, bottom: 4, left: 2 }}
          >
            <defs>
              <pattern
                id="km-hatch-green"
                width="7"
                height="7"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="7" height="7" fill="#16A34A" />
                <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255,255,255,0.34)" strokeWidth="2.5" />
              </pattern>
              <pattern
                id="km-hatch-blue"
                width="7"
                height="7"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="7" height="7" fill="#2563EB" />
                <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255,255,255,0.34)" strokeWidth="2.5" />
              </pattern>
              <pattern
                id="km-hatch-pink"
                width="7"
                height="7"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="7" height="7" fill="#EC4899" />
                <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(255,255,255,0.34)" strokeWidth="2.5" />
              </pattern>
            </defs>
            <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="#E6ECF2" />
            <XAxis
              type="number"
              domain={[Math.floor(minMillions * 2) / 2, Math.ceil(maxMillions)]}
              tickFormatter={(v: number) => `Rp${v} Jt`}
              tick={{ fontSize: 11, fill: "#526075" }}
              axisLine={{ stroke: "#E6ECF2" }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="sku"
              width={86}
              tick={{ fontSize: 11.5, fontWeight: 600, fill: "#0F172A" }}
              axisLine={false}
              tickLine={false}
            />
            <ReferenceLine x={0} stroke="#526075" strokeWidth={1.25} />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E6ECF2",
                fontSize: "12px",
                boxShadow: "0 10px 24px rgba(15,23,42,0.08)",
              }}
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
              barSize={18}
              isAnimationActive={true}
              animationDuration={450}
            >
              <LabelList dataKey="profitRaw" content={SkuProfitBarLabel} />
            </Bar>
          </BarChart>
        </div>

        <div
          aria-label="Kolom Take-Rate Efektif per SKU"
          className="hidden h-[256px] flex-col justify-between border-l border-border-subtle py-2 pl-2.5 md:flex"
        >
          <span className="text-[10.5px] font-bold tracking-wide text-text-muted uppercase">
            Take-Rate
          </span>
          <div className="flex flex-1 flex-col justify-around py-1">
            {data.map((row) => (
              <div
                key={row.sku}
                className={`rounded-full px-2 py-0.5 text-right text-[11px] font-semibold tabular-nums ${
                  row.profitRaw < 0
                    ? "bg-status-pink-bg text-status-pink-text"
                    : row.status === "KRITIS"
                      ? "bg-status-amber-bg text-status-amber-text"
                      : "bg-bg-subtle text-text-secondary"
                }`}
              >
                {row.takeRateLabel}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-bg-subtle flex items-center justify-between text-[11px] text-text-muted">
        <span>
          Take-rate marketplace tertinggi:{" "}
          {topTakeRateSku
            ? `${topTakeRateSku.sku} (${topTakeRateSku.effectiveTakeRatePct
                .toFixed(2)
                .replace(".", ",")}%)`
            : "-"}
        </span>
        <span className="font-semibold text-accent-primary-text">{skus.length} SKU aktif</span>
      </div>
    </div>
  );
}
