# AI, Models & Open-Source Licenses Log — KawalMargin AI

**Competition:** Tech League GDGoC IPB 2026  
**Repository:** `sokin_lagi_lomba`  
**Last Updated:** 2026-12-19

---

## 1. AI Models & Orchestration (Runtime)

| Component | Model / SDK | Policy & Guardrails |
| :--- | :--- | :--- |
| Phase 1 Gather & Compute | `gemini-3.5-flash-lite` via `@google/genai` Interactions API | Only executes read/compute deterministic tools (`"auto"`). No free-form financial guessing. |
| Phase 2 Reasoning & HITL Gate | `gemini-4-hydrogen` (primary) -> `gemini-3.5-flash-lite` (automatic `429 RESOURCE_EXHAUSTED` fallback) | Intercepts `"hitl_gate"` tools (`propose_and_apply_rescue_bundle`) before database mutation; requires explicit human approval/edit/reject. |
| Deterministic Math Engine | TypeScript local calculation (`src/lib/engine/` & UI preview calculator) | 100% deterministic Rupiah, take-rate, escrow discrepancy, PMK 37/2025, and SAPA UMKM arithmetic. |

---

## 2. Open-Source Libraries & Assets

| Asset / Library | Version (Pinned in `package.json`) | License | Purpose |
| :--- | :--- | :--- | :--- |
| `next` | `16.5.3` | MIT | App Router framework, Turbopack build, SSR & API routing |
| `react` / `react-dom` | `19.3.1` | MIT | UI component rendering |
| `tailwindcss` | `4.3.3` | MIT | Utility styling & `@theme inline` design tokens |
| `recharts` | `^3.11.3` | MIT | Responsive v3 SVG charts (`<BarChart responsive>`, `<Rectangle />`) |
| `jspdf` | `^4.2.1` | MIT | Pure client-side A4 PMK 37/2025 Lampiran Huruf A PDF generation (no Cloud Storage) |
| `lucide-react` | `^1.94.0` | ISC | Crisp vector UI icons |
| `shadcn` / `radix-ui` | `^4.24.1` / `^1.4.3` | MIT | Accessible UI primitives |
| `sonner` | `^2.0.8` | MIT | Non-blocking toast notifications |
| `zod` | `^4.6.7` | MIT | Runtime schema validation |
| `Plus Jakarta Sans` & `JetBrains Mono` | Google Fonts (`next/font/google`) | SIL Open Font License 1.1 | Geometric fintech typography & tabular monospace SKU/ledger identifiers |

---

## 3. Data Provenance & Privacy Notice

- **Demo Dataset (`Toko Cantika Lokal`):** 100% synthetic UMKM dataset created specifically for Tech League GDGoC IPB 2026 (`5` SKUs across TikTok Shop & Shopee, baseline Rp9,03 Jt/bln, escrow discrepancy Rp600.000, YTD revenue Rp398.959.000).
- **Uploaded CSV & Onboarding Inputs:** Parsed 100% in browser memory via `FileReader` (`parseCsvToSkus`), never uploaded to Firebase Cloud Storage (`Rp0` Spark Plan constraint).
- **AI Design Tooling Disclosure:** UI/UX system tokens (`DESIGN.md`, `tokens.json`) and FigCraft component prototypes were authored specifically for KawalMargin AI without copying copyrighted assets.
