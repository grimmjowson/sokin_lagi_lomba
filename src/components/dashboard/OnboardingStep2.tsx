"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Download, Plus, ShieldCheck, Trash2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import {
  DEMO_DASHBOARD_DATA,
  formatRupiah,
  parseCsvToSkus,
  type DashboardSkuRow,
} from "@/components/dashboard/mock-data";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MarketplaceLogo } from "@/components/ui/MarketplaceLogo";
import type { MarketplaceChannel } from "@/types/schema";

interface OnboardingStep2Props {
  skus: DashboardSkuRow[];
  auditPeriod: string;
  onChangePeriod: (next: string) => void;
  onUpdateSkus: (next: DashboardSkuRow[]) => void;
  onBack: () => void;
  onFinish: () => void;
}

export function OnboardingStep2({
  skus,
  auditPeriod,
  onChangePeriod,
  onUpdateSkus,
  onBack,
  onFinish,
}: OnboardingStep2Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSku, setNewSku] = useState({
    sku: "",
    name: "",
    channel: "Shopee" as MarketplaceChannel | "Tokopedia",
    price: "",
    hpp: "",
    monthlyOrders: "",
    codReturnPct: 2.0,
    escrowDiscrepancy: "",
  });

  const totalOrders = skus.reduce((acc, s) => acc + s.monthlyOrders, 0);
  const totalEscrow = skus.reduce((acc, s) => acc + s.escrowDiscrepancy, 0);

  const handleDownloadTemplateCsv = () => {
    const headers = [
      "sku_code",
      "product_name",
      "channel",
      "selling_price_idr",
      "cogs_idr",
      "packaging_idr",
      "monthly_orders",
      "cod_return_rate_pct",
      "layer1_base_commission_pct",
      "layer2_3_promo_ads_aff_pct",
      "order_processing_fee_idr",
      "escrow_discrepancy_idr",
      "monthly_net_profit_idr",
      "effective_take_rate_pct",
      "audit_status",
    ];
    const escapeCsv = (val: string | number) => {
      const str = String(val);
      return str.includes(",") || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
    };
    const rows = DEMO_DASHBOARD_DATA.skus.map((s) =>
      [
        s.sku,
        s.name,
        s.channel,
        s.price,
        s.hpp,
        s.packaging,
        s.monthlyOrders,
        Number((s.returnRate * 100).toFixed(2)),
        s.platformCommPct,
        Number((s.dynamicCommPct + s.promoXtraPct + s.affiliatePct).toFixed(2)),
        s.orderProcFee,
        s.escrowDiscrepancy,
        s.monthlyProfitBaseline,
        s.effectiveTakeRatePct,
        s.status,
      ]
        .map(escapeCsv)
        .join(",")
    );
    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Template_SKU_Netto_2026.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Template CSV (5 SKU Demo) diunduh lokal");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || "");
      const parsed = parseCsvToSkus(text);
      if (parsed.length === 0) {
        setUploadStatus(`File "${file.name}" tidak memiliki baris CSV SKU yang valid.`);
        toast.error(`File "${file.name}" tidak memiliki baris CSV SKU yang valid.`);
        return;
      }
      onUpdateSkus(parsed);
      const msg = `File "${file.name}" (${parsed.length} produk) berhasil dimuat ke daftar audit.`;
      setUploadStatus(msg);
      toast.success(msg);
    };
    reader.onerror = () => {
      setUploadStatus(`Gagal membaca file "${file.name}".`);
      toast.error(`Gagal membaca file "${file.name}".`);
    };
    reader.readAsText(file, "utf-8");
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newSku.name.trim();
    const priceVal = Number(newSku.price);
    const hppVal = Number(newSku.hpp);
    const ordersVal = Number(newSku.monthlyOrders);
    const escrowVal = Number(newSku.escrowDiscrepancy) || 0;
    if (!trimmedName || !Number.isFinite(priceVal) || priceVal <= 0 || !Number.isFinite(ordersVal) || ordersVal <= 0) {
      toast.error("Lengkapi Nama Produk, Harga Jual, dan Total Terjual Bulan Ini.");
      return;
    }
    const autoCode = `PRD-${String(skus.length + 1).padStart(2, "0")}`;
    const resolvedSku = newSku.sku.trim() ? newSku.sku.trim().toUpperCase() : autoCode;
    const estFeeRate = newSku.channel === "TikTok Shop" ? 0.22 : 0.16;
    const estProfit = Math.round(
      (priceVal * (1 - estFeeRate) - (Number.isFinite(hppVal) ? hppVal : 0)) * ordersVal
    );
    const gross = Math.max(1, priceVal * ordersVal);
    const status = estProfit < 0 ? "RUGI" : estProfit < 600_000 ? "KRITIS" : "SEHAT";
    const added: DashboardSkuRow = {
      sku: resolvedSku,
      name: trimmedName,
      category: "UMKM",
      origin: "local",
      channel: newSku.channel as MarketplaceChannel,
      price: priceVal,
      hpp: Number.isFinite(hppVal) ? hppVal : 0,
      packaging: 2_000,
      monthlyOrders: ordersVal,
      returnRate: newSku.codReturnPct / 100,
      platformCommPct: newSku.channel === "Shopee" ? 6.5 : 7.5,
      dynamicCommPct: newSku.channel === "Shopee" ? 3.5 : 5.5,
      orderProcFee: 1_250,
      logisticsFee: 1_200,
      promoXtraPct: 3.0,
      affiliatePct: 2.0,
      pph22Pct: 0.5,
      returnShipPenalty: 9_000,
      damagedReturnRatio: 0.1,
      isBundled: false,
      promoActive: false,
      monthlyProfitBaseline: estProfit,
      monthlyProfitProjected: Math.round(Math.max(estProfit * 1.4, estProfit + 350_000)),
      effectiveTakeRatePct: Number((estFeeRate * 100).toFixed(2)),
      marginPct: Number(((estProfit / gross) * 100).toFixed(2)),
      escrowDiscrepancy: escrowVal,
      status,
      auditActionLabel: "Input manual, siap diaudit",
    };
    onUpdateSkus([...skus, added]);
    setShowAddForm(false);
    toast.success(`Produk "${added.name}" (${added.sku}) ditambahkan ke daftar audit.`);
    setNewSku({
      sku: "",
      name: "",
      channel: "Shopee",
      price: "",
      hpp: "",
      monthlyOrders: "",
      codReturnPct: 2.0,
      escrowDiscrepancy: "",
    });
  };

  const isUsingDemoSkus =
    !uploadStatus &&
    skus.length === DEMO_DASHBOARD_DATA.skus.length &&
    skus.every((s, idx) => s.sku === DEMO_DASHBOARD_DATA.skus[idx]?.sku);

  const handleClearDemoSkus = () => {
    onUpdateSkus([]);
    setShowAddForm(true);
    toast.info("Daftar SKU contoh dikosongkan. Unggah CSV atau tambah SKU Anda.");
  };

  const handleRemoveSku = (skuCode: string) => {
    onUpdateSkus(skus.filter((s) => s.sku !== skuCode));
  };

  return (
    <div className="min-h-screen bg-bg-canvas text-text-primary flex flex-col justify-between anim-view-enter">
      {/* Top Bar Stepper (Finora Hairline) */}
      <header className="h-14 bg-bg-canvas px-5 sm:px-8 border-b border-border-subtle flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-[8px] bg-accent-primary text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <span className="font-semibold text-[15px] tracking-tight text-text-primary">
            Netto<span className="text-accent-primary-text">.</span>
          </span>
        </div>

        <nav aria-label="Progres setup toko" className="hidden md:flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-status-mint-text px-2 py-1">
            <Check className="w-3.5 h-3.5" />
            <span>Profil &amp; Pajak</span>
          </span>
          <span className="w-5 h-px bg-border-strong" />
          <span className="inline-flex items-center gap-1.5 font-medium text-text-primary bg-bg-subtle border border-border-strong px-2.5 py-1 rounded-[5px]">
            <span className="font-data text-[10px] text-accent-primary-text">02</span>
            <span>Data Produk</span>
          </span>
          <span className="w-5 h-px bg-border-strong" />
          <span className="inline-flex items-center gap-1.5 text-text-muted px-2 py-1">
            <span className="font-data text-[10px]">03</span>
            <span>Dashboard</span>
          </span>
        </nav>

        <span className="md:hidden inline-flex items-center font-data font-medium text-[11px] text-text-primary bg-bg-subtle border border-border-subtle px-2 py-0.5 rounded-[4px]">
          2 / 2
        </span>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline text-[11px] font-medium text-text-muted">
            100% Lokal di Browser
          </span>
          <ThemeToggle variant="pill" />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 max-w-[1120px] w-full mx-auto space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-text-primary">
              Masukkan Data Produk Toko Anda
            </h1>
            <p className="text-xs text-text-secondary mt-1">
              Unggah file CSV laporan penjualan bulan{" "}
              <strong className="text-text-primary font-medium">{auditPeriod}</strong>, atau
              masukkan rekap produk bulan ini secara manual.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-text-secondary bg-bg-surface border border-border-subtle rounded-[6px] px-3 py-1.5 shrink-0">
            <span>Periode:</span>
            <select
              aria-label="Pilih periode bulan audit"
              value={auditPeriod}
              onChange={(e) => onChangePeriod(e.target.value)}
              className="bg-transparent font-data font-semibold text-accent-primary-text focus:outline-none cursor-pointer"
            >
              <option value="Desember 2026">Desember 2026</option>
              <option value="November 2026">November 2026</option>
              <option value="Oktober 2026">Oktober 2026</option>
              <option value="Januari 2027">Januari 2027</option>
            </select>
          </label>
        </div>

        {/* Dropzone */}
        <div className="rounded-[8px] border border-dashed border-border-strong bg-bg-surface p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-[6px] bg-bg-subtle border border-border-subtle text-accent-primary-text flex items-center justify-center shrink-0">
              <UploadCloud className="w-4 h-4" />
            </div>
            <div>
              <div className="font-medium text-sm text-text-primary">
                Unggah File CSV Laporan Penjualan (Shopee / Tokopedia / TikTok Shop)
              </div>
              <div className="text-xs text-text-muted mt-0.5">
                {uploadStatus ||
                  "Unduh laporan dari Shopee (Penghasilan Saya), Tokopedia, atau TikTok Shop (Keuangan), lalu simpan sebagai .csv. Semua data diproses lokal di browser."}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadTemplateCsv}
              className="h-8 px-3 rounded-[6px] bg-bg-subtle hover:bg-bg-canvas border border-border-strong text-text-primary text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Template CSV</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt,text/csv"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-8 px-3.5 rounded-[6px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-medium inline-flex items-center cursor-pointer transition-colors"
            >
              Pilih File CSV
            </button>
          </div>
        </div>

        {isUsingDemoSkus && (
          <div className="rounded-[8px] bg-bg-surface border border-border-strong px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="text-text-secondary">
              <strong className="text-text-primary font-medium">Menampilkan 5 produk contoh</strong>{" "}
              (Toko Cantika Lokal). Unggah CSV toko Anda atau kosongkan daftar untuk menginput
              produk sendiri.
            </p>
            <button
              type="button"
              onClick={handleClearDemoSkus}
              className="h-8 px-3 rounded-[6px] bg-bg-subtle hover:bg-bg-canvas border border-border-strong text-text-primary font-medium text-xs shrink-0 cursor-pointer transition-colors"
            >
              Kosongkan Daftar
            </button>
          </div>
        )}

          {/* Add Manual Form */}
          {showAddForm && (
            <form
              onSubmit={handleAddManual}
              className="bg-bg-surface rounded-[16px] border border-accent-primary p-5 space-y-4 anim-card-in"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-text-primary">Tambah Produk Manual</span>
                  <p className="text-[11px] text-text-muted mt-0.5">
                    Isi harga &amp; modal per 1 barang. Biaya admin, proses pesanan (Rp1.250), dan
                    packing (Rp2.000) dihitung otomatis.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  aria-label="Tutup form tambah produk"
                  className="text-text-muted hover:text-text-primary cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-start">
                <label className="block space-y-1 text-[11px] font-semibold text-text-secondary">
                  <span>Nama Produk *</span>
                  <input
                    required
                    placeholder="Contoh: Kerudung Voal"
                    value={newSku.name}
                    onChange={(e) => setNewSku({ ...newSku, name: e.target.value })}
                    className="w-full h-9 px-3 rounded-[10px] border border-border-strong text-xs font-normal text-text-primary focus:border-accent-primary focus:outline-none"
                  />
                  <span className="block text-[10.5px] font-normal text-text-muted">
                    Nama barang yang Anda jual
                  </span>
                </label>
                <label className="block space-y-1 text-[11px] font-semibold text-text-secondary">
                  <span>Jual di Marketplace</span>
                  <select
                    value={newSku.channel}
                    onChange={(e) =>
                      setNewSku({
                        ...newSku,
                        channel: e.target.value as MarketplaceChannel | "Tokopedia",
                      })
                    }
                    className="w-full h-9 px-3 rounded-[10px] border border-border-strong text-xs font-normal text-text-primary bg-bg-canvas focus:border-accent-primary focus:outline-none"
                  >
                    <option value="Shopee">Shopee</option>
                    <option value="Tokopedia">Tokopedia</option>
                    <option value="TikTok Shop">TikTok Shop</option>
                  </select>
                  <span className="block text-[10.5px] font-normal text-text-muted">
                    Tarif admin otomatis menyesuaikan
                  </span>
                </label>
                <label className="block space-y-1 text-[11px] font-semibold text-text-secondary">
                  <span>Harga Jual / 1 Pcs (Rp) *</span>
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="Contoh: 89000"
                    value={newSku.price}
                    onChange={(e) => setNewSku({ ...newSku, price: e.target.value })}
                    className="w-full h-9 px-3 rounded-[10px] border border-border-strong text-xs font-normal text-text-primary tabular-nums focus:border-accent-primary focus:outline-none"
                  />
                  <span className="block text-[10.5px] font-normal text-text-muted">
                    Harga yang dibayar pembeli (setelah diskon toko)
                  </span>
                </label>
                <label className="block space-y-1 text-[11px] font-semibold text-text-secondary">
                  <span>Modal / 1 Barang (Rp) *</span>
                  <input
                    type="number"
                    min={0}
                    required
                    placeholder="Contoh: 42000"
                    value={newSku.hpp}
                    onChange={(e) => setNewSku({ ...newSku, hpp: e.target.value })}
                    className="w-full h-9 px-3 rounded-[10px] border border-border-strong text-xs font-normal text-text-primary tabular-nums focus:border-accent-primary focus:outline-none"
                  />
                  <span className="block text-[10.5px] font-normal text-text-muted">
                    Harga beli/produksi 1 pcs (di luar packing)
                  </span>
                </label>
                <label className="block space-y-1 text-[11px] font-semibold text-text-secondary">
                  <span>Total Terjual Bulan Ini *</span>
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="Contoh: 100"
                    value={newSku.monthlyOrders}
                    onChange={(e) => setNewSku({ ...newSku, monthlyOrders: e.target.value })}
                    className="w-full h-9 px-3 rounded-[10px] border border-border-strong text-xs font-normal text-text-primary tabular-nums focus:border-accent-primary focus:outline-none"
                  />
                  <span className="block text-[10.5px] font-normal text-text-muted">
                    Jumlah pesanan produk ini pada {auditPeriod}
                  </span>
                </label>
                <label className="block space-y-1 text-[11px] font-semibold text-text-secondary">
                  <span>Selisih Escrow (Opsional)</span>
                  <input
                    type="number"
                    min={0}
                    placeholder="0 (biarkan kosong jika tidak tahu)"
                    value={newSku.escrowDiscrepancy}
                    onChange={(e) => setNewSku({ ...newSku, escrowDiscrepancy: e.target.value })}
                    className="w-full h-9 px-3 rounded-[10px] border border-border-strong text-xs font-normal text-text-primary tabular-nums focus:border-accent-primary focus:outline-none"
                  />
                  <span className="block text-[10.5px] font-normal text-text-muted">
                    Isi jika ada selisih pencairan dari Shopee/TikTok
                  </span>
                </label>
                <label className="block space-y-1 text-[11px] font-semibold text-text-secondary">
                  <span>Kode Produk (Opsional)</span>
                  <input
                    placeholder="Otomatis dibuat (mis. PRD-01)"
                    value={newSku.sku}
                    onChange={(e) => setNewSku({ ...newSku, sku: e.target.value })}
                    className="w-full h-9 px-3 rounded-[10px] border border-border-strong text-xs font-normal text-text-primary focus:border-accent-primary focus:outline-none"
                  />
                  <span className="block text-[10.5px] font-normal text-text-muted">
                    Boleh dikosongkan jika tidak pakai kode SKU
                  </span>
                </label>
                <div className="pt-5">
                  <button
                    type="submit"
                    className="w-full h-9 rounded-[6px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-medium cursor-pointer transition-colors"
                  >
                    Simpan Produk
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Table Card */}
          <div className="bg-bg-surface rounded-[14px] border border-border-subtle overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border-subtle flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-text-primary">
                  Daftar {skus.length} Produk Siap Diaudit
                </h2>
                <p className="text-xs text-text-muted tabular-nums mt-0.5">
                  Total selisih escrow:{" "}
                  <strong className="font-medium text-text-primary">
                    {formatRupiah(totalEscrow)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="h-8 px-3 rounded-[9px] bg-bg-subtle hover:bg-bg-canvas border border-border-strong text-xs font-medium text-text-primary inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-accent-primary-text" />
                <span>Tambah Produk Manual</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="bg-bg-canvas text-text-muted border-b border-border-subtle">
                  <tr className="h-9">
                    <th className="px-5">SKU</th>
                    <th>Kanal</th>
                    <th className="text-right pr-4">Harga</th>
                    <th className="text-right pr-4">HPP</th>
                    <th className="text-right pr-4">Order/Bln</th>
                    <th className="text-right pr-4">Retur COD</th>
                    <th className="px-5 text-right">Selisih Escrow</th>
                    <th className="pr-4 w-10 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {skus.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-10 text-center text-xs text-text-muted">
                        Belum ada SKU di daftar audit. Unggah file CSV di atas atau klik{" "}
                        <button
                          type="button"
                          onClick={() => setShowAddForm(true)}
                          className="font-semibold text-accent-primary-text underline cursor-pointer"
                        >
                          Tambah SKU Manual
                        </button>
                        .
                      </td>
                    </tr>
                  ) : (
                    skus.map((sku) => {
                      const returnPct = sku.returnRate * 100;
                      return (
                        <tr
                          key={sku.sku}
                          className="h-12 border-b border-border-subtle last:border-b-0 bg-white hover:bg-bg-canvas/60 transition-colors"
                        >
                          <td className="px-5">
                            <div className="font-data font-semibold text-text-primary">
                              {sku.sku}
                            </div>
                            <div className="text-[11px] text-text-muted">{sku.name}</div>
                          </td>
                          <td className="text-text-secondary">
                            <span className="inline-flex items-center gap-2">
                              <MarketplaceLogo channel={sku.channel} size="sm" />
                              <span>{sku.channel}</span>
                            </span>
                          </td>
                          <td className="text-right pr-4 text-text-primary">
                            {formatRupiah(sku.price)}
                          </td>
                          <td className="text-right pr-4 text-text-muted">
                            {formatRupiah(sku.hpp)}
                          </td>
                          <td className="text-right pr-4 text-text-secondary">
                            {sku.monthlyOrders}
                          </td>
                          <td
                            className={`text-right pr-4 font-semibold ${
                              returnPct > 7
                                ? "text-status-pink-text"
                                : returnPct > 4
                                  ? "text-status-amber-text"
                                  : "text-text-secondary"
                            }`}
                          >
                            {returnPct.toFixed(1).replace(".", ",")}%
                          </td>
                          <td className="px-5 text-right">
                            {sku.escrowDiscrepancy > 0 ? (
                              <span
                                className={`font-semibold ${
                                  sku.status === "RUGI"
                                    ? "text-status-pink-text"
                                    : "text-status-sky-text"
                                }`}
                              >
                                {formatRupiah(sku.escrowDiscrepancy)} (Klaim)
                              </span>
                            ) : (
                              <span className="text-status-mint-text font-medium">Rp0 (Cocok)</span>
                            )}
                          </td>
                          <td className="pr-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveSku(sku.sku)}
                              aria-label={`Hapus ${sku.sku}`}
                              title={`Hapus ${sku.sku}`}
                              className="p-1.5 rounded-lg text-text-muted hover:text-status-pink-text hover:bg-status-pink-bg/40 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="h-10 px-5 bg-bg-canvas border-t border-border-subtle flex items-center justify-between text-xs text-text-muted">
              <span>
                {skus.length} produk aktif, total {totalOrders} terjual bulan ini
              </span>
              <span>Komisi dasar &amp; retur COD dihitung lokal di memori browser</span>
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
            Langkah 2 dari 2. Siap menjalankan audit.
          </span>

          <button
            type="button"
            disabled={skus.length === 0}
            onClick={onFinish}
            className="h-9 px-5 rounded-[6px] bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>Simpan &amp; Buka Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </footer>
    </div>
  );
}
