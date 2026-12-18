"use client";

import { Play, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface DashboardNavbarProps {
  storeName: string;
  isDemoActive: boolean;
  isSimulated: boolean;
  onActivateDemo: () => void;
  onResetDemo: () => void;
  onRunAuditPreview: () => void;
}

export function DashboardNavbar({
  storeName,
  isDemoActive,
  isSimulated,
  onActivateDemo,
  onResetDemo,
  onRunAuditPreview,
}: DashboardNavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#1A73E8] text-white">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[#111111]">
              KawalMargin AI
            </span>
          </div>

          <Badge
            variant="secondary"
            className="rounded-full bg-[#E8F0FE] px-3 py-1 text-xs font-semibold text-[#1A73E8]"
          >
            {isDemoActive ? `${storeName} • WP OP Mikro` : "Belum ada dataset aktif"}
          </Badge>

          {isSimulated && (
            <Badge className="rounded-full bg-[#E6F4EA] px-2.5 py-0.5 text-xs font-semibold text-[#1E8E3E]">
              Simulasi Pasca-Audit Aktif
            </Badge>
          )}
        </div>

        <nav className="flex flex-wrap items-center gap-2" aria-label="Kontrol Demo dan Audit">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onActivateDemo}
            className="cursor-pointer border-[#1E8E3E]/30 bg-[#E6F4EA] text-[#1E8E3E] hover:bg-[#D7EEDF] hover:text-[#1E8E3E]"
          >
            <Sparkles className="mr-1.5 size-3.5" aria-hidden="true" />
            Mode Demo 1-Klik
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetDemo}
            className="cursor-pointer border-border bg-white text-[#374151] hover:bg-muted"
          >
            <RotateCcw className="mr-1.5 size-3.5" aria-hidden="true" />
            Reset Data Demo
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onRunAuditPreview}
            className="cursor-pointer bg-[#1A73E8] text-white hover:bg-[#1557B0]"
          >
            <Play className="mr-1.5 size-3.5" aria-hidden="true" />
            Jalankan Audit Margin, Escrow &amp; Kepatuhan Pajak
          </Button>
        </nav>
      </div>
    </header>
  );
}
