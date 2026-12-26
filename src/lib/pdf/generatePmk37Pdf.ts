import type { StoreProfile } from "@/types/schema";

export function formatIndonesianSigningDate(date = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export interface Pmk37PdfOptions {
  profile: StoreProfile;
  ytdRevenue: number;
  signingDateLabel?: string; // default otomatis tanggal hari ini (WIB)
  isProxy?: boolean;
  proxyInfo?: {
    name: string;
    nikNpwpNitku: string;
    address: string;
  };
}

/**
 * Generate portrait A4 Surat Pernyataan Peredaran Bruto (9 Kolom Lampiran Huruf A PMK 37/2025)
 * 100% client-side using lazy dynamic import of jsPDF (zero Cloud Storage).
 */
export async function generatePmk37Pdf(opts: Pmk37PdfOptions): Promise<void> {
  if (typeof window === "undefined") return;

  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const marginX = 25;
  const pageWidth = 210;
  const maxWidth = pageWidth - marginX * 2; // 160 mm effective print area
  const labelX = marginX;
  const colonX = 64;
  const valueX = 68;
  const rightColX = 120;
  const signingDate = opts.signingDateLabel || formatIndonesianSigningDate();
  const cityShort = (opts.profile.city.split(",")[0] || opts.profile.city).trim();

  // Judul resmi Lampiran Huruf A PMK 37/2025
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("SURAT PERNYATAAN", pageWidth / 2, 26, { align: "center" });
  doc.setLineWidth(0.4);
  doc.line(78, 28, 132, 28);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text("Saya yang bertanda tangan di bawah ini:", marginX, 38);

  // Kolom 1: Nama Wajib Pajak / Pengurus
  doc.text("Nama", labelX, 46);
  doc.text(":", colonX, 46);
  doc.text(opts.profile.ownerName, valueX, 46);

  // Kolom 2: NPWP atau NIK 16 Digit (Courier 10.5 pt)
  doc.text("NPWP atau NIK", labelX, 54);
  doc.text(":", colonX, 54);
  doc.setFont("courier", "bold");
  doc.setFontSize(10.5);
  doc.text(opts.profile.nikNpwp16, valueX, 54, { charSpace: 0.4 });

  // Kolom 3: Alamat Lengkap dengan splitTextToSize(address, 110)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text("Alamat", labelX, 62);
  doc.text(":", colonX, 62);
  const fullAddress = opts.profile.address.includes(cityShort)
    ? opts.profile.address
    : `${opts.profile.address}, ${opts.profile.city}`;
  const addressLines = doc.splitTextToSize(fullAddress, 110) as string[];
  doc.text(addressLines, valueX, 62);

  // Checkbox Bertindak Selaku (kotak vektor 3.5 x 3.5 mm)
  const checkboxY = 80;
  doc.text("Bertindak selaku:", labelX, checkboxY);

  const box1X = 68;
  const box2X = 114;
  const boxY = checkboxY - 3;
  doc.setLineWidth(0.35);
  doc.rect(box1X, boxY, 3.5, 3.5);
  doc.rect(box2X, boxY, 3.5, 3.5);

  const isProxy = Boolean(opts.isProxy || opts.profile.taxpayerType === "BADAN");
  if (!isProxy) {
    doc.line(box1X + 0.6, boxY + 0.6, box1X + 2.9, boxY + 2.9);
    doc.line(box1X + 2.9, boxY + 0.6, box1X + 0.6, boxY + 2.9);
  } else {
    doc.line(box2X + 0.6, boxY + 0.6, box2X + 2.9, boxY + 2.9);
    doc.line(box2X + 2.9, boxY + 0.6, box2X + 0.6, boxY + 2.9);
  }

  doc.setFont("helvetica", isProxy ? "normal" : "bold");
  doc.text("Wajib Pajak", box1X + 5.5, checkboxY);
  doc.setFont("helvetica", isProxy ? "bold" : "normal");
  doc.text("Wakil atau Kuasa", box2X + 5.5, checkboxY);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.text(
    '(Isi bagian bawah ini hanya jika diwakilkan kuasa resmi; beri tanda "-" jika ditandatangani sendiri):',
    marginX,
    89
  );

  // Kolom 4-6: Identitas Wajib Pajak jika dikuasakan / Badan
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  const proxyName = opts.proxyInfo?.name
    ? opts.proxyInfo.name
    : opts.profile.taxpayerType === "BADAN"
      ? opts.profile.storeName
      : "-";
  const proxyId = opts.proxyInfo?.nikNpwpNitku
    ? opts.proxyInfo.nikNpwpNitku
    : opts.profile.taxpayerType === "BADAN"
      ? opts.profile.nikNpwp16
      : "-";
  const proxyAddr = opts.proxyInfo?.address
    ? opts.proxyInfo.address
    : opts.profile.taxpayerType === "BADAN"
      ? fullAddress
      : "-";

  doc.text("Nama Wajib Pajak", labelX, 96);
  doc.text(":", colonX, 96);
  doc.text(proxyName, valueX, 96);

  doc.text("NPWP/NIK/NITKU", labelX, 104);
  doc.text(":", colonX, 104);
  doc.text(proxyId, valueX, 104);

  doc.text("Alamat Wajib Pajak", labelX, 112);
  doc.text(":", colonX, 112);
  const proxyAddrLines = doc.splitTextToSize(proxyAddr, 110) as string[];
  doc.text(proxyAddrLines, valueX, 112);

  // Kolom 7: Status Peredaran Bruto <= atau > Rp500.000.000,00
  const isBadan = opts.profile.taxpayerType === "BADAN";
  const isUnderThreshold = !isBadan && opts.ytdRevenue <= 500_000_000;
  const thresholdPhrase = isUnderThreshold ? "sampai dengan" : "melebihi";

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  const prefixText =
    "Dengan ini menyatakan bahwa Wajib Pajak tersebut di atas memperoleh peredaran bruto atas penghasilan dari usaha ";
  const suffixText =
    " Rp500.000.000,00 (lima ratus juta rupiah) sebagaimana dimaksud dalam Peraturan Menteri Keuangan Nomor 37 Tahun 2025.";

  const fullParaLines = doc.splitTextToSize(
    `${prefixText}${thresholdPhrase.toUpperCase()}${suffixText}`,
    maxWidth
  ) as string[];

  let paraY = 128;
  doc.text(fullParaLines, marginX, paraY);
  paraY += fullParaLines.length * 5.2 + 4;

  // Catatan kepatuhan Lampiran Huruf A
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(
    isBadan
      ? "Status WP Badan: Tidak berlaku pembebasan PPh 22 Rp500 Jt (tetap tarif 0,5%)"
      : `Status Omzet YTD Terverifikasi: ${thresholdPhrase.toUpperCase()} Rp500.000.000,00`,
    marginX,
    paraY
  );
  paraY += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  const closingLines = doc.splitTextToSize(
    "Demikian surat pernyataan ini saya buat dengan sebenar-benarnya dan apabila di kemudian hari ditemukan ketidaksesuaian, saya bersedia menerima akibat hukum sesuai ketentuan peraturan perundang-undangan perpajakan.",
    maxWidth
  ) as string[];
  doc.text(closingLines, marginX, paraY);

  // Kolom 8: Kota & Tanggal Penandatanganan (X = 120 mm, Y = 176 mm)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text(`${cityShort}, ${signingDate}`, rightColX, 176);

  // Kotak Panduan Meterai Rp10.000 / e-Meterai (24 x 30 mm di X=122, Y=182)
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.35);
  doc.setLineDashPattern([2, 2], 0);
  doc.rect(122, 182, 24, 30);
  doc.setLineDashPattern([], 0);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(87, 91, 95);
  doc.text(["METERAI", "Rp10.000 /", "e-Meterai", "Peruri", "24 × 30 mm"], 134, 191, {
    align: "center",
  });
  doc.setTextColor(17, 17, 17);

  // Kolom 9: Nama Terang Penandatangan (X = 120 mm, Y = 220 mm)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text(`( ${opts.profile.ownerName} )`, rightColX, 220);

  // Footer catatan gabungan omzet online + offline & lokal jsPDF
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Toko: ${opts.profile.storeName} | YTD: Rp${Math.round(opts.ytdRevenue).toLocaleString("id-ID")} | Omzet mencakup gabungan toko online + offline.`,
    marginX,
    269
  );
  doc.text(
    "Lampiran Huruf A PMK 37/2025 • Dicetak 100% di peramban oleh Netto (tanpa unggah Cloud Storage).",
    marginX,
    274
  );

  const safeDigits = opts.profile.nikNpwp16.replace(/\s+/g, "");
  doc.save(`Surat_Pernyataan_PMK37_${safeDigits}.pdf`);
}
