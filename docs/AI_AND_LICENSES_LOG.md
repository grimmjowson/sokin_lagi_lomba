# AI, Models & Open-Source Licenses Log — Netto

**Competition:** Tech League GDGoC IPB 2026  
**Product Name:** Netto *(formerly working codename: KawalMargin AI)*  
**Repository:** `grimmjowson/sokin_lagi_lomba`  
**Last Updated:** 2026-12-26

---

## 1. AI Models & Orchestration (Runtime)

| Component | Model / SDK | Policy & Guardrails |
| :--- | :--- | :--- |
| Phase 1 Gather & Compute | `gemini-3.5-flash-lite` via `@google/genai` Interactions API | Only executes read/compute deterministic tools (`"auto"`). No free-form financial guessing. |
| Phase 2 Reasoning & HITL Gate | `gemini-4-hydrogen` (primary) -> `gemini-3.5-flash-lite` (automatic `429 RESOURCE_EXHAUSTED` / `5xx` fallback) | Intercepts `"hitl_gate"` tools (`propose_and_apply_rescue_bundle`) before database mutation; requires explicit human approval/edit/reject. |
| Deterministic Math Engine | TypeScript local calculation (`src/lib/engine/`) | 100% deterministic Rupiah, take-rate, escrow discrepancy, PMK 37/2025, and SAPA UMKM arithmetic. |

---

## 2. Open-Source Libraries & Assets (Verified Against `package.json`)

| Asset / Library | Version (`package.json`) | License | Purpose |
| :--- | :--- | :--- | :--- |
| `next` | `16.5.3` | MIT | App Router framework, Turbopack build, SSR & API routes |
| `react` / `react-dom` | `19.3.1` | MIT | UI component rendering |
| `tailwindcss` / `@tailwindcss/turbopack` | `4.3.3` | MIT | Utility styling & `@theme inline` design tokens |
| `@google/genai` | `^3.11.1` | Apache-2.0 | Google Gemini Interactions API & Function Calling SDK |
| `firebase` | `^13.5.1` | Apache-2.0 | Firebase Client Auth (Anonymous & Email/Google) |
| `firebase-admin` | `^14.7.0` | Apache-2.0 | Server-side Cloud Firestore & ID token verification (no Cloud Storage) |
| `recharts` | `^3.11.3` | MIT | Client-side SVG charts |
| `jspdf` | `^4.2.1` | MIT | Pure client-side A4 PMK 37/2025 Lampiran Huruf A PDF generation |
| `lucide-react` | `^1.94.0` | ISC | Crisp vector UI icons |
| `shadcn` / `@base-ui/react` | `^4.24.1` / `^1.10.0` | MIT | Accessible UI primitives & theme tokens |
| `class-variance-authority` / `tw-animate-css` | `^0.7.1` / `^1.5.0` | Apache-2.0 / MIT | Component variants & CSS transition utilities |
| `next-themes` | `^0.4.6` | MIT | Light / Dark theme switching |
| `motion` | `^12.x` | MIT | Shared-element springs (`layoutId`), optical view transitions & `LazyMotion` |
| `@number-flow/react` | `^0.5.x` | MIT | Fintech rolling-digit KPI & Rupiah transitions (`id-ID` locale) |
| `sonner` | `^2.0.8` | MIT | Non-blocking toast notifications |
| `zod` | `^4.6.7` | MIT | Runtime API payload validation |
| `Inter` & `Geist Mono` | Google Fonts (`next/font/google`) | SIL Open Font License 1.1 | Editorial fintech typography & tabular numerals |

---

## 3. Data Provenance & Privacy Notice

- **Demo Dataset (`Toko Cantika Lokal`):** 100% synthetic UMKM dataset created specifically for Tech League GDGoC IPB 2026 (`5` SKUs across TikTok Shop & Shopee; deterministic engine baseline **Rp8.012.556/bln** -> optimal **Rp12.834.680/bln** (`+60,2%`); escrow discrepancy **Rp600.000** across 2 settlement batches; YTD revenue under Rp500 Jt threshold; 85 returned orders PPh 22 credit note).
- **Uploaded CSV & Onboarding Inputs:** Parsed 100% in browser memory via `FileReader` (`parseCsvToSkus`), never uploaded to Firebase Cloud Storage (`Rp0` Spark Plan constraint).
- **AI Development Tooling Disclosure:** Coding assistance tools (Cursor, Antigravity, Context7 MCP, Firebase MCP, GitHub MCP) and UI/UX design tokens (`DESIGN.md`, `tokens.json`) were used transparently under strict folder ownership and regular code-ownership reviews (`docs/CODE_OWNERSHIP_NOTES.md`).
