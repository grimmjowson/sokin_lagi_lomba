"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BadgePercent,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Wallet,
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
    a: "Aman. Pembacaan file CSV dan pembuatan PDF berjalan 100% lokal di browser Anda tanpa unggah ke Cloud Storage. Anda juga bisa mencoba Mode Demo tanpa data pribadi.",
  },
  {
    q: "Apakah AI otomatis mengubah harga di Shopee atau TikTok Shop?",
    a: "Tidak pernah. Netto hanya menampilkan simulasi dan rekomendasi. Semua perubahan wajib Anda tinjau dan setujui dulu, dan tidak ada ubah otomatis ke Seller Center.",
  },
  {
    q: "Siapa yang berhak bebas potongan pajak 0,5% (PMK 37/2025)?",
    a: "Seller perorangan (bukan CV/PT) dengan total penjualan gabungan online + offline tahun berjalan di bawah Rp500 Juta. Cukup unduh Surat Pernyataan A4 lalu unggah ke marketplace.",
  },
  {
    q: "Apa syarat diskon biaya admin 50% (SAPA UMKM)?",
    a: "Memiliki izin usaha (NIB) aktif, skala usaha Mikro atau Kecil, dan menjual 100% produk buatan lokal Indonesia. Diskon 50% memotong biaya admin dasar marketplace.",
  },
  {
    q: "Apakah saya wajib upload CSV untuk mencoba?",
    a: "Tidak wajib. Anda bisa klik Mode Demo 1-Klik untuk langsung menjelajah data contoh 5 produk, atau input produk toko Anda secara manual satu per satu.",
  },
  {
    q: "Bagaimana jika saya tidak tahu angka selisih escrow?",
    a: "Cukup biarkan 0 saat input manual. Jika Anda mengunggah CSV laporan penghasilan Shopee/TikTok Shop, Netto akan membantu menyorot produk yang berpotensi selisih.",
  },
];

