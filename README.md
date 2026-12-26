# Netto — Audit Margin, Rekonsiliasi Escrow & Kepatuhan Pajak UMKM 2026

> **Tech League GDGoC IPB 2026 — Cabang Software Development**
> Aplikasi web full-stack berbasis **Autonomous AI Agent + Human-in-the-Loop (HITL)** dengan arsitektur **Rp0** untuk membantu seller UMKM marketplace Indonesia (Shopee, Tokopedia, dan TikTok Shop) mengaudit margin bersih per SKU, melacak selisih pencairan escrow, serta memantau kepatuhan **PPh Pasal 22 (PMK 37/2025)** dan **Diskon 50% Biaya Layanan SAPA UMKM (Permen UMKM No. 3/2026)**.

---

## 1. Project Overview

Banyak seller UMKM marketplace di Indonesia tampak ramai pesanan namun merugi secara diam-diam karena gabungan komisi dasar, biaya dinamis, program Promo/Growth Xtra, penalti ongkir retur COD, selisih pencairan escrow, dan potongan otomatis PPh Pasal 22 sebesar 0,5%.

**Netto** menyatukan seluruh audit tersebut ke dalam **satu alur kerja inti**:
- **Kalkulasi deterministik 100% akurat** di `src/lib/engine/` (bebas halusinasi angka LLM).
- **Orkestrasi Agen AI 2-Tier** (`gemini-3.5-flash-lite` + `gemini-4-hydrogen`) dengan **5 Function Calling** dan **auto-fallback 429**.
- **Gerbang Persetujuan Manusia (HITL)** wajib sebelum mutasi database — termasuk opsi **Ubah Parameter Harga**, **Setujui & Terapkan**, atau **Tolak (Zero-Mutation)** yang tercatat permanen di **Riwayat Persetujuan**.

---

## 2. Key Features

- **Mode Demo 1-Klik (*Toko Cantika Lokal*) Tanpa Login:** Terisolasi per sesi menggunakan **Firebase Anonymous Auth** (`sessions/{uid}/...`) agar beberapa juri dapat menguji secara paralel tanpa saling menimpa data, dilengkapi tombol **Reset Data Demo** atomik (`writeBatch`).
- **Onboarding 2 Langkah (100% Lokal di Browser):** Seller dapat memasukkan profil legalitas toko dan mengimpor laporan CSV marketplace atau input SKU manual langsung di browser tanpa unggah ke Cloud Storage.
- **Audit Margin & Rekonsiliasi Escrow Deterministik:** Mendeteksi SKU rugi (`ACC-JPT-01`), SKU margin tipis (`FSH-BLS-02`), take-rate efektif, rugi retur COD, dan total selisih pencairan escrow (`Rp600.000` pada dataset demo).
- **Kepatuhan PPh 22 & PDF 9 Kolom Lampiran PMK 37/2025:** Memantau akumulasi omzet YTD terhadap batas bebas pajak Rp500 Juta (khusus WP Orang Pribadi), melacak bukti pungut tambahan bersaldo negatif akibat retur COD (`-Rp28.405` / 85 paket retur), dan mencetak **PDF A4 resmi 9 kolom 100% di sisi browser via `jsPDF`**.
- **Cek Kelayakan Diskon 50% Lapis 1 SAPA UMKM:** Memvalidasi 4 syarat wajib (NIB aktif Mikro/Kecil, 100% Produk Dalam Negeri, bukan kategori pengecualian, rekam jejak bersih) dengan pemisahan tegas antara **Lapis 1** (komisi dasar) vs **Lapis 2/3** (promo, iklan, afiliasi, logistik).
- **Human-in-the-Loop (HITL) Pause & Resume + Audit Trail:** Agen otomatis berhenti di tool ke-5 (`propose_and_apply_rescue_bundle`), menyimpan status `pending`, dan hanya mengeksekusi mutasi + membuka unduhan PDF setelah disetujui manusia.

---

## 3. Tech Stack

