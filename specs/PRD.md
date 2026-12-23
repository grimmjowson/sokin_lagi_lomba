# PRD — Netto (Tech League GDGoC IPB 2026)

> **Status:** v1.1 — Sinkronisasi Skema (23 Desember 2026) — Owner: Role #4 Product, UX, QA & Deliverables Lead (`@grimmjowson`, branch `docs/deliverables`)
>
> Pastikan kontrak JSON pada dokumen ini selalu selaras dengan `specs/CONTRACTS.md`, `specs/SCHEMA.md`, `specs/TOOLS.md`, dan `AGENTS.md` milik Lead teknis sebelum **Code Freeze (2 Januari 2027 pukul 23.59 WIB)**.

---

## 1. Masalah, Pelanggan Tunggal & Klasifikasi Agen

- **Nama Produk:** **Netto**
- **Pelanggan Tunggal:** Seller UMKM (skala Mikro/Kecil) marketplace Indonesia (Shopee & TikTok Shop).
- **Misi Inti Tunggal:** "Audit Margin, Rekonsiliasi Escrow & Kepatuhan Pajak UMKM 2026".
- **Level Produk AI:** Autonomous AI Agent dengan Gerbang Kendali Manusia (*Human-in-the-Loop* / HITL) wajib.

## 2. Goals & Non-Goals (Out of Scope)

- **In-Scope:**
  - **Mode Demo 1-Klik (*Toko Cantika Lokal*) tanpa form login**, terisolasi otomatis per sesi menggunakan **Firebase Anonymous Auth** pada path `sessions/{uid}/{collectionName}/{docId}` agar pengujian paralel oleh banyak juri tidak saling menimpa data.
  - **Audit 5 SKU deterministik (`src/lib/engine/`):** membaca `sessions/{uid}/skus` (5 dokumen: `"ACC-JPT-01"`, dst.; `channel`: `"TikTok Shop" | "Shopee"`).
  - **Klaim selisih escrow:** merekonsiliasi `sessions/{uid}/settlement_batches` (`"BATCH-DEC-2026-TT"` dan `"BATCH-DEC-2026-SP"`; total baseline `totalDiscrepancy`: Rp600.000; `claimStatus`: `"OPEN" | "DRAFTED"`).
  - **Cek batas omzet Rp500 Jt & cetak PDF 9 kolom PMK 37/2025:** membaca `sessions/{uid}/store_profile` (`"demo-cantika"`, `ytdRevenueJanNov`: `342500000`) dan `sessions/{uid}/tax_compliance_ledger` (`"DEC-2026-TAX"`). Cetak PDF berjalan 100% *client-side* di browser via `jsPDF`, lengkap dengan alur pembaruan Surat Pernyataan Omzet WP OP (`taxpayerType: "OP"`, `pph22ExemptSubmitted`, `suratPernyataanStatus`: `"NOT_SUBMITTED" | "READY_TO_DOWNLOAD"`) sebelum batas **1 Januari 2027**.
  - **Lacak bukti pungut tambahan bersaldo negatif akibat retur:** `negativeCreditNoteTotal` baseline `-28405` atas 85 pesanan retur beserta rincian `returnCreditItems` pada `tax_compliance_ledger`.
  - **Cek 4 syarat kelayakan diskon minimal 50% Lapis 1 SAPA UMKM:** mengevaluasi `taxpayerType`, `hasNib`, `businessScale`, `allProductsLocal`, `hasExcludedCategory`, dan `sapaUmkmStatus` (`"NOT_REGISTERED" | "PENDING" | "ACTIVE"`), lalu mengisi `sapaEligibility` (`eligible`, `estimatedMonthlySaving`, `nextFridayCutoff`). Diskon Lapis 1 **hanya** dikenakan pada `platformCommPct`, terpisah tegas dari Lapis 2/3 (`dynamicCommPct`, `promoXtraPct`, `affiliatePct`).
  - **Pause/Resume HITL:** Setujui & Eksekusi / Edit Parameter (`userEditedParams`) / Tolak.
  - **Reset Data Demo atomik:** mengembalikan seluruh 6 koleksi di bawah `sessions/{uid}/` ke baseline `data/demo-seed.json` via `writeBatch()` Firestore.
