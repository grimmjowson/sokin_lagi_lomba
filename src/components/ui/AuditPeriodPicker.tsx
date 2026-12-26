"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, Check, ChevronDown, Info } from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { MOTION_EASE, MOTION_SPRING } from "@/components/motion/MotionPrimitives";

export interface AuditPeriodRange {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export const DEFAULT_AUDIT_PERIOD: AuditPeriodRange = {
  startDate: "2026-12-01",
  endDate: "2026-12-31",
};

const ID_MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const ID_MONTHS_FULL = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y || 2026, (m || 12) - 1, d || 1);
}

function daysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

export interface AuditPeriodMeta {
  startDate: string;
  endDate: string;
  days: number;
  isFullCalendarMonth: boolean;
  isCrossMonth: boolean;
  isCrossYear: boolean;
  isShortEvent: boolean;
  shouldShowMonthlyNormalized: boolean;
  categoryTag: string;
  shortLabel: string;
  compactWithDays: string;
  unitSuffix: string;
  unitHeading: string;
  tableProfitCol: string;
  ordersLabel: string;
  taxYearLabel: string;
  normalizeTo30Days: (amount: number) => number;
}

export function analyzeAuditPeriod(range: AuditPeriodRange): AuditPeriodMeta {
  let startIso = range.startDate;
  let endIso = range.endDate;
  if (endIso < startIso) {
    [startIso, endIso] = [endIso, startIso];
  }

  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  const msPerDay = 86_400_000;
  const days = Math.max(1, Math.round((end.getTime() - start.getTime()) / msPerDay) + 1);

  const sY = start.getFullYear();
  const sM = start.getMonth();
  const sD = start.getDate();
  const eY = end.getFullYear();
  const eM = end.getMonth();
  const eD = end.getDate();

  const isSameYear = sY === eY;
  const isSameMonth = isSameYear && sM === eM;
  const isFullCalendarMonth =
    isSameMonth && sD === 1 && eD === daysInMonth(sY, sM);
  const isCrossMonth = !isSameMonth;
  const isCrossYear = !isSameYear;
  const isShortEvent = days <= 6;
  const shouldShowMonthlyNormalized =
    !isFullCalendarMonth && !isShortEvent && (days < 28 || days > 31);

  let shortLabel: string;
  if (days === 1) {
    shortLabel = `${sD} ${ID_MONTHS_SHORT[sM]} ${sY}`;
  } else if (isFullCalendarMonth) {
    shortLabel = `${ID_MONTHS_FULL[sM]} ${sY}`;
  } else if (isSameMonth) {
    shortLabel = `${sD} – ${eD} ${ID_MONTHS_SHORT[sM]} ${sY}`;
  } else if (isSameYear) {
    shortLabel = `${sD} ${ID_MONTHS_SHORT[sM]} – ${eD} ${ID_MONTHS_SHORT[eM]} ${eY}`;
  } else {
    shortLabel = `${sD} ${ID_MONTHS_SHORT[sM]} ${sY} – ${eD} ${ID_MONTHS_SHORT[eM]} ${eY}`;
  }

  const categoryTag =
    days === 1
      ? "Event 1 Hari"
      : isShortEvent
        ? "Periode Singkat"
        : days === 7
          ? "Mingguan"
          : days <= 27
            ? "2–3 Minggu"
            : isFullCalendarMonth
              ? "Bulan Penuh"
              : days <= 35
                ? isCrossYear
                  ? "Lintas Tahun"
                  : "Lintas Bulan"
                : "Multi-Bulan";

  const compactWithDays = isFullCalendarMonth
    ? `${ID_MONTHS_SHORT[sM]} ${sY} (${days} hr)`
    : `${shortLabel} (${days} hr)`;

  const unitSuffix = isFullCalendarMonth ? "/bln" : ` / ${days} hr`;
  const unitHeading = isFullCalendarMonth ? "Bulanan" : `(${days} Hari)`;
  const tableProfitCol = isFullCalendarMonth ? "Laba / Bln" : `Laba (${days} hr)`;
  const ordersLabel = isFullCalendarMonth
    ? "Total Terjual Bulan Ini"
    : `Total Terjual (${days} Hari)`;
  const taxYearLabel = isCrossYear ? `Tahun Pajak ${sY}–${eY}` : `Tahun Pajak ${sY}`;

  return {
    startDate: startIso,
    endDate: endIso,
    days,
    isFullCalendarMonth,
    isCrossMonth,
    isCrossYear,
    isShortEvent,
    shouldShowMonthlyNormalized,
    categoryTag,
    shortLabel,
    compactWithDays,
    unitSuffix,
    unitHeading,
    tableProfitCol,
    ordersLabel,
    taxYearLabel,
    normalizeTo30Days: (amount: number) => Math.round((amount * 30) / Math.max(1, days)),
  };
}

const PRESETS: { id: string; label: string; hint: string; range: AuditPeriodRange }[] = [
  {
    id: "dec-full",
    label: "Bulan Penuh (Des 2026)",
    hint: "31 hari",
    range: { startDate: "2026-12-01", endDate: "2026-12-31" },
  },
  {
    id: "rolling-cross",
    label: "21 Des – 21 Jan (Lintas Bulan)",
    hint: "32 hari",
    range: { startDate: "2026-12-21", endDate: "2027-01-21" },
  },
  {
    id: "7d",
    label: "7 Hari Terakhir",
    hint: "Mingguan",
    range: { startDate: "2026-12-19", endDate: "2026-12-25" },
  },
  {
    id: "14d",
    label: "14 Hari (2 Minggu)",
    hint: "1–14 Des",
    range: { startDate: "2026-12-01", endDate: "2026-12-14" },
  },
  {
    id: "21d",
    label: "21 Hari (3 Minggu)",
    hint: "1–21 Des",
    range: { startDate: "2026-12-01", endDate: "2026-12-21" },
  },
  {
    id: "1212",
    label: "1 Hari Event (12.12)",
    hint: "12 Des",
    range: { startDate: "2026-12-12", endDate: "2026-12-12" },
  },
];

