"use client";

import { Play, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface DashboardNavbarProps {
  storeName: string;
  isDemoActive: boolean;
  isExecuted: boolean;
  isRunning: boolean;
  onActivateDemo: () => void;
  onResetDemo: () => void;
  onRunAudit: () => void;
}

export function DashboardNavbar({
  storeName,
  isDemoActive,
  isExecuted,
  isRunning,
  onActivateDemo,
  onResetDemo,
  onRunAudit,
}: DashboardNavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white text-[#111111]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#1A73E8] text-white shadow-xs">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#111111]">
              KawalMargin AI
            </span>
          </div>

          <span className="hidden h-4 w-px bg-[#E5E7EB] sm:inline-block" aria-hidden="true" />

          <span className="text-xs font-medium text-[#475569]">
            {isDemoActive
              ? `${storeName} • WP OP Mikro (NIB Aktif) • 100% PDN`
              : "Belum ada dataset aktif"}
          </span>

          {isExecuted && (
            <Badge className="border-emerald-200 bg-emerald-50 text-xs font-semibold text-[#15803D]">
              Pasca-Intervensi Aktif
            </Badge>
          )}
        </div>

        <nav className="flex flex-wrap items-center gap-2" aria-label="Kontrol Demo dan Audit">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onActivateDemo}
            className="h-8 cursor-pointer border-[#E5E7EB] bg-white text-xs font-medium text-[#334155] shadow-xs hover:bg-slate-50 hover:text-[#111111]"
          >
            <Sparkles className="mr-1.5 size-3.5 text-[#475569]" aria-hidden="true" />
            Mode Demo 1-Klik
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetDemo}
            className="h-8 cursor-pointer border-[#E5E7EB] bg-white text-xs font-medium text-[#334155] shadow-xs hover:bg-slate-50 hover:text-[#111111]"
          >
            <RotateCcw className="mr-1.5 size-3.5 text-[#475569]" aria-hidden="true" />
            Reset Data Demo
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={isRunning}
            onClick={onRunAudit}
            className="h-8 cursor-pointer bg-[#1A73E8] text-xs font-semibold text-white shadow-xs hover:bg-[#1557B0]"
          >
            <Play className="mr-1.5 size-3.5" aria-hidden="true" />
            {isRunning ? "Menjalankan Audit..." : "Jalankan Audit Margin & Pajak"}
          </Button>
        </nav>
      </div>
    </header>
  );
}
