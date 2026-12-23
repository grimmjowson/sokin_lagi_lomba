# Code Ownership & Bedah Kode Notes — Netto

> **Kompetisi:** Tech League GDGoC IPB 2026 (Cabang Software Development)
> **Repositori:** `grimmjowson/sokin_lagi_lomba`
> **Pembaruan Terakhir:** 23 Desember 2026
> **Tujuan:** Menjaga *Strict Folder Ownership* antar 4 anggota serta mendokumentasikan kesiapan Q&A penguasaan teknis babak Final (bobot 25%).

---

## 1. Roster Tim & Kepemilikan Folder Eksklusif

| Peran Tim | Nama Lengkap | GitHub | Branch Tetap | Area Kepemilikan Eksklusif |
| :--- | :--- | :--- | :--- | :--- |
| **Ketua Tim** — Frontend Lead | Muhammad Adrisyah | `@grimmjowson` | `feat/frontend-ui` | UI/UX, komponen client, grafik Recharts, `jsPDF` client-side, dan pratinjau PDF |
| **Anggota 1** — AI Agent Lead | Muhammad Rafif Imtiyaz | `@Raincl-oud` | `feat/agent` | `specs/TOOLS.md`, `AGENTS.md`, orkestrasi Gemini, 5 tool calling & guardrails |
| **Anggota 2** — Backend Lead | Ahmad Wildan Ahsani | `@Wildaaaannn` | `feat/backend-engine` | `specs/SCHEMA.md`, `specs/CONTRACTS.md`, `src/lib/engine/`, Firestore & `writeBatch()` |
| **Anggota 3** — Product, UX, QA & Deliverables Lead | Jatayu Taji Aryaduta | `@JatayuTajiA` | `docs/deliverables` | `specs/PRD.md`, `data/demo-seed.json` *(kunci bareng Backend)*, `README.md`, `docs/**` |

> **Catatan Administrasi:** Penamaan berkas submisi resmi (`SoftDev_[NamaTim]_MuhammadAdrisyah_...`) dan tanda tangan elektronik **Surat Pernyataan Orisinalitas** menggunakan identitas resmi **Ketua Tim (Muhammad Adrisyah)**.

---

## 2. Aturan Branch, Pull Request & Batas Larangan

1. Tidak ada anggota yang mengedit folder milik peran lain secara langsung tanpa **Pull Request (PR)** dan persetujuan pemilik folder.
2. Branch `docs/deliverables` **tidak mengedit** `src/**`, `specs/TOOLS.md`, `AGENTS.md`, `specs/SCHEMA.md`, maupun `specs/CONTRACTS.md`.
3. Sinkronisasi harian pukul **20.00 WIB**: tarik pembaruan dari `main` ke branch kerja masing-masing sebelum mulai mengedit.
4. **Code Freeze Mutlak:** Sabtu, **2 Januari 2027 pukul 23.59 WIB** (tidak ada commit fitur baru ke `main` setelah batas ini).

---

## 3. Pertanyaan Wajib Uji Penguasaan Teknis (Bekal Q&A Final 25%)

- **AI Agent Lead (Muhammad Rafif Imtiyaz):** Mengapa larik `tools` wajib dikirim ulang di setiap turn `previous_interaction_id`, dan kenapa `background: true` / polling dilarang pada Free Tier?
- **Backend Lead (Ahmad Wildan Ahsani):** Mengapa PDF tidak disimpan di Firebase Cloud Storage (error 402/403 pada Spark Plan sejak Feb 2026), dan bagaimana `writeBatch()` menjaga Reset Data Demo tetap atomik?
- **Frontend Lead (Muhammad Adrisyah):** Mengapa komponen Recharts & generasi `jsPDF` butuh `'use client'`, serta kapan tepatnya tombol unduh PDF baru boleh aktif?
- **Product, UX, QA & Deliverables Lead (Jatayu Taji Aryaduta):** Mengapa Lapis 1 dipisahkan dari Lapis 2/3 di SAPA UMKM, apa beda efek PMK 37/2025 bagi WP OP vs CV/PT, dan bagaimana mencegah *double-count* PPh 22 (`+Rp97.945`)?

---

## 4. Log Bedah Kode 20 Menit (Rutin Hari Genap — 21.00 WIB)

> **Format Sesi:** Setiap anggota menjelaskan lisan tanpa membaca layar AI mengenai fungsi berkas di branch masing-masing, aliran data masuk-keluar, respons saat tombol **Tolak** diklik, serta respons saat Gemini mengembalikan error **`429`**.

