"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import {
  DEMO_DASHBOARD_DATA,
  formatCompactIdr,
  formatCompactJuta,
  formatRupiah,
} from "@/components/dashboard/mock-data";
import { ThemeToggle } from "@/components/ThemeToggle";

interface EntryGateProps {
  onEnterDemo: () => void;
  onStartOnboarding: () => void;
}

type FeatureTabId = "margin" | "escrow" | "tax" | "sapa";

const FAQ_ITEMS = [
  {
    q: "Apakah data penjualan dan NIK saya aman?",
    a: "Aman. Pembacaan file CSV dan pembuatan PDF berjalan 100% lokal di browser Anda tanpa unggah ke penyimpanan cloud. Anda juga bisa mencoba Mode Demo tanpa memasukkan data pribadi.",
  },
  {
    q: "Apakah Netto otomatis mengubah harga di Shopee, Tokopedia, atau TikTok Shop?",
    a: "Tidak pernah. Netto hanya menampilkan simulasi dan saran perbaikan. Semua perubahan wajib Anda tinjau dan setujui dulu, dan tidak ada perubahan otomatis ke Seller Center.",
  },
  {
    q: "Siapa yang berhak bebas potongan pajak 0,5% (PMK 37/2025)?",
    a: "Seller perorangan (bukan CV/PT) dengan total penjualan gabungan online dan offline tahun berjalan di bawah Rp500 Juta. Cukup unduh Surat Pernyataan A4 lalu unggah ke marketplace.",
  },
  {
    q: "Apa syarat diskon biaya admin 50% (SAPA UMKM)?",
    a: "Memiliki izin usaha (NIB) aktif, skala usaha Mikro atau Kecil, dan menjual 100% produk buatan lokal Indonesia. Diskon 50% memotong biaya admin dasar marketplace.",
  },
  {
    q: "Apakah saya wajib upload CSV untuk mencoba?",
    a: "Tidak wajib. Anda bisa klik Coba Demo 1-Klik untuk langsung menjelajah data contoh 5 produk, atau input produk toko Anda secara manual satu per satu.",
  },
  {
    q: "Bagaimana jika saya tidak tahu angka selisih escrow?",
    a: "Cukup biarkan 0 saat input manual. Jika Anda mengunggah CSV laporan penghasilan marketplace, Netto akan membantu menyorot produk yang berpotensi memiliki selisih pencairan.",
  },
];

