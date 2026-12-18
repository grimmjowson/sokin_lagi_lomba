"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRupiah, type DashboardSkuRow } from "./mock-data";

type SkuFilter = "all" | "attention" | "escrow";

interface SkuTableProps {
  skus: DashboardSkuRow[];
  isExecuted: boolean;
}

function StatusBadge({ status }: { status: DashboardSkuRow["status"] }) {
  if (status === "RUGI") {
    return (
      <Badge className="border-[#B91C1C]/20 bg-[#FEE2E2] text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]">
        RUGI
      </Badge>
    );
  }
  if (status === "KRITIS") {
    return (
      <Badge className="border-[#B45309]/20 bg-[#FEF3C7] text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]">
        KRITIS
      </Badge>
    );
  }
  return (
    <Badge className="border-[#15803D]/20 bg-[#DCFCE7] text-xs font-semibold text-[#166534] hover:bg-[#DCFCE7]">
      SEHAT
    </Badge>
  );
}

export function SkuTable({ skus, isExecuted }: SkuTableProps) {
  const [filter, setFilter] = useState<SkuFilter>("all");

  const filteredSkus = skus.filter((row) => {
    if (filter === "attention") {
      return row.status === "RUGI" || row.status === "KRITIS";
    }
    if (filter === "escrow") {
      return row.escrowDiscrepancy > 0;
    }
    return true;
  });

  const attentionCount = skus.filter(
    (row) => row.status === "RUGI" || row.status === "KRITIS"
  ).length;
  const escrowCount = skus.filter((row) => row.escrowDiscrepancy > 0).length;

  return (
    <Card className="border-border bg-white shadow-none">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="text-sm font-semibold text-[#0F172A]">
              Rincian 5 SKU &amp; Klaim Escrow — Toko Cantika Lokal (Des 2026)
            </CardTitle>
            <CardDescription className="text-xs text-[#475569]">
              {isExecuted
                ? "Pasca-eksekusi HITL: intervensi SKU & klaim escrow Rp600.000 tercatat"
                : "Total baseline Rp9.030.777/bln • Selisih escrow tertahan Rp600.000"}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter SKU">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === "all"
                  ? "bg-[#0F172A] text-white"
                  : "bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]"
              }`}
            >
              Semua ({skus.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("attention")}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === "attention"
                  ? "bg-[#B91C1C] text-white"
                  : "bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]"
              }`}
            >
              Rugi &amp; Kritis ({attentionCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("escrow")}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === "escrow"
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-[#DBEAFE] text-[#1E40AF] hover:bg-[#BFDBFE]"
              }`}
            >
              Selisih Escrow ({escrowCount})
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#F8FAFC] hover:bg-[#F8FAFC]">
                <TableHead className="text-xs font-semibold text-[#334155]">
                  SKU &amp; Produk
                </TableHead>
                <TableHead className="text-xs font-semibold text-[#334155]">
                  Kanal
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-[#334155]">
                  Harga
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-[#334155]">
                  Take-Rate
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-[#334155]">
                  {isExecuted ? "Laba Baru" : "Laba/Bln"}
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-[#334155]">
                  Status
                </TableHead>
                <TableHead className="text-xs font-semibold text-[#334155]">
                  Catatan Audit &amp; Escrow
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSkus.map((row) => {
                const shownProfit = isExecuted
                  ? row.monthlyProfitProjected
                  : row.monthlyProfitBaseline;
                const rowStatus = isExecuted ? "SEHAT" : row.status;
                const rowBg =
                  !isExecuted && row.status === "RUGI"
                    ? "bg-[#FEF2F2] hover:bg-[#FEE2E2]/60"
                    : !isExecuted && row.status === "KRITIS"
                      ? "bg-[#FFFBEB] hover:bg-[#FEF3C7]/60"
                      : "hover:bg-muted/40";

                return (
                  <TableRow key={row.sku} className={rowBg}>
                    <TableCell className="font-medium text-[#0F172A]">
                      <div className="flex flex-col">
                        <span className="font-mono text-xs font-semibold text-[#0F172A]">
                          {row.sku}
                        </span>
                        <span className="text-xs text-[#475569]">{row.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-[#334155]">{row.channel}</TableCell>
                    <TableCell className="text-right text-xs font-medium text-[#0F172A] tabular-nums">
                      {formatRupiah(row.price)}
                    </TableCell>
                    <TableCell
                      className={`text-right text-xs font-semibold tabular-nums ${
                        row.effectiveTakeRatePct >= 30
                          ? "text-[#991B1B]"
                          : row.effectiveTakeRatePct >= 25
                            ? "text-[#92400E]"
                            : "text-[#334155]"
                      }`}
                    >
                      {row.effectiveTakeRatePct.toFixed(2).replace(".", ",")}%
                    </TableCell>
                    <TableCell
                      className={`text-right text-xs font-semibold tabular-nums ${
                        shownProfit < 0
                          ? "text-[#991B1B]"
                          : !isExecuted && row.status === "KRITIS"
                            ? "text-[#92400E]"
                            : "text-[#166534]"
                      }`}
                    >
                      {formatRupiah(shownProfit)}
                    </TableCell>
                    <TableCell className="text-center">
                      <StatusBadge status={rowStatus} />
                    </TableCell>
                    <TableCell className="whitespace-normal text-xs leading-snug text-[#334155]">
                      {row.auditActionLabel}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