| Jadwal | Fokus Uji Lisan & Pemeriksaan | Poin Kunci yang Wajib Dikuasai | Uji Klik "Tolak" & Error `429` | Status & Tindak Lanjut |
| :--- | :--- | :--- | :--- | :--- |
| **20 Des 2026** *(catch-up 30 mnt)* | Fondasi repo & 5 kontrak `.md` (`PRD`, `SCHEMA`, `CONTRACTS`, `TOOLS`, `AGENTS`) | Seluruh anggota paham batas *Strict Folder Ownership*; `PRD.md` selaras dengan nama 4 koleksi Firestore (`skus`, `settlement_batches`, `audit_trails`, `agent_actions`) dan 5 *tool* (`fetch_store_and_settlement_data` s.d. `propose_and_apply_rescue_bundle`); `demo-seed.json` bebas *double-count* PPh 22 **`Rp97.945`**. | **Baseline awal:** Kunci desain pencegatan status `"pending"` di kode server (bukan sekadar instruksi prompt). | **Perlu Catatan / Catch-up** — Sinkronkan parameter granular 5 SKU bareng Ahmad Wildan Ahsani & cek penamaan file kontrak di `main`. |
| **22 Des 2026** | Alur Pause HITL, generasi PDF sisi klien & aturan pajak | **Muhammad Rafif Imtiyaz:** alasan larik `tools` dikirim ulang di setiap turn `previous_interaction_id` & larangan `background: true` / polling. **Ahmad Wildan Ahsani:** alasan PDF tidak masuk Firebase Cloud Storage (error 402/403 di Spark Plan sejak Feb 2026). **Muhammad Adrisyah:** alasan Recharts & `jsPDF` butuh `'use client'`. | **Target uji:** Alur 4 *tool* Read/Compute berhenti di *tool* ke-5 (`pending`) sebelum mutasi DB; tombol unduh PDF terkunci sebelum status `EXECUTED`. | **Perlu Catatan** — Pastikan penyesuaian tarif TikTok Shop/Tokopedia per **22 Des 2026** tetap berupa parameter fleksibel di `src/lib/engine/`. |
| **24 Des 2026** *(besok)* | Deploy live Vercel, `maxDuration = 60` & *fallback* `429` | Validasi API route tidak melewati timeout Vercel Hobby (`maxDuration = 60`); nol API key bocor di variabel `NEXT_PUBLIC_`; kesiapan **Smoke Test #1** di mode **Incognito** tanpa login. | **Target wajib lulus:** Klik **Tolak** tidak mengubah koleksi `skus` / `settlement_batches` & tetap menulis `audit_trails` (`REJECTED`). Simulasi `429` otomatis *fallback* ke `gemini-3.5-flash-lite`. | **Terjadwal** — Catat hasil ke `docs/USER_TEST_LOG.md` & cocokkan versi paket `package.json` dengan `docs/AI_AND_LICENSES_LOG.md`. |
| **26 Des 2026** | Fitur **Edit Parameter** & **Reset Data Demo** atomik | **Ahmad Wildan Ahsani:** jelaskan cara kerja `writeBatch()` agar pengembalian `data/demo-seed.json` bersifat atomik (tidak separuh tertulis). **Muhammad Adrisyah:** pastikan pratinjau PDF 9 kolom PMK 37/2025 + kotak meterai Rp10.000 tetap sinkron setelah parameter diubah. | **Target wajib lulus:** Jalankan **Reset Data Demo** 2× beruntun tanpa error & pastikan **Edit Parameter** tetap melewati gerbang `APPROVED` sebelum menulis DB. | **Terjadwal** — Mulai kumpulkan temuan uji dari 3–5 pengguna luar (target 26–28 Des). |
| 28 Des 2026 | Perbaikan UX hasil uji 3–5 pengguna luar | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |
| 30 Des 2026 | Audit akhir keamanan env & angka Rupiah | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |
| 2 Jan 2027 *(Final)* | Gladi Code Freeze & kesiapan demo | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |

### Catatan Hasil Aktual Pasca-Sesi

Salin format ini tiap kali sesi 21.00 WIB selesai:

- **Tanggal & Hadir:** `[Contoh: 24 Des 2026 — Adrisyah, Rafif, Wildan, Jatayu]`
- **Hasil Uji Lisan:** `[1 baris per anggota: bagian mana yang sudah lancar / perlu diulang]`
- **Uji Tolak & `429`:** `[Lulus / Gagal + catatan error singkat bila ada]`
- **Keputusan / Blocker:** `[Tautan PR atau tugas yang harus beres sebelum sesi berikutnya]`
