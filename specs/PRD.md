# PRD — Netto (Tech League GDGoC IPB 2026)

> **Status:** Revisi 23 Desember 2026 (Menunggu Kunci Final Parameter 5 SKU) — Owner: Role #4 Product, UX, QA & Deliverables Lead (`docs/deliverables`)
>
> Pastikan kontrak JSON pada dokumen ini selalu selaras dengan `specs/CONTRACTS.md`, `specs/SCHEMA.md`, `specs/TOOLS.md`, dan `AGENTS.md` milik Lead teknis sebelum Code Freeze (**2 Januari 2027 pukul 23.59 WIB**).

---

## 1. Masalah, Pelanggan Tunggal & Klasifikasi Agen

- **Pelanggan Tunggal:** Seller UMKM (skala Mikro/Kecil) marketplace Indonesia (Shopee & TikTok Shop).
- **Misi Inti Tunggal:** "Audit Margin, Rekonsiliasi Escrow & Kepatuhan Pajak UMKM 2026".
- **Level Produk AI:** Autonomous AI Agent dengan Gerbang Kendali Manusia (*Human-in-the-Loop* / HITL) wajib.

## 2. Goals & Non-Goals (Out of Scope)

- **In-Scope:**
  - Mode Demo 1-Klik (*Toko Cantika Lokal*) tanpa login.
  - Audit 5 SKU deterministik (`src/lib/engine/`).
  - Klaim selisih escrow (Rp600.000 pada baseline demo).
  - Cek batas omzet Rp500 Jt (termasuk pengingat pembaruan Surat Pernyataan Omzet sebelum **1 Januari 2027** bagi wajib pajak orang pribadi) & cetak PDF 9 kolom PMK 37/2025 (`jsPDF` 100% client-side di browser).
  - Lacak bukti pungut tambahan bersaldo negatif akibat retur (-Rp28.405 atas 85 pesanan retur).
  - Cek 4 syarat kelayakan diskon minimal 50% Lapis 1 SAPA UMKM (terpisah dari Lapis 2/3).
  - Pause/Resume HITL (Setujui & Eksekusi / Edit Parameter / Tolak).
  - Reset Data Demo atomik (`writeBatch()` Firestore).
- **Out-of-Scope:**
  - OAuth Seller Center asli.
  - Firebase Cloud Storage (HTTP 402/403 pada Spark Plan sejak Feb 2026).
  - Chatbot bebas di luar misi audit tunggal.
  - Proyeksi iklan/stok lintas bulan.
  - Data transaksi asli tanpa izin tertulis.

## 3. Batas Risiko & Klasifikasi Aksi (HITL Matrix)

- **Otomatis (Read/Compute):**
  1. `fetch_store_and_settlement_data`
  2. `run_margin_and_escrow_audit`
  3. `evaluate_tax_and_sapa_compliance`
  4. `simulate_margin_rescue_scenarios`
- **Terkunci HITL (High-Impact Write):**
  5. `propose_and_apply_rescue_bundle` -> **WAJIB** berhenti di status `"pending"` (dicegat di kode server, bukan hanya instruksi prompt) sampai pengguna menekan **"Setujui & Eksekusi"** (tersedia opsi **"Edit Parameter"** dan **"Tolak"**).

## 4. Acceptance Criteria & Quality Bar (Target Internal)

- **Deterministik (100% eksak):** Output `src/lib/engine/` cocok persis dengan baseline `data/demo-seed.json` (GMV Des, PPh 22 0,5%, saldo negatif retur, escrow Rp600.000, pemisahan Lapis 1 vs Lapis 2/3, bebas *double-count* PPh 22 Rp97.945).
- **Agen AI (target uji internal >= 9/10 run):** Memanggil 4 tool Read/Compute berurutan, lalu berhenti pada alat ke-5 tanpa mutasi DB sebelum approval.
- **Zero-Mutation on Reject (100% eksak):** Klik **"Tolak"** tidak mengubah koleksi `skus` / `settlement_batches` dan tetap menulis `audit_trails` berstatus `REJECTED`.
- **UX Gate:** Unduhan PDF dan status `EXECUTED` baru aktif setelah `writeBatch()` Firestore selesai.
- **Auditabilitas & Trace:** Setiap keputusan `APPROVED` / `REJECTED` menulis `audit_trails` (`actor`, `decision`, `summary`, `profitDeltaProjected`, `timestamp`) dan `agent_actions`.

## 5. Failure Modes, Guardrails & Budgets

- **Quota & Fallback:** `429 RESOURCE_EXHAUSTED` -> auto-fallback ke `gemini-3.5-flash-lite` (tanpa `background: true` / polling). Re-send larik `tools` penuh di setiap turn bersama `previous_interaction_id`.
- **Malformed Tool Call:** `MALFORMED_FUNCTION_CALL` -> hindari instruksi cetak XML/YAML/JSON sebelum *tool call*; jika data kurang, berhenti & minta koreksi.
- **Budget Infrastruktur:** Rp0 (Vercel Hobby `maxDuration = 60`, Firebase Spark tanpa Cloud Storage, 2 proyek AI Studio Dev/Prod).
- **Privacy & Disclosure:** 100% data sintetis (*Toko Cantika Lokal*); sertakan disclaimer: *"Draf simulasi & alat bantu pencatatan — bukan nasihat hukum/perpajakan resmi; cocokkan kembali NIK, tarif kategori, dan bukti pungut dengan Seller Centre & DJP."*

---

## Catatan Penyelarasan Terbuka (Wajib Segera Dikunci Sebelum Code Freeze 2 Jan 2027)

- [ ] Sinkronisasi parameter granular 5 SKU di `data/demo-seed.json` bersama Backend Lead (HPP, jumlah pesanan, tarif komisi, *return rate*, dan Lapis 1 per SKU).
- [ ] Pencegahan *double-counting* PPh 22 (+Rp97.945) & penyeragaman angka selisih pembulatan (`-Rp1.125` vs `Rp4.375`) pada output `computeStoreAudit()`.
- [ ] Verifikasi batas setor/lapor & redaksi eksak 9 kolom Lampiran PMK 37/2025 via riset primer.
- [ ] Konfirmasi batas waktu verifikasi SAPA UMKM (10 hari kalender vs 10 hari kerja) & verifikasi penyesuaian tarif TikTok Shop/Tokopedia yang efektif sejak **22 Desember 2026** sebagai parameter dinamis di `src/lib/engine/`.
- [ ] Konfirmasi final nama merek (**KawalMargin AI** vs opsi lain) dan pastikan tidak ada klaim fitur di Proposal yang belum lolos *Smoke Test #1* di live URL Vercel.
