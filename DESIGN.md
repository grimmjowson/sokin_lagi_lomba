# DESIGN.md — KawalMargin AI Design System

## 1. Visual Identity & Tone
- **Product:** KawalMargin AI — Audit Margin, Rekonsiliasi Escrow & Kepatuhan Pajak UMKM 2026 (*Tech League GDGoC IPB 2026*).
- **Aesthetic Direction:** High-clarity financial command center (crisp light surface, high-contrast ink, zero visual clutter, zero chatbot thread). Designed to stay razor-sharp at **720p (`1280×720`)** and **1080p (`1920×1080`)** with zero horizontal scroll.
- **Numeric Discipline:** Every currency (`Rp`), percentage (`%`), and SKU metric MUST use `tabular-nums` (`font-variant-numeric: tabular-nums`) so Before/After comparisons align vertically.

## 2. Color Tokens (Semantic & Chart Palette)
Mapped into Tailwind v4 `@theme inline` tokens in `src/app/globals.css`:

| Token / Role | Hex | Usage |
| :--- | :--- | :--- |
| `--color-primary` / Total Optimal | `#1A73E8` | Primary CTA (*Setujui & Eksekusi*, *Jalankan Audit*), Final Optimal Profit bar |
| `--color-success` / Profit Delta | `#1E8E3E` | Positive profit delta, healthy SKU status, completed trace step check |
| `--color-danger` / Loss & Alert | `#D93025` | Negative margin bar (`ACC-JPT-01`: `-Rp189.438`), destructive reject action |
| `--color-warning` / Critical & HITL | `#E37400` | Critical margin (`FSH-BLS-02`: `3,95%`), `PENDING — MENUNGGU PERSETUJUAN MANUSIA` gate |
| `--color-baseline` | `#AAAAAA` | Baseline bar in Waterfall Chart (`Rp9,03 Jt`) |
| `--color-muted-ink` | `#575B5F` | Axis ticks, `ReferenceLine`, secondary metadata |
| `--color-border-subtle` | `#E5E7EB` | `CartesianGrid` stroke, card dividers |
| `--color-ink-strong` | `#111111` | Primary headings, KPI figures, `LabelList` values |

## 3. Recharts v3 + React 19 Rules
1. Every chart component MUST declare `'use client';` at line 1.
2. Wrap `<BarChart responsive ...>` inside `<div className="block w-full min-w-0 h-[320px]">` — NEVER use `ResponsiveContainer` (fragile under React 19 / Next.js App Router).
3. NEVER use deprecated `<Cell>` — pass a custom `shape` component rendering `<Rectangle {...props} fill={...} />`.
4. `ProfitWaterfallChart`: use range `dataKey="waterfallRange"` (`[barBottom, barTop]`) computed deterministically so negative and positive deltas render accurately.
5. `SkuProfitBarChart`: use `<BarChart layout="vertical" responsive>` with `<ReferenceLine x={0} stroke="#575B5F" strokeWidth={1.5} />` and a dedicated right-aligned Take-Rate label column (avoid dual-axis antipattern).

## 4. Agentic UX: Live Trace & Anti-Rubber-Stamping HITL
- **No free-form chat box.**
- **LiveAgentTracePanel:** Step-by-step vertical ledger displaying the 4 automatic Read/Compute tools + explicit pause on tool #5 (`propose_and_apply_rescue_bundle` -> `PENDING`).
- **HitlApprovalCard** (5 mandatory elements):
  1. **Scope Boundary Chips:** Positive (`Akan diubah: 2 SKU + 2 Klaim Escrow + Buka PDF PMK 37`) & Negative (`Tidak dilakukan: Unggah otomatis ke Seller Center`).
  2. **Exact Before vs After Diff Table** with `tabular-nums`.
  3. **Inline Parameter Editing + Payload Pinning** (`userEditedParams` + `"Diedit Manual"` badge).
  4. **Clear 3-Action Hierarchy:** Solid Primary (`Setujui & Eksekusi`), Outline Secondary (`Edit Parameter`), Muted Ghost/Destructive (`Tolak (Batal Tanpa Perubahan)` with subtext `"Nol perubahan pada database SKU & Escrow"`).
  5. **Complete Visual States:** Skeleton loading, friendly empty state, and informative HTTP `429 RESOURCE_EXHAUSTED` fallback banner (`gemini-3.5-flash-lite`).

## 5. Client-Side PDF Specification (PMK 37/2025)
- Implemented in `src/lib/pdf/generatePmk37Pdf.ts` with `typeof window === 'undefined'` SSR guard and dynamic `await import('jspdf')`.
- Portrait A4 (`210 × 297 mm`), `25 mm` left/right margins (`160 mm` printable width), standard PDF fonts (`helvetica`, `courier` for crisp 16-digit NIK/NPWP).
- Maps all **9 official columns** of Lampiran Huruf A PMK 37/2025 with `doc.splitTextToSize(address, 110)` and a dashed `24 × 30 mm` meterai guide box (`doc.setLineDashPattern([2, 2], 0)`).
