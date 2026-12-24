"use client";

import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import {
  DEMO_DASHBOARD_DATA,
  formatCompactJuta,
  formatRupiah,
} from "@/components/dashboard/mock-data";

interface EntryGateProps {
  onEnterDemo: () => void;
  onStartOnboarding: () => void;
}

export function EntryGate({ onEnterDemo, onStartOnboarding }: EntryGateProps) {
  return (
    <div className="min-h-screen bg-bg-outer p-3 sm:p-6">
      <div className="max-w-[1440px] mx-auto bg-bg-canvas rounded-[24px] shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-white overflow-hidden min-h-[820px] flex flex-col justify-between anim-view-enter">
        <header className="h-16 bg-white px-6 sm:px-8 border-b border-border-subtle flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[10px] bg-accent-primary text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg tracking-tight text-text-primary">
              KawalMargin<span className="text-accent-primary">.</span>
            </span>
          </div>
          <span className="text-xs font-medium text-status-mint-text bg-status-mint-bg px-3 py-1 rounded-full">
            100% Lokal • Tanpa Cloud Storage
          </span>
        </header>

        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-[920px] space-y-8">
            <div className="text-center space-y-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Audit Margin Marketplace, Escrow &amp; Pajak UMKM 2026
              </h1>
              <p className="text-sm text-text-secondary max-w-[640px] mx-auto">
                Rekonsiliasi potongan Shopee &amp; TikTok Shop, klaim selisih escrow, serta
                kelayakan bebas PPh 22 (PMK 37/2025) &amp; diskon 50% SAPA UMKM.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Mode Demo 1-Klik */}
              <div className="hero-cyan-wash rounded-[18px] border-2 border-accent-primary p-7 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-6">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex px-3 py-1 rounded-full bg-status-sky-bg text-status-sky-text text-xs font-semibold">
                      Direkomendasikan untuk Demo
                    </span>
                    <span className="font-data font-medium text-[11px] text-text-muted">5 SKU • 0 login</span>
                  </div>
                  <h2 className="text-xl font-bold text-text-primary">
                    Mode Demo 1-Klik (Toko Cantika Lokal)
                  </h2>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Dataset sintetis 5 SKU siap uji tanpa login: lihat rugi ACC-JPT-01, selisih
                    escrow Rp600.000, dan simulasi gerbang HITL.
                  </p>
                  <ul className="pt-3 border-t border-border-subtle/80 space-y-2 text-xs text-text-secondary">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>
                        Omzet YTD {formatCompactJuta(DEMO_DASHBOARD_DATA.summary.ytdRevenue2026)}{" "}
                        &amp; retur PPh 22 -
                        {formatRupiah(DEMO_DASHBOARD_DATA.summary.pph22NegativeCreditTotal)}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>Live Agent Trace 4 tool + persetujuan HITL</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
                      <span>Ekspor PDF PMK 37/2025 9 kolom 100% di browser</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={onEnterDemo}
                  className="w-full h-11 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <span>Masuk Mode Demo 1-Klik</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Audit Toko Saya */}
              <div className="bg-white rounded-[18px] border border-border-subtle p-7 shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-6">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex px-3 py-1 rounded-full bg-bg-subtle text-text-secondary text-xs font-semibold">
                      Seller UMKM
                    </span>
                    <span className="font-data font-medium text-[11px] text-text-muted">2 langkah</span>
                  </div>
                  <h2 className="text-xl font-bold text-text-primary">
                    Audit Toko Saya (Pengguna Baru)
                  </h2>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    Lengkapi profil legalitas pajak UMKM dan unggah CSV pesanan/penghasilan
                    secara lokal di memori browser.
                  </p>
                  <ul className="pt-3 border-t border-border-subtle space-y-2 text-xs text-text-secondary">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-text-muted shrink-0" />
                      <span>Pemetaan OP vs Badan (CV/PT) &amp; syarat SAPA UMKM</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-text-muted shrink-0" />
                      <span>Parser CSV in-memory atau input SKU manual</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-text-muted shrink-0" />
                      <span>Tanpa upload Cloud Storage — data tetap di perangkat</span>
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={onStartOnboarding}
                  className="w-full h-11 rounded-full bg-white hover:bg-bg-subtle border border-border-strong text-text-primary font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <span>Mulai Setup Toko Baru</span>
                  <ArrowRight className="w-4 h-4 text-text-secondary" />
                </button>
              </div>
            </div>
          </div>
        </main>

        <footer className="h-12 px-8 border-t border-border-subtle bg-white flex items-center justify-between text-xs text-text-muted">
          <span>KawalMargin AI • Tech League GDGoC IPB 2026</span>
          <span>Data diproses 100% lokal di browser</span>
        </footer>
      </div>
    </div>
  );
}
