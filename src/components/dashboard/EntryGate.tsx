"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CalendarClock,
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

export interface DemoDeepLinkTarget {
  tab?: "overview" | "sku" | "tax" | "audit";
  skuFilter?: "all" | "risk" | "escrow";
}

interface EntryGateProps {
  onEnterDemo: (target?: DemoDeepLinkTarget) => void;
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
    a: "Tidak wajib. Anda bisa klik Coba Demo Gratis untuk langsung menjelajah data contoh 5 produk, atau input produk toko Anda secara manual satu per satu.",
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
    target: DemoDeepLinkTarget;
  }[] = [
    {
      id: "margin",
      label: "Cek Produk Rugi",
      eyebrow: "Audit Margin per Produk",
      title: "Ketahuan produk mana yang diam-diam bikin rugi",
      desc: "Netto menghitung laba bersih asli setelah biaya admin, promo, kemasan, dan estimasi retur COD, lengkap dengan saran paket hemat 2 pcs atau penyesuaian harga.",
      cta: "Lihat produk rugi di tab Produk",
      target: { tab: "sku", skuFilter: "risk" },
    },
    {
      id: "escrow",
      label: "Selisih Escrow",
      eyebrow: `Temuan ${formatRupiah(summary.escrowDiscrepancyTotal)}`,
      title: "Lacak pencairan marketplace yang kurang",
      desc: "Bandingkan dana pencairan dari Shopee, Tokopedia, dan TikTok Shop per produk agar selisih ongkir atau potongan retur ganda tidak dibiarkan hilang.",
      cta: "Lihat daftar escrow di tab Produk",
      target: { tab: "sku", skuFilter: "escrow" },
    },
    {
      id: "tax",
      label: "Bebas Pajak 0,5%",
      eyebrow: `Hemat ${formatRupiah(summary.pph22MonthlySaving)} per bulan`,
      title: "Siapkan Surat Bebas Pajak 0,5% format resmi A4",
      desc: "Pantau total penjualan tahun berjalan terhadap batas Rp500 Juta. Jika masih di bawah batas, langsung unduh surat pernyataan resmi siap unggah ke marketplace.",
      cta: "Buka pratinjau surat PDF di tab Pajak",
      target: { tab: "tax" },
    },
    {
      id: "sapa",
      label: "Diskon Admin 50%",
      eyebrow: `Hemat ${formatCompactIdr(summary.sapaPostInterventionSaving)} per bulan`,
      title: "Cek syarat potongan separuh biaya admin lokal",
      desc: "Periksa kelayakan toko Anda untuk program SAPA UMKM (NIB aktif, skala Mikro/Kecil, produk lokal) dan salin daftar produk dalam satu klik.",
      cta: "Cek syarat diskon di tab Pajak & Admin",
      target: { tab: "tax" },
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
    <div className="min-h-screen bg-bg-outer p-2 sm:p-3.5 lg:p-4 text-text-primary anim-view-enter">
      {/* Outer Editorial Frame (Drime Bookend Shell) */}
      <div className="max-w-[1360px] mx-auto bg-bg-canvas rounded-[24px] sm:rounded-[32px] border border-border-subtle shadow-[0_24px_64px_-24px_rgba(17,24,20,0.14)] overflow-x-clip flex flex-col">
        <main className="flex flex-col">
          {/* ================================================================
              1. DRIME × CHRONOTASK HERO BOOKEND
                 Deep Forest-Emerald Dot-Grid Canvas + Drime Floating White Navbar
                 + ChronoTask Center Squircle Emblem & 4 Tilted Floating Widgets
             ================================================================ */}
          <section
            id="top"
            className="relative overflow-hidden rounded-[20px] sm:rounded-[28px] m-2 sm:m-3 border border-[#1B3A2B] bg-[#08150F] text-[#F4F5F2]"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 75% 58% at 50% 0%, rgba(21, 128, 61, 0.34) 0%, rgba(14, 83, 56, 0.16) 48%, rgba(8, 21, 15, 0) 78%), radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)",
              backgroundSize: "100% 100%, 20px 20px",
            }}
          >
            {/* Drime Signature Floating Crisp White Squircle Navbar */}
            <div className="relative z-20 px-4 sm:px-8 pt-4 sm:pt-6">
              <header className="max-w-[1100px] mx-auto h-14 sm:h-[60px] px-4 sm:px-5 rounded-[16px] bg-[#FFFFFF] border border-[#E5E7E3] shadow-[0_14px_34px_rgba(0,0,0,0.28)] flex items-center justify-between gap-4">
                <a href="#top" className="flex items-center gap-2.5 shrink-0">
                  <span className="w-7 h-7 rounded-[8px] bg-[#0E5338] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <span className="font-semibold text-[18px] tracking-[-0.03em] text-[#111814]">
                    Netto<span className="text-[#0E5338]">.</span>
                  </span>
                </a>

                <nav
                  aria-label="Navigasi halaman utama"
                  className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#434B46]"
                >
                  <a href="#preview" className="hover:text-[#111814] transition-colors">
                    Ringkasan
                  </a>
                  <a href="#fitur" className="hover:text-[#111814] transition-colors">
                    Fitur Utama
                  </a>
                  <a href="#cara-kerja" className="hover:text-[#111814] transition-colors">
                    Cara Kerja
                  </a>
                  <a href="#faq" className="hover:text-[#111814] transition-colors">
                    FAQ
                  </a>
                </nav>

                <div className="flex items-center gap-2 shrink-0">
                  <ThemeToggle variant="icon" />
                  <Link
                    href="/login"
                    className="h-9 px-3.5 rounded-[10px] hover:bg-[#F2F3F0] text-xs font-semibold text-[#111814] inline-flex items-center transition-colors"
                  >
                    Masuk
                  </Link>
                  <button
                    type="button"
                    onClick={onStartOnboarding}
                    className="hidden md:inline-flex h-9 px-3.5 rounded-[10px] bg-[#FFFFFF] hover:bg-[#F2F3F0] border border-[#D1D5D0] text-xs font-semibold text-[#111814] items-center transition-colors cursor-pointer"
                  >
                    Audit Toko Saya
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterDemo()}
                    className="h-9 px-4 rounded-[10px] bg-[#0E5338] hover:bg-[#0A3D28] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Coba Demo Gratis</span>
                  </button>
                </div>
              </header>
            </div>

            {/* ChronoTask Centered Hero Stage with 4 Corner Tactile Floating Widgets */}
            <div className="relative px-5 sm:px-10 pt-14 sm:pt-20 pb-20 sm:pb-28 lg:py-24 min-h-[480px] lg:min-h-[540px] flex flex-col items-center justify-center">
              {/* Floating Cluster 1 — Top-Left Sticky Audit Memo + Check Squircle (lg+) */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-10 left-7 xl:left-12 w-[205px] pointer-events-none select-none anim-float-slow"
              >
                <div className="relative">
                  <div className="absolute -bottom-7 -left-2 w-[148px] h-[126px] rounded-[16px] bg-white/[0.06] border border-white/10 rotate-[8deg]" />
                  <div className="relative rounded-[8px] bg-[#FEF9C3] border border-[#F3E89C] p-3.5 shadow-[0_18px_36px_rgba(0,0,0,0.34)] -rotate-[4deg]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] absolute -top-1 left-1/2 -translate-x-1/2 shadow-xs" />
                    <p className="text-[12px] leading-snug font-medium text-[#292512] pt-1">
                      Cek potongan promo, kemasan, dan retur COD sebelum margin toko tergerus tiap
                      akhir bulan.
                    </p>
                  </div>
                  <div className="absolute -bottom-5 left-5 w-11 h-11 rounded-[13px] bg-[#FFFFFF] shadow-[0_14px_28px_rgba(0,0,0,0.35)] flex items-center justify-center rotate-[4deg]">
                    <span className="w-7 h-7 rounded-[8px] bg-[#0E5338] text-white flex items-center justify-center">
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating Cluster 2 — Top-Right Tax Reminder Card + Clock Squircle (lg+) */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-10 right-7 xl:right-12 w-[230px] pointer-events-none select-none anim-float-slow-alt"
              >
                <div className="relative">
                  <div className="rounded-[16px] bg-[#FFFFFF] border border-[#E5E7E3] p-3.5 shadow-[0_20px_40px_rgba(0,0,0,0.34)] rotate-[5deg] space-y-2 text-[#111814]">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold">Pengingat Pajak</span>
                      <span className="text-[#5A635E]">PMK 37</span>
                    </div>
                    <div className="rounded-[10px] bg-[#F6F7F4] border border-[#E5E7E3] p-2.5 space-y-1 tabular-nums">
                      <div className="text-xs font-semibold text-[#111814]">Bebas Pajak 0,5%</div>
                      <div className="text-[11px] text-[#5A635E]">
                        Omzet {formatCompactJuta(summary.ytdRevenue2026)} / 500 Jt
                      </div>
                      <span className="inline-flex px-2 py-0.5 rounded-[6px] bg-[#E8F7EE] text-[#116B33] text-[10.5px] font-semibold">
                        Siap Unduh A4
                      </span>
                    </div>
                  </div>
                  <div className="absolute top-6 -left-7 w-11 h-11 rounded-[13px] bg-[#FFFFFF] shadow-[0_14px_28px_rgba(0,0,0,0.35)] flex items-center justify-center -rotate-[8deg]">
                    <CalendarClock className="w-5 h-5 text-[#0E5338]" />
                  </div>
                </div>
              </div>

              {/* Floating Cluster 3 — Bottom-Left Audit Produk Card (lg+) */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute bottom-6 left-7 xl:left-14 w-[240px] pointer-events-none select-none anim-float-slow-alt"
              >
                <div className="rounded-[16px] bg-[#FFFFFF] border border-[#E5E7E3] p-3.5 shadow-[0_20px_40px_rgba(0,0,0,0.34)] -rotate-[3deg] space-y-2.5 tabular-nums text-[#111814]">
                  <div className="text-xs font-semibold">Audit Produk</div>
                  <div className="space-y-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1.5 font-medium truncate">
                          <span className="w-4 h-4 rounded-[4px] bg-[#B91C1C] text-white text-[9.5px] font-bold flex items-center justify-center shrink-0">
                            !
                          </span>
                          <span className="truncate">Jepit Rambut Mutiara</span>
                        </span>
                        <span className="text-[#B91C1C] font-semibold shrink-0">-315rb</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#F2F3F0] overflow-hidden">
                        <div className="h-full w-[33%] rounded-full bg-[#B91C1C]" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1.5 font-medium truncate">
                          <span className="w-4 h-4 rounded-[4px] bg-[#0E5338] text-white text-[9.5px] font-bold flex items-center justify-center shrink-0">
                            ✓
                          </span>
                          <span className="truncate">Blouse Rayon Viscose</span>
                        </span>
                        <span className="text-[#116B33] font-semibold shrink-0">+3,6 Jt</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#F2F3F0] overflow-hidden">
                        <div className="h-full w-[86%] rounded-full bg-[#0E5338]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Cluster 4 — Bottom-Right Marketplace Squircle Tiles (lg+) */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute bottom-6 right-7 xl:right-14 w-[240px] pointer-events-none select-none anim-float-slow"
              >
                <div className="rounded-[16px] bg-[#FFFFFF] border border-[#E5E7E3] p-3.5 shadow-[0_20px_40px_rgba(0,0,0,0.34)] rotate-[3deg] space-y-2.5 text-[#111814]">
                  <div className="text-xs font-semibold">Marketplace Didukung</div>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="w-[62px] h-[62px] rounded-[13px] bg-[#F6F7F4] border border-[#E5E7E3] flex flex-col items-center justify-center -rotate-[5deg]">
                      <span className="w-7 h-7 rounded-[7px] bg-[#EE4D2D] text-white text-xs font-bold flex items-center justify-center">
                        S
                      </span>
                      <span className="text-[9px] font-medium text-[#5A635E] mt-1">Shopee</span>
                    </div>
                    <div className="w-[62px] h-[62px] rounded-[13px] bg-[#F6F7F4] border border-[#E5E7E3] flex flex-col items-center justify-center rotate-[3deg]">
                      <span className="w-7 h-7 rounded-[7px] bg-[#03AC0E] text-white text-[10.5px] font-bold flex items-center justify-center">
                        Tp
                      </span>
                      <span className="text-[9px] font-medium text-[#5A635E] mt-1">Tokped</span>
                    </div>
                    <div className="w-[62px] h-[62px] rounded-[13px] bg-[#F6F7F4] border border-[#E5E7E3] flex flex-col items-center justify-center -rotate-[4deg]">
                      <span className="w-7 h-7 rounded-[7px] bg-[#111814] text-white text-xs font-bold flex items-center justify-center">
                        T
                      </span>
                      <span className="text-[9px] font-medium text-[#5A635E] mt-1">TikTok</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Center ChronoTask Emblem + Dual-Tone Display Headline + Drime Crisp CTAs */}
              <div className="relative z-10 max-w-[620px] mx-auto text-center space-y-5">
                <div className="w-15 h-15 mx-auto rounded-[17px] bg-[#FFFFFF] shadow-[0_18px_36px_rgba(0,0,0,0.36)] flex items-center justify-center">
                  <span className="w-9 h-9 rounded-[10px] bg-[#0E5338] text-white flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.035em] leading-[1.07]">
                  <span className="block text-white">Hitung, audit, dan jaga</span>
                  <span className="block text-[#9DC7B2]">laba toko di satu tempat</span>
                </h1>

                <p className="text-sm sm:text-[15px] text-[#C2D6CB] max-w-[490px] mx-auto leading-relaxed">
                  Temukan produk yang diam-diam rugi, lacak selisih escrow, dan siapkan surat
                  bebas pajak 0,5% untuk Shopee, Tokopedia, dan TikTok Shop.
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEnterDemo()}
                    className="w-full sm:w-auto h-11 px-6 rounded-[11px] bg-[#FFFFFF] hover:bg-[#F2F3F0] text-[#111814] font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-[0_14px_30px_rgba(0,0,0,0.28)] transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span>Coba Demo 1-Klik</span>
                    <ArrowRight className="w-4 h-4 text-[#0E5338]" />
                  </button>
                  <button
                    type="button"
                    onClick={onStartOnboarding}
                    className="w-full sm:w-auto h-11 px-6 rounded-[11px] bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Audit Toko Saya</span>
                  </button>
                </div>

                <p className="text-xs text-[#9DC7B2]">
                  Tanpa login. Seluruh data diproses lokal di browser Anda.
                </p>
              </div>
            </div>
          </section>

          {/* ================================================================
              2. LIVE DASHBOARD SHOWCASE (Clean Finora Preview)
             ================================================================ */}
          <section id="preview" className="max-w-[1140px] w-full mx-auto px-5 sm:px-8 py-14 space-y-8">
            <div className="text-center max-w-[600px] mx-auto space-y-3">
              <span className="inline-flex items-center h-7 px-3 rounded-full bg-bg-surface border border-border-subtle shadow-[0_2px_8px_rgba(17,24,20,0.05)] text-xs font-medium text-text-secondary">
                Ringkasan Dashboard
              </span>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.12]">
                <span className="text-text-primary">Pantau semua angka penting</span>{" "}
                <span className="text-text-muted">dalam satu layar bersih</span>
              </h2>
            </div>

            <div className="rounded-[20px] border border-border-subtle bg-bg-surface p-3 sm:p-5 shadow-[0_20px_54px_-24px_rgba(17,24,20,0.14)]">
              <div className="rounded-[14px] border border-border-subtle bg-bg-canvas/70 overflow-hidden">
                <div className="px-5 py-3 bg-bg-surface border-b border-border-subtle flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-accent-primary text-white text-[10px] font-bold flex items-center justify-center">
                      N
                    </span>
                    <span className="text-xs font-semibold text-text-primary">
                      Toko Cantika Lokal, Semarang
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-text-muted tabular-nums">
                    Des 1 – 31, 2026
                  </span>
                </div>

                <div className="p-4 sm:p-6 space-y-5">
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
                          onClick={() => onEnterDemo()}
                          className="h-8 px-3.5 rounded-[8px] bg-[#FFFFFF] hover:bg-[#F2F3F0] text-[#111814] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                        >
                          <span>Buka Demo</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-3 bg-bg-surface rounded-[14px] border border-border-subtle p-5 flex flex-col justify-between gap-3 tabular-nums">
                      <div className="text-xs font-medium text-text-muted">Selisih Escrow</div>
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
                        +
                        {formatCompactIdr(
                          summary.pph22MonthlySaving + summary.sapaPostInterventionSaving
                        )}
                      </div>
                      <div className="text-xs text-text-secondary">
                        Bebas pajak 0,5% dan diskon admin 50%.
                      </div>
                    </div>
                  </div>

                  {/* Product Ledger Preview */}
                  <div className="bg-bg-surface rounded-[14px] border border-border-subtle overflow-hidden">
                    <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-text-primary">
                        Daftar Produk &amp; Laba
                      </span>
                      <button
                        type="button"
                        onClick={() => onEnterDemo({ tab: "sku", skuFilter: "all" })}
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
                                        isShopee
                                          ? "bg-[#EE4D2D]"
                                          : "bg-[#111814] dark:bg-[#2A332E]"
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
            </div>
          </section>

          {/* ================================================================
              3. DRIME INTERACTIVE 4-TAB STAGE + CHRONOTASK 2×2 BENTO HIGHLIGHTS
             ================================================================ */}
          <section id="fitur" className="max-w-[1140px] w-full mx-auto px-5 sm:px-8 py-14 border-t border-border-subtle space-y-8">
            <div className="text-center max-w-[600px] mx-auto space-y-3">
              <span className="inline-flex items-center h-7 px-3 rounded-full bg-bg-surface border border-border-subtle shadow-[0_2px_8px_rgba(17,24,20,0.05)] text-xs font-medium text-text-secondary">
                Fitur Utama
              </span>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.12]">
                <span className="text-text-primary">Semua alat bantu seller</span>{" "}
                <span className="text-text-muted">tanpa ribet rumus Excel</span>
              </h2>
            </div>

            {/* Drime Interactive Pill Tab Selector */}
            <div className="flex justify-center">
              <div
                role="tablist"
                aria-label="Pilih fitur Netto"
                className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full bg-bg-surface border border-border-subtle shadow-[0_2px_10px_rgba(17,24,20,0.04)]"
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
                      className={`h-9 px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#111814] text-[#FFFFFF] dark:bg-[#F5F6F5] dark:text-[#0A0B0A]"
                          : "text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Feature Stage Card */}
            <div
              key={activeTab}
              className="rounded-[20px] bg-bg-surface border border-border-subtle p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_12px_36px_-18px_rgba(17,24,20,0.08)] anim-panel-switch"
            >
              <div className="lg:col-span-6 space-y-4">
                <div className="text-xs font-semibold text-accent-primary-text">
                  {currentTab.eyebrow}
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-text-primary leading-snug">
                  {currentTab.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">{currentTab.desc}</p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onEnterDemo(currentTab.target)}
                    className="group text-xs font-semibold text-accent-primary-text hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{currentTab.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                {activeTab === "margin" && (
                  <div className="rounded-[14px] border border-border-subtle bg-bg-canvas p-5 space-y-4 tabular-nums">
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
                          Rp49.000 per paket
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "escrow" && (
                  <div className="rounded-[14px] border border-border-subtle bg-bg-canvas p-5 space-y-3 tabular-nums">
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
                        <span className="text-text-secondary">#ACC-JPT-01 (TikTok Shop)</span>
                        <span className="font-semibold text-text-primary">Rp135.000</span>
                      </div>
                      <div className="py-2 flex items-center justify-between">
                        <span className="text-text-secondary">#FSH-BLS-02 (TikTok Shop)</span>
                        <span className="font-semibold text-text-primary">Rp150.000</span>
                      </div>
                      <div className="py-2 flex items-center justify-between">
                        <span className="text-text-secondary">3 produk Shopee lainnya</span>
                        <span className="font-semibold text-text-primary">Rp315.000</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "tax" && (
                  <div className="rounded-[14px] border border-border-subtle bg-bg-canvas p-5 space-y-3 tabular-nums">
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
                  <div className="rounded-[14px] border border-border-subtle bg-bg-canvas p-5 space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                      <span className="text-xs font-semibold text-text-primary">
                        Checklist Syarat Diskon Admin 50%
                      </span>
                      <span className="text-xs font-semibold text-status-mint-text tabular-nums">
                        +{formatCompactIdr(summary.sapaPostInterventionSaving)}/bln
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-[8px] bg-bg-surface border border-border-subtle text-text-primary">
                        <Check className="w-3.5 h-3.5 text-status-mint-text" /> NIB Aktif
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-[8px] bg-bg-surface border border-border-subtle text-text-primary">
                        <Check className="w-3.5 h-3.5 text-status-mint-text" /> 100% Produk Lokal
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-[8px] bg-bg-surface border border-border-subtle text-text-primary">
                        <Check className="w-3.5 h-3.5 text-status-mint-text" /> Usaha Mikro / Kecil
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ================================================================
              4. 3-STEP WORKFLOW (ChronoTask Clean Cards)
             ================================================================ */}
          <section id="cara-kerja" className="max-w-[1140px] w-full mx-auto px-5 sm:px-8 py-14 border-t border-border-subtle space-y-10">
            <div className="text-center max-w-[600px] mx-auto space-y-3">
              <span className="inline-flex items-center h-7 px-3 rounded-full bg-bg-surface border border-border-subtle shadow-[0_2px_8px_rgba(17,24,20,0.05)] text-xs font-medium text-text-secondary">
                Cara Kerja
              </span>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.12]">
                <span className="text-text-primary">Selesai diaudit</span>{" "}
                <span className="text-text-muted">dalam tiga langkah singkat</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {workflowSteps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="rounded-[18px] bg-bg-surface border border-border-subtle p-6 space-y-3 shadow-[0_8px_24px_-16px_rgba(17,24,20,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_14px_30px_-14px_rgba(17,24,20,0.12)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-[11px] bg-bg-canvas border border-border-subtle text-text-primary flex items-center justify-center">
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

          {/* ================================================================
              5. DRIME BOTTOM DARK BOOKEND CTA + 2-COLUMN FAQ
             ================================================================ */}
          <section
            id="faq"
            className="relative overflow-hidden rounded-[20px] sm:rounded-[28px] m-2 sm:m-3 border border-[#1B3A2B] bg-[#08150F] text-[#F4F5F2]"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(21, 128, 61, 0.28) 0%, rgba(8, 21, 15, 0) 72%), radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px)",
              backgroundSize: "100% 100%, 20px 20px",
            }}
          >
            <div className="px-6 sm:px-12 py-14 text-center max-w-[660px] mx-auto space-y-5">
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-white leading-tight">
                Berhenti menebak untung-rugi. Cek kondisi toko Anda sekarang.
              </h2>
              <p className="text-sm text-[#A7BDB1]">
                Mulai dari Mode Demo 1-Klik tanpa login, atau unggah laporan CSV toko Anda sendiri.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onEnterDemo()}
                  className="w-full sm:w-auto h-11 px-6 rounded-[11px] bg-[#FFFFFF] hover:bg-[#F2F3F0] text-[#111814] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Coba Demo 1-Klik</span>
                  <ArrowRight className="w-4 h-4 text-[#0E5338]" />
                </button>
                <button
                  type="button"
                  onClick={onStartOnboarding}
                  className="w-full sm:w-auto h-11 px-6 rounded-[11px] bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Audit Toko Saya</span>
                </button>
              </div>
            </div>

            <div className="mx-6 sm:mx-12 border-t border-white/10" />

            <div className="px-6 sm:px-12 py-12 max-w-[1100px] mx-auto space-y-7">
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
                    className="group rounded-[14px] bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 px-5 py-4 transition-colors"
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
          </section>
        </main>

        {/* Clean Minimal Footer */}
        <footer className="px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted">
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
        </footer>
      </div>
    </div>
  );
}
