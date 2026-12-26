# Unified System Contracts — Netto

Dokumen ini menjadi kontrak resmi bersama antara **Backend** (`feat/backend-engine`), **Frontend** (`feat/frontend-ui`), dan **AI Agent** (`feat/agent`).

## 1. Autentikasi, Isolasi Sesi & Satuan Data
- **Mode Demo 1-Klik:** `ensureAnonymousSession()` (tanpa form login; `uid` tersimpan di browser agar tidak reset saat refresh).
- **Akun Permanen:** `registerWithEmail(email, password)`, `loginWithEmail(email, password)`, `logoutSession()` (`src/lib/firebase/client.ts`).
- **Header API:** Sertakan `Authorization: Bearer <idToken>` dari `getCurrentIdToken()` agar data tersimpan di `sessions/{uid}/...`. Jika header belum dikirim, endpoint fallback aman ke sesi `"demo-public"` (tanpa HTTP `403`).
- **Satuan Persentase:** Seluruh tarif persentase pada API & Engine menggunakan **skala persen** (contoh: `8.5` = 8,5%, `0.5` = 0,5%).
- **Standar Error Fatal:** Kembalikan JSON `{ error: string, code?: string }` (HTTP `500`) agar UI otomatis fallback ke mode lokal tanpa crash.

---

## 2. Endpoint `POST /api/agent/run` *(Owner: `feat/agent`)*
- **Runtime:** Wajib `export const maxDuration = 60;`.
- **Request:** `{ storeId: string, period?: string }` (default `"demo-cantika"`, `"DEC-2026"`).
- **Response `200 OK`:**
  - `source`: `"api"`
  - `status`: `"awaiting_approval" | "completed"`
  - `actionId`, `interactionId`, `callId`, `modelUsed`: `string`
  - `fallbackTriggered`: `boolean` *(tetap HTTP `200` jika fallback dari `gemini-4-hydrogen` ke `gemini-3.5-flash-lite` berhasil saat `429`/`503`)*
  - `traceSteps`: `Array<{ id: string; order: number; toolName: string; access: "READ" | "COMPUTE" | "HITL-LOCKED WRITE"; status: "pending" | "running" | "done" | "paused" | "rejected"; durationMs?: number; summary: string }>`
  - `proposal`: `{ skuUpdates: Array<{ sku: string; newPrice: number; isBundled: boolean; promoActive: boolean; rationale?: string }>; escrowClaimBatchIds: string[]; generatePmk37Pdf: boolean; prepareSapaChecklist: boolean; executiveSummary: string }`
  - `finalText?`: `string` *(Markdown)*

---

## 3. Endpoint `POST /api/actions/[id]/decision` *(Owner: `feat/backend-engine`)*
- **Request (JSON):**
  - `actionId`: `string`
  - `decision`: `"APPROVED" | "REJECTED"`
  - `userEditedParams`: `{ accBundlePrice: number; fshReprice: number; generatePmk37Pdf: boolean; prepareSapaChecklist: boolean }`
  - `interactionId?`: `string`
- **Aturan Eksekusi (Payload Pinning):**
  - Mutasi DB wajib mengikuti `userEditedParams` dari manusia (bukan angka mentah AI), lalu memanggil `resumeAgent()` dari modul AI untuk narasi akhir.
  - `APPROVED`: Mutasi atomik (`writeBatch`) pada `skus`, `settlement_batches` (`claimStatus: "DRAFTED"`), `tax_compliance_ledger` (`READY_TO_DOWNLOAD`), `agent_actions` (`executed`), dan `audit_trails`.
  - `REJECTED`: **0 mutasi** pada data toko/SKU/escrow/pajak; hanya mencatat `agent_actions` (`rejected`) dan `audit_trails`.
- **Response `200 OK`:**
  - `source`: `"api"`
  - `status`: `"completed" | "awaiting_approval"`
  - `auditEntry`: `{ logId, actionId, decision, actor, summary, changes?, profitDeltaProjected, beforeTotal?, afterTotal?, timestampLabel, timestampIso? }`
  - `finalText?`: `string` *(Markdown hasil `resumeAgent()`)*
  - `modelUsed?`: `string`
  - `fallbackTriggered?`: `boolean`

---

## 4. Endpoint `POST /api/demo/reset` *(Owner: `feat/backend-engine`)*
Mereset dan mengisi ulang dataset *Toko Cantika Lokal* (`store_profile`, 5 `skus`, 2 `settlement_batches`, `tax_compliance_ledger`) serta mengosongkan `agent_actions` dan `audit_trails` di `sessions/{uid}/...` secara atomik (`writeBatch`).

- **Response `200 OK`:** `{ ok: true, uid, seededStore: "demo-cantika", resetAt }`

---

## 5. Internal Ports (`ports.ts` — Colokan AI <-> Backend)
- **`AgentDataPort`:** Ambil `store_profile`, `skus`, dan `settlement_batches` dari Firestore.
- **`AgentEnginePort`:** Panggil kalkulator deterministik di `@/lib/engine`:
  - `computeSkuMetrics(sku, escrowDiscrepancy?, options?)`
  - `computeStoreAudit(skus, settlementBatches?)`
  - `checkTaxAndSapa(profile, audit)`
  - `simulateRescue(skus, profile, params)` *(aman jika `skuIds` opsional/kosong)*
- **`AgentActionStorePort`:** Simpan aksi `pending` (wajib menyimpan `interactionId`, `callId`, `modelUsed`, `toolName`), ubah status ke `executed`/`rejected`, dan catat `audit_trails`.

---

## 6. Database Firestore (`specs/SCHEMA.md` & `src/lib/firebase/types.ts`)
6 koleksi terisolasi di bawah `sessions/{uid}/`:
`store_profile`, `skus`, `settlement_batches`, `tax_compliance_ledger`, `agent_actions`, `audit_trails`.