interface AuditPeriodPickerProps {
  range: AuditPeriodRange;
  onChange: (next: AuditPeriodRange) => void;
  align?: "left" | "right";
  compact?: boolean;
}

export function AuditPeriodPicker({
  range,
  onChange,
  align = "right",
  compact = false,
}: AuditPeriodPickerProps) {
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(range.startDate);
  const [draftEnd, setDraftEnd] = useState(range.endDate);
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const meta = analyzeAuditPeriod(range);
  const draftInvalid = draftEnd < draftStart;

  const toggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setDraftStart(range.startDate);
        setDraftEnd(range.endDate);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const applyCustom = () => {
    if (!draftStart || !draftEnd) return;
    if (draftEnd < draftStart) {
      onChange({ startDate: draftEnd, endDate: draftStart });
    } else {
      onChange({ startDate: draftStart, endDate: draftEnd });
    }
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Ubah periode audit: ${meta.shortLabel} (${meta.days} hari)`}
        className={`${
          compact ? "h-8 px-2.5 text-xs" : "h-9 px-3 text-xs"
        } rounded-lg bg-bg-surface hover:bg-bg-subtle border border-border-subtle hover:border-border-strong text-text-primary font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap`}
      >
        <Calendar className="w-4 h-4 text-text-muted shrink-0" strokeWidth={1.75} />
        <span className="truncate max-w-[180px] sm:max-w-none">{meta.shortLabel}</span>
        <span className="font-data text-[11px] text-text-muted shrink-0">
          {meta.days} hr
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-text-muted shrink-0 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            key="audit-period-popover"
            role="dialog"
            aria-label="Pilih rentang tanggal audit"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0.1 } }
                : {
                    opacity: 0,
                    y: -4,
                    scale: 0.97,
                    transition: { duration: 0.12, ease: MOTION_EASE.exit },
                  }
            }
            transition={prefersReduced ? { duration: 0.12 } : MOTION_SPRING.popover}
            style={{ transformOrigin: align === "right" ? "top right" : "top left" }}
            className={`absolute ${
              align === "right" ? "right-0" : "left-0"
            } mt-2 w-[320px] sm:w-[340px] rounded-2xl border border-border-subtle bg-bg-surface shadow-[0_18px_48px_-12px_rgba(0,0,0,0.28)] p-4 z-40 space-y-3`}
          >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-text-primary">
              Pilih Rentang Data Audit
            </span>
            <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-status-sky-bg text-accent-primary-text">
              {meta.categoryTag}
            </span>
          </div>

          {/* Quick 1-Click Presets */}
          <div className="grid grid-cols-1 gap-1">
            {PRESETS.map((preset) => {
              const isSelected =
                range.startDate === preset.range.startDate &&
                range.endDate === preset.range.endDate;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onChange(preset.range);
                    setOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-[8px] text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-bg-sidebar-active text-text-primary font-semibold"
                      : "text-text-secondary hover:bg-bg-subtle hover:text-text-primary"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
                      {isSelected && <Check className="w-3.5 h-3.5 text-accent-primary-text" />}
                    </span>
                    <span className="truncate">{preset.label}</span>
                  </span>
                  <span className="font-data text-[10.5px] text-text-muted shrink-0">
                    {preset.hint}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom Date Range */}
          <div className="pt-3 border-t border-border-subtle space-y-2.5">
            <div className="text-[11px] font-semibold text-text-secondary">
              Rentang Tanggal Bebas
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1 text-[10.5px] text-text-muted">
                <span>Dari Tanggal</span>
                <input
                  type="date"
                  value={draftStart}
                  onChange={(e) => setDraftStart(e.target.value)}
                  className="w-full h-8 px-2 rounded-[8px] bg-bg-canvas border border-border-strong text-[11.5px] font-data text-text-primary focus:border-accent-primary focus:outline-none"
                />
              </label>
              <label className="block space-y-1 text-[10.5px] text-text-muted">
                <span>Sampai Tanggal</span>
                <input
                  type="date"
                  value={draftEnd}
                  onChange={(e) => setDraftEnd(e.target.value)}
                  className="w-full h-8 px-2 rounded-[8px] bg-bg-canvas border border-border-strong text-[11.5px] font-data text-text-primary focus:border-accent-primary focus:outline-none"
                />
              </label>
            </div>

            {draftInvalid && (
              <p className="text-[11px] text-status-amber-text leading-snug">
                Tanggal akhir lebih awal dari tanggal mulai — akan otomatis dibalik saat diterapkan.
              </p>
            )}

            {meta.isCrossYear && (
              <div className="rounded-[8px] bg-bg-canvas border border-border-subtle px-2.5 py-2 flex items-start gap-2 text-[10.5px] text-text-secondary leading-snug">
                <Info className="w-3.5 h-3.5 text-accent-primary-text shrink-0 mt-0.5" />
                <span>
                  Rentang lintas tahun. Batas bebas pajak 0,5% (Rp500 Jt) tetap dihitung per tahun
                  kalender.
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={applyCustom}
              className="w-full h-8 rounded-[8px] bg-accent-primary hover:bg-accent-primary-hover text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Terapkan Rentang Tanggal
            </button>
          </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
