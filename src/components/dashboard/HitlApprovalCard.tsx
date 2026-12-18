"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileText,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  computeAdjustedProjection,
  formatCompactJuta,
  formatRupiah,
  type EditableHitlParams,
} from "./mock-data";
import type { AuditRunState } from "./LiveAgentTracePanel";

interface HitlApprovalCardProps {
  runState: AuditRunState;
  params: EditableHitlParams;
  isEditedManually: boolean;
  onUpdateParams: (next: EditableHitlParams) => void;
  onApprove: (pinnedParams: EditableHitlParams) => void;
  onReject: () => void;
  onDownloadPdf: () => Promise<void>;
  onCopySapaSkus: () => void;
}

export function HitlApprovalCard({
  runState,
  params,
  isEditedManually,
  onUpdateParams,
  onApprove,
  onReject,
  onDownloadPdf,
  onCopySapaSkus,
}: HitlApprovalCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  if (runState === "idle" || runState === "running") {
    return null;
  }

  const projection = computeAdjustedProjection(params);

  const handleDownloadClick = async () => {
    setIsDownloadingPdf(true);
    try {
      await onDownloadPdf();
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <section
      aria-label="Kartu Persetujuan Human-in-the-Loop"
      className="space-y-3 pt-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#0F172A]">
            Gerbang Persetujuan Manusia (HITL)
          </h3>
          <p className="text-xs text-[#475569]">
            Verifikasi dampak eksak sebelum mutasi database dieksekusi
          </p>
        </div>
        {isEditedManually && (
          <Badge className="bg-[#FEF3C7] text-xs font-semibold text-[#92400E]">
            Diedit Manual
          </Badge>
        )}
      </div>

      {/* 1. Scope Boundary Chips (Positif & Negatif) */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 rounded-md bg-[#DBEAFE]/70 px-2.5 py-1.5 text-xs font-medium text-[#1E40AF]">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
          <span>
            Akan diubah: 2 SKU + 2 Klaim Escrow{params.generatePmk37Pdf ? " + PDF PMK 37" : ""}
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-md bg-[#F1F5F9] px-2.5 py-1.5 text-xs font-medium text-[#334155]">
          <ShieldAlert className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Tidak dilakukan: Unggah otomatis ke Seller Center</span>
        </div>
      </div>

      {/* 2. Komparasi Before vs After Eksak */}
      <div className="rounded-md bg-[#F8FAFC] p-3">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#475569] uppercase">
          <span>Dampak Before → After</span>
          <span className="text-[#15803D] tabular-nums">
            +{projection.totalLiftPct.toFixed(1).replace(".", ",")}%
          </span>
        </div>
        <dl className="space-y-1.5 text-xs tabular-nums">
          <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-1.5">
            <dt className="font-semibold text-[#0F172A]">Total Laba / Bln</dt>
            <dd className="font-bold text-[#15803D]">
              Rp9,03 Jt → {formatCompactJuta(projection.totalOptimal)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#334155]">
              ACC-JPT-01 (Bundle {formatRupiah(params.accBundlePrice)})
            </dt>
            <dd className="font-semibold text-[#0F172A]">
              -Rp189.438 → {formatRupiah(projection.accProjected)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#334155]">
              FSH-BLS-02 (Harga {formatRupiah(params.fshReprice)})
            </dt>
            <dd className="font-semibold text-[#0F172A]">
              Rp531.340 → {formatRupiah(projection.fshProjected)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#334155]">Klaim Escrow (2 Batch)</dt>
            <dd className="font-semibold text-[#1D4ED8]">+Rp600.000</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#334155]">Bebas PPh 22 + Retur</dt>
            <dd className="font-semibold text-[#0F172A]">
              {params.generatePmk37Pdf ? "Hemat Rp282.295/bln" : "Nonaktif (0)"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#334155]">SAPA UMKM Lapis 1 (50%)</dt>
            <dd className="font-semibold text-[#0F172A]">
              {params.prepareSapaChecklist ? "+Rp2.446.257/bln" : "Nonaktif (0)"}
            </dd>
          </div>
        </dl>
      </div>

      {/* 3. Inline Editing & Pin the Payload */}
      {isEditing && runState === "awaiting_approval" && (
        <div className="space-y-2.5 rounded-md bg-blue-50/70 p-3 text-xs">
          <p className="font-semibold text-[#0F172A]">
            Sunting Parameter Eksekusi (Payload Pinning)
          </p>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[#334155]">
              Harga Bundle 2-Pack ACC-JPT-01 (Rp)
            </span>
            <input
              type="number"
              min={30000}
              max={80000}
              step={1000}
              value={params.accBundlePrice}
              onChange={(e) =>
                onUpdateParams({
                  ...params,
                  accBundlePrice: Number(e.target.value) || 49000,
                })
              }
              className="h-8 rounded-md border border-border bg-white px-2.5 text-xs font-semibold tabular-nums focus:border-[#1D4ED8] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[#334155]">
              Repricing Blouse FSH-BLS-02 (Rp)
            </span>
            <input
              type="number"
              min={99000}
              max={150000}
              step={1000}
              value={params.fshReprice}
              onChange={(e) =>
                onUpdateParams({
                  ...params,
                  fshReprice: Number(e.target.value) || 115000,
                })
              }
              className="h-8 rounded-md border border-border bg-white px-2.5 text-xs font-semibold tabular-nums focus:border-[#1D4ED8] focus:outline-none"
            />
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={params.generatePmk37Pdf}
              onChange={(e) =>
                onUpdateParams({ ...params, generatePmk37Pdf: e.target.checked })
              }
              className="size-4 rounded border-border accent-[#1D4ED8]"
            />
            <span className="text-xs text-[#334155]">
              Buka generator PDF Surat Pernyataan PMK 37/2025
            </span>
          </label>
        </div>
      )}

      {/* 4. Hierarki 3 Aksi Jelas */}
      {runState === "awaiting_approval" && (
        <div className="space-y-2">
          <Button
            type="button"
            onClick={() => {
              setIsEditing(false);
              onApprove(params);
            }}
            className="w-full cursor-pointer bg-[#15803D] text-xs font-semibold text-white hover:bg-[#166534]"
          >
            <Check className="mr-1.5 size-4" aria-hidden="true" />
            Setujui &amp; Eksekusi
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditing((prev) => !prev)}
              className="h-8 cursor-pointer border-border bg-white text-xs text-[#0F172A] hover:bg-muted"
            >
              <Pencil className="mr-1.5 size-3.5" aria-hidden="true" />
              {isEditing ? "Tutup Edit" : "Edit Parameter"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReject}
              className="h-8 cursor-pointer border border-red-200 bg-[#FEE2E2]/70 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
            >
              <XCircle className="mr-1.5 size-3.5" aria-hidden="true" />
              Tolak (Batal)
            </Button>
          </div>
          <p className="text-center text-xs text-[#475569]">
            Menolak berarti nol perubahan pada database SKU &amp; Escrow.
          </p>
        </div>
      )}

      {/* 5. Aksi Pasca-Eksekusi (PDF PMK 37/2025 + Panduan Unggah + Salin SKU SAPA) */}
      {runState === "executed" && (
        <div className="space-y-2.5 border-t border-border pt-3">
          {params.generatePmk37Pdf && (
            <Button
              type="button"
              disabled={isDownloadingPdf}
              onClick={handleDownloadClick}
              className="w-full cursor-pointer bg-[#1D4ED8] text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              <Download className="mr-1.5 size-4" aria-hidden="true" />
              {isDownloadingPdf
                ? "Menyiapkan PDF A4..."
                : "Unduh PDF Surat Pernyataan PMK 37/2025"}
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCopySapaSkus}
            className="h-8 w-full cursor-pointer border-border text-xs font-medium text-[#0F172A]"
          >
            <Copy className="mr-1.5 size-3.5" aria-hidden="true" />
            Salin Daftar 5 SKU Lokal untuk Portal SAPA UMKM
          </Button>

          <div className="rounded-md bg-[#F8FAFC] p-2.5 text-xs leading-relaxed text-[#334155]">
            <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#0F172A]">
              <FileText className="size-3.5 text-[#1D4ED8]" aria-hidden="true" />
              Panduan Unggah Singkat:
            </p>
            <p>
              • <span className="font-semibold">Shopee:</span> Toko → Profil Toko → Data Diri →
              Unggah Surat Pernyataan Omzet (~1×24 jam)
            </p>
            <p>
              • <span className="font-semibold">Tokopedia / TikTok Shop:</span> Keuangan → Tax
              Exemption → Surat Pernyataan Omzet
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
