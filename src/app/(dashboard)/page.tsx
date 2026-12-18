import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              KawalMargin AI
            </h1>
            <Badge variant="secondary">Fase Catch-Up • Branch feat/frontend-ui</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Audit Margin SKU, Rekonsiliasi Escrow & Kepatuhan Pajak UMKM 2026 (Toko Cantika Lokal)
          </p>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Omzet YTD 2026
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">Rp398,96 Jt</p>
            <p className="text-xs text-muted-foreground">Batas Bebas PPh 22: Rp500 Jt</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Laba Baseline Des
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">Rp9,03 Jt</p>
            <p className="text-xs text-muted-foreground">1 SKU Rugi, 1 SKU Kritis</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Proyeksi Laba Optimal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600 tabular-nums">Rp14,30 Jt</p>
            <p className="text-xs text-muted-foreground">+Rp5,27 Jt/bln (+58,3%)</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Dana & Kredit Tertahan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">Rp628.405</p>
            <p className="text-xs text-muted-foreground">Escrow Rp600rb + Retur PPh 22 Rp28,4rb</p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
