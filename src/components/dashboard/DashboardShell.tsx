"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { toast } from "sonner";
import { Info } from "lucide-react";
import { DashboardNavbar } from "./DashboardNavbar";
import { KpiCards } from "./KpiCards";
import { DEMO_DASHBOARD_DATA } from "./mock-data";
import { SkuTable } from "./SkuTable";

function ChartSkeleton() {
  return (
    <div className="h-[418px] w-full animate-pulse rounded-xl border border-border bg-white p-6">
      <div className="mb-2 h-5 w-56 rounded bg-muted" />
      <div className="mb-6 h-3.5 w-80 rounded bg-muted" />
      <div className="h-[310px] w-full rounded bg-muted/60" />
    </div>
  );
}

const SkuProfitBarChart = dynamic(
  () => import("@/components/charts/SkuProfitBarChart").then((m) => m.SkuProfitBarChart),
  { ssr: false, loading: () => <ChartSkeleton /> }
);

const ProfitWaterfallChart = dynamic(
  () => import("@/components/charts/ProfitWaterfallChart").then((m) => m.ProfitWaterfallChart),
  { ssr: false, loading: () => <ChartSkeleton /> }
);

export function DashboardShell() {
  const [isDemoActive, setIsDemoActive] = useState(true);
  const [isSimulated, setIsSimulated] = useState(false);

  const handleActivateDemo = () => {
    setIsDemoActive(true);
    setIsSimulated(false);
    toast.success("Mode Demo 1-Klik aktif", {
      description: "Dataset sintetis Toko Cantika Lokal (baseline Rp9,03 Jt) dimuat.",
    });
  };

  const handleResetDemo = () => {
    setIsDemoActive(true);
    setIsSimulated(false);
    toast.info("Data Demo direset ke baseline", {
      description: "Kondisi kembali ke Rp9,03 Jt/bln (1 SKU rugi, 1 SKU kritis).",
    });
  };

  const handleRunAuditPreview = () => {
    setIsSimulated((prev) => {
      const next = !prev;
      if (next) {
        toast.success("Pratinjau simulasi audit aktif", {
          description:
            "Proyeksi laba naik ke Rp14,30 Jt/bln. Panel Live Agent Trace & Gerbang HITL menyusul di fase integrasi.",
        });
      } else {
        toast.info("Kembali ke tampilan baseline Desember 2026");
      }
      return next;
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <DashboardNavbar
        storeName={DEMO_DASHBOARD_DATA.storeProfile.storeName}
        isDemoActive={isDemoActive}
        isSimulated={isSimulated}
        onActivateDemo={handleActivateDemo}
        onResetDemo={handleResetDemo}
        onRunAuditPreview={handleRunAuditPreview}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
        <KpiCards summary={DEMO_DASHBOARD_DATA.summary} isSimulated={isSimulated} />

        <section
          aria-label="Visualisasi Margin SKU dan Progresi Laba"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          <SkuProfitBarChart
            skus={DEMO_DASHBOARD_DATA.skus}
            isSimulated={isSimulated}
          />
          <ProfitWaterfallChart rawSteps={DEMO_DASHBOARD_DATA.waterfallSteps} />
        </section>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
          <Info className="mt-0.5 size-4 shrink-0 text-[#E37400]" aria-hidden="true" />
          <p className="leading-relaxed">
            <span className="font-semibold">Temuan Dana &amp; Kredit Tertahan (Rp628.405):</span>{" "}
            Klaim selisih pencairan escrow sebesar{" "}
            <span className="font-semibold tabular-nums">Rp600.000</span> (ACC-JPT-01{" "}
            <span className="tabular-nums">Rp285.000</span> &amp; FSH-BTK-03{" "}
            <span className="tabular-nums">Rp315.000</span>) serta koreksi Bukti Pungut Tambahan PPh
            22 bersaldo negatif akibat 85 paket retur sebesar{" "}
            <span className="font-semibold tabular-nums">-Rp28.405</span> (mengurangi setoran PPh
            22 masa pajak berikutnya).
          </p>
        </div>

        <SkuTable skus={DEMO_DASHBOARD_DATA.skus} isSimulated={isSimulated} />
      </main>
    </div>
  );
}