export function EntryGate({ onEnterDemo, onStartOnboarding }: EntryGateProps) {
  const [activeTab, setActiveTab] = useState<FeatureTabId>("margin");
  const { summary } = DEMO_DASHBOARD_DATA;
  const rugiSample = DEMO_DASHBOARD_DATA.skus[0];
  const liftPctStr = summary.totalProfitLiftPct.toFixed(1).replace(".", ",");

  const featureTabs: {
    id: FeatureTabId;
    label: string;
    title: string;
    desc: string;
    cta: string;
    badge: string;
  }[] = [
    {
      id: "margin",
      label: "Cek Produk Rugi",
      title: "Ketahuan produk mana yang bikin boncos",
      desc: "Netto menghitung laba bersih asli setelah dipotong admin, promo, packing, dan retur COD—lengkap dengan saran paket isi 2 atau penyesuaian harga.",
      cta: "Lihat contoh audit produk",
      badge: "Deteksi Rugi Otomatis",
    },
    {
      id: "escrow",
      label: "Selisih Escrow",
      title: "Lacak uang pencairan yang kurang",
      desc: "Bandingkan hasil pencairan Shopee & TikTok Shop per produk agar potongan ongkir retur ganda atau selisih ongkir tidak dibiarkan hilang.",
      cta: "Cek simulasi klaim escrow",
      badge: `Temuan ${formatRupiah(summary.escrowDiscrepancyTotal)}`,
    },
    {
      id: "tax",
      label: "Bebas Pajak 0,5%",
      title: "Cetak Surat Bebas PPh 22 format resmi A4",
      desc: "Pantau total penjualan tahun berjalan terhadap batas Rp500 Juta. Jika masih di bawah batas, langsung unduh surat pernyataan 9 kolom siap unggah.",
      cta: "Lihat pratinjau surat PDF",
      badge: `Hemat ${formatRupiah(summary.pph22MonthlySaving)}/bln`,
    },
    {
      id: "sapa",
      label: "Diskon Admin 50%",
      title: "Pangkas separuh biaya admin dasar UMKM",
      desc: "Cek otomatis 4 syarat program SAPA UMKM (izin usaha NIB, produk lokal, skala Mikro/Kecil) dan salin daftar produk siap daftar sebelum Kamis malam.",
      cta: "Cek kelayakan diskon 50%",
      badge: `Hemat +${formatCompactIdr(summary.sapaPostInterventionSaving)}/bln`,
    },
  ];

  const currentTab = featureTabs.find((t) => t.id === activeTab) || featureTabs[0];

  const sixBenefits = [
    {
      icon: TrendingUp,
      title: "Laba bersih asli per produk",
      desc: "Bukan cuma omzet kotor—semua potongan admin, promo, packing, dan retur dihitung transparan.",
      link: "Lihat simulasi",
    },
    {
      icon: Wallet,
      title: "Deteksi selisih escrow",
      desc: "Sorot batch Shopee & TikTok Shop yang pencairannya lebih kecil dari seharusnya agar bisa diklaim.",
      link: "Cek selisih",
    },
    {
      icon: FileText,
      title: "PDF pajak A4 siap cetak",
      desc: "Surat Pernyataan PMK 37/2025 dibuat 100% lokal di browser lengkap dengan kotak meterai 24×30 mm.",
      link: "Coba cetak PDF",
    },
    {
      icon: BadgePercent,
      title: "Cek diskon admin 50%",
      desc: "Evaluasi otomatis syarat SAPA UMKM dan jadwal pengajuan mingguan setiap Kamis malam.",
      link: "Cek syarat",
    },
    {
      icon: SlidersHorizontal,
      title: "Kendali penuh di tangan Anda",
      desc: "AI berhenti di gerbang persetujuan. Anda bisa ubah harga simulasi atau tolak dengan nol perubahan.",
      link: "Uji persetujuan",
    },
    {
      icon: Lock,
      title: "100% privat tanpa login",
      desc: "File CSV diproses di memori browser tanpa Cloud Storage. Mulai audit dalam hitungan detik.",
      link: "Mulai sekarang",
    },
  ];

  return (
    <div className="min-h-screen bg-bg-outer p-2 sm:p-4 lg:p-5">
      <div className="max-w-[1360px] mx-auto bg-bg-canvas rounded-[24px] sm:rounded-[32px] shadow-[0_24px_60px_rgba(15,23,42,0.10)] border border-white overflow-x-clip flex flex-col anim-view-enter">
        {/* ================================================================
            1. TOP DARK BOOKEND HERO + FLOATING PILL NAVBAR (Drime Pattern)
           ================================================================ */}
        <section
          id="top"
          className="relative overflow-hidden rounded-[22px] sm:rounded-[30px] m-2 sm:m-3 bg-[#081420] text-[#F1F5F9] border border-[#163047]"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 72% 55% at 50% 0%, rgba(14, 165, 217, 0.28) 0%, rgba(12, 58, 86, 0.22) 45%, rgba(8, 20, 32, 0) 78%)",
          }}
        >
          {/* Floating Pill Navbar */}
          <div className="px-4 sm:px-8 pt-5 sm:pt-6">
            <header className="max-w-[980px] mx-auto h-14 px-3 sm:px-4 rounded-full bg-white/95 dark:bg-[#111927]/95 backdrop-blur-md border border-border-subtle shadow-[0_10px_30px_rgba(0,0,0,0.22)] flex items-center justify-between gap-3">
              <a href="#top" className="flex items-center gap-2 pl-1.5 shrink-0">
                <div className="w-7 h-7 rounded-[9px] bg-accent-primary text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="font-display font-semibold text-[17px] tracking-[-0.03em] text-text-primary">
                  Netto<span className="text-accent-primary">.</span>
                </span>
              </a>

              <nav
                aria-label="Navigasi landing page"
                className="hidden md:flex items-center gap-6 text-xs font-semibold text-text-secondary"
              >
                <a href="#fitur" className="hover:text-text-primary transition-colors">
                  Fitur Utama
                </a>
                <a href="#keunggulan" className="hover:text-text-primary transition-colors">
                  Keunggulan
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
                  className="hidden sm:inline-flex h-8 px-3.5 rounded-full border border-border-strong text-xs font-semibold text-text-primary hover:bg-bg-subtle items-center transition-colors cursor-pointer"
                >
                  Audit Toko Saya
                </button>
                <button
                  type="button"
                  onClick={onEnterDemo}
                  className="h-8 px-4 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <span>Coba Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </header>
          </div>

          {/* Centered Hero Copy */}
          <div className="px-5 sm:px-8 pt-10 sm:pt-14 pb-10 text-center max-w-[780px] mx-auto space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11.5px] font-semibold text-[#7DD3FC]">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>100% Lokal di Browser • Tanpa Login • Khusus Seller Shopee &amp; TikTok Shop</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-semibold tracking-[-0.035em] text-white leading-[1.04]">
              Cek Laba Bersih Asli Toko Anda, Tanpa Ribet.
            </h1>

            <p className="text-sm sm:text-base text-[#94A3B8] max-w-[600px] mx-auto leading-relaxed">
              Jualan ramai tapi uang nggak kumpul? Netto bantu temukan produk yang diam-diam rugi,
              lacak selisih escrow, dan hemat pajak 0,5% serta diskon admin 50%.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onEnterDemo}
                className="w-full sm:w-auto h-12 px-7 rounded-full bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#06131F] font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_12px_28px_rgba(56,189,248,0.28)] transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Coba Demo 1-Klik</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onStartOnboarding}
                className="w-full sm:w-auto h-12 px-7 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Audit Toko Saya</span>
              </button>
            </div>
          </div>

          {/* Hero App Collage Anchored to Bottom (Drime Signature) */}
          <div className="px-4 sm:px-8 lg:px-14 pt-2 pb-0">
            <div className="relative max-w-[960px] mx-auto">
              {/* Floating Left Badge (Desktop) */}
              <div className="hidden lg:flex items-center gap-2.5 absolute -left-6 top-10 z-20 rounded-2xl bg-[#111927] border border-[#2C3E57] px-3.5 py-2.5 shadow-[0_16px_36px_rgba(0,0,0,0.45)]">
                <span className="w-8 h-8 rounded-full bg-[#331522] text-[#FB7185] flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </span>
                <div className="text-left">
                  <div className="text-[11px] font-bold text-white">Produk Rugi Terdeteksi</div>
                  <div className="text-[10.5px] text-[#FB7185] font-semibold tabular-nums">
                    {rugiSample.sku} • {formatRupiah(rugiSample.monthlyProfitBaseline)}/bln
                  </div>
                </div>
              </div>

              {/* Floating Right Top Badge (Desktop) */}
              <div className="hidden lg:flex items-center gap-2.5 absolute -right-6 top-6 z-20 rounded-2xl bg-[#111927] border border-[#2C3E57] px-3.5 py-2.5 shadow-[0_16px_36px_rgba(0,0,0,0.45)]">
                <span className="w-8 h-8 rounded-full bg-[#0F283B] text-[#38BDF8] flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4" />
                </span>
                <div className="text-left">
                  <div className="text-[11px] font-bold text-white">Selisih Escrow Tertahan</div>
                  <div className="text-[10.5px] text-[#38BDF8] font-semibold tabular-nums">
                    {formatRupiah(summary.escrowDiscrepancyTotal)} siap diklaim
                  </div>
                </div>
              </div>

              {/* Floating Right Bottom Badge (Desktop) */}
              <div className="hidden lg:flex items-center gap-2.5 absolute -right-4 bottom-8 z-20 rounded-2xl bg-[#111927] border border-[#2C3E57] px-3.5 py-2.5 shadow-[0_16px_36px_rgba(0,0,0,0.45)]">
                <span className="w-8 h-8 rounded-full bg-[#0F2E27] text-[#34D399] flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </span>
                <div className="text-left">
                  <div className="text-[11px] font-bold text-white">Surat Bebas Pajak A4</div>
                  <div className="text-[10.5px] text-[#34D399] font-semibold">
                    Siap cetak 100% di browser
                  </div>
                </div>
              </div>

              {/* Central App Window Mockup */}
              <div className="rounded-t-[20px] border border-b-0 border-white/15 bg-[#0F1724] shadow-[0_-10px_40px_rgba(0,0,0,0.35)] overflow-hidden">
                {/* Browser Top Bar */}
                <div className="h-9 px-4 bg-[#111C2D] border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]/70" />
                  </div>
                  <span className="text-[10.5px] font-medium text-[#7C8FA6]">
                    Netto Command Center • Toko Cantika Lokal
                  </span>
                  <span className="text-[10px] font-semibold text-[#34D399] bg-[#0F2E27] px-2 py-0.5 rounded-full">
                    Mode Demo
                  </span>
                </div>

                {/* Mockup Body */}
                <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 text-left">
                  {/* Left KPI Hero */}
                  <div
                    className="md:col-span-7 rounded-2xl border border-white/10 p-5 flex flex-col justify-between gap-4"
                    style={{
                      background:
                        "radial-gradient(circle at 86% 40%, rgba(45, 206, 245, 0.34) 0%, rgba(16, 94, 130, 0.44) 44%, #0E1B2B 82%)",
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-medium text-[#94A3B8]">
                          Laba Bersih Bulanan (Sekarang → Estimasi Baru)
                        </div>
                        <div className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-white mt-1 tabular-nums">
                          {formatCompactJuta(summary.baselineMonthlyProfit)}{" "}
                          <span className="text-[#7C8FA6] font-normal">→</span>{" "}
                          <span className="text-[#4BD4FF]">
                            {formatCompactJuta(summary.projectedOptimalProfit)}
                          </span>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0F2E27] text-[#34D399] text-[11px] font-bold tabular-nums shrink-0">
                        +{liftPctStr}%
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                      <span className="text-[#CBD5E1] tabular-nums">
                        Potensi naik{" "}
                        <strong className="text-white">
                          +{formatCompactIdr(summary.totalProfitLift)}/bln
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={onEnterDemo}
                        className="text-[#4BD4FF] hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Buka Dashboard</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Right Mini Status List */}
                  <div className="md:col-span-5 rounded-2xl border border-white/10 bg-[#111927] p-4 space-y-2.5">
                    <div className="text-[11px] font-bold text-[#CBD5E1]">
                      Ringkasan Temuan Otomatis
                    </div>
                    <div className="flex items-center justify-between text-xs py-1.5 border-b border-white/5">
                      <span className="text-[#94A3B8]">Produk rugi (paket isi 2)</span>
                      <span className="font-bold text-[#FB7185] tabular-nums">
                        {formatRupiah(rugiSample.monthlyProfitBaseline)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs py-1.5 border-b border-white/5">
                      <span className="text-[#94A3B8]">Selisih escrow tertahan</span>
                      <span className="font-bold text-[#38BDF8] tabular-nums">
                        {formatRupiah(summary.escrowDiscrepancyTotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs py-1.5">
                      <span className="text-[#94A3B8]">Hemat pajak + admin 50%</span>
                      <span className="font-bold text-[#34D399] tabular-nums">
                        +{formatCompactIdr(summary.sapaPostInterventionSaving + summary.pph22MonthlySaving)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            2. INTERACTIVE 4-TAB CAPABILITY SWITCHER (Drime Signature)
           ================================================================ */}
        <section id="fitur" className="px-5 sm:px-8 lg:px-14 py-14 sm:py-16">
          <div className="text-center max-w-[660px] mx-auto space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent-primary-text">
              UNTUK SELLER SHOPEE • UNTUK SELLER TIKTOK SHOP
            </div>
            <h2 className="font-display text-3xl sm:text-[38px] font-semibold tracking-[-0.03em] text-text-primary leading-[1.1]">
              Lebih dari sekadar kalkulator margin
            </h2>
            <p className="text-sm text-text-secondary">
              Pilih fitur di bawah untuk melihat bagaimana Netto menjaga setiap rupiah hasil jualan
              Anda.
            </p>
          </div>

          {/* Segmented Dark Pill Tab Bar */}
          <div className="mt-7 flex justify-center">
            <div
              role="tablist"
              aria-label="Fitur utama Netto"
              className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-full bg-[#0B1626] border border-[#1E2B3E]"
            >
              {featureTabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`h-9 px-4 sm:px-5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-white text-[#0F172A] shadow-xs"
                        : "text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Feature Wide Showcase Card */}
          <div className="mt-7 max-w-[1040px] mx-auto rounded-[24px] border border-border-subtle hero-cyan-wash p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_12px_36px_rgba(15,23,42,0.05)]">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex px-3 py-1 rounded-full bg-status-sky-bg text-status-sky-text text-xs font-bold">
                {currentTab.badge}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-text-primary">
                {currentTab.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">{currentTab.desc}</p>
              <button
                type="button"
                onClick={onEnterDemo}
                className="h-10 px-5 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>{currentTab.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Right Interactive Visual Preview */}
            <div className="lg:col-span-6">
              <div className="bg-bg-surface rounded-[18px] border border-border-subtle p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] space-y-3 tabular-nums">
                {activeTab === "margin" && (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-text-primary">{rugiSample.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-status-pink-bg text-status-pink-text font-bold text-[11px]">
                        Rugi Bersih
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-bg-canvas border border-border-subtle p-3">
                        <div className="text-[11px] text-text-muted">Saat Ini (Satuan Rp25rb)</div>
                        <div className="text-base font-bold text-status-pink-text mt-0.5">
                          {formatRupiah(rugiSample.monthlyProfitBaseline)}/bln
                        </div>
                      </div>
                      <div className="rounded-xl bg-bg-canvas border border-border-subtle p-3">
                        <div className="text-[11px] text-text-muted">Saran (Paket Isi 2)</div>
                        <div className="text-base font-bold text-status-mint-text mt-0.5">
                          +Rp605.235/bln
                        </div>
                      </div>
                    </div>
                    <div className="text-[11px] text-text-muted">
                      Biaya tetap &amp; retur COD hanya kena 1× untuk 2 barang → langsung berbalik
                      untung.
                    </div>
                  </>
                )}

                {activeTab === "escrow" && (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-text-primary">Rekonsiliasi Batch Escrow</span>
                      <span className="px-2 py-0.5 rounded-full bg-status-sky-bg text-status-sky-text font-bold text-[11px]">
                        2 Batch Selisih
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between rounded-xl bg-bg-canvas border border-border-subtle px-3.5 py-2.5">
                        <span className="text-text-secondary">TikTok Shop • BATCH-DEC-TT</span>
                        <span className="font-bold text-status-sky-text">Rp285.000</span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-bg-canvas border border-border-subtle px-3.5 py-2.5">
                        <span className="text-text-secondary">Shopee • BATCH-DEC-SP</span>
                        <span className="font-bold text-status-sky-text">Rp315.000</span>
                      </div>
                    </div>
                    <div className="text-[11px] text-text-muted">
                      Total <strong className="text-text-primary">Rp600.000</strong> siap diajukan
                      klaim ke Seller Center.
                    </div>
                  </>
                )}

                {activeTab === "tax" && (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-text-primary">
                        Surat Bebas Pajak (PMK 37/2025)
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-status-mint-bg text-status-mint-text font-bold text-[11px]">
                        Siap Cetak A4
                      </span>
                    </div>
                    <div className="rounded-xl bg-bg-canvas border border-border-subtle p-3.5 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-text-muted">Penjualan Tahun Ini</span>
                        <span className="font-bold text-text-primary">
                          {formatCompactJuta(summary.ytdRevenue2026)} / 500 Jt
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-border-subtle overflow-hidden">
                        <div className="h-full bg-accent-primary rounded-full w-[78%]" />
                      </div>
                      <div className="text-[11px] text-status-mint-text font-semibold pt-1">
                        Bebas potongan 0,5% • Hemat {formatRupiah(summary.pph22MonthlySaving)}/bln
                      </div>
                    </div>
                  </>
                )}

                {activeTab === "sapa" && (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-text-primary">
                        Kelayakan Diskon Admin 50%
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-status-mint-bg text-status-mint-text font-bold text-[11px]">
                        Memenuhi Syarat
                      </span>
                    </div>
                    <ul className="space-y-2 text-xs text-text-secondary">
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                        <span>Punya izin usaha (NIB) aktif</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                        <span>100% produk buatan lokal Indonesia</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                        <span>Skala usaha Mikro/Kecil • Daftar sebelum Kamis malam</span>
                      </li>
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            3. 3x2 MINIMALIST VALUE GRID (Drime Airy Middle Rhythm)
           ================================================================ */}
        <section
          id="keunggulan"
          className="px-5 sm:px-8 lg:px-14 py-14 sm:py-16 border-t border-border-subtle"
        >
          <div className="text-center max-w-[640px] mx-auto space-y-3 mb-12">
            <h2 className="font-display text-3xl sm:text-[38px] font-semibold tracking-[-0.03em] text-text-primary leading-[1.1]">
              6 cara Netto membantu seller UMKM tetap untung
            </h2>
            <p className="text-sm text-text-secondary">
              Cepat dipahami, aman di browser, dan tanpa mengubah harga toko secara otomatis.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onEnterDemo}
                className="h-10 px-6 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Coba Demo 1-Klik</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="max-w-[1040px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {sixBenefits.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-3">
                  <div className="w-11 h-11 rounded-[14px] bg-bg-sidebar-active text-accent-primary-text flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-text-primary">{item.title}</h3>
                  <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed">
                    {item.desc}
                  </p>
                  <button
                    type="button"
                    onClick={onEnterDemo}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent-primary-text hover:underline cursor-pointer"
                  >
                    <span>{item.link}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================================================================
            4. BOTTOM DARK BOOKEND: FINAL CTA + 2-COLUMN FAQ (Drime Signature)
           ================================================================ */}
        <section
          id="faq"
          className="relative overflow-hidden rounded-[22px] sm:rounded-[30px] m-2 sm:m-3 bg-[#081420] text-[#F1F5F9] border border-[#163047]"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 45% at 50% 105%, rgba(56, 189, 248, 0.30) 0%, rgba(16, 185, 129, 0.14) 42%, rgba(8, 20, 32, 0) 75%)",
          }}
        >
          {/* Top Half: Final CTA */}
          <div className="px-5 sm:px-8 pt-14 pb-12 text-center max-w-[680px] mx-auto space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-[#34D399]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Wajib Persetujuan Pemilik • 100% Lokal</span>
            </span>
            <h2 className="font-display text-3xl sm:text-[42px] font-semibold tracking-[-0.035em] text-white leading-[1.06]">
              Berhenti nebak untung-rugi. Cek kondisi toko Anda sekarang.
            </h2>
            <p className="text-sm text-[#94A3B8]">
              Mulai dari Mode Demo 1-Klik tanpa login, atau unggah laporan CSV toko Anda sendiri.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onEnterDemo}
                className="w-full sm:w-auto h-11 px-7 rounded-full bg-[#38BDF8] hover:bg-[#7DD3FC] text-[#06131F] font-bold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Coba Demo 1-Klik</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onStartOnboarding}
                className="w-full sm:w-auto h-11 px-7 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Audit Toko Saya</span>
              </button>
            </div>
          </div>

          <div className="max-w-[1040px] mx-auto border-t border-white/10" />

          {/* Bottom Half: 2-Column FAQ Grid */}
          <div className="px-5 sm:px-8 lg:px-14 py-12 sm:py-14 max-w-[1120px] mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                Pertanyaan yang sering ditanyakan
              </h3>
              <p className="text-xs sm:text-sm text-[#94A3B8]">
                Jawaban singkat soal keamanan data, aturan pajak 0,5%, dan diskon admin UMKM.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {FAQ_ITEMS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] border border-white/10 px-5 py-4 transition-colors"
                >
                  <summary className="flex items-center justify-between gap-4 text-xs sm:text-sm font-semibold text-white cursor-pointer list-none select-none">
                    <span>{item.q}</span>
                    <ChevronDown className="w-4 h-4 text-[#7DD3FC] shrink-0 transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="text-xs text-[#94A3B8] leading-relaxed mt-3 pt-3 border-t border-white/10">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Clean Compact Footer */}
        <footer className="px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted">
          <div className="flex items-center gap-2">
            <span className="font-bold text-text-primary">
              Netto<span className="text-accent-primary">.</span>
            </span>
            <span>• Tech League GDGoC IPB 2026</span>
          </div>
          <span>Diproses 100% lokal di browser • Tanpa Cloud Storage</span>
        </footer>
      </div>
    </div>
  );
}
