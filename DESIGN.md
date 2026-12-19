# DESIGN.md — KawalMargin AI Design System (Soft-Fintech)

**Target Product:** KawalMargin AI — Audit Margin Marketplace, Rekonsiliasi Escrow & Kepatuhan Pajak UMKM 2026 (*Tech League GDGoC IPB 2026*)  
**Primary Token File:** [`tokens.json`](./tokens.json) (W3C DTCG)

---

## 1. Visual Identity & Tone

- **Atmosphere:** Calm Soft-Fintech Light Mode. Uses soft-gray studio backdrop (`#E8ECF2`), airy canvas (`#F7F9FC`), large soft-rounded white cards (`16px–24px`), high-contrast sky-blue pill CTAs (`#0077B6` / `#0369A1`), and delicate diagonal cyan washes (`#FFFFFF → #EAF8FE → #CEF0FC`) reserved exclusively for Hero Net Profit and the PMK 37/2025 PDF quick-action card.
- **Signature Component — Pastel Status Header Strip:** SKU cards communicate status cleanly through a top pastel ribbon (`Mint #E1FAEE/#15803D`, `Sky #E0F2FE/#0369A1`, `Soft Pink #FCE8F3/#BE185D`, `Soft Amber #FEF3C7/#B45309`) above crisp white rows.
- **Strict Anti-Patterns (Avoid):**
  - Zero generic dark-purple/indigo AI gradients.
  - Zero free-form chatbot bubbles inside the Agentic Cockpit (deterministic 4-tool stepper + HITL approval gate only).
  - Zero Lorem Ipsum; baseline reflects *Toko Cantika Lokal* (`Rp9,03 Jt → Rp14,30 Jt/bln`, `Rp398,96 Jt YTD`, `Rp628.405` dana & kredit tertahan).

---

## 2. Color Tokens (Mapped in `src/app/globals.css`)

| Semantic Token | Hex Value | Usage Rule | Contrast Note |
| :--- | :--- | :--- | :--- |
| `--color-bg-outer` | `#E8ECF2` | Studio outer backdrop around 1440px shell | Frame contrast |
| `--color-bg-canvas` | `#F7F9FC` | Main dashboard & onboarding canvas | Base surface |
| `--color-bg-surface` | `#FFFFFF` | Sidebar, cards, modals, table rows | >= 15:1 with `#0F172A` |
| `--color-bg-sidebar-active` | `#E6F7FD` | Active sidebar navigation pill | Paired with `#0369A1` |
| `--color-accent-primary` | `#0077B6` | Primary pill CTA (`Jalankan Audit`) | >= 4.9:1 with `#FFFFFF` |
| `--color-accent-primary-text` | `#0369A1` | Active labels, links, YTD progress text | >= 5.5:1 on `#FFFFFF` |
| `--color-text-primary` | `#0F172A` | Headings, KPI figures, product names | Primary ink |
| `--color-text-secondary` | `#475569` | Descriptions, menu items, table copy | >= 6.5:1 on `#FFFFFF` |
| `--color-text-muted` | `#526075` | Captions, axis ticks, helper text | >= 5.4:1 on `#FFFFFF` |
| `--color-status-mint-bg` / `mint-text` | `#E1FAEE` / `#15803D` | `SEHAT` SKU strip & `EXECUTED` state | >= 4.8:1 |
| `--color-status-sky-bg` / `sky-text` | `#E0F2FE` / `#0369A1` | Escrow claim info & Jumat schedule pill | >= 5.2:1 |
| `--color-status-pink-bg` / `pink-text` | `#FCE8F3` / `#BE185D` | `RUGI` SKU strip (`ACC-JPT-01`) | >= 5.1:1 |
| `--color-status-amber-bg` / `amber-text` | `#FEF3C7` / `#B45309` | `KRITIS` SKU strip (`FSH-BLS-02`) | >= 4.7:1 |

---

## 3. Typography & Numeric Discipline

- **UI & Display:** `Plus Jakarta Sans` (`400, 500, 600, 700`) via `next/font/google` (`--font-plus-jakarta`).
- **Code / SKU / Ledger IDs:** `JetBrains Mono` (`500, 600`) via `next/font/google` (`--font-jetbrains-mono`) for SKU codes (`ACC-JPT-01`), tool names, and execution IDs (`KM-2026-12-001`).
- **Numeric Discipline:** Every Rupiah figure, percentage, and calendar date MUST enforce `tabular-nums`.

---

## 4. Recharts v3 + React 19 Rules

1. Every chart component MUST declare `'use client';` at line 1 and be loaded with `dynamic(..., { ssr: false })`.
2. Wrap `<BarChart responsive ...>` inside `<div className="block w-full min-w-0 h-[300px]">` — NEVER use `ResponsiveContainer` or deprecated `<Cell>`.
3. Pass a custom `shape` component rendering `<Rectangle />` referencing SVG `<defs>` diagonal-hatch patterns (`#hatchGreen`, `#hatchBlue`, `#hatchPink`, `#hatchBaseline`, `#solidOptimal`) to maintain our Soft-Fintech hatched chart language natively in Recharts v3.
4. `ProfitWaterfallChart`: compute deterministic `[barBottom, barTop]` ranges (`waterfallRange`) so baseline, incremental lifts, and final optimal bars align cleanly on `0–16 Jt`.
5. `SkuProfitBarChart`: `<BarChart layout="vertical" responsive>` with `<ReferenceLine x={0} />` and a dedicated right-aligned Take-Rate badge column (avoiding dual-axis antipattern).

---

## 5. Calm HITL Approval Modal (90% Neutral, 10% Accent)

- Clean white header (`#FFFFFF`, `border-bottom: #E2E8F0`) with crisp title (`Persetujuan Bundel Penyelamatan Margin`) and close button — no noisy yellow ribbons, no `PENDING` pill, no raw internal tool names.
- Dedicated `#F8FAFC` Hero Impact Strip above the 4-row diff table showing `Rp9,03 Jt → Rp14,30 Jt` + `+Rp5,27 Jt (+58,3%)`.
- Quiet Scope Boundary metadata line (`Akan diubah` vs `Tidak dilakukan`).
- Progressive disclosure `Edit Parameter` form (`ACC-JPT-01` & `FSH-BLS-02`) hidden by default until clicked, revealing `Diedit Manual` pill upon edit.
- Clear footer hierarchy: left muted ghost `Tolak (Nol Perubahan)`, right neutral outline `Edit Parameter` + solid dark `#0F172A` `Setujui & Eksekusi`.

---

## 6. Complete Flow & Client-Side PMK 37/2025 PDF

- **Entry Gate → Onboarding Step 1 (OP vs Badan CV/PT + editable YTD) → Onboarding Step 2 (Real `FileReader` in-memory CSV parser + manual SKU input) → Soft-Fintech Command Center (`Overview Audit`, `Rincian SKU`, `Kepatuhan Pajak & SAPA`, `Audit Trail`).**
- **PDF PMK 37/2025 (`src/lib/pdf/generatePmk37Pdf.ts`):** Pure client-side via `await import("jspdf")` + SSR guard (`typeof window === "undefined"`), mapping all 9 official columns of Lampiran Huruf A on A4 (`25 mm` margins), Courier 10.5pt 16-digit NIK/NPWP, `splitTextToSize(address, 110)`, vector checkbox, and dashed `24 × 30 mm` meterai guide box.
