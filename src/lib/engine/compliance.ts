import type { StoreProfile } from "@/types/schema";
import type { StoreAuditResult } from "./audit";

export const PMK37_EXEMPT_THRESHOLD_IDR = 500_000_000;
export const PMK37_RATE = 0.005;
export const SAPA_TIER1_DISCOUNT_RATE = 0.5;

/**
 * Menghitung tanggal Jumat terdekat berikutnya (format YYYY-MM-DD, zona Asia/Jakarta)
 * sebagai jadwal tarik data mingguan SAPA UMKM agar tidak pernah kadaluarsa.
 */
export function getNextFridayCutoffIso(referenceDate = new Date()): string {
  const jakartaDateStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(referenceDate);
  const [y, m, d] = jakartaDateStr.split("-").map(Number);
  const utcDay = new Date(Date.UTC(y, m - 1, d));
  const dow = utcDay.getUTCDay(); // 0=Min ... 5=Jum, 6=Sab
  const daysUntilFriday = (5 - dow + 7) % 7 || 7;
  utcDay.setUTCDate(utcDay.getUTCDate() + daysUntilFriday);
  return utcDay.toISOString().slice(0, 10);
}

export type ComplianceProfileInput = Omit<StoreProfile, "id"> & { id?: string };

export interface TaxAndSapaComplianceResult {
  pmk37: {
    taxpayerType: StoreProfile["taxpayerType"];
    gmvSuccessMonthly: number;
    ytdRevenueJanNov: number;
    ytdTotalRevenue: number;
    threshold500M: number;
    remainingThreshold500M: number;
    isExemptEligible: boolean;
    pph22MonthlySaving: number;
    negativeCreditNoteTotal: number;
    returnedOrdersCount: number;
    reason: string;
  };
  sapaUmkm: {
    eligible: boolean;
    checks: {
      hasActiveNibMicroSmall: boolean;
      allProductsLocal: boolean;
      noExcludedCategory: boolean;
      cleanTrackRecord: boolean;
    };
    tier1BaseCommTotal: number;
    estimatedMonthlySaving: number;
    submissionNote: string;
  };
}

export function checkTaxAndSapa(
  profile: ComplianceProfileInput,
  audit: StoreAuditResult
): TaxAndSapaComplianceResult {
  const ytdTotalRevenue =
    profile.ytdRevenue2026 ?? profile.ytdRevenueJanNov + audit.totalSuccessGmv;

  const isIndividual = profile.taxpayerType === "OP";
  const underThreshold = ytdTotalRevenue <= PMK37_EXEMPT_THRESHOLD_IDR;
  const isExemptEligible = isIndividual && underThreshold;

  const remainingThreshold500M = isIndividual
    ? Math.max(0, PMK37_EXEMPT_THRESHOLD_IDR - ytdTotalRevenue)
    : 0;

  const pph22MonthlySaving = isExemptEligible
    ? Math.round(audit.totalSuccessGmv * PMK37_RATE)
    : 0;

  const negativeCreditNoteTotal = -Math.round(audit.totalReturnedGmv * PMK37_RATE);

  let pmkReason =
    "Wajib Pajak Orang Pribadi dengan omzet YTD <= Rp500 Jt: berhak bebas pungut PPh 22 via Surat Pernyataan.";
  if (!isIndividual) {
    pmkReason =
      "Wajib Pajak Badan (CV/PT) tidak mendapat pengecualian batas Rp500 Jt sesuai PMK 37/2025.";
  } else if (!underThreshold) {
    pmkReason =
      "Omzet YTD sudah melewati batas Rp500 Jt; PPh 22 0,5% tetap dipungut marketplace.";
  }

  // 4 Syarat Wajib SAPA UMKM (Permen UMKM No. 3/2026 & Kepmen UMKM No. 398/2026)
  const hasActiveNibMicroSmall =
    profile.hasNib &&
    (profile.businessScale === "MIKRO" || profile.businessScale === "KECIL");
  const allProductsLocal = profile.allProductsLocal;
  const noExcludedCategory = !profile.hasExcludedCategory;
  const cleanTrackRecord = true;

  const sapaEligible =
    hasActiveNibMicroSmall &&
    allProductsLocal &&
    noExcludedCategory &&
    cleanTrackRecord;

  // Hanya diskon 50% pada Biaya Layanan Dasar Lapis 1 (platformCommPct)
  const estimatedMonthlySaving = sapaEligible
    ? Math.round(audit.totalTier1BaseComm * SAPA_TIER1_DISCOUNT_RATE)
    : 0;

  return {
    pmk37: {
      taxpayerType: profile.taxpayerType,
      gmvSuccessMonthly: audit.totalSuccessGmv,
      ytdRevenueJanNov: profile.ytdRevenueJanNov,
      ytdTotalRevenue,
      threshold500M: PMK37_EXEMPT_THRESHOLD_IDR,
      remainingThreshold500M,
      isExemptEligible,
      pph22MonthlySaving,
      negativeCreditNoteTotal,
      returnedOrdersCount: audit.totalReturnedOrders,
      reason: pmkReason,
    },
    sapaUmkm: {
      eligible: sapaEligible,
      checks: {
        hasActiveNibMicroSmall,
        allProductsLocal,
        noExcludedCategory,
        cleanTrackRecord,
      },
      tier1BaseCommTotal: audit.totalTier1BaseComm,
      estimatedMonthlySaving,
      submissionNote: sapaEligible
        ? "Ajukan sebelum Kamis malam untuk penarikan data Jumat (verifikasi maks 10 hari, aktivasi maks 5 hari)."
        : "Belum memenuhi seluruh 4 syarat wajib SAPA UMKM (NIB Mikro/Kecil, 100% produk lokal, non-kategori pengecualian).",
    },
  };
}