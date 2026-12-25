"use client";

import {
  AlertCircle,
  ArrowRight,
  BadgePercent,
  Check,
  ChevronDown,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingDown,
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

const FAQ_ITEMS = [
  {
    q: "Apakah data penjualan dan NIK saya aman?",
    a: "Aman. Pembacaan file CSV dan pembuatan surat PDF berjalan 100% lokal di browser Anda tanpa unggah ke Cloud Storage. Anda juga bisa mencoba Mode Demo tanpa memasukkan data pribadi sama sekali.",
  },
  {
    q: "Apakah AI otomatis mengubah harga di Shopee atau TikTok Shop saya?",
    a: "Tidak pernah. Netto hanya menampilkan simulasi dan rekomendasi perbaikan. Semua keputusan wajib Anda tinjau dan setujui lebih dulu, dan Netto tidak terhubung untuk mengubah harga otomatis di Seller Center.",
  },
  {
    q: "Siapa yang berhak bebas potongan pajak 0,5% (PMK 37/2025)?",
    a: "Seller perorangan (bukan CV/PT) dengan total penjualan gabungan online + offline tahun berjalan di bawah Rp500 Juta. Anda cukup mengunduh Surat Pernyataan format A4 dari Netto lalu mengunggahnya ke Seller Center.",
  },
  {
    q: "Apa syarat diskon biaya admin 50% (SAPA UMKM)?",
    a: "Memiliki izin usaha (NIB) aktif, skala usaha Mikro atau Kecil, dan menjual 100% produk buatan lokal Indonesia. Diskon 50% berlaku pada biaya layanan dasar marketplace.",
  },
];

export function EntryGate({ onEnterDemo, onStartOnboarding }: EntryGateProps) {
  const { summary } = DEMO_DASHBOARD_DATA;
  const rugiSample = DEMO_DASHBOARD_DATA.skus[0];

  return (
    <div className="min-h-screen bg-bg-outer p-2 sm:p-4 lg:p-6">
      <div className="max-w-[1360px] mx-auto bg-bg-canvas rounded-[22px] sm:rounded-[28px] shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-white overflow-x-clip flex flex-col anim-view-enter">
        {/* Sticky Minimal Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs px-5 sm:px-8 border-b border-border-subtle flex items-center justify-between gap-4 rounded-t-[22px] sm:rounded-t-[28px]">
          <a href="#top" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-[10px] bg-accent-primary text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg tracking-tight text-text-primary">
              Netto<span className="text-accent-primary">.</span>
            </span>
          </a>

          <nav
            aria-label="Navigasi landing page"
            className="hidden md:flex items-center gap-7 text-xs font-semibold text-text-secondary"
          >
            <a href="#masalah" className="hover:text-text-primary transition-colors">
              Masalah Seller
            </a>
            <a href="#cara-kerja" className="hover:text-text-primary transition-colors">
              Cara Kerja
            </a>
            <a href="#faq" className="hover:text-text-primary transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle variant="pill" />
            <button
              type="button"
              onClick={onEnterDemo}
              className="h-9 px-4 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer"
            >
              <span>Coba Demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main id="top" className="flex-1">
          {/* 1. Hero Section (Above the Fold — 5-Second Test) */}
          <section className="px-5 sm:px-8 lg:px-12 pt-10 pb-14 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left: Core Value + Primary/Secondary CTAs */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-status-mint-bg text-status-mint-text text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>100% Lokal di Browser • Tanpa Login</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-text-primary leading-[1.14]">
                  Jualan Ramai Tapi Uang Nggak Kumpul? Cek Laba Bersih Asli Toko Anda.
                </h1>

                <p className="text-sm sm:text-base text-text-secondary leading-relaxed max-w-[540px]">
                  Temukan produk Shopee &amp; TikTok Shop yang diam-diam rugi, cek selisih pencairan
                  (escrow) yang kurang, dan hemat pajak 0,5% serta biaya admin 50% dalam 1 menit.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onEnterDemo}
                    className="h-12 px-6 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(0,119,182,0.22)] transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span>Coba Demo 1-Klik</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onStartOnboarding}
                    className="h-12 px-6 rounded-full bg-white hover:bg-bg-subtle border border-border-strong text-text-primary font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span>Audit Toko Saya</span>
                    <ArrowRight className="w-4 h-4 text-text-secondary" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                    <span>Siap pakai tanpa buat akun</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                    <span>Tidak ubah harga toko otomatis</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                    <span>Cetak PDF pajak A4 langsung</span>
                  </span>
                </div>
              </div>

              {/* Right: Live Product Output Preview */}
              <div className="lg:col-span-6">
                <div className="hero-cyan-wash rounded-[22px] border border-border-subtle p-5 sm:p-6 shadow-[0_16px_44px_rgba(15,23,42,0.08)] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-text-primary">
                        Contoh Hasil Audit • Toko Cantika Lokal
                      </div>
                      <div className="text-[11px] text-text-muted">
                        Shopee &amp; TikTok Shop • 5 Produk Aktif
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-status-mint-bg text-status-mint-text text-[11px] font-bold tabular-nums">
                      Potensi +{summary.totalProfitLiftPct.toFixed(1).replace(".", ",")}%
                    </span>
                  </div>

                  {/* Hero KPI preview */}
                  <div className="bg-white rounded-[16px] border border-border-subtle p-4 flex flex-wrap items-end justify-between gap-3 tabular-nums">
                    <div>
                      <div className="text-[11px] font-medium text-text-muted">
                        Laba Bersih Bulanan (Sekarang → Setelah Diperbaiki)
                      </div>
                      <div className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-text-primary mt-1">
                        {formatCompactJuta(summary.baselineMonthlyProfit)}{" "}
                        <span className="text-text-muted font-medium text-xl">→</span>{" "}
                        <span className="text-accent-primary-text">
                          {formatCompactJuta(summary.projectedOptimalProfit)}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-status-mint-text">
                        +{formatCompactIdr(summary.totalProfitLift)} / bln
                      </div>
                      <div className="text-[10.5px] text-text-muted">tambahan laba bersih</div>
                    </div>
                  </div>

                  {/* 3 Concrete Findings Preview */}
                  <div className="space-y-2.5">
                    <div className="bg-white rounded-[14px] border border-border-subtle px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-status-pink-bg text-status-pink-text flex items-center justify-center shrink-0">
                          <AlertCircle className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-text-primary truncate">
                            {rugiSample.name}
                          </div>
                          <div className="text-[11px] text-text-muted truncate">
                            Rugi karena potongan &amp; retur • Saran: jual paket isi 2
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-status-pink-text tabular-nums shrink-0">
                        {formatRupiah(rugiSample.monthlyProfitBaseline)}
                      </span>
                    </div>

                    <div className="bg-white rounded-[14px] border border-border-subtle px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-status-sky-bg text-status-sky-text flex items-center justify-center shrink-0">
                          <Wallet className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-text-primary truncate">
                            Selisih Escrow Tertahan
                          </div>
                          <div className="text-[11px] text-text-muted truncate">
                            Dana pencairan kurang di Shopee &amp; TikTok Shop
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-status-sky-text tabular-nums shrink-0">
                        {formatRupiah(summary.escrowDiscrepancyTotal)}
                      </span>
                    </div>

                    <div className="bg-white rounded-[14px] border border-border-subtle px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-status-mint-bg text-status-mint-text flex items-center justify-center shrink-0">
                          <BadgePercent className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-text-primary truncate">
                            Bebas Pajak 0,5% &amp; Diskon Admin 50%
                          </div>
                          <div className="text-[11px] text-text-muted truncate">
                            Surat PMK 37/2025 siap cetak + syarat UMKM terpenuhi
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-status-mint-text tabular-nums shrink-0">
                        +{formatCompactIdr(summary.sapaPostInterventionSaving + summary.pph22MonthlySaving)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onEnterDemo}
                    className="w-full h-10 rounded-full bg-white hover:bg-bg-subtle border border-border-strong text-xs font-semibold text-accent-primary-text inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Lihat &amp; Uji Simulasi Lengkap Ini</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Pain Points Section */}
          <section
            id="masalah"
            className="px-5 sm:px-8 lg:px-12 py-12 border-t border-border-subtle bg-bg-surface/40"
          >
            <div className="max-w-[680px] space-y-2 mb-8">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                3 Kebocoran Laba yang Paling Sering Nggak Disadari Seller
              </h2>
              <p className="text-sm text-text-secondary">
                Omzet terlihat besar di aplikasi, tapi uang bersih di rekening tipis karena tiga hal
                ini.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-[18px] border border-border-subtle p-6 space-y-3">
                <div className="w-10 h-10 rounded-[12px] bg-status-pink-bg text-status-pink-text flex items-center justify-center">
                  <TrendingDown className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-text-primary">
                  Barang Murah Malah Bikin Rugi
                </h3>
                <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed">
                  Biaya admin, biaya proses pesanan, promo, dan ongkir retur COD sering memakan
                  habis keuntungan produk murah—makin laris malah makin boncos.
                </p>
              </div>

              <div className="bg-white rounded-[18px] border border-border-subtle p-6 space-y-3">
                <div className="w-10 h-10 rounded-[12px] bg-status-sky-bg text-status-sky-text flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-text-primary">
                  Uang Pencairan (Escrow) Kurang
                </h3>
                <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed">
                  Selisih berat paket, potongan retur ganda, atau subsidi promo yang belum kembali
                  sering lolos kalau tidak dicocokkan per produk.
                </p>
              </div>

              <div className="bg-white rounded-[18px] border border-border-subtle p-6 space-y-3">
                <div className="w-10 h-10 rounded-[12px] bg-status-mint-bg text-status-mint-text flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-text-primary">
                  Kelebihan Potong Pajak &amp; Admin
                </h3>
                <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed">
                  Seller perorangan beromzet ≤ Rp500 Jt berhak bebas pajak 0,5%, dan produk lokal
                  UMKM berhak diskon biaya admin dasar 50%.
                </p>
              </div>
            </div>
          </section>

          {/* 3. How It Works (3 Steps + Safety) */}
          <section
            id="cara-kerja"
            className="px-5 sm:px-8 lg:px-12 py-12 border-t border-border-subtle"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div className="max-w-[640px] space-y-2">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                  Cara Kerja Netto dalam 3 Langkah Sederhana
                </h2>
                <p className="text-sm text-text-secondary">
                  AI membantu menghitung dan menyusun rekomendasi, tapi kendali penuh tetap di tangan
                  Anda.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-primary-text bg-bg-sidebar-active px-3 py-1.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Wajib Persetujuan Pemilik (Human-in-the-Loop)</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-[18px] border border-border-subtle p-6 space-y-3">
                <span className="w-8 h-8 rounded-full bg-bg-sidebar-active text-accent-primary-text font-bold text-sm flex items-center justify-center">
                  1
                </span>
                <h3 className="text-base font-bold text-text-primary">
                  Masuk Demo atau Unggah Data
                </h3>
                <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed">
                  Klik Mode Demo 1-Klik untuk langsung melihat contoh, atau unggah CSV laporan bulan
                  ini dari Shopee / TikTok Shop secara lokal di browser.
                </p>
              </div>

              <div className="bg-white rounded-[18px] border border-border-subtle p-6 space-y-3">
                <span className="w-8 h-8 rounded-full bg-bg-sidebar-active text-accent-primary-text font-bold text-sm flex items-center justify-center">
                  2
                </span>
                <h3 className="text-base font-bold text-text-primary">
                  Audit Otomatis Margin &amp; Pajak
                </h3>
                <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed">
                  Netto menghitung laba bersih asli tiap produk, mendeteksi selisih escrow, dan
                  mengecek hak bebas pajak 0,5% serta diskon admin 50%.
                </p>
              </div>

              <div className="bg-white rounded-[18px] border border-border-subtle p-6 space-y-3">
                <span className="w-8 h-8 rounded-full bg-bg-sidebar-active text-accent-primary-text font-bold text-sm flex items-center justify-center">
                  3
                </span>
                <h3 className="text-base font-bold text-text-primary">
                  Tinjau, Setujui &amp; Unduh PDF
                </h3>
                <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed">
                  Atur ulang harga simulasi jika perlu, lalu setujui atau tolak. Setelah disetujui,
                  Surat Bebas Pajak format resmi A4 langsung siap diunduh.
                </p>
              </div>
            </div>
          </section>

          {/* 4. Mini FAQ Accordion (4 Essential Questions) */}
          <section
            id="faq"
            className="px-5 sm:px-8 lg:px-12 py-12 border-t border-border-subtle bg-bg-surface/40"
          >
            <div className="max-w-[780px] mx-auto space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                  Pertanyaan yang Sering Ditanyakan
                </h2>
                <p className="text-sm text-text-secondary">
                  Hal-hal paling penting soal privasi data, keamanan toko, dan aturan pajak UMKM.
                </p>
              </div>

              <div className="space-y-2.5">
                {FAQ_ITEMS.map((item) => (
                  <details
                    key={item.q}
                    className="group bg-white rounded-[14px] border border-border-subtle px-5 py-4"
                  >
                    <summary className="flex items-center justify-between gap-4 text-sm font-bold text-text-primary cursor-pointer list-none select-none">
                      <span>{item.q}</span>
                      <ChevronDown className="w-4 h-4 text-text-muted shrink-0 transition-transform duration-200 group-open:rotate-180" />
                    </summary>
                    <p className="text-xs sm:text-[13px] text-text-secondary leading-relaxed mt-3 pt-3 border-t border-border-subtle">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          {/* 5. Final CTA Banner */}
          <section className="px-5 sm:px-8 lg:px-12 py-12 border-t border-border-subtle">
            <div className="promo-cyan-wash rounded-[22px] border border-border-subtle p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-[560px]">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                  Siap cek produk mana yang diam-diam menggerus laba toko Anda?
                </h2>
                <p className="text-sm text-text-secondary">
                  Mulai dari Mode Demo 1-Klik tanpa login, atau langsung audit data toko Anda
                  sendiri.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
                <button
                  type="button"
                  onClick={onEnterDemo}
                  className="h-11 px-6 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <span>Coba Demo 1-Klik</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onStartOnboarding}
                  className="h-11 px-6 rounded-full bg-white hover:bg-bg-subtle border border-border-strong text-text-primary font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <span>Audit Toko Saya</span>
                  <ArrowRight className="w-4 h-4 text-text-secondary" />
                </button>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="px-5 sm:px-8 py-5 border-t border-border-subtle bg-white rounded-b-[22px] sm:rounded-b-[28px] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-muted">
          <span>Netto • Tech League GDGoC IPB 2026</span>
          <span>Data diproses 100% lokal di browser • Tanpa Cloud Storage</span>
        </footer>
      </div>
    </div>
  );
}