| Lapisan | Teknologi | Versi (`package.json`) | Lisensi |
| :--- | :--- | :--- | :--- |
| **Framework Web** | Next.js (App Router + Turbopack) | `16.5.3` | MIT |
| **UI Runtime** | React & React DOM | `19.3.1` | MIT |
| **Styling & UI** | Tailwind CSS v4, shadcn, `@base-ui/react`, `lucide-react`, `sonner`, `next-themes` | `4.3.3` / `4.24.1` / `1.10.0` | MIT / ISC |
| **AI Agent SDK** | Google GenAI SDK (`@google/genai` Interactions API) — `gemini-4-hydrogen` + `gemini-3.5-flash-lite` | `^3.11.1` | Apache-2.0 |
| **Database & Auth** | Firebase Spark Plan (Cloud Firestore + Firebase Auth, **tanpa Cloud Storage**) | `firebase ^13.5.1` / `firebase-admin ^14.7.0` | Apache-2.0 |
| **Visualisasi & PDF** | Recharts v3 (`'use client'`), `jsPDF` (100% client-side A4) | `^3.11.3` / `^4.2.1` | MIT |
| **Validasi & Hosting** | Zod `^4.6.7`, TypeScript `^5`, Vercel Hobby Plan (`maxDuration = 60`) | — | MIT |

---

## 4. System Prerequisites

- **Node.js** `22.x` (disarankan LTS 22 sesuai field `engines` pada `package.json`)
- **npm** `10+`
- Akun **Google AI Studio** untuk `GEMINI_API_KEY` (Free Tier)
- Proyek **Firebase Spark Plan (Rp0)** dengan **Cloud Firestore** dan **Firebase Authentication** (Anonymous & opsional Email/Google) aktif — **jangan aktifkan Firebase Cloud Storage**

---

## 5. Environment Variables

Salin `.env.example` menjadi `.env.local` dan isi sesuai kredensial proyek Anda. **Jangan pernah** menambahkan awalan `NEXT_PUBLIC_` pada kredensial server (`GEMINI_API_KEY` dan Firebase Admin).

| Variabel | Scope | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `GEMINI_API_KEY` | Server-only | Ya* | Kunci API Google AI Studio untuk orkestrasi Agen AI |
| `USE_MAIN_MODEL_FOR_PHASE2` | Server-only | Opsional | `"true"` memakai `gemini-4-hydrogen` (fallback otomatis ke `gemini-3.5-flash-lite` saat 429/5xx); `"false"` memakai `flash-lite` untuk hemat kuota dev |
| `FIREBASE_PROJECT_ID` | Server-only | Ya* | Project ID Firebase untuk Firebase Admin SDK |
| `FIREBASE_CLIENT_EMAIL` | Server-only | Ya* | Service account email Firebase Admin SDK |
| `FIREBASE_PRIVATE_KEY` | Server-only | Ya* | Private key service account (format `\n` escaped) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Client | Opsional | Web API key Firebase untuk Anonymous Auth / Login |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Client | Opsional | Auth domain Firebase (`<project>.firebaseapp.com`) |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Client | Opsional | Project ID Firebase client |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Client | Opsional | App ID Firebase client |

*\*Catatan: Jika variabel environment belum diisi saat dijalankan lokal, UI tetap dapat dijalankan menggunakan kalkulator deterministik lokal (graceful fallback) tanpa crash.*

---

## 6. Getting Started

```bash
# 1. Clone repositori
git clone https://github.com/grimmjowson/sokin_lagi_lomba.git
cd sokin_lagi_lomba

# 2. Pasang seluruh dependensi
npm install

# 3. Salin template environment variables
cp .env.example .env.local
# Lalu isi GEMINI_API_KEY & kredensial Firebase di .env.local

# 4. Jalankan server pengembangan lokal
npm run dev
```

Buka `http://localhost:3000` di browser.

### Perintah Verifikasi
```bash
npm run typecheck   # Cek tipe TypeScript (tsc --noEmit)
npm run lint        # Cek aturan ESLint
npm run build       # Build produksi Next.js (Turbopack)
```

---

## 7. Usage Example & API Endpoints

