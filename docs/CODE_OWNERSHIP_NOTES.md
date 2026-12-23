# Code Ownership & Bedah Kode Notes — Netto

> **Kompetisi:** Tech League GDGoC IPB 2026 (Cabang Software Development)
> **Repositori:** `grimmjowson/sokin_lagi_lomba`
> **Pembaruan Terakhir:** 23 Desember 2026
> **Tujuan:** Menjaga *Strict Folder Ownership* antar 4 anggota serta mendokumentasikan kesiapan Q&A penguasaan teknis babak Final (bobot 25%).

---

## 1. Roster Tim & Kepemilikan Folder Eksklusif

| Peran Tim | Nama Lengkap | GitHub | Branch Tetap | Area Kepemilikan Eksklusif |
| :--- | :--- | :--- | :--- | :--- |
| **Ketua Tim** — Frontend Lead | Muhammad Adrisyah | `@username-adrisyah` *(ganti)* | `feat/frontend-ui` | UI/UX, komponen client, grafik Recharts, `jsPDF` client-side, dan pratinjau PDF |
| **Anggota 1** — AI Agent Lead | Muhammad Rafif Imtiyaz | `@username-rafif` *(ganti)* | `feat/agent` | `specs/TOOLS.md`, `AGENTS.md`, orkestrasi Gemini, 5 tool calling & guardrails |
| **Anggota 2** — Backend Lead | Ahmad Wildan Ahsani | `@username-wildan` *(ganti)* | `feat/backend-engine` | `specs/SCHEMA.md`, `specs/CONTRACTS.md`, `src/lib/engine/`, Firestore & `writeBatch()` |
| **Anggota 3** — Product, UX, QA & Deliverables Lead | Jatayu Taji Aryaduta | `@grimmjowson` | `docs/deliverables` | `specs/PRD.md`, `data/demo-seed.json` *(kunci bareng Backend)*, `README.md`, `docs/**` |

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

| Jadwal | Fokus Uji Lisan | Ringkasan Pemahaman & Catatan | Uji Klik "Tolak" & Error `429` | Tindak Lanjut |
| :--- | :--- | :--- | :--- | :--- |
| 20 Des 2026 *(catch-up)* | Fondasi & 5 kontrak `.md` | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |
| 22 Des 2026 | Alur Pause HITL & PDF | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |
| 24 Des 2026 | Deploy Vercel, `maxDuration = 60` & fallback `429` | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |
| 26 Des 2026 | Edit Parameter & Reset Demo | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |
| 28 Des 2026 | Perbaikan UX hasil uji 3–5 pengguna luar | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |
| 30 Des 2026 | Audit akhir keamanan env & angka Rupiah | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |
| 2 Jan 2027 *(Final)* | Gladi Code Freeze & kesiapan demo | `[isi ringkasan]` | `[belum / lulus]` | `[isi]` |
