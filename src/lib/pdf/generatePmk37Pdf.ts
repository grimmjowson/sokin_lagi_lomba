import type { StoreProfile } from "@/types/schema";

export interface Pmk37PdfOptions {
  profile: StoreProfile;
  ytdRevenue: number;
  signingDateLabel: string; // contoh: "18 Desember 2026"
  isProxy?: boolean;
  proxyInfo?: {
    name: string;
    nikNpwpNitku: string;
    address: string;
  };
}

export async function generatePmk37Pdf(opts: Pmk37PdfOptions): Promise<void> {
  if (typeof window === "undefined") return;

  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const marginX = 25;
  const pageWidth = 210;
  const maxWidth = pageWidth - marginX * 2; // 160 mm area cetak efektif
  const labelX = marginX;
  const colonX = 64;
  const valueX = 68;
  const rightColX = 120;

  // Judul resmi Lampiran Huruf A PMK 37/2025
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("SURAT PERNYATAAN", pageWidth / 2, 26, { align: "center" });
  doc.setLineWidth(0.4);
  doc.line(78, 28, 132, 28);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.text("Saya yang bertanda tangan di bawah ini:", marginX, 38);

  // Kolom 1: Nama Wajib Pajak
  doc.text("Nama", labelX, 46);
  doc.text(":", colonX, 46);
  doc.text(opts.profile.ownerName, valueX, 46);

  // Kolom 2: NPWP atau NIK 16 Digit (Courier 10.5 pt agar tiap digit terbaca tajam)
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
  const addressLines = doc.splitTextToSize(opts.profile.address, 110) as string[];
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

  const isProxy = Boolean(opts.isProxy);
  if (!isProxy) {
    // Tanda silang (X) vektor pada kotak Wajib Pajak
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
    "(Isi bagian bawah ini hanya jika diwakilkan kuasa resmi; beri tanda \"-\" jika ditandatangani sendiri):",
    marginX,
    89
  );

  // Kolom 4-6: Identitas Wajib Pajak jika dikuasakan
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  const proxyName = isProxy && opts.proxyInfo?.name ? opts.proxyInfo.name : "-";
  const proxyId = isProxy && opts.proxyInfo?.nikNpwpNitku ? opts.proxyInfo.nikNpwpNitku : "-";
  const proxyAddr = isProxy && opts.proxyInfo?.address ? opts.proxyInfo.address : "-";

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
  const isUnderThreshold = opts.ytdRevenue <= 500_000_000;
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

  // Cetak paragraf Kolom 7 dengan penekanan frasa status omzet
  let paraY = 128;
  doc.text(fullParaLines, marginX, paraY);
  paraY += fullParaLines.length * 5.2 + 4;

  // Catatan kepatuhan Lampiran Huruf A
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(
    `Status Omzet YTD Terverifikasi: ${thresholdPhrase.toUpperCase()} Rp500.000.000,00`,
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
  doc.text(`${opts.profile.city}, ${opts.signingDateLabel}`, rightColX, 176);

  // Kotak Panduan Meterai Rp10.000 / e-Meterai (24 x 30 mm di X=122, Y=182)
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.35);
  doc.setLineDashPattern([2, 2], 0);
  doc.rect(122, 182, 24, 30);
  doc.setLineDashPattern([], 0); // Wajib reset agar garis selanjutnya tidak putus-putus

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

  // Footer catatan dokumen
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Lampiran Huruf A PMK 37/2025 • Dicetak 100% di peramban oleh KawalMargin AI (tanpa unggah ke server/storage).",
    marginX,
    274
  );

  doc.save(`Surat_Pernyataan_PMK37_${opts.profile.nikNpwp16}.pdf`);
}
