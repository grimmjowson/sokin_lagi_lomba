<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

## KawalMargin AI — Project Constitution (Tech League GDGoC IPB 2026)

### 1. Zero-Cost Architecture & Hard Constraints
- **Rp0 Infrastructure:** Firebase Spark Plan (Cloud Firestore + Firebase Auth ONLY) + Vercel Hobby Plan.
- **FORBIDDEN:** Never enable or import Firebase Cloud Storage (`HTTP 402/403` on Spark Plan since Feb 2026). All PDF generation MUST run 100% client-side in `src/lib/pdf/` via `jsPDF` dynamic import.
- **AI Model Policy:** Use `@google/genai` Interactions API with `gemini-4-hydrogen` (primary) and `gemini-3.5-flash-lite` (fallback). Never use `background: true` + polling (exhausts 20 RPD quota). Re-send the full `tools` array on every turn with `previous_interaction_id`. Never use deprecated `gemini-2.5-flash` or `gemini-4-argon`.
- **Deterministic Calculations:** All Rupiah, margin, escrow, PMK 37/2025, and SAPA UMKM math MUST live in `src/lib/engine/`, never guessed by the LLM.
- **Frontend Directives:** All Recharts v3 and `jsPDF` client modules MUST enforce `'use client'` or dynamic client-only import with SSR guards. Use `<BarChart responsive>` in `h-[320px]` wrappers with `<Rectangle>` custom shapes (no `ResponsiveContainer`, no deprecated `<Cell>`).

### 2. Strict Folder Ownership & Git Workflow
- **AI Agent & Prompt Lead (`feat/agent`):** `src/lib/agent/**`, `src/app/api/agent/**`, `specs/TOOLS.md`
- **Backend, DB, Engine & Deploy Lead (`feat/backend-engine`):** `src/lib/engine/**`, `src/lib/firebase/**`, `src/app/api/demo/**`, `src/app/api/actions/**`, `specs/SCHEMA.md`
- **Frontend, UI & PDF Lead (`feat/frontend-ui`):** `src/app/(dashboard)/**`, `src/components/**`, `src/lib/pdf/**`
- **Product, UX, QA & Deliverables Lead (`docs/deliverables`):** `specs/PRD.md`, `data/demo-seed.json`, `README.md`, `docs/**`
- **Rules:** Never push directly to `main`. Every PR must pass `npx tsc --noEmit` and `npm run build` with 0 errors before Squash & Merge.

### 3. Pinned Stack (Dec 2026)
- `next`: `16.5.3` (App Router)
- `react` / `react-dom`: `19.3.1`
- `tailwindcss`: `4.3.3` (`@theme inline`)
- `recharts` (v3+), `lucide-react`, `jspdf` (v4+), `zod`

### 4. Out of Scope (Do Not Implement)
- No direct Seller Center OAuth integration.
- No open-ended chatbot outside the single audit mission.
- No binary file uploads to Firebase Cloud Storage.

### 5. AI Agent Module Specification (Opsi B: 2-Tier Routing — `feat/agent`)
- **Decoupled Core vs Adapters (Mesin vs Colokan):**
  - `src/lib/agent/types.ts`: Kontrak tipe TypeScript generik (`AgentTool`, `TraceStep`, `AgentRunResult`, `HitlDecision`).
  - `src/lib/agent/engine.ts`: Mesin orkestrasi Opsi B (2 lapis) yang generik — tidak boleh ada logika bisnis, impor SDK database (Firestore), atau detail HTTP/route hardcoded di dalamnya.
  - Tool & Adapter (`"auto"` dan `"hitl_gate"`): dipisahkan dari `engine.ts` agar mudah dihubungkan ke kalkulasi deterministik `src/lib/engine/` dan `ActionStateStore` tanpa mengubah loop orkestrasi.
- **Code-Orchestrated 2-Tier Routing:**
  - **Fase 1 (Gather & Compute Loop — `gemini-3.5-flash-lite`):** hanya menerima tool bertipe `"auto"`; menjalankan multi-turn loop via `ai.interactions.create()` sampai pengumpulan data selesai, lalu mencatat `traceSteps` dan `gatheredResults`.
  - **Fase 2 (Reasoning & HITL Proposal — `gemini-4-hydrogen`):** menerima ringkasan `gatheredResults` dari Fase 1 dan hanya diberikan tool bertipe `"hitl_gate"`. Jika `USE_MAIN_MODEL_FOR_PHASE2="false"`, pakai `gemini-3.5-flash-lite` untuk menghemat kuota debug; jika `gemini-4-hydrogen` melempar `429 RESOURCE_EXHAUSTED`, otomatis fallback ke `gemini-3.5-flash-lite`. Saat model memanggil tool `"hitl_gate"`, eksekusi **dicegat** (handler tidak dijalankan) dan mengembalikan `{ status: "awaiting_approval", interactionId, callId, modelUsed, toolName, proposedArgs, traceSteps, gatheredResults }`.
  - **Resume HITL (`resumeAgent`):** menerima `interactionId`, `callId`, `modelUsed`, `toolName`, `hitlTools`, dan keputusan manusia (`approved`, `resultData`), lalu mengirim `function_result` ke `ai.interactions.create()` menggunakan `modelUsed` yang sama, `previous_interaction_id`, dan melampirkan ulang larik `hitlTools`.
- **Aturan Tambahan Google GenAI SDK (`@google/genai`):**
  - Cek dokumentasi terbaru `@google/genai` via Context7 MCP sebelum menulis atau mengubah kode integrasi SDK.
  - Dilarang menyuruh `gemini-3.5-flash-lite` mencetak teks XML/YAML/JSON sebelum memanggil fungsi (mencegah error `MALFORMED_FUNCTION_CALL`).
