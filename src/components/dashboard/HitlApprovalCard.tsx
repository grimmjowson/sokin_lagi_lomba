"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Minus, Sparkles, X } from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { AgentMarkdown } from "@/components/dashboard/AgentMarkdown";
import {
  MOTION_EASE,
  MOTION_SPRING,
} from "@/components/motion/MotionPrimitives";
import {
  RollingCompactJuta,
  RollingPercent,
} from "@/components/motion/RollingNumbers";
import {
  formatCompactJuta,
  formatRupiah,
  type ComputedAuditSummary,
  type EditableHitlParams,
} from "@/components/dashboard/mock-data";
import type { AgentRunProposal } from "@/lib/api/kawalmarginClient";
import type { StoreProfile } from "@/types/schema";

interface HitlApprovalCardProps {
  summary: ComputedAuditSummary;
  profile: StoreProfile;
  params: EditableHitlParams;
  isEditedManually: boolean;
  submittingAction?: "approving" | "rejecting" | null;
  proposal?: AgentRunProposal | null;
  modelUsed?: string | null;
  onUpdateParams: (next: EditableHitlParams) => void;
  onApprove: () => void | Promise<void>;
  onReject: () => void | Promise<void>;
  onDismiss: () => void;
  periodLabel?: string;
  periodUnitSuffix?: string;
}

