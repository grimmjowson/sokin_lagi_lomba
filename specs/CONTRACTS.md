# Backend API & Engine Contracts — KawalMargin AI

Dokumen ini menjadi kontrak resmi antara Backend (`feat/backend-engine`), Frontend (`feat/frontend-ui`), dan AI Agent (`feat/agent`).

## 1. Autentikasi & Isolasi Sesi (`src/lib/firebase/client.ts`)
- **Mode Demo 1-Klik:** `ensureAnonymousSession()` (tanpa form login, langsung dapat `uid` terisolasi).
- **Akun Permanen:** `registerWithEmail(email, password)`, `loginWithEmail(email, password)`, `logoutSession()`.
- **Header API:** Sertakan `Authorization: Bearer <idToken>` dari `getCurrentIdToken()` agar data tersimpan di `sessions/{uid}/...`. Jika header belum dikirim, endpoint fallback sementara ke sesi `"demo-public"`.

## 2. Endpoint Backend

### `POST /api/demo/reset`
Mereset dan mengisi ulang dataset *Toko Cantika Lokal* (`store_profile`, 5 `skus`, 2 `settlement_batches`, `tax_compliance_ledger`) serta menghapus `agent_actions` & `audit_trails` lama di `sessions/{uid}/...` secara atomik (`writeBatch`).

- **Response `200 OK`:**
  - `ok`: `true`
  - `uid`: `string`
  - `seededStore`: `"demo-cantika"`
  - `resetAt`: ISO timestamp

### `POST /api/actions/[id]/decision`
Mengeksekusi keputusan manusia (HITL) untuk kartu rekomendasi AI.

- **Request Body (JSON):**
  - `actionId`: `string` (contoh: `"ACT-001"`)
  - `decision`: `"APPROVED" | "REJECTED"`
  - `userEditedParams`: `{ accBundlePrice, fshReprice, generatePmk37Pdf, prepareSapaChecklist }`
  - `interactionId`: `string` (opsional)
- **Perilaku Database:**
  - `APPROVED`: Mutasi atomik (`writeBatch`) pada `skus`, `settlement_batches` (`claimStatus: "DRAFTED"`), `tax_compliance_ledger` (`READY_TO_DOWNLOAD`), `agent_actions` (`executed`), dan `audit_trails`.
  - `REJECTED`: **0 mutasi** pada data toko/SKU/escrow/pajak; hanya mencatat `agent_actions` (`rejected`) dan `audit_trails`.
- **Response `200 OK` (JSON):**
  - `source`: `"api"`
  - `auditEntry`: `{ logId, actionId, decision, actor, summary, profitDeltaProjected, beforeTotal, afterTotal, timestampLabel }`

## 3. Mesin Hitungan Deterministik (`@/lib/engine`)
- `computeSkuMetrics(sku, escrowDiscrepancy?, options?)` — laba bersih, take-rate, margin, status per SKU.
- `computeStoreAudit(skus, settlementBatches?)` — agregasi audit seluruh toko & total selisih escrow.
- `checkTaxAndSapa(profile, audit)` — cek batas bebas PPh 22 Rp500 Jt (PMK 37/2025), nota kredit retur negatif, dan 4 syarat diskon 50% SAPA UMKM (khusus Lapis 1).
- `simulateRescue(skus, profile, params)` — simulasi 2 tahap (Bundle/Repricing/Pajak -> + SAPA 50%) & data Waterfall.
