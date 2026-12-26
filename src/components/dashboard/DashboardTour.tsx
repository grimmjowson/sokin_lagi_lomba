"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  HelpCircle,
  RotateCcw,
  X,
} from "lucide-react";

export type TourModuleId = "overview" | "sku" | "tax" | "audit";

interface TourStepDef {
  id: string;
  target: string; // matches [data-tour="<target>"]
  title: string;
  body: string;
}

interface TourModuleDef {
  id: TourModuleId;
  label: string;
  shortDesc: string;
  steps: TourStepDef[];
}

export const TOUR_MODULES: TourModuleDef[] = [
  {
    id: "overview",
    label: "Ringkasan Toko",
    shortDesc: "6 fitur utama di layar dashboard",
    steps: [
      {
        id: "ov-profile",
        target: "tour-profile",
        title: "Profil & Legalitas Toko",
        body: "Klik kartu toko ini kapan saja untuk ubah nama toko, pilih Perorangan atau CV/PT, status NIB, dan total penjualan tahun ini. Hitungan bebas pajak 0,5% langsung menyesuaikan otomatis.",
      },
      {
        id: "ov-period",
        target: "tour-period",
        title: "Rentang Tanggal Audit Fleksibel",
        body: "Ini bukan label mati. Klik di sini untuk pilih data 7 hari, 14 hari, 1 bulan penuh, lintas bulan (mis. 21 Des – 21 Jan), atau tanggal bebas. Semua grafik dan laba langsung mengikuti.",
      },
      {
        id: "ov-hero",
        target: "tour-hero",
        title: "Laba Bersih & Audit Otomatis 1-Klik",
        body: "Pantau perbandingan laba sekarang menuju potensi baru. Klik Jalankan Audit untuk memindai produk rugi dan selisih escrow. Tenang — tidak ada yang berubah otomatis sebelum Anda setujui.",
      },
      {
        id: "ov-tax",
        target: "tour-tax-summary",
        title: "Pajak 0,5%, Escrow, & Diskon Admin",
        body: "Cek sisa batas bebas pajak Rp500 Jt, total uang tertahan (selisih pencairan escrow & pajak retur), serta jadwal pendaftaran diskon biaya admin 50% setiap Kamis malam.",
      },
      {
        id: "ov-charts",
        target: "tour-charts",
        title: "Grafik Laba & Simulasi Kenaikan",
        body: "Kiri: batang merah berarti rugi, kuning margin tipis, hijau sehat. Kanan: klik tombol Tahap 1/4 di pojok grafik untuk melihat sumber kenaikan laba langkah demi langkah.",
      },
      {
        id: "ov-table",
        target: "tour-overview-table",
        title: "Daftar Produk, Filter, & Bedah Rincian",
        body: "Gunakan tombol filter (Rugi, Margin Tipis, Ada Escrow), Tambah Produk +, atau menu ⋮ untuk ekspor CSV. Klik nama produk atau ikon ⋯ untuk membedah rincian potongan barang tersebut.",
      },
    ],
  },
  {
    id: "sku",
    label: "Kelola Produk & CSV",
    shortDesc: "4 alat analisis & edit massal produk",
    steps: [
      {
        id: "sku-kpi",
        target: "tour-sku-kpi",
        title: "Strip 4 Ringkasan Produk",
        body: "Lihat sekilas total produk aktif, berapa barang yang perlu perbaikan harga/biaya, total laba di periode terpilih, dan total selisih escrow yang bisa diklaim.",
      },
      {
        id: "sku-cards",
        target: "tour-sku-cards",
        title: "Kartu Status & Cek Escrow Cepat",
        body: "Kartu merah menandai produk rugi dan kuning margin tipis. Klik kartu mana pun atau tombol Cek Escrow untuk langsung melihat bedah potongan khusus produk itu.",
      },
      {
        id: "sku-toolbar",
        target: "tour-sku-toolbar",
        title: "Filter Marketplace, Cari, & Impor CSV",
        body: "Saring produk khusus Shopee, Tokopedia, atau TikTok Shop, cari berdasarkan SKU atau saran aksi, tambah produk manual, atau klik menu ⋮ untuk Impor/Ekspor CSV lengkap.",
      },
      {
        id: "sku-table",
        target: "tour-sku-table",
        title: "Urutkan Kolom, Centang Massal, & Edit",
        body: "Klik judul kolom (Kode SKU, Potongan, Laba) untuk mengurutkan. Centang beberapa produk untuk melihat total gabungan atau Hapus terpilih, dan klik ⋯ untuk edit langsung di tempat.",
      },
    ],
  },
  {
    id: "tax",
    label: "Hemat Pajak & Admin",
    shortDesc: "3 langkah surat PDF A4 & diskon 50%",
    steps: [
      {
        id: "tax-limit",
        target: "tour-tax-limit",
        title: "Pantau Batas Bebas Pajak Rp500 Jt",
        body: "Selama usaha Perorangan memiliki total penjualan tahun berjalan di bawah Rp500 Juta, Anda berhak bebas potongan pajak 0,5% (PMK 37/2025) di marketplace.",
      },
      {
        id: "tax-pdf",
        target: "tour-tax-pdf",
        title: "Unduh Surat Bebas Pajak (PDF A4)",
        body: "Tombol unduh otomatis terbuka setelah Anda menyetujui rekomendasi audit. Hasil PDF sudah berformat resmi A4, siap langsung diunggah ke Shopee, Tokopedia, atau TikTok Shop.",
      },
      {
        id: "tax-sapa",
        target: "tour-tax-sapa",
        title: "Checklist & Salin Daftar Diskon Admin 50%",
        body: "Pastikan 3 syarat terpenuhi (NIB aktif, 100% produk lokal, skala Mikro/Kecil), lalu klik Salin Daftar Produk untuk ditempel saat daftar diskon admin 50% sebelum Kamis malam.",
      },
    ],
  },
  {
    id: "audit",
    label: "Riwayat & Akun",
    shortDesc: "2 fitur transparansi keputusan & akun",
    steps: [
      {
        id: "aud-log",
        target: "tour-audit-log",
        title: "Catatan Keputusan Transparan",
        body: "Setiap kali Anda menyetujui atau menolak rekomendasi audit, Netto mencatat waktu, kode referensi, dan perbandingan laba sebelum → sesudah di sini sebagai arsip.",
      },
      {
        id: "aud-sidebar",
        target: "tour-sidebar-footer",
        title: "Akun Toko & Reset Data Demo",
        body: "Gunakan Masuk / Daftar Akun untuk menyimpan profil toko Anda, Reset Data Demo untuk mengembalikan data contoh ke awal, atau Kembali ke Beranda kapan saja.",
      },
    ],
  },
];

