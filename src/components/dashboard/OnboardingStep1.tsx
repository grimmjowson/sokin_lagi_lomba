"use client";

import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
} from "lucide-react";
import {
  DEMO_DASHBOARD_DATA,
  formatRupiah,
} from "@/components/dashboard/mock-data";
import type { BusinessScale, StoreProfile } from "@/types/schema";

interface OnboardingStep1Props {
  profile: StoreProfile;
  onChange: (next: StoreProfile) => void;
  onBack: () => void;
  onNext: () => void;
}

export function OnboardingStep1({
  profile,
  onChange,
  onBack,
  onNext,
}: OnboardingStep1Props) {
  const ytdRevenue =
    profile.ytdRevenue2026 ?? DEMO_DASHBOARD_DATA.summary.ytdRevenue2026;
  const pctNum = (ytdRevenue / 500_000_000) * 100;
  const pctStr = pctNum.toFixed(1).replace(".", ",");
  const rem = Math.max(0, 500_000_000 - ytdRevenue);
  const isBadan = profile.taxpayerType === "BADAN";
  const isOverLimit = ytdRevenue > 500_000_000;
  const isPmkExempt = !isBadan && !isOverLimit;
  const isSapaEligible =
    profile.hasNib && profile.allProductsLocal && profile.businessScale !== "MENENGAH";

  return (
    <div className="min-h-screen bg-bg-outer p-3 sm:p-6">
      <div className="max-w-[1440px] mx-auto bg-bg-canvas rounded-[24px] shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-white overflow-hidden min-h-[820px] flex flex-col justify-between anim-view-enter">
        {/* Top Bar Stepper */}
        <header className="h-16 bg-white px-6 sm:px-8 border-b border-border-subtle flex items-center justify-between gap-4">
          <span className="font-bold text-lg text-text-primary">
            KawalMargin<span className="text-accent-primary">.</span>
          </span>

          <nav aria-label="Progres setup toko" className="hidden md:flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-accent-primary-text bg-bg-sidebar-active px-3 py-1 rounded-full">
              1. Profil &amp; Pajak
            </span>
            <span className="w-6 h-px bg-border-strong" />
            <span className="text-text-muted">2. Data SKU &amp; Escrow</span>
            <span className="w-6 h-px bg-border-strong" />
            <span className="text-text-muted">3. Command Center</span>
          </nav>

          <span className="text-xs font-medium text-status-mint-text">Diproses lokal</span>
        </header>

        {/* Main 2-Col Form */}
        <main className="flex-1 p-6 sm:p-8 max-w-[1060px] w-full mx-auto space-y-5 flex flex-col justify-center">
          <div>
            <h1 className="text-[22px] font-bold text-text-primary">Profil &amp; Legalitas Toko</h1>
            <p className="text-sm text-text-secondary mt-0.5">
              Digunakan untuk memetakan kelayakan bebas PPh 22 (PMK 37/2025) &amp; diskon SAPA UMKM.
            </p>
          </div>

          <div className="bg-white rounded-[18px] border border-border-subtle p-6 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-8 shadow-[0_6px_24px_rgba(15,23,42,0.04)]">
            {/* Left Column */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-text-primary pb-2 border-b border-border-subtle">
                Identitas Toko &amp; Pemilik
              </h2>

              <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                <span>Nama Toko *</span>
                <input
                  type="text"
                  value={profile.storeName}
                  onChange={(e) => onChange({ ...profile, storeName: e.target.value })}
                  className="w-full h-10 px-3 rounded-[10px] border border-border-strong text-sm font-normal text-text-primary focus:border-accent-primary focus:outline-none"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                <span>
                  {isBadan ? "Nama Direktur / Pengurus (Akta) *" : "Nama Pemilik (KTP) *"}
                </span>
                <input
                  type="text"
                  value={profile.ownerName}
                  onChange={(e) => onChange({ ...profile, ownerName: e.target.value })}
                  className="w-full h-10 px-3 rounded-[10px] border border-border-strong text-sm font-normal text-text-primary focus:border-accent-primary focus:outline-none"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                <span>
                  {isBadan ? "NPWP Badan / NITKU (16 / 22 Digit) *" : "NIK / NPWP 16 Digit *"}
                </span>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={profile.nikNpwp16}
                    onChange={(e) => onChange({ ...profile, nikNpwp16: e.target.value })}
                    className="font-data w-full h-10 pl-3 pr-28 rounded-[10px] border border-border-strong text-sm font-medium text-text-primary tabular-nums focus:border-accent-primary focus:outline-none"
                  />
                  <span className="absolute right-3 text-[11px] font-semibold text-status-mint-text">
                    {isBadan ? "Coretax Badan" : "16 digit valid"}
                  </span>
                </div>
                <span className="block text-[11px] font-normal text-text-muted">
                  {isBadan
                    ? "NPWP Badan 16 digit + NITKU bila diwakilkan pengurus (Kolom 4–6 PDF)"
                    : "Sesuai pemadanan NIK–NPWP sistem Coretax DJP 2026"}
                </span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                  <span>Alamat *</span>
                  <input
                    type="text"
                    value={profile.address}
                    onChange={(e) => onChange({ ...profile, address: e.target.value })}
                    className="w-full h-10 px-3 rounded-[10px] border border-border-strong text-sm font-normal text-text-primary focus:border-accent-primary focus:outline-none"
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                  <span>Kota *</span>
                  <input
                    type="text"
                    value={profile.city}
                    onChange={(e) => onChange({ ...profile, city: e.target.value })}
                    className="w-full h-10 px-3 rounded-[10px] border border-border-strong text-sm font-normal text-text-primary focus:border-accent-primary focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-text-primary pb-2 border-b border-border-subtle">
                Status Pajak &amp; Kepatuhan
              </h2>

              <div
                className="grid grid-cols-2 gap-3 text-xs font-semibold"
                role="radiogroup"
                aria-label="Jenis Wajib Pajak"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={profile.taxpayerType === "OP"}
                  onClick={() =>
                    onChange({
                      ...profile,
                      taxpayerType: "OP",
                      pph22ExemptSubmitted: ytdRevenue <= 500_000_000,
                    })
                  }
                  className={`h-10 px-3 rounded-[10px] border flex items-center gap-2 transition-colors cursor-pointer ${
                    profile.taxpayerType === "OP"
                      ? "bg-bg-sidebar-active border-accent-primary text-accent-primary-text"
                      : "bg-white border-border-strong text-text-secondary"
                  }`}
                >
                  <span className="w-3 h-3 rounded-full border-2 border-current inline-flex items-center justify-center shrink-0">
                    {profile.taxpayerType === "OP" && (
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    )}
                  </span>
                  <span>Orang Pribadi</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={profile.taxpayerType === "BADAN"}
                  onClick={() =>
                    onChange({
                      ...profile,
                      taxpayerType: "BADAN",
                      pph22ExemptSubmitted: false,
                    })
                  }
                  className={`h-10 px-3 rounded-[10px] border flex items-center gap-2 transition-colors cursor-pointer ${
                    profile.taxpayerType === "BADAN"
                      ? "bg-[#FFFBEB] border-[#D97706] text-[#92400E]"
                      : "bg-white border-border-strong text-text-secondary"
                  }`}
                >
                  <span className="w-3 h-3 rounded-full border-2 border-current inline-flex items-center justify-center shrink-0">
                    {profile.taxpayerType === "BADAN" && (
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    )}
                  </span>
                  <span>Badan (CV / PT)</span>
                </button>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                <span>Skala Usaha (PP No. 7/2021) *</span>
                <select
                  value={profile.businessScale}
                  onChange={(e) =>
                    onChange({
                      ...profile,
                      businessScale: e.target.value as BusinessScale,
                    })
                  }
                  className="w-full h-10 px-3 rounded-[10px] border border-border-strong bg-white text-sm font-normal text-text-primary focus:border-accent-primary focus:outline-none"
                >
                  <option value="MIKRO">Mikro (Omzet ≤ Rp2 Miliar / tahun)</option>
                  <option value="KECIL">Kecil (Omzet &gt; Rp2 Miliar – Rp15 Miliar)</option>
                  <option value="MENENGAH">Menengah (Omzet &gt; Rp15 Miliar – Rp50 Miliar)</option>
                </select>
              </label>

              <div className="space-y-2 pt-1 text-xs">
                <div className="flex items-center justify-between py-2 border-b border-border-subtle">
                  <span className="font-semibold text-text-primary">
                    NIB Aktif (OSS Berbasis Risiko)
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={profile.hasNib}
                    aria-label="NIB Aktif"
                    onClick={() => onChange({ ...profile, hasNib: !profile.hasNib })}
                    className={`px-2.5 py-0.5 rounded-full font-semibold cursor-pointer transition-colors ${
                      profile.hasNib
                        ? "bg-status-mint-bg text-status-mint-text"
                        : "bg-bg-subtle text-text-secondary"
                    }`}
                  >
                    {profile.hasNib ? "Aktif" : "Nonaktif"}
                  </button>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-border-subtle">
                  <span className="font-semibold text-text-primary">
                    100% Produk Dalam Negeri (PDN)
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={profile.allProductsLocal}
                    aria-label="100% Produk Dalam Negeri"
                    onClick={() =>
                      onChange({ ...profile, allProductsLocal: !profile.allProductsLocal })
                    }
                    className={`px-2.5 py-0.5 rounded-full font-semibold cursor-pointer transition-colors ${
                      profile.allProductsLocal
                        ? "bg-status-mint-bg text-status-mint-text"
                        : "bg-bg-subtle text-text-secondary"
                    }`}
                  >
                    {profile.allProductsLocal ? "Terverifikasi" : "Belum"}
                  </button>
                </div>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                <span>Omzet Kumulatif YTD (2026) *</span>
                <div className="h-10 px-3 rounded-[10px] border border-border-strong bg-white focus-within:border-accent-primary flex items-center justify-between gap-2 text-sm text-text-primary tabular-nums">
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <span className="text-xs font-semibold text-text-muted">Rp</span>
                    <input
                      type="number"
                      value={ytdRevenue}
                      onChange={(e) => {
                        const nextYtd = Number(e.target.value) || 0;
                        onChange({
                          ...profile,
                          ytdRevenue2026: nextYtd,
                          pph22ExemptSubmitted:
                            profile.taxpayerType === "OP" && nextYtd <= 500_000_000,
                        });
                      }}
                      className="w-full text-sm font-semibold text-text-primary tabular-nums focus:outline-none"
                    />
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                      isBadan
                        ? "bg-status-amber-bg text-status-amber-text"
                        : isOverLimit
                          ? "bg-status-pink-bg text-status-pink-text"
                          : "bg-status-sky-bg text-status-sky-text"
                    }`}
                  >
                    {isBadan
                      ? "Tanpa bebas Rp500 Jt (Badan)"
                      : isOverLimit
                        ? `${pctStr}% (Melebihi Rp500 Jt)`
                        : `${pctStr}% dari Rp500 Jt`}
                  </span>
                </div>
              </label>

              {/* Reactive Regime Box */}
              <div
                className={`rounded-[12px] px-3.5 py-2.5 text-xs space-y-1 border ${
                  isBadan
                    ? "bg-[#FFFBEB] border-[#FCD34D]"
                    : isOverLimit
                      ? "bg-[#FCE8F3]/70 border-[#F9A8D4]"
                      : "bg-bg-canvas border-border-subtle"
                }`}
              >
                <div
                  className={`font-bold flex items-center gap-1.5 ${
                    isBadan
                      ? "text-[#92400E]"
                      : isOverLimit
                        ? "text-status-pink-text"
                        : "text-status-mint-text"
                  }`}
                >
                  {isBadan ? (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  ) : isOverLimit ? (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    {isBadan
                      ? "Badan (CV/PT): Kena PPh 22 0,5% (Tidak Bebas Rp500 Jt)"
                      : isOverLimit
                        ? 'Omzet > Rp500 Jt: Status "melebihi" — Kena PPh 22 0,5%'
                        : "WP Orang Pribadi: Bebas PPh 22 0,5% (PMK 37/2025)"}
                  </span>
                </div>
                <div className="text-[11px] text-[#334155] leading-snug">
                  {isBadan
                    ? `Pengecualian Rp500 Jt hanya untuk WP OP. Hemat PPh 22 = Rp0/bln. ${
                        isSapaEligible
                          ? "Tetap layak Diskon 50% SAPA UMKM (Badan UMK)."
                          : "SAPA UMKM butuh Mikro/Kecil + NIB + 100% PDN."
                      }`
                    : isOverLimit
                      ? 'Wajib perbarui Surat Pernyataan menjadi "melebihi" paling lambat akhir bulan.'
                      : `Omzet YTD ≤ Rp500 Jt (sisa ruang ${formatRupiah(rem)}) → Hemat ${formatRupiah(DEMO_DASHBOARD_DATA.summary.pph22MonthlySaving)}/bln via Surat Pernyataan. ${
                          isSapaEligible
                            ? "Layak Diskon 50% Lapis 1 SAPA UMKM."
                            : "SAPA UMKM butuh Mikro/Kecil + NIB + 100% PDN."
                        }`}
                </div>
              </div>

              {/* Compact Compliance Checkboxes */}
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-[11.5px] text-text-secondary">
                <button
                  type="button"
                  role="checkbox"
                  disabled={isBadan}
                  aria-checked={!isBadan && profile.pph22ExemptSubmitted}
                  onClick={() =>
                    !isBadan &&
                    onChange({ ...profile, pph22ExemptSubmitted: !profile.pph22ExemptSubmitted })
                  }
                  className={`inline-flex items-center gap-2 ${
                    isBadan ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center ${
                      isPmkExempt && profile.pph22ExemptSubmitted
                        ? "bg-accent-primary text-white"
                        : "bg-white border border-border-strong"
                    }`}
                  >
                    {isPmkExempt && profile.pph22ExemptSubmitted && (
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    )}
                  </span>
                  <span>Ajukan Surat Pernyataan PMK 37/2025</span>
                </button>

                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isSapaEligible && profile.sapaUmkmStatus !== "OPT_OUT"}
                  onClick={() =>
                    onChange({
                      ...profile,
                      sapaUmkmStatus:
                        profile.sapaUmkmStatus === "OPT_OUT"
                          ? "ELIGIBLE_NOT_REGISTERED"
                          : "OPT_OUT",
                    })
                  }
                  className="inline-flex items-center gap-2 cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center ${
                      isSapaEligible && profile.sapaUmkmStatus !== "OPT_OUT"
                        ? "bg-status-mint-text text-white"
                        : "bg-white border border-border-strong"
                    }`}
                  >
                    {isSapaEligible && profile.sapaUmkmStatus !== "OPT_OUT" && (
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    )}
                  </span>
                  <span>Ikut Program SAPA UMKM 50%</span>
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="h-16 bg-white px-6 sm:px-8 border-t border-border-subtle flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="h-10 px-5 rounded-full border border-border-strong bg-white hover:bg-bg-subtle text-sm font-semibold text-text-secondary inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <span className="hidden md:block text-xs text-text-muted">
            Langkah 1 dari 2 • Data dapat diubah kapan saja
          </span>

          <button
            type="button"
            onClick={onNext}
            className="h-10 px-6 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white text-sm font-semibold inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
          >
            <span>Lanjut ke Data Produk</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </footer>
      </div>
    </div>
  );
}