export function HitlApprovalCard({
  summary,
  profile,
  params,
  isEditedManually,
  submittingAction = null,
  proposal = null,
  modelUsed = null,
  onUpdateParams,
  onApprove,
  onReject,
  onDismiss,
  periodLabel,
  periodUnitSuffix = "/bln",
}: HitlApprovalCardProps) {
  const [editing, setEditing] = useState(false);
  const isSubmitting = submittingAction !== null;
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onDismiss();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onDismiss, isSubmitting]);

  const riskySkus = summary.displayedSkus.filter((s) => s.status !== "SEHAT");
  const accSku = summary.displayedSkus.find((s) => s.sku === "ACC-JPT-01");
  const fshSku = summary.displayedSkus.find((s) => s.sku === "FSH-BLS-02");
  const riskBeforeSum = riskySkus.reduce((acc, s) => acc + s.monthlyProfitBaseline, 0);
  const ytdLabel = formatCompactJuta(summary.ytdRevenue);
  const pmkBefore = summary.isBadan ? "WP Badan 0,5%" : "Terpotong 0,5%";
  const pmkAfter =
    summary.pmkSaving > 0
      ? `Hemat ${formatRupiah(summary.pmkSaving)}${periodUnitSuffix} + retur -${formatRupiah(summary.returCredit)}`
      : summary.isBadan
        ? "Tarif PPh 0,5% (CV / PT)"
        : "Melebihi Rp500 Jt (PPh 0,5%)";
  const sapaAfter = summary.sapaEligible
    ? `+${formatRupiah(summary.sapaSaving)}${periodUnitSuffix}`
    : "Belum memenuhi syarat diskon 50%";
  const accProposal = proposal?.skuUpdates?.find((u) => u.sku === "ACC-JPT-01");
  const fshProposal = proposal?.skuUpdates?.find((u) => u.sku === "FSH-BLS-02");

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hitl-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onDismiss();
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16, ease: MOTION_EASE.out }}
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <m.div
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
        animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={
          prefersReduced
            ? { opacity: 0, transition: { duration: 0.1 } }
            : {
                opacity: 0,
                y: 6,
                scale: 0.98,
                transition: { duration: 0.14, ease: MOTION_EASE.exit },
              }
        }
        transition={prefersReduced ? { duration: 0.12 } : MOTION_SPRING.modal}
        className="w-full max-w-[720px] max-h-[calc(100vh-1.5rem)] sm:max-h-[calc(100vh-2rem)] bg-bg-surface rounded-[14px] border border-border-strong shadow-[0_24px_60px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col my-auto"
      >
        {/* Clean Header */}
        <div className="bg-bg-surface border-b border-border-subtle px-4 sm:px-6 py-3.5 shrink-0 flex items-center justify-between gap-4">
          <div>
            <h2
              id="hitl-modal-title"
              className="text-[16px] sm:text-[17px] font-bold tracking-tight text-text-primary"
            >
              Persetujuan Paket Perbaikan Margin
            </h2>
            {periodLabel && (
              <p className="text-[11px] text-text-muted mt-0.5">Periode data: {periodLabel}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            disabled={isSubmitting}
            aria-label="Tutup sementara (tanpa menolak)"
            title="Tutup sementara (proposal tetap menunggu)"
            className="w-8 h-8 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-subtle disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Hero Impact Strip */}
          <div className="bg-bg-canvas border border-border-subtle rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-text-muted">
                Proyeksi Total Laba Bersih / Bln
              </div>
              <div className="flex items-baseline gap-2 mt-1 tabular-nums">
                <span className="text-xl sm:text-2xl font-bold text-text-muted">
                  <RollingCompactJuta value={summary.baselineProfit} />
                </span>
                <span className="text-base text-text-muted">→</span>
                <span className="text-2xl sm:text-[26px] font-bold tracking-tight text-text-primary">
                  <RollingCompactJuta value={summary.optimalProfit} />
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-status-mint-bg text-status-mint-text text-xs font-bold tabular-nums">
              <RollingCompactJuta value={summary.lift} withPlus />
              <span>
                (
                <RollingPercent
                  value={Number(summary.liftPctStr.replace(",", ".")) || 0}
                />
                )
              </span>
            </span>
          </div>

          {/* Quiet Scope Boundary Line */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-text-secondary px-1">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-status-mint-text shrink-0" />
              <span>
                Akan diubah:{" "}
                <strong className="font-semibold text-text-primary">
                  {summary.isDefaultDemo
                    ? "2 SKU + 2 Klaim Escrow"
                    : `${riskySkus.length || summary.displayedSkus.length} SKU`}{" "}
                  + PDF PMK 37
                </strong>
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Minus className="w-3.5 h-3.5 text-text-muted shrink-0" />
              <span>Tidak dilakukan: Unggah otomatis ke Seller Center</span>
            </span>
          </div>

          {proposal?.executiveSummary && (
            <div className="rounded-xl bg-status-sky-bg/60 border border-accent-primary/25 px-4 py-3 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-accent-primary-text">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Ringkasan Proposal Agen AI</span>
                </span>
                {modelUsed && (
                  <span className="font-data text-[10px] font-semibold px-2 py-0.5 rounded-full bg-bg-surface text-accent-primary-text border border-accent-primary/25">
                    {modelUsed}
                  </span>
                )}
              </div>
              <AgentMarkdown content={proposal.executiveSummary} />
            </div>
          )}

          {/* Spacious 4-Row Diff Table */}
          <div className="rounded-xl border border-border-subtle overflow-hidden">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-bg-canvas text-text-muted border-b border-border-subtle">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Komponen Perubahan</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Saat Ini</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Setelah Diperbaiki</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {summary.isDefaultDemo ? (
                  <>
                    <tr>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-text-primary flex flex-wrap items-center gap-1.5">
                          <span className="font-data text-[11px] font-medium text-text-muted">
                            ACC-JPT-01
                          </span>
                          <span>{accSku?.name ?? "Jepit Rambut Mutiara Korean Style"}</span>
                        </div>
                        <div className="text-[11px] text-text-muted mt-0.5">
                          {accProposal?.rationale ||
                            `Paket hemat isi 2 (${formatRupiah(params.accBundlePrice)}), nonaktifkan Promo Xtra`}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-status-pink-text whitespace-nowrap">
                        {formatRupiah(accSku?.monthlyProfitBaseline ?? -315_945)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-status-mint-text whitespace-nowrap">
                        {formatRupiah(summary.accProfitEst, true)}
                        {periodUnitSuffix}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-text-primary flex flex-wrap items-center gap-1.5">
                          <span className="font-data text-[11px] font-medium text-text-muted">
                            FSH-BLS-02
                          </span>
                          <span>{fshSku?.name ?? "Blouse Katun Lengan Puff"}</span>
                        </div>
                        <div className="text-[11px] text-text-muted mt-0.5">
                          {fshProposal?.rationale ||
                            `Sesuaikan harga ke ${formatRupiah(params.fshReprice)} (estimasi volume -10%)`}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-text-secondary whitespace-nowrap">
                        {formatRupiah(fshSku?.monthlyProfitBaseline ?? 272_868)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-status-mint-text whitespace-nowrap">
                        {formatRupiah(summary.fshProfitEst)}
                        {periodUnitSuffix}
                      </td>
                    </tr>
                  </>
                ) : (
                  <tr>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-text-primary">
                        Optimasi {riskySkus.length || summary.displayedSkus.length} Produk Prioritas
                      </div>
                      <div className="text-[11px] text-text-muted mt-0.5">
                        Penyesuaian harga &amp; pangkas biaya promo produk bermargin tipis
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-status-amber-text whitespace-nowrap">
                      {formatRupiah(riskBeforeSum)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-status-mint-text whitespace-nowrap">
                      {formatRupiah(riskBeforeSum + summary.rescueGain, true)} (+
                      {formatRupiah(summary.rescueGain)})
                    </td>
                  </tr>
                )}
                <tr>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-text-primary">Klaim Selisih Escrow</div>
                    <div className="text-[11px] text-text-muted mt-0.5">
                      {summary.totalEscrow > 0
                        ? `Rekonsiliasi selisih dana tertahan (${formatRupiah(summary.totalEscrow)})`
                        : "Tidak ada selisih escrow tertahan"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-text-muted whitespace-nowrap">
                    {summary.totalEscrow > 0 ? "Tertahan" : "Sesuai"}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-text-primary whitespace-nowrap">
                    {summary.totalEscrow > 0 ? formatRupiah(summary.totalEscrow) : "Rp0"}
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-text-primary">
                      Pajak 0,5% &amp; Diskon Admin 50% ({profile.storeName})
                    </div>
                    <div className="text-[11px] text-text-muted mt-0.5">
                      Penjualan tahun ini {ytdLabel} ({pmkAfter})
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-text-muted whitespace-nowrap">
                    {pmkBefore}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-bold whitespace-nowrap ${
                      summary.sapaEligible || summary.pmkSaving > 0
                        ? "text-status-mint-text"
                        : "text-text-muted"
                    }`}
                  >
                    {sapaAfter}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Progressive Disclosure Inline Edit Box */}
          <AnimatePresence initial={false}>
            {editing && (
              <m.div
                key="hitl-edit-box"
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: MOTION_EASE.out }}
                className="bg-bg-canvas border border-border-subtle rounded-xl px-4 py-4 space-y-3"
              >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-text-primary">
                  Ubah Parameter Harga Baru
                </span>
                {isEditedManually && (
                  <span className="px-2 py-0.5 rounded-full bg-status-sky-bg text-status-sky-text text-[10.5px] font-semibold">
                    Diedit Manual
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="text-[11.5px] font-medium text-text-secondary">
                    ACC-JPT-01 (Paket Isi 2)
                  </span>
                  <div className="flex items-center h-9 rounded-lg bg-bg-surface border border-border-strong focus-within:border-accent-primary px-3 gap-2">
                    <span className="text-xs font-semibold text-text-muted">Rp</span>
                    <input
                      type="number"
                      disabled={isSubmitting}
                      value={params.accBundlePrice}
                      onChange={(e) =>
                        onUpdateParams({
                          ...params,
                          accBundlePrice: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full text-sm font-semibold text-text-primary bg-transparent tabular-nums focus:outline-none disabled:opacity-60"
                    />
                  </div>
                </label>

                <label className="block space-y-1">
                  <span className="text-[11.5px] font-medium text-text-secondary">
                    FSH-BLS-02 (Harga Baru)
                  </span>
                  <div className="flex items-center h-9 rounded-lg bg-bg-surface border border-border-strong focus-within:border-accent-primary px-3 gap-2">
                    <span className="text-xs font-semibold text-text-muted">Rp</span>
                    <input
                      type="number"
                      disabled={isSubmitting}
                      value={params.fshReprice}
                      onChange={(e) =>
                        onUpdateParams({
                          ...params,
                          fshReprice: Number(e.target.value) || 0,
                        })
                      }
                      className="w-full text-sm font-semibold text-text-primary bg-transparent tabular-nums focus:outline-none disabled:opacity-60"
                    />
                  </div>
                </label>
              </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {/* Calm Assertive Footer */}
        <div className="bg-bg-canvas border-t border-border-subtle px-4 sm:px-6 py-3.5 shrink-0 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onReject}
            disabled={isSubmitting}
            className="h-9 px-3 rounded-lg text-xs font-semibold text-text-muted hover:text-status-pink-text hover:bg-status-pink-bg/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            {submittingAction === "rejecting" && (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            )}
            <span>
              {submittingAction === "rejecting" ? "Membatalkan..." : "Tolak (Nol Perubahan)"}
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setEditing((v) => !v)}
              className="h-9 px-3.5 sm:px-4 rounded-lg bg-bg-surface hover:bg-bg-subtle border border-border-strong text-xs font-semibold text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {editing ? "Tutup Edit" : "Ubah Harga"}
            </button>
            <button
              type="button"
              onClick={onApprove}
              disabled={isSubmitting}
              className="h-9 px-4 sm:px-5 rounded-[6px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-medium disabled:opacity-70 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              {submittingAction === "approving" && (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              )}
              <span>
                {submittingAction === "approving"
                  ? "Menyimpan..."
                  : "Setujui & Terapkan"}
              </span>
            </button>
          </div>
        </div>
      </m.div>
    </m.div>
  );
}