const STORAGE_KEY = "netto_tour_state_v1";

interface PersistedTourState {
  completed: TourModuleId[];
  dismissed: TourModuleId[];
}

function readTourState(): PersistedTourState {
  if (typeof window === "undefined") return { completed: [], dismissed: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completed: [], dismissed: [] };
    const parsed = JSON.parse(raw) as Partial<PersistedTourState>;
    return {
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      dismissed: Array.isArray(parsed.dismissed) ? parsed.dismissed : [],
    };
  } catch {
    return { completed: [], dismissed: [] };
  }
}

function writeTourState(next: PersistedTourState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface DashboardTourProps {
  activeTab: TourModuleId;
  activeTourModule: TourModuleId | null;
  onStartModule: (mod: TourModuleId) => void;
  onCloseTour: () => void;
  isBlockedByModal: boolean;
}

export function DashboardTour({
  activeTab,
  activeTourModule,
  onStartModule,
  onCloseTour,
  isBlockedByModal,
}: DashboardTourProps) {
  const [persisted, setPersisted] = useState<PersistedTourState>(() => readTourState());
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 800 });

  const currentModule = useMemo(
    () => TOUR_MODULES.find((m) => m.id === activeTourModule) ?? null,
    [activeTourModule]
  );

  // Filter steps whose target element is currently visible in the DOM (mobile-safe!)
  const [visibleSteps, setVisibleSteps] = useState<TourStepDef[]>([]);

  useEffect(() => {
    if (!currentModule) {
      setVisibleSteps([]);
      setStepIndex(0);
      setRect(null);
      return;
    }
    // Wait a tick for tab content to mount after switching tabs
    const timer = setTimeout(() => {
      const available = currentModule.steps.filter((st) => {
        const el = document.querySelector<HTMLElement>(`[data-tour="${st.target}"]`);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      setVisibleSteps(available);
      setStepIndex(0);
    }, 120);
    return () => clearTimeout(timer);
  }, [currentModule, activeTab]);

  const currentStep = visibleSteps[stepIndex] ?? null;

  const measureTarget = useCallback(() => {
    if (typeof window === "undefined") return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    if (!currentStep) {
      setRect(null);
      return;
    }
    const el = document.querySelector<HTMLElement>(`[data-tour="${currentStep.target}"]`);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    setRect({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
    });
  }, [currentStep]);

  useEffect(() => {
    if (!currentStep) return;
    const el = document.querySelector<HTMLElement>(`[data-tour="${currentStep.target}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    measureTarget();

    // Track 60fps during smooth scroll settle so spotlight + ring never lag or jump
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      measureTarget();
      if (now - start < 550) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, true);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
    };
  }, [currentStep, measureTarget]);

  const markModuleDone = useCallback(
    (modId: TourModuleId, kind: "completed" | "dismissed") => {
      setPersisted((prev) => {
        const next: PersistedTourState = {
          completed:
            kind === "completed" && !prev.completed.includes(modId)
              ? [...prev.completed, modId]
              : prev.completed,
          dismissed: !prev.dismissed.includes(modId) ? [...prev.dismissed, modId] : prev.dismissed,
        };
        writeTourState(next);
        return next;
      });
    },
    []
  );

  const handleFinish = useCallback(() => {
    if (activeTourModule) {
      markModuleDone(activeTourModule, "completed");
    }
    onCloseTour();
  }, [activeTourModule, markModuleDone, onCloseTour]);

  const handleSkip = useCallback(() => {
    if (activeTourModule) {
      markModuleDone(activeTourModule, "dismissed");
    }
    onCloseTour();
  }, [activeTourModule, markModuleDone, onCloseTour]);

  const handleNext = useCallback(() => {
    if (stepIndex + 1 >= visibleSteps.length) {
      handleFinish();
    } else {
      setStepIndex((i) => i + 1);
    }
  }, [stepIndex, visibleSteps.length, handleFinish]);

  const handlePrev = useCallback(() => {
    setStepIndex((i) => Math.max(0, i - 1));
  }, []);

  // Keyboard navigation while tour is open
  useEffect(() => {
    if (!activeTourModule || !currentStep) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleSkip();
      else if (e.key === "ArrowRight") handleNext();
      else if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTourModule, currentStep, handleSkip, handleNext, handlePrev]);

  // 1. Active Spotlight Overlay + Floating Popover
  if (activeTourModule && currentStep && rect && !isBlockedByModal) {
    const pad = 8;
    const holeX = Math.max(4, rect.left - pad);
    const holeY = Math.max(4, rect.top - pad);
    const holeW = Math.min(viewport.w - 8, rect.width + pad * 2);
    const holeH = Math.min(viewport.h - 8, rect.height + pad * 2);

    const cardWidth = Math.min(350, viewport.w - 32);
    const cardEstHeight = 215;
    const gap = 14;

    // Smart auto-placement: prefer below -> above -> right -> left -> bottom center fallback
    let cardTop = holeY + holeH + gap;
    let cardLeft = holeX + holeW / 2 - cardWidth / 2;

    if (holeY + holeH + gap + cardEstHeight <= viewport.h - 12) {
      cardTop = holeY + holeH + gap;
      cardLeft = holeX + holeW / 2 - cardWidth / 2;
    } else if (holeY - gap - cardEstHeight >= 12) {
      cardTop = holeY - gap - cardEstHeight;
      cardLeft = holeX + holeW / 2 - cardWidth / 2;
    } else if (holeX + holeW + gap + cardWidth <= viewport.w - 12) {
      cardLeft = holeX + holeW + gap;
      cardTop = holeY + holeH / 2 - cardEstHeight / 2;
    } else if (holeX - gap - cardWidth >= 12) {
      cardLeft = holeX - gap - cardWidth;
      cardTop = holeY + holeH / 2 - cardEstHeight / 2;
    } else {
      cardTop = Math.max(16, viewport.h - cardEstHeight - 20);
      cardLeft = (viewport.w - cardWidth) / 2;
    }

    cardLeft = Math.max(16, Math.min(viewport.w - cardWidth - 16, cardLeft));
    cardTop = Math.max(16, Math.min(viewport.h - cardEstHeight - 16, cardTop));

    const isLast = stepIndex + 1 >= visibleSteps.length;

    return (
      <div
        className="fixed inset-0 z-[70] pointer-events-auto"
        role="dialog"
        aria-modal="true"
        aria-label={`Panduan ${currentModule?.label}`}
      >
        {/* Unified SVG Spotlight Cutout + Pixel-Locked Emerald Ring (Zero Lag) */}
        <svg
          className="fixed inset-0 w-full h-full pointer-events-auto"
          onClick={handleSkip}
          aria-hidden="true"
        >
          <defs>
            <mask id="netto-tour-spotlight-mask">
              <rect x="0" y="0" width="100%" height="100%" fill="white" />
              <rect
                x={holeX}
                y={holeY}
                width={holeW}
                height={holeH}
                rx="14"
                ry="14"
                fill="black"
              />
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="rgba(8, 15, 11, 0.62)"
            mask="url(#netto-tour-spotlight-mask)"
          />
          {/* Soft outer emerald halo + crisp inner border — locked 1:1 to cutout */}
          <rect
            x={holeX - 2}
            y={holeY - 2}
            width={holeW + 4}
            height={holeH + 4}
            rx="16"
            ry="16"
            fill="none"
            stroke="rgba(22, 163, 74, 0.28)"
            strokeWidth="4"
            className="pointer-events-none"
          />
          <rect
            x={holeX}
            y={holeY}
            width={holeW}
            height={holeH}
            rx="14"
            ry="14"
            fill="none"
            stroke="#16A34A"
            strokeWidth="2"
            className="pointer-events-none"
          />
        </svg>

        {/* Floating Coachmark Popover (GPU translate3d Glide + Clean Content Fade) */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            top: 0,
            left: 0,
            width: cardWidth,
            transform: `translate3d(${Math.round(cardLeft)}px, ${Math.round(cardTop)}px, 0)`,
          }}
          className="fixed rounded-2xl bg-bg-surface border border-border-strong shadow-[0_24px_60px_-14px_rgba(0,0,0,0.42)] p-5 space-y-3 transition-transform duration-200 ease-out will-change-transform"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-semibold text-accent-primary-text">
                {currentModule?.label}
              </span>
              <span className="font-data text-[10.5px] px-2 py-0.5 rounded-full bg-bg-subtle text-text-secondary">
                {stepIndex + 1} / {visibleSteps.length}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSkip}
              aria-label="Tutup panduan"
              className="w-7 h-7 rounded-[7px] hover:bg-bg-subtle text-text-muted hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Segmented Progress Bar */}
          <div className="flex items-center gap-1" aria-hidden="true">
            {visibleSteps.map((st, idx) => (
              <span
                key={st.id}
                className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                  idx <= stepIndex ? "bg-accent-primary" : "bg-border-subtle"
                }`}
              />
            ))}
          </div>

          <div key={currentStep.id} className="space-y-1.5 anim-panel-switch">
            <h3 className="text-sm font-semibold text-text-primary tracking-[-0.01em] leading-snug">
              {currentStep.title}
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed">{currentStep.body}</p>
          </div>

          <div className="pt-2 border-t border-border-subtle flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleSkip}
              className="text-[11.5px] font-medium text-text-muted hover:text-text-primary cursor-pointer transition-colors"
            >
              Lewati
            </button>

            <div className="flex items-center gap-1.5">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="h-8 px-2.5 rounded-[8px] border border-border-strong bg-bg-surface hover:bg-bg-subtle text-xs font-medium text-text-primary inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                className="h-8 px-3.5 rounded-[8px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>{isLast ? "Selesai" : "Lanjut"}</span>
                {!isLast && <ArrowRight className="w-3.5 h-3.5" />}
                {isLast && <Check className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Non-Intrusive Soft Prompt on First Visit to Current Tab (Opsi A)
  const tabModule = TOUR_MODULES.find((m) => m.id === activeTab);
  const alreadySeenTab =
    persisted.completed.includes(activeTab) || persisted.dismissed.includes(activeTab);

  if (!activeTourModule && !isBlockedByModal && tabModule && !alreadySeenTab) {
    return (
      <aside
        aria-label={`Tawaran panduan ${tabModule.label}`}
        className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-[330px] rounded-[14px] bg-bg-surface border border-border-strong shadow-[0_18px_44px_-12px_rgba(0,0,0,0.28)] p-4 space-y-3 anim-modal-in"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-[9px] bg-status-sky-bg text-accent-primary-text flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-text-primary">
                Panduan {tabModule.label}
              </div>
              <p className="text-[11.5px] text-text-secondary leading-snug mt-0.5">
                Baru di halaman ini? Lihat fungsi {tabModule.steps.length} fitur utamanya dalam 30
                detik.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => markModuleDone(activeTab, "dismissed")}
            aria-label="Tutup tawaran panduan"
            className="w-6 h-6 rounded-[6px] hover:bg-bg-subtle text-text-muted hover:text-text-primary flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => markModuleDone(activeTab, "dismissed")}
            className="h-8 px-3 rounded-[8px] text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-bg-subtle transition-colors cursor-pointer"
          >
            Nanti Saja
          </button>
          <button
            type="button"
            onClick={() => onStartModule(activeTab)}
            className="h-8 px-3.5 rounded-[8px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Mulai Panduan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>
    );
  }

  return null;
}

interface TourGuideMenuProps {
  activeTab: TourModuleId;
  onSelectModule: (mod: TourModuleId) => void;
  align?: "left" | "right";
}

export function TourGuideMenu({
  activeTab,
  onSelectModule,
  align = "left",
}: TourGuideMenuProps) {
  const [open, setOpen] = useState(false);
  const [completed, setCompleted] = useState<TourModuleId[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setCompleted(readTourState().completed);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Buka panduan interaktif"
        title="Panduan Interaktif"
        className="w-9 h-9 rounded-lg bg-bg-surface border border-border-subtle hover:border-border-strong text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors"
      >
        <HelpCircle className="w-4 h-4" strokeWidth={1.75} />
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute ${
            align === "right" ? "right-0" : "left-0"
          } mt-2 w-[268px] rounded-2xl border border-border-strong bg-bg-surface shadow-[0_22px_50px_-12px_rgba(0,0,0,0.34)] p-2 z-[65] space-y-1 anim-dropdown-in`}
        >
          <div className="px-2.5 py-1.5 border-b border-border-subtle">
            <div className="text-xs font-semibold text-text-primary">Panduan Interaktif Netto</div>
            <div className="text-xs text-text-muted">
              Pilih halaman untuk sorot fungsi tiap fitur
            </div>
          </div>

          {TOUR_MODULES.map((mod) => {
            const isDone = completed.includes(mod.id);
            const isCurrent = activeTab === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onSelectModule(mod.id);
                }}
                className={`w-full px-2.5 py-2 rounded-[8px] text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isCurrent ? "bg-bg-sidebar-active" : "hover:bg-bg-subtle"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-text-primary truncate">
                    {mod.label}
                  </div>
                  <div className="text-[10.5px] text-text-muted truncate">{mod.shortDesc}</div>
                </div>
                <span
                  className={`font-data text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${
                    isDone
                      ? "bg-status-mint-bg text-status-mint-text"
                      : "bg-bg-subtle text-text-secondary"
                  }`}
                >
                  {isDone ? "✓" : `${mod.steps.length}x`}
                </span>
              </button>
            );
          })}

          <div className="pt-1 border-t border-border-subtle">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                writeTourState({ completed: [], dismissed: [] });
                setCompleted([]);
                setOpen(false);
                onSelectModule(activeTab);
              }}
              className="w-full px-2.5 py-1.5 rounded-[8px] text-[11px] font-medium text-text-muted hover:text-text-primary hover:bg-bg-subtle flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Ulangi Panduan Halaman Ini</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
