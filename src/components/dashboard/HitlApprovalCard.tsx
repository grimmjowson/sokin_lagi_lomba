"use client";

import { useEffect, useState } from "react";
import { Check, Minus, X } from "lucide-react";
import {
  formatCompactJuta,
  formatRupiah,
  type ComputedAuditSummary,
  type EditableHitlParams,
} from "@/components/dashboard/mock-data";
import type { StoreProfile } from "@/types/schema";

interface HitlApprovalCardProps {
  summary: ComputedAuditSummary;
  profile: StoreProfile;
  params: EditableHitlParams;
  isEditedManually: boolean;
  onUpdateParams: (next: EditableHitlParams) => void;
  onApprove: () => void;
  onReject: () => void;
}

export function HitlApprovalCard({
  summary,
  profile,
  params,
  isEditedManually,
  onUpdateParams,
  onApprove,
  onReject,
}: HitlApprovalCardProps) {
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onReject();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onReject]);

  const riskySkus = summary.displayedSkus.filter((s) => s.status !== "SEHAT");
  const riskBeforeSum = riskySkus.reduce((acc, s) => acc + s.monthlyProfitBaseline, 0);
  const ytdLabel = formatCompactJuta(summary.ytdRevenue);
  const pmkBefore = summary.isBadan ? "WP Badan 0,5%" : "Terpotong 0,5%";
  const pmkAfter =
    summary.pmkSaving > 0
      ? `Hemat ${formatRupiah(summary.pmkSaving)}/bln + retur -${formatRupiah(summary.returCredit)}`
      : summary.isBadan
        ? "Tarif PPh 0,5% (WP Badan)"
        : "Melebihi Rp500 Jt (PPh 0,5%)";
  const sapaAfter = summary.sapaEligible
    ? `+${formatRupiah(summary.sapaSaving)} / bln`
    : "Belum memenuhi syarat SAPA";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hitl-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onReject();
      }}
      className="fixed inset-0 z-50 bg-[#0F172A]/40 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto anim-card-in"
    >
      <div className="w-full max-w-[720px] max-h-[calc(100vh-2rem)] bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_24px_56px_rgba(15,23,42,0.18)] overflow-hidden flex flex-col my-auto">
        {/* Clean White Header */}
        <div className="bg-white border-b border-[#E2E8F0] px-6 py-3.5 shrink-0 flex items-center justify-between gap-4">
          <h2
            id="hitl-modal-title"
            className="text-[17px] font-bold tracking-tight text-[#0F172A]"
          >
            Persetujuan Bundel Penyelamatan Margin
          </h2>
          <button
            type="button"
            onClick={onReject}
            aria-label="Tutup modal"
            className="w-8 h-8 rounded-lg text-[#526075] hover:text-[#0F172A] hover:bg-[#F1F5F9] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Hero Impact Strip */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#526075]">
                Proyeksi Total Laba Bersih / Bln
              </div>
              <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                <span className="text-xl sm:text-2xl font-bold text-[#526075]">
                  {formatCompactJuta(summary.baselineProfit)}
                </span>
                <span className="text-base text-[#526075]">→</span>
                <span className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#0F172A]">
                  {formatCompactJuta(summary.optimalProfit)}
                </span>
              </div>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E1FAEE] text-[#15803D] text-xs font-bold tabular-nums">
              +{formatCompactJuta(summary.lift)} (+{summary.liftPctStr}%)
            </span>
          </div>

          {/* Quiet Scope Boundary Line */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#475569] px-1">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
              <span>
                Akan diubah:{" "}
                <strong className="font-semibold text-[#0F172A]">
                  {summary.isDefaultDemo
                    ? "2 SKU + 2 Klaim Escrow"
                    : `${riskySkus.length || summary.displayedSkus.length} SKU`}{" "}
                  + PDF PMK 37
                </strong>
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Minus className="w-3.5 h-3.5 text-[#526075] shrink-0" />
              <span>Tidak dilakukan: Unggah otomatis ke Seller Center</span>
            </span>
          </div>

          {/* Spacious 4-Row Diff Table */}
          <div className="rounded-xl border border-[#E2E8F0] overflow-hidden">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-[#F8FAFC] text-[#526075] border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Komponen Perubahan</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Before</th>
                  <th className="px-4 py-2.5 text-right font-semibold">After / Dampak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {summary.isDefaultDemo ? (
                  <>
                    <tr>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0F172A]">
                          <span className="font-data font-semibold">ACC-JPT-01</span> • Jepit Rambut
                          Mutiara
                        </div>
                        <div className="text-[11px] text-[#526075] mt-0.5">
                          Bundle 2-Pack {formatRupiah(params.accBundlePrice)}, stop Growth Xtra
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#DC2626] whitespace-nowrap">
                        -Rp189.438
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-[#15803D] whitespace-nowrap">
                        {formatRupiah(summary.accProfitEst, true)} / bln
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#0F172A]">
                          <span className="font-data font-semibold">FSH-BLS-02</span> • Blouse Linen Casual
                        </div>
                        <div className="text-[11px] text-[#526075] mt-0.5">
                          Repricing {formatRupiah(params.fshReprice)} (asumsi volume -10%)
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-[#475569] whitespace-nowrap">
                        Rp531.340
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-[#15803D] whitespace-nowrap">
                        {formatRupiah(summary.fshProfitEst)} / bln
                      </td>
                    </tr>
                  </>
                ) : (
                  <tr>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#0F172A]">
                        Optimasi {riskySkus.length || summary.displayedSkus.length} SKU Prioritas
                        (CSV)
                      </div>
                      <div className="text-[11px] text-[#526075] mt-0.5">
                        Repricing &amp; pangkas biaya promo SKU margin rendah
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#B45309] whitespace-nowrap">
                      {formatRupiah(riskBeforeSum)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#15803D] whitespace-nowrap">
                      {formatRupiah(riskBeforeSum + summary.rescueGain, true)} (+
                      {formatRupiah(summary.rescueGain)})
                    </td>
                  </tr>
                )}
                <tr>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#0F172A]">Klaim Selisih Escrow</div>
                    <div className="text-[11px] text-[#526075] mt-0.5">
                      {summary.totalEscrow > 0
                        ? `Rekonsiliasi selisih dana tertahan (${formatRupiah(summary.totalEscrow)})`
                        : "Tidak ada selisih escrow tertahan"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-[#526075] whitespace-nowrap">
                    {summary.totalEscrow > 0 ? "Tertahan" : "Sesuai"}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[#0F172A] whitespace-nowrap">
                    {summary.totalEscrow > 0 ? formatRupiah(summary.totalEscrow) : "Rp0"}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#0F172A]">
                      PPh 22 (PMK 37/2025) &amp; SAPA • {profile.storeName}
                    </div>
                    <div className="text-[11px] text-[#526075] mt-0.5">
                      Omzet YTD {ytdLabel} • {pmkAfter}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-[#526075] whitespace-nowrap">
                    {pmkBefore}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-bold whitespace-nowrap ${
                      summary.sapaEligible || summary.pmkSaving > 0
                        ? "text-[#15803D]"
                        : "text-[#526075]"
                    }`}
                  >
                    {sapaAfter}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Progressive Disclosure Inline Edit Box */}
          {editing && (
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-4 space-y-3 anim-card-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F172A]">
                  Ubah Parameter Harga Baru
                </span>
                {isEditedManually && (
                  <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1] text-[10.5px] font-semibold">
                    Diedit Manual
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="text-[11.5px] font-medium text-[#475569]">
                    ACC-JPT-01 (Bundle 2-Pack)
                  </span>
                  <div className="flex items-center h-9 rounded-lg bg-white border border-[#CBD5E1] focus-within:border-[#0F172A] px-3 gap-2">
                    <span className="text-xs font-semibold text-[#526075]">Rp</span>
                    <input
                      type="number"
                      value={params.accBundlePrice}
                      onChange={(e) =>
                        onUpdateParams({
                          ...params,
                          accBundlePrice: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full text-sm font-semibold text-[#0F172A] tabular-nums focus:outline-none"
                    />
                  </div>
                </label>

                <label className="block space-y-1">
                  <span className="text-[11.5px] font-medium text-[#475569]">
                    FSH-BLS-02 (Repricing)
                  </span>
                  <div className="flex items-center h-9 rounded-lg bg-white border border-[#CBD5E1] focus-within:border-[#0F172A] px-3 gap-2">
                    <span className="text-xs font-semibold text-[#526075]">Rp</span>
                    <input
                      type="number"
                      value={params.fshReprice}
                      onChange={(e) =>
                        onUpdateParams({
                          ...params,
                          fshReprice: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full text-sm font-semibold text-[#0F172A] tabular-nums focus:outline-none"
                    />
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Calm Assertive Footer */}
        <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] px-6 py-3.5 shrink-0 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReject}
            className="h-9 px-3 rounded-lg text-xs font-semibold text-[#526075] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
          >
            Tolak (Nol Perubahan)
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="h-9 px-4 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-xs font-semibold text-[#334155] transition-colors cursor-pointer"
            >
              {editing ? "Tutup Edit" : "Edit Parameter"}
            </button>
            <button
              type="button"
              onClick={onApprove}
              className="h-9 px-5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Setujui &amp; Eksekusi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