- **Out-of-Scope:**
  - Form login / sistem akun multi-perangkat (cukup Firebase Anonymous Auth).
  - OAuth Seller Center asli.
  - **Firebase Cloud Storage tidak diaktifkan** (Spark Plan Rp0; HTTP 402/403 sejak Feb 2026). Seluruh state disimpan sebagai dokumen JSON Firestore.
  - Chatbot bebas di luar misi audit tunggal.
  - Proyeksi iklan/stok lintas bulan.
  - Data transaksi asli atau NIK nyata tanpa izin tertulis.

## 3. Arsitektur Koleksi Firestore (`specs/SCHEMA.md`)

Seluruh dokumen terisolasi di `sessions/{uid}/{collectionName}/{docId}`:

| Koleksi | Doc ID | Fungsi Utama | Mutasi oleh HITL? |
| :--- | :--- | :--- | :--- |
| `store_profile` | `"demo-cantika"` | Profil legalitas (`nikNpwp16`, `taxpayerType`, `hasNib`, `businessScale`, `allProductsLocal`, `hasExcludedCategory`, `sapaUmkmStatus`, `pph22ExemptSubmitted`, `ytdRevenueJanNov`) | Tidak langsung pada proposal bundel SKU |
| `skus` | `"ACC-JPT-01"`, dst. (5 dokumen) | Harga, HPP, `packaging`, `monthlyOrders`, `returnRate` (0–1), struktur biaya (`platformCommPct`, `dynamicCommPct`, `promoXtraPct`, `affiliatePct`, `pph22Pct`, `orderProcFee`, `logisticsFee`, `returnShipPenalty`, `damagedReturnRatio`), `isBundled`, `promoActive` | **Ya** — hanya pasca-`"approved"` |
| `settlement_batches` | `"BATCH-DEC-2026-TT"`, `"BATCH-DEC-2026-SP"` | Rekonsiliasi `skuBreakdowns`, `totalDiscrepancy`, `claimStatus` (`"OPEN" \| "DRAFTED"`) | Sesuai cakupan eksekusi disetujui |
| `tax_compliance_ledger` | `"DEC-2026-TAX"` | `gmvSuccessMonthly`, `ytdTotalRevenue`, `remainingThreshold500M`, `pph22DeductedMonthly`, `negativeCreditNoteTotal`, `returnCreditItems`, `suratPernyataanStatus`, `sapaEligibility` | Tidak diubah saat `"rejected"` |
| `agent_actions` | `"ACT-{timestamp}"` | State *pause-and-resume* HITL & Opsi B 2-Tier Routing (`interactionId`, `callId`, `modelUsed`, `toolName`, `status`, `proposedChanges`, `userEditedParams`, `createdAt`, `decidedAt`) | Ya (siklus status HITL) |
| `audit_trails` | `"LOG-{timestamp}"` | Log keputusan manusia (`logId`, `actionId`, `actor`, `summary`, `decision`, `profitDeltaProjected`, `timestamp`) | Append-only pada keputusan |

## 4. Batas Risiko & Klasifikasi Aksi (HITL Matrix)

- **Otomatis (Read/Compute):**
  1. `fetch_store_and_settlement_data`
  2. `run_margin_and_escrow_audit`
  3. `evaluate_tax_and_sapa_compliance`
  4. `simulate_margin_rescue_scenarios`
- **Terkunci HITL (High-Impact Write):**
  5. `propose_and_apply_rescue_bundle` -> **WAJIB** menulis `sessions/{uid}/agent_actions/ACT-{timestamp}` berstatus `"pending"` lengkap dengan `interactionId`, `callId`, `modelUsed`, `toolName`, dan `proposedChanges` (dicegat di kode server, bukan hanya instruksi prompt) sampai pengguna menekan **"Setujui & Eksekusi"** (tersedia opsi **"Edit Parameter"** yang mengisi `userEditedParams`, dan **"Tolak"**).

## 5. Acceptance Criteria & Quality Bar (Target Internal)

