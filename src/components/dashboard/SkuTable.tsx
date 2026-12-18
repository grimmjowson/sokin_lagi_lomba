"use client";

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

interface SkuTableProps {
  skus: DashboardSkuRow[];
  isSimulated: boolean;
}

function StatusBadge({ status }: { status: DashboardSkuRow["status"] }) {
  if (status === "RUGI") {
    return (
      <Badge className="border-[#D93025]/25 bg-[#FEF2F2] text-[#D93025] hover:bg-[#FEF2F2]">
        RUGI
      </Badge>
    );
  }
  if (status === "KRITIS") {
    return (
      <Badge className="border-[#E37400]/25 bg-[#FFFBEB] text-[#E37400] hover:bg-[#FFFBEB]">
        KRITIS
      </Badge>
    );
  }
  return (
    <Badge className="border-[#1E8E3E]/25 bg-[#E6F4EA] text-[#1E8E3E] hover:bg-[#E6F4EA]">
      SEHAT
    </Badge>
  );
}

export function SkuTable({ skus, isSimulated }: SkuTableProps) {
  return (
    <Card className="border-border bg-white shadow-none">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-semibold text-[#111111]">
              Rincian 5 SKU &amp; Rekonsiliasi Escrow — Toko Cantika Lokal (Des 2026)
            </CardTitle>
            <CardDescription className="text-xs text-[#575B5F]">
              Dataset sintetis terverifikasi • Total baseline Rp9.030.777/bln &amp; selisih escrow Rp600.000
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs font-medium text-[#575B5F]">
            {isSimulated ? "Menampilkan Proyeksi Pasca-Audit" : "Menampilkan Kondisi Baseline"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#F8FAFC] hover:bg-[#F8FAFC]">
                <TableHead className="min-w-[200px] text-xs font-semibold text-[#575B5F]">
                  SKU &amp; Produk
                </TableHead>
                <TableHead className="min-w-[110px] text-xs font-semibold text-[#575B5F]">
                  Kanal
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-[#575B5F]">
                  Harga Jual
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-[#575B5F]">
                  Order/Bln
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-[#575B5F]">
                  Take-Rate
                </TableHead>
                <TableHead className="text-right text-xs font-semibold text-[#575B5F]">
                  {isSimulated ? "Laba Proyeksi" : "Laba/Bln"}
                </TableHead>
                <TableHead className="text-center text-xs font-semibold text-[#575B5F]">
                  Status
                </TableHead>
                <TableHead className="min-w-[260px] text-xs font-semibold text-[#575B5F]">
                  Catatan Audit &amp; Escrow
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {skus.map((row) => {
                const shownProfit = isSimulated
                  ? row.monthlyProfitProjected
                  : row.monthlyProfitBaseline;
                const rowStatus = isSimulated ? "SEHAT" : row.status;
                const rowBg =
                  !isSimulated && row.status === "RUGI"
                    ? "bg-[#FEF2F2]/60 hover:bg-[#FEF2F2]"
                    : !isSimulated && row.status === "KRITIS"
                      ? "bg-[#FFFBEB]/60 hover:bg-[#FFFBEB]"
                      : "hover:bg-muted/40";

                return (
                  <TableRow key={row.sku} className={rowBg}>
                    <TableCell className="font-medium text-[#111111]">
                      <div className="flex flex-col">
                        <span className="font-mono text-xs font-semibold text-[#111111]">
                          {row.sku}
                        </span>
                        <span className="text-xs text-[#575B5F]">{row.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-[#374151]">{row.channel}</TableCell>
                    <TableCell className="text-right text-xs font-medium text-[#111111] tabular-nums">
                      {formatRupiah(row.price)}
                    </TableCell>
                    <TableCell className="text-right text-xs text-[#374151] tabular-nums">
                      {row.monthlyOrders}
                    </TableCell>
                    <TableCell
                      className={`text-right text-xs font-semibold tabular-nums ${
                        row.effectiveTakeRatePct >= 30
                          ? "text-[#D93025]"
                          : row.effectiveTakeRatePct >= 25
                            ? "text-[#E37400]"
                            : "text-[#374151]"
                      }`}
                    >
                      {row.effectiveTakeRatePct.toFixed(2).replace(".", ",")}%
                    </TableCell>
                    <TableCell
                      className={`text-right text-xs font-semibold tabular-nums ${
                        shownProfit < 0
                          ? "text-[#D93025]"
                          : !isSimulated && row.status === "KRITIS"
                            ? "text-[#E37400]"
                            : "text-[#1E8E3E]"
                      }`}
                    >
                      {formatRupiah(shownProfit)}
                    </TableCell>
                    <TableCell className="text-center">
                      <StatusBadge status={rowStatus} />
                    </TableCell>
                    <TableCell className="text-xs text-[#374151]">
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