export function EntryGate({ onEnterDemo, onStartOnboarding }: EntryGateProps) {
  const [activeTab, setActiveTab] = useState<FeatureTabId>("margin");
  const { summary } = DEMO_DASHBOARD_DATA;
  const previewSkus = [
    DEMO_DASHBOARD_DATA.skus[0],
    DEMO_DASHBOARD_DATA.skus[1],
    DEMO_DASHBOARD_DATA.skus[4],
  ];
  const rugiSample = DEMO_DASHBOARD_DATA.skus[0];
  const liftPctStr = summary.totalProfitLiftPct.toFixed(1).replace(".", ",");

  const featureTabs: {
    id: FeatureTabId;
    label: string;
    eyebrow: string;
    title: string;
    desc: string;
    cta: string;
  }[] = [
    {
      id: "margin",
      label: "Cek Produk Rugi",
      eyebrow: "Audit Margin per Produk",
      title: "Ketahuan produk mana yang diam-diam bikin rugi",
      desc: "Netto menghitung laba bersih asli setelah biaya admin, promo, kemasan, dan estimasi retur COD, lengkap dengan saran paket hemat 2 pcs atau penyesuaian harga.",
      cta: "Lihat contoh audit produk",
    },
    {
      id: "escrow",
      label: "Selisih Escrow",
      eyebrow: `Temuan ${formatRupiah(summary.escrowDiscrepancyTotal)}`,
      title: "Lacak pencairan marketplace yang kurang",
      desc: "Bandingkan uang pencairan dari Shopee, Tokopedia, dan TikTok Shop per produk agar selisih ongkir atau potongan retur ganda tidak dibiarkan hilang.",
      cta: "Cek simulasi klaim escrow",
    },
    {
      id: "tax",
      label: "Bebas Pajak 0,5%",
      eyebrow: `Hemat ${formatRupiah(summary.pph22MonthlySaving)} per bulan`,
      title: "Siapkan Surat Bebas Pajak 0,5% format resmi A4",
      desc: "Pantau total penjualan tahun berjalan terhadap batas Rp500 Juta. Jika masih di bawah batas, langsung unduh surat pernyataan siap unggah ke marketplace.",
      cta: "Lihat pratinjau surat PDF",
    },
    {
      id: "sapa",
      label: "Diskon Admin 50%",
      eyebrow: `Hemat ${formatCompactIdr(summary.sapaPostInterventionSaving)} per bulan`,
      title: "Cek syarat potongan separuh biaya admin lokal",
      desc: "Periksa kelayakan toko Anda untuk program SAPA UMKM (NIB aktif, skala Mikro/Kecil, produk lokal) dan salin daftar produk dalam satu klik.",
      cta: "Cek kelayakan toko",
    },
  ];

  const currentTab = featureTabs.find((t) => t.id === activeTab) ?? featureTabs[0];

  const workflowSteps = [
    {
      num: "01",
      icon: SlidersHorizontal,
      title: "Isi profil toko dan status pajak",
      desc: "Masukkan nama toko, skala usaha, dan perkiraan penjualan tahun ini agar status bebas pajak 0,5% otomatis terhitung.",
    },
    {
      num: "02",
      icon: FileText,
      title: "Unggah CSV atau tambah manual",
      desc: "Impor laporan penghasilan Shopee, Tokopedia, atau TikTok Shop, atau masukkan data produk satu per satu langsung di browser.",
    },
    {
      num: "03",
      icon: TrendingUp,
      title: "Tinjau saran dan setujui perbaikan",
      desc: "Lihat bedah potongan tiap produk, sesuaikan target harga bila perlu, lalu unduh surat bebas pajak resmi A4.",
    },
  ];

  return (
    <div className="min-h-screen bg-bg-canvas text-text-primary flex flex-col anim-view-enter">
      {/* Top Floating Editorial Navbar (Finora Light + Coinstax Obsidian Dark) */}
      <div className="sticky top-0 z-30 bg-bg-canvas/90 backdrop-blur-md border-b border-border-subtle">
        <header className="max-w-[1160px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5 shrink-0">
            <span className="w-8 h-8 rounded-full bg-accent-primary text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="font-semibold text-[18px] tracking-[-0.03em] text-text-primary">
              Netto<span className="text-accent-primary-text">.</span>
            </span>
          </a>

          <nav
            aria-label="Navigasi halaman utama"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium text-text-secondary"
          >
            <a href="#fitur" className="hover:text-text-primary transition-colors">
              Fitur
            </a>
            <a href="#cara-kerja" className="hover:text-text-primary transition-colors">
              Cara Kerja
            </a>
            <a href="#faq" className="hover:text-text-primary transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle variant="icon" />
            <button
              type="button"
              onClick={onStartOnboarding}
              className="hidden sm:inline-flex h-9 px-3.5 rounded-[9px] bg-bg-surface hover:bg-bg-subtle border border-border-strong text-xs font-semibold text-text-primary items-center transition-colors cursor-pointer"
            >
              Audit Toko Saya
            </button>
            <button
              type="button"
              onClick={onEnterDemo}
              className="h-9 px-4 rounded-[9px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Coba Demo Gratis</span>
            </button>
          </div>
        </header>
      </div>

      <main className="flex-1">
        {/* 1. Editorial Hero + Authentic Netto Dashboard Preview */}
        <section id="top" className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-14">
          <div className="max-w-[720px] mx-auto text-center space-y-5">
            <p className="text-xs font-medium text-text-muted tracking-wide uppercase">
              Untuk seller Shopee, Tokopedia, dan TikTok Shop
            </p>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-[-0.035em] text-text-primary leading-[1.06]">
              Ketahui laba bersih asli toko Anda, sebelum makin rugi.
            </h1>

            <p className="text-sm sm:text-base text-text-secondary max-w-[580px] mx-auto leading-relaxed">
              Netto membedah potongan marketplace per produk, melacak selisih escrow, dan
              menyiapkan surat bebas pajak 0,5% serta diskon admin 50% langsung di browser Anda.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onEnterDemo}
                className="w-full sm:w-auto h-11 px-6 rounded-[10px] bg-accent-primary hover:bg-accent-primary-hover text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Coba Demo 1-Klik</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onStartOnboarding}
                className="w-full sm:w-auto h-11 px-6 rounded-[10px] bg-bg-surface hover:bg-bg-subtle border border-border-strong text-text-primary font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Audit Toko Saya</span>
              </button>
            </div>

            <p className="text-xs text-text-muted pt-1">
              Tanpa login. Data penjualan diproses lokal di browser Anda.
            </p>
          </div>

          {/* Authentic Mini-Preview Mirroring the Actual Netto Dashboard */}
          <div className="mt-10 sm:mt-12 rounded-[18px] border border-border-subtle bg-bg-surface shadow-[0_20px_50px_-20px_rgba(17,24,20,0.12)] overflow-hidden">
            {/* Window Top Strip */}
            <div className="px-5 py-3 bg-bg-subtle/70 border-b border-border-subtle flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-accent-primary text-white text-[10px] font-bold flex items-center justify-center">
                  N
                </span>
                <span className="text-xs font-semibold text-text-primary">
                  Ringkasan Toko Cantika Lokal
                </span>
              </div>
              <span className="text-[11px] font-medium text-text-muted tabular-nums">
                Des 1 – 31, 2026
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-5 bg-bg-canvas/55">
              {/* Top Row: Finora Dark Emerald Hero + 2 KPI Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-6 hero-dark-emerald rounded-[14px] p-5 border border-[#1E3F2E] flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#C2D6CB]">
                      Estimasi Laba Bersih / Bln
                    </span>
                    <span className="text-[11px] font-semibold text-[#4ADE80] tabular-nums">
                      +{liftPctStr}% potensi naik
                    </span>
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2.5 tabular-nums">
                    <span className="text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em]">
                      {formatCompactJuta(summary.baselineMonthlyProfit)}
                    </span>
                    <span className="text-xs text-[#A7BDB1]">menuju</span>
                    <span className="text-xl sm:text-2xl font-bold text-[#4ADE80]">
                      {formatCompactJuta(summary.projectedOptimalProfit)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <span className="text-[11px] text-[#A7BDB1]">
                      Perubahan baru diterapkan setelah Anda setujui.
                    </span>
                    <button
                      type="button"
                      onClick={onEnterDemo}
                      className="h-8 px-3.5 rounded-[8px] bg-[#FFFFFF] hover:bg-[#F2F3F0] text-[#111814] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                    >
                      <span>Buka Demo</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-3 bg-bg-surface rounded-[14px] border border-border-subtle p-5 flex flex-col justify-between gap-3 tabular-nums">
                  <div className="text-xs font-medium text-text-muted">Selisih Escrow Tertahan</div>
                  <div className="text-2xl font-bold text-text-primary tracking-[-0.02em]">
                    {formatRupiah(summary.escrowDiscrepancyTotal)}
                  </div>
                  <div className="text-xs text-text-secondary">
                    Siap diajukan klaim dari 5 produk aktif.
                  </div>
                </div>

                <div className="lg:col-span-3 bg-bg-surface rounded-[14px] border border-border-subtle p-5 flex flex-col justify-between gap-3 tabular-nums">
                  <div className="text-xs font-medium text-text-muted">
                    Hemat Pajak &amp; Admin
                  </div>
                  <div className="text-2xl font-bold text-status-mint-text tracking-[-0.02em]">
                    +{formatCompactIdr(summary.pph22MonthlySaving + summary.sapaPostInterventionSaving)}
                  </div>
                  <div className="text-xs text-text-secondary">
                    Bebas pajak 0,5% dan diskon admin 50%.
                  </div>
                </div>
              </div>

              {/* Bottom Preview Table (Exact Finora Product Table Pattern) */}
              <div className="bg-bg-surface rounded-[14px] border border-border-subtle overflow-hidden">
                <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-text-primary">
                    Daftar Produk &amp; Laba (Contoh Toko)
                  </span>
                  <button
                    type="button"
                    onClick={onEnterDemo}
                    className="text-xs font-medium text-accent-primary-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Lihat semua 5 produk</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-xs tabular-nums">
                    <thead>
                      <tr className="bg-bg-canvas/75 border-b border-border-subtle text-[11px] font-medium text-text-muted">
                        <th className="px-4 py-2 font-medium">Kode SKU</th>
                        <th className="px-4 py-2 font-medium">Produk</th>
                        <th className="px-4 py-2 font-medium">Marketplace</th>
                        <th className="px-4 py-2 font-medium">Potongan</th>
                        <th className="px-4 py-2 font-medium text-right">Laba / Bln</th>
                        <th className="px-4 py-2 font-medium text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {previewSkus.map((sku) => {
                        const isRugi = sku.status === "RUGI";
                        const isTipis = sku.status === "KRITIS";
                        const isShopee = sku.channel === "Shopee";
                        return (
                          <tr key={sku.sku} className="bg-bg-surface">
                            <td className="px-4 py-3 font-data text-text-primary whitespace-nowrap">
                              #{sku.sku}
                            </td>
                            <td className="px-4 py-3 font-medium text-text-primary truncate max-w-[200px]">
                              {sku.name}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="inline-flex items-center gap-2 text-text-secondary">
                                <span
                                  className={`w-5 h-5 rounded-[5px] text-[9.5px] font-bold flex items-center justify-center text-white ${
                                    isShopee ? "bg-[#EE4D2D]" : "bg-[#111814] dark:bg-[#2A332E]"
                                  }`}
                                >
                                  {isShopee ? "S" : "T"}
                                </span>
                                <span>{sku.channel}</span>
                              </span>
                            </td>
                            <td className="px-4 py-3 text-text-secondary whitespace-nowrap">
                              {sku.effectiveTakeRatePct.toFixed(1).replace(".", ",")}%
                            </td>
                            <td
                              className={`px-4 py-3 font-semibold text-right whitespace-nowrap ${
                                isRugi
                                  ? "text-status-pink-text"
                                  : isTipis
                                    ? "text-text-primary"
                                    : "text-status-mint-text"
                              }`}
                            >
                              {sku.monthlyProfitBaseline >= 0 ? "+" : ""}
                              {formatRupiah(sku.monthlyProfitBaseline)}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  isRugi
                                    ? "bg-status-pink-bg text-status-pink-text"
                                    : isTipis
                                      ? "bg-status-amber-bg text-status-amber-text"
                                      : "bg-status-mint-bg text-status-mint-text"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isRugi
                                      ? "bg-status-pink-text"
                                      : isTipis
                                        ? "bg-status-amber-text"
                                        : "bg-status-mint-text"
                                  }`}
                                />
                                <span>
                                  {isRugi ? "Rugi" : isTipis ? "Margin Tipis" : "Sehat"}
                                </span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive 4-Tab Feature Showcase */}
        <section id="fitur" className="max-w-[1160px] mx-auto px-5 sm:px-8 py-14 border-t border-border-subtle space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-[540px]">
              <p className="text-xs font-medium text-text-muted uppercase tracking-wide">
                Fitur Utama
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-text-primary">
                Semua yang seller butuhkan untuk menjaga margin toko
              </h2>
            </div>

            {/* Finora Pill Tabs */}
            <div
              role="tablist"
              aria-label="Pilih fitur Netto"
              className="flex flex-wrap items-center gap-2"
            >
              {featureTabs.map((tab) => {
                const active = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-9 px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#111814] text-[#FFFFFF] dark:bg-[#F5F6F5] dark:text-[#0A0B0A]"
                        : "bg-bg-subtle hover:bg-border-subtle/70 text-text-secondary"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Feature Panel */}
          <div className="rounded-[16px] bg-bg-surface border border-border-subtle p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-medium text-accent-primary-text">
                {currentTab.eyebrow}
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-text-primary leading-snug">
                {currentTab.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">{currentTab.desc}</p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onEnterDemo}
                  className="h-10 px-5 rounded-[9px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{currentTab.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Concrete Data Preview */}
            <div className="lg:col-span-6">
              {activeTab === "margin" && (
                <div className="rounded-[12px] border border-border-subtle bg-bg-canvas p-5 space-y-4 tabular-nums">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-subtle">
                    <div>
                      <div className="text-xs font-semibold text-text-primary">
                        {rugiSample.name}
                      </div>
                      <div className="font-data text-[11px] text-text-muted">
                        #{rugiSample.sku} ({rugiSample.channel})
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-status-pink-bg text-status-pink-text text-[11px] font-semibold">
                      Rugi
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-[11px] text-text-muted">Kondisi sekarang</div>
                      <div className="text-lg font-bold text-status-pink-text mt-0.5">
                        {formatRupiah(rugiSample.monthlyProfitBaseline)}/bln
                      </div>
                      <div className="text-[11px] text-text-secondary mt-0.5">
                        Potongan total 33,2%
                      </div>
                    </div>
                    <div className="border-l border-border-subtle pl-4">
                      <div className="text-[11px] text-text-muted">Setelah paket isi 2</div>
                      <div className="text-lg font-bold text-status-mint-text mt-0.5">
                        +{formatRupiah(rugiSample.monthlyProfitProjected)}/bln
                      </div>
                      <div className="text-[11px] text-text-secondary mt-0.5">
                        Harga Rp49.000 per paket
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "escrow" && (
                <div className="rounded-[12px] border border-border-subtle bg-bg-canvas p-5 space-y-3 tabular-nums">
                  <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                    <span className="text-xs font-semibold text-text-primary">
                      Daftar Selisih Escrow Ditemukan
                    </span>
                    <span className="text-xs font-semibold text-accent-primary-text">
                      Total {formatRupiah(summary.escrowDiscrepancyTotal)}
                    </span>
                  </div>
                  <div className="divide-y divide-border-subtle text-xs">
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-text-secondary">
                        #ACC-JPT-01 (TikTok Shop)
                      </span>
                      <span className="font-semibold text-text-primary">Rp135.000</span>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-text-secondary">
                        #FSH-BLS-02 (TikTok Shop)
                      </span>
                      <span className="font-semibold text-text-primary">Rp150.000</span>
                    </div>
                    <div className="py-2 flex items-center justify-between">
                      <span className="text-text-secondary">
                        3 produk Shopee lainnya
                      </span>
                      <span className="font-semibold text-text-primary">Rp315.000</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "tax" && (
                <div className="rounded-[12px] border border-border-subtle bg-bg-canvas p-5 space-y-3 tabular-nums">
                  <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                    <span className="text-xs font-semibold text-text-primary">
                      Pemantauan Batas Bebas Pajak Rp500 Jt
                    </span>
                    <span className="text-xs font-semibold text-status-mint-text">
                      Bebas 0,5%
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-text-secondary">Total penjualan tahun ini</span>
                      <span className="font-semibold text-text-primary">
                        {formatCompactJuta(summary.ytdRevenue2026)} / 500 Jt
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-border-subtle overflow-hidden">
                      <div className="h-full w-[78%] rounded-full bg-accent-primary" />
                    </div>
                    <p className="text-[11px] text-text-muted pt-1">
                      Surat pernyataan format resmi PMK 37/2025 siap diunduh sebagai PDF A4.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "sapa" && (
                <div className="rounded-[12px] border border-border-subtle bg-bg-canvas p-5 space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                    <span className="text-xs font-semibold text-text-primary">
                      Checklist Syarat Diskon Admin 50%
                    </span>
                    <span className="text-xs font-semibold text-status-mint-text tabular-nums">
                      +{formatCompactIdr(summary.sapaPostInterventionSaving)}/bln
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-text-secondary">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>Izin usaha (NIB) aktif terdaftar</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>100% produk buatan lokal Indonesia</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>Skala usaha Mikro atau Kecil</span>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. How It Works (3 Crisp Steps) */}
        <section id="cara-kerja" className="max-w-[1160px] mx-auto px-5 sm:px-8 py-14 border-t border-border-subtle space-y-8">
          <div className="space-y-1.5 max-w-[540px]">
            <p className="text-xs font-medium text-text-muted uppercase tracking-wide">
              Cara Kerja
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-text-primary">
              Selesai diaudit dalam tiga langkah singkat
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {workflowSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-[14px] bg-bg-surface border border-border-subtle p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-[9px] bg-bg-subtle text-text-primary flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-data text-xs font-medium text-text-muted">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-text-primary">{step.title}</h3>
                  <p className="text-xs text-text-secondary leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Dark Forest-Emerald Closing CTA + 2-Column FAQ */}
        <section id="faq" className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-6 pb-14">
          <div className="hero-dark-emerald rounded-[18px] border border-[#1E3F2E] overflow-hidden">
            {/* Top Closing CTA */}
            <div className="px-6 sm:px-12 py-12 text-center max-w-[660px] mx-auto space-y-5">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-white leading-tight">
                Berhenti menebak untung-rugi. Cek kondisi toko Anda sekarang.
              </h2>
              <p className="text-sm text-[#A7BDB1]">
                Coba Mode Demo 1-Klik tanpa login, atau unggah laporan CSV toko Anda sendiri.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onEnterDemo}
                  className="w-full sm:w-auto h-11 px-6 rounded-[10px] bg-[#FFFFFF] hover:bg-[#F2F3F0] text-[#111814] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Coba Demo 1-Klik</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onStartOnboarding}
                  className="w-full sm:w-auto h-11 px-6 rounded-[10px] bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Audit Toko Saya</span>
                </button>
              </div>
            </div>

            <div className="mx-6 sm:mx-12 border-t border-white/10" />

            {/* 2-Column FAQ */}
            <div className="px-6 sm:px-12 py-12 space-y-6">
              <div className="text-center space-y-1.5">
                <h3 className="text-lg sm:text-xl font-semibold text-white">
                  Pertanyaan yang sering ditanyakan
                </h3>
                <p className="text-xs sm:text-sm text-[#A7BDB1]">
                  Jawaban singkat soal keamanan data, pajak 0,5%, dan diskon admin UMKM.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {FAQ_ITEMS.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-[12px] bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 px-5 py-4 transition-colors"
                  >
                    <summary className="flex items-center justify-between gap-4 text-xs sm:text-sm font-semibold text-white cursor-pointer list-none select-none">
                      <span>{item.q}</span>
                      <ChevronDown className="w-4 h-4 text-[#4ADE80] shrink-0 transition-transform duration-200 group-open:rotate-180" />
                    </summary>
                    <p className="text-xs text-[#C2D6CB] leading-relaxed mt-3 pt-3 border-t border-white/10">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-border-subtle bg-bg-surface">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-text-primary">
              Netto<span className="text-accent-primary-text">.</span>
            </span>
            <span>Tech League GDGoC IPB 2026</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>Diproses lokal di browser tanpa penyimpanan cloud.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