### Alur Demo Inti (< 3 Menit)
1. Buka aplikasi dan klik **Coba Demo Gratis** untuk memuat dataset sintetis **Toko Cantika Lokal** (5 SKU TikTok Shop & Shopee).
2. Tinjau kondisi awal di tab **Ringkasan**:
   - Laba bersih bulanan baseline: **Rp8.012.556/bln** (`Rp8,01 Jt`)
   - 1 SKU rugi (`ACC-JPT-01`: `-Rp315.945/bln`), 1 SKU margin tipis (`FSH-BLS-02`: `Rp272.868/bln`)
   - Total selisih escrow: **Rp600.000** (lintas 2 batch settlement)
   - Omzet YTD di bawah Rp500 Jt + saldo negatif retur PPh 22 (`-Rp28.405` / 85 paket retur)
3. Klik **Jalankan Audit Margin & Pajak** → amati 4 langkah *Live Agent Trace* otomatis hingga berhenti di **Gerbang Persetujuan HITL** (status `pending`).
4. Coba tombol **Ubah Harga** atau **Tolak (Nol Perubahan)**, lalu klik **Setujui & Terapkan** → laba proyeksi naik menjadi **Rp12.834.680/bln** (`Rp12,83 Jt`, **+Rp4,82 Jt / +60,2%**), unduh **PDF Surat Pernyataan PMK 37/2025 (A4)**, cek daftar produk SAPA UMKM di tab **Hemat Pajak & Admin**, dan verifikasi catatan waktu di tab **Riwayat**.

### Endpoint API Aktual
- `POST /api/agent/run` — Menjalankan siklus 2-Tier Agen AI (4 tool Read/Compute → jeda HITL pada tool ke-5 `propose_and_apply_rescue_bundle`).
- `POST /api/actions/[id]/decision` — Memproses keputusan `APPROVED` (mutasi atomik `writeBatch()` Firestore + resume agen) atau `REJECTED` (0 mutasi data toko + catat `audit_trails`).
- `POST /api/demo/reset` — Mereset seluruh 6 koleksi Firestore pada sesi `sessions/{uid}/` kembali ke baseline `Toko Cantika Lokal`.

---

## 8. Demo Credentials & Live Preview

- **Mode Demo 1-Klik:** Tidak memerlukan email atau kata sandi. Klik tombol **Coba Demo Gratis** di halaman utama untuk langsung masuk ke dashboard dengan sesi terisolasi otomatis (**Firebase Anonymous Auth**).
- **Reset Data Demo:** Gunakan tombol **Reset Data Demo** di sidebar kiri bawah kapan saja untuk mengembalikan seluruh data sesi ke kondisi awal sebelum pengujian ulang.
- **Data Sintetis:** Seluruh data default (*Toko Cantika Lokal*, NIK `3374010000000001`, dan angka penjualan) 100% sintetis untuk keperluan demonstrasi kompetisi.

---

## 9. License, Team & Acknowledgments

### Tim Pengembang (Tech League GDGoC IPB 2026)
- **Muhammad Adrisyah** (`@grimmjowson`) — Ketua Tim & Frontend/UI/PDF Lead (`feat/frontend-ui`)
- **Muhammad Rafif Imtiyaz** (`@Raincl-oud`) — AI Agent & Prompt Lead (`feat/agent`)
- **Ahmad Wildan Ahsani** (`@Wildaaaannn`) — Backend, DB, Engine & Deploy Lead (`feat/backend-engine`)
- **Jatayu Taji Aryaduta** (`@JatayuTajiA`) — Product, UX, QA & Deliverables Lead (`docs/deliverables`)

### Deklarasi Alat AI & Lisensi
- Proyek ini dikembangkan untuk **Tech League GDGoC IPB 2026** dengan bantuan alat pemrograman berbasis AI yang dideklarasikan secara terbuka pada [docs/AI_AND_LICENSES_LOG.md](docs/AI_AND_LICENSES_LOG.md) dan Surat Pernyataan Orisinalitas.
- Rincian seluruh pustaka open-source beserta lisensi resminya (MIT, Apache-2.0, ISC, SIL OFL 1.1) tercantum lengkap di [docs/AI_AND_LICENSES_LOG.md](docs/AI_AND_LICENSES_LOG.md).
- *Disclaimer:* Netto adalah alat bantu simulasi margin dan pencatatan kepatuhan administratif — bukan nasihat hukum/perpajakan resmi. Cocokkan kembali NIK, tarif kategori, dan bukti pungut dengan Seller Centre & DJP.
