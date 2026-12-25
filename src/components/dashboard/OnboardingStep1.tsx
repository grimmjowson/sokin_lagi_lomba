"use client";

import { useState } from "react";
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
import { ThemeToggle } from "@/components/ThemeToggle";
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
  const [attemptedNext, setAttemptedNext] = useState(false);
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

  const nikDigits = profile.nikNpwp16.replace(/\D/g, "");
  const isNikValid = isBadan
    ? nikDigits.length === 16 || nikDigits.length === 22
    : nikDigits.length === 16;
  const isStoreNameValid = profile.storeName.trim().length > 0;
  const isOwnerNameValid = profile.ownerName.trim().length > 0;
  const isAddressValid = profile.address.trim().length > 0;
  const isCityValid = profile.city.trim().length > 0;
  const isFormValid =
    isStoreNameValid && isOwnerNameValid && isNikValid && isAddressValid && isCityValid;

  const isUsingDemoProfile =
    profile.storeName === DEMO_DASHBOARD_DATA.storeProfile.storeName &&
    profile.nikNpwp16 === DEMO_DASHBOARD_DATA.storeProfile.nikNpwp16;

  const handleClearDemoProfile = () => {
    setAttemptedNext(false);
    onChange({
      ...profile,
      storeName: "",
      ownerName: "",
      nikNpwp16: "",
      address: "",
      city: "",
      ytdRevenue2026: 0,
    });
  };

  const handleNextClick = () => {
    if (!isFormValid) {
      setAttemptedNext(true);
      return;
    }
    onNext();
  };

  return (
    <div className="min-h-screen bg-bg-canvas text-text-primary flex flex-col justify-between anim-view-enter">
      {/* Top Bar Stepper (Nightwatch Hairline) */}
      <header className="h-14 bg-bg-canvas px-5 sm:px-8 border-b border-border-subtle flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded-[5px] bg-accent-primary text-white font-bold text-xs flex items-center justify-center">
            N
          </span>
          <span className="font-semibold text-[15px] tracking-tight text-text-primary">
            Netto<span className="text-accent-primary">.</span>
          </span>
        </div>

        <nav aria-label="Progres setup toko" className="hidden md:flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-text-primary bg-bg-subtle border border-border-strong px-2.5 py-1 rounded-[5px]">
            <span className="font-data text-[10px] text-accent-primary-text">01</span>
            <span>Profil &amp; Pajak</span>
          </span>
          <span className="w-5 h-px bg-border-strong" />
          <span className="inline-flex items-center gap-1.5 text-text-muted px-2 py-1">
            <span className="font-data text-[10px]">02</span>
            <span>Data Produk</span>
          </span>
          <span className="w-5 h-px bg-border-strong" />
          <span className="inline-flex items-center gap-1.5 text-text-muted px-2 py-1">
            <span className="font-data text-[10px]">03</span>
            <span>Dashboard</span>
          </span>
        </nav>

        <span className="md:hidden inline-flex items-center font-data font-medium text-[11px] text-text-primary bg-bg-subtle border border-border-subtle px-2 py-0.5 rounded-[4px]">
          1 / 2
        </span>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline font-data text-[11px] text-text-muted">
            LOCAL ONLY
          </span>
          <ThemeToggle variant="pill" />
        </div>
      </header>

      {/* Main 2-Col Form */}
      <main className="flex-1 p-5 sm:p-8 max-w-[1040px] w-full mx-auto space-y-5 flex flex-col justify-center">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-text-primary">
            Profil &amp; Legalitas Toko
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Digunakan untuk mengecek hak bebas pajak 0,5% (PMK 37/2025) &amp; diskon admin 50%
            UMKM.
          </p>
        </div>

        {isUsingDemoProfile && (
          <div className="rounded-[8px] bg-bg-surface border border-border-strong px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="text-text-secondary">
              <strong className="text-text-primary font-medium">Data contoh terisi otomatis</strong>{" "}
              (Toko Cantika Lokal) sebagai panduan. Ubah langsung dengan data toko Anda atau mulai
              dari kosong.
            </p>
            <button
              type="button"
              onClick={handleClearDemoProfile}
              className="h-8 px-3 rounded-[6px] bg-bg-subtle hover:bg-bg-canvas border border-border-strong text-text-primary font-medium text-xs shrink-0 cursor-pointer transition-colors"
            >
              Kosongkan Form
            </button>
          </div>
        )}

        <div className="bg-bg-surface rounded-[8px] border border-border-subtle p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-7">
            {/* Left Column */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-text-primary pb-2 border-b border-border-subtle">
                Identitas Toko &amp; Pemilik
              </h2>

              <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                <span>Nama Toko *</span>
                <input
                  type="text"
                  placeholder="Contoh: Toko Cantika Lokal"
                  value={profile.storeName}
                  onChange={(e) => onChange({ ...profile, storeName: e.target.value })}
                  className={`w-full h-10 px-3 rounded-[10px] border text-sm font-normal text-text-primary focus:border-accent-primary focus:outline-none ${
                    attemptedNext && !isStoreNameValid
                      ? "border-status-pink-text bg-status-pink-bg/20"
                      : "border-border-strong"
                  }`}
                />
                {attemptedNext && !isStoreNameValid && (
                  <span className="block text-[11px] font-medium text-status-pink-text">
                    Nama toko wajib diisi.
                  </span>
                )}
              </label>

              <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                <span>
                  {isBadan ? "Nama Direktur / Pengurus (Akta) *" : "Nama Pemilik (KTP) *"}
                </span>
                <input
                  type="text"
                  placeholder={isBadan ? "Contoh: Cantika Putri (Direktur)" : "Contoh: Cantika Putri Maharani"}
                  value={profile.ownerName}
                  onChange={(e) => onChange({ ...profile, ownerName: e.target.value })}
                  className={`w-full h-10 px-3 rounded-[10px] border text-sm font-normal text-text-primary focus:border-accent-primary focus:outline-none ${
                    attemptedNext && !isOwnerNameValid
                      ? "border-status-pink-text bg-status-pink-bg/20"
                      : "border-border-strong"
                  }`}
                />
                {attemptedNext && !isOwnerNameValid && (
                  <span className="block text-[11px] font-medium text-status-pink-text">
                    Nama pemilik/pengurus wajib diisi.
                  </span>
                )}
              </label>

              <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                <span>
                  {isBadan ? "NPWP Badan / NITKU (16 / 22 Digit) *" : "NIK / NPWP 16 Digit *"}
                </span>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder={isBadan ? "16 atau 22 digit angka" : "16 digit NIK sesuai KTP"}
                    value={profile.nikNpwp16}
                    onChange={(e) => onChange({ ...profile, nikNpwp16: e.target.value })}
                    className={`font-data w-full h-10 pl-3 pr-32 rounded-[10px] border text-sm font-medium text-text-primary tabular-nums focus:border-accent-primary focus:outline-none ${
                      attemptedNext && !isNikValid
                        ? "border-status-pink-text bg-status-pink-bg/20"
                        : "border-border-strong"
                    }`}
                  />
                  <span
                    className={`absolute right-3 text-[11px] font-semibold ${
                      isNikValid ? "text-status-mint-text" : "text-status-pink-text"
                    }`}
                  >
                    {isNikValid
                      ? isBadan
                        ? "Coretax Badan ✓"
                        : "16 digit valid"
                      : isBadan
                        ? `${nikDigits.length}/16-22 digit`
                        : `${nikDigits.length}/16 digit`}
                  </span>
                </div>
                <span className="block text-[11px] font-normal text-text-muted">
                  {attemptedNext && !isNikValid
                    ? isBadan
                      ? "Masukkan 16 digit NPWP Badan atau 22 digit NITKU (hanya angka)."
                      : "NIK/NPWP Orang Pribadi harus tepat 16 digit angka."
                    : isBadan
                      ? "NPWP Badan 16 digit + NITKU bila diwakilkan pengurus (Kolom 4–6 PDF)"
                      : "Sesuai pemadanan NIK–NPWP sistem Coretax DJP 2026"}
                </span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                  <span>Alamat *</span>
                  <input
                    type="text"
                    placeholder="Jl. Contoh No. 12"
                    value={profile.address}
                    onChange={(e) => onChange({ ...profile, address: e.target.value })}
                    className={`w-full h-10 px-3 rounded-[10px] border text-sm font-normal text-text-primary focus:border-accent-primary focus:outline-none ${
                      attemptedNext && !isAddressValid
                        ? "border-status-pink-text bg-status-pink-bg/20"
                        : "border-border-strong"
                    }`}
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-text-secondary">
                  <span>Kota *</span>
                  <input
                    type="text"
                    placeholder="Contoh: Kota Semarang"
                    value={profile.city}
                    onChange={(e) => onChange({ ...profile, city: e.target.value })}
                    className={`w-full h-10 px-3 rounded-[10px] border text-sm font-normal text-text-primary focus:border-accent-primary focus:outline-none ${
                      attemptedNext && !isCityValid
                        ? "border-status-pink-text bg-status-pink-bg/20"
                        : "border-border-strong"
                    }`}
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
        <footer className="h-14 bg-bg-canvas px-5 sm:px-8 border-t border-border-subtle flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="h-9 px-4 rounded-[6px] border border-border-strong bg-bg-surface hover:bg-bg-subtle text-xs font-medium text-text-secondary hover:text-text-primary inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali</span>
          </button>

          <span className="hidden md:block text-xs text-text-muted">
            Langkah 1 dari 2 — Data dapat diubah kapan saja
          </span>

          <button
            type="button"
            onClick={handleNextClick}
            className="h-9 px-5 rounded-[6px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Lanjut ke Data Produk</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </footer>
    </div>
  );
}