- **Deterministik (100% eksak):** Output `src/lib/engine/` cocok persis dengan baseline `data/demo-seed.json` (`store_profile.ytdRevenueJanNov`: `342500000`, `tax_compliance_ledger.gmvSuccessMonthly`: `56459000`, `ytdTotalRevenue`: `398959000`, `remainingThreshold500M`: `101041000`, PPh 22 0,5%, `negativeCreditNoteTotal`: `-28405` atas 85 pesanan retur, `totalDiscrepancy`: Rp600.000, pemisahan Lapis 1 `platformCommPct` vs Lapis 2/3, bebas *double-count* PPh 22 Rp97.945).
- **Agen AI (target uji internal minimal 9 dari 10 run):** Memanggil 4 tool Read/Compute berurutan, lalu berhenti pada alat ke-5 berstatus `"pending"` tanpa memutasi `skus` / `settlement_batches` / `tax_compliance_ledger` / `store_profile` sebelum persetujuan.
- **Zero-Mutation on Reject (100% eksak):** Klik **"Tolak"** tidak mengubah koleksi `skus`, `settlement_batches`, `tax_compliance_ledger`, maupun `store_profile`; memperbarui `agent_actions` ke `status: "rejected"` (dengan `decidedAt`); dan tetap menulis `audit_trails` dengan `decision: "REJECTED"`.
- **UX Gate:** Unduhan PDF (`jsPDF`) dan transisi `agent_actions.status` ke `"executed"` baru aktif setelah `writeBatch()` Firestore selesai.
- **Auditabilitas & Trace:** Setiap keputusan `"APPROVED"` / `"REJECTED"` menulis `sessions/{uid}/audit_trails/LOG-{timestamp}` (`logId`, `actionId`, `actor`, `decision`, `summary`, `profitDeltaProjected`, `timestamp`) dan memperbarui `sessions/{uid}/agent_actions/ACT-{timestamp}`.

## 6. Failure Modes, Guardrails & Budgets

- **Quota, Fallback & Opsi B 2-Tier Routing (`AGENTS.md` §5):** `429 RESOURCE_EXHAUSTED` -> auto-fallback ke `gemini-3.5-flash-lite` (tanpa `background: true` / polling). Re-send larik `tools` penuh di setiap turn bersama `previous_interaction_id`. Nilai `modelUsed` dan `toolName` wajib tersimpan pada `agent_actions` agar `resumeAgent` pada lingkungan *serverless* Vercel memanggil kembali model & *tool* yang tepat.
- **Malformed Tool Call:** `MALFORMED_FUNCTION_CALL` -> hindari instruksi cetak XML/YAML/JSON sebelum *tool call*; jika data kurang, berhenti & minta koreksi.
- **Budget Infrastruktur:** Rp0 (Vercel Hobby `maxDuration = 60`, Firebase Spark + Anonymous Auth tanpa Cloud Storage, 2 proyek AI Studio Dev/Prod).
- **Privacy & Disclosure:** 100% data sintetis (*Toko Cantika Lokal*); sertakan disclaimer: *"Draf simulasi & alat bantu pencatatan — bukan nasihat hukum/perpajakan resmi; cocokkan kembali NIK, tarif kategori, dan bukti pungut dengan Seller Centre & DJP."*

---

## Catatan Penyelarasan Terbuka (Wajib Dikunci Sebelum Code Freeze 2 Jan 2027)

- [x] Penyelarasan struktur 6 koleksi, isolasi `sessions/{uid}/` (Anonymous Auth), penulisan enum *case-sensitive*, dan nama produk **Netto** terhadap `specs/SCHEMA.md` (23 Des 2026).
- [ ] Kunci final parameter granular 5 SKU & baseline laba pada `data/demo-seed.json` bersama Backend Lead (Ahmad Wildan Ahsani) — pastikan output `computeStoreAudit()` menjadi satu sumber kebenaran untuk UI, Proposal, Poster, dan Video.
- [ ] Pencegahan *double-counting* PPh 22 (+Rp97.945) & selisih pembulatan (-Rp1.125 / Rp4.375) pada output `computeStoreAudit()`.
- [ ] Verifikasi batas setor/lapor & redaksi eksak 9 kolom Lampiran PMK 37/2025 via riset primer (termasuk pengingat pembaruan Surat Pernyataan Omzet WP OP sebelum 1 Jan 2027).
- [ ] Konfirmasi batas waktu verifikasi SAPA UMKM (10 hari kalender vs 10 hari kerja), nilai `sapaEligibility.nextFridayCutoff` (termasuk libur Natal 25 Des 2026), & penyesuaian tarif TikTok Shop/Tokopedia yang berlaku sejak 22 Desember 2026.
- [ ] Perbarui nama produk lama (`KawalMargin AI`) menjadi **Netto** pada dokumen kontrak lain (`specs/SCHEMA.md`, `specs/CONTRACTS.md`, `specs/TOOLS.md`, `AGENTS.md`, `docs/AI_AND_LICENSES_LOG.md`, dan `docs/CODE_OWNERSHIP_NOTES.md`).

