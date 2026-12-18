# Master Blueprint & Guidebook Terpadu: KawalMargin AI — Tech League GDGoC IPB 2026 (Cabang Software Development)

> **Dokumen Konsolidasi Tunggal (Single Source of Truth)**
> Menggabungkan seluruh ketentuan resmi **Guidebook Software Development Tech League GDGoC IPB University 2026** dengan **Panduan Eksekusi & Roadmap Lengkap Aplikasi Web Audit Margin serta Kepatuhan Pajak UMKM 2026 (KawalMargin AI)** untuk Tim 4 Pemula Berbasis *Vibe Coding*.
>
> Seluruh informasi yang saling tumpang tindih telah disatukan, diselaraskan, dan dilengkapi detail teknis, angka simulasi, aturan administratif, hingga skema arsitektur tanpa ada poin yang terlewat.
>
> **Catatan Ruang Lingkup & Fleksibilitas (Baseline Awal):** Rancangan produk, skema database, nama endpoint, pustaka UI/PDF, dan dataset di dokumen ini adalah **gambaran awal (baseline)** dan **dapat berubah** mengikuti keputusan anggota tim non-AI (Backend, Frontend, Product). Pengembangan bagian **AI Agent** berfokus khusus pada lapisan AI (`src/lib/agent/**`, `src/app/api/agent/**`, dan kontrak/tool AI) dengan arsitektur *decoupled* berbasis *adapter/interface*, sehingga tetap fleksibel dan tidak rapuh jika implementasi non-AI berubah.

---

## Daftar Isi

1. [Ringkasan Eksekutif & Profil Kompetisi](#1-ringkasan-eksekutif--profil-kompetisi)
2. [Tiga Risiko Fatal & Mitigasi Pra-Kode](#2-tiga-risiko-fatal--mitigasi-pra-kode)
3. [Audit Merek, Ketersediaan Nama & Kandidat Alternatif](#3-audit-merek-ketersediaan-nama--kandidat-alternatif)
4. [Ketentuan Resmi Peserta, Tim, Pendaftaran & Orisinalitas](#4-ketentuan-resmi-peserta-tim-pendaftaran--orisinalitas)
5. [Optimalisasi Pembagian Peran 4 Pemula (Strict Folder Ownership)](#5-optimalisasi-pembagian-peran-4-pemula-strict-folder-ownership)
6. [Tema Kompetisi & Arsitektur Teknis Terpadu Rp0](#6-tema-kompetisi--arsitektur-teknis-terpadu-rp0)
7. [Cetak Biru Produk: Integrasi Audit Margin, Escrow & Pajak UMKM 2026](#7-cetak-biru-produk-integrasi-audit-margin-escrow--pajak-umkm-2026)
8. [Dataset Demo Sintetis Terpadu: "Toko Cantika Lokal"](#8-dataset-demo-sintetis-terpadu-toko-cantika-lokal)
9. [Skema Cloud Firestore, 5 Tool Calling & Mekanisme State HITL](#9-skema-cloud-firestore-5-tool-calling--mekanisme-state-hitl)
10. [Playbook Vibe Coding: Spec-Driven, MCP & Git Anti-Konflik](#10-playbook-vibe-coding-spec-driven-mcp--git-anti-konflik)
11. [Roadmap Terpadu & Jadwal Kerja Harian (7 Des 2026 – 30 Jan 2027)](#11-roadmap-terpadu--jadwal-kerja-harian-7-des-2026--30-jan-2027)
12. [Checklist Penuh Berkas Preliminary, Proposal, Poster & Video One-Take](#12-checklist-penuh-berkas-preliminary-proposal-poster--video-one-take)
13. [Protokol Menang Tahap Final, Matriks Q&A & Awarding](#13-protokol-menang-tahap-final-matriks-qa--awarding)
14. [Rubrik Penilaian, Pelanggaran/Sanksi, Kondisi Khusus, Prize Pool & FAQ](#14-rubrik-penilaian-pelanggaransanksi-kondisi-khusus-prize-pool--faq)
15. [Tautan Penting, Narahubung & Daftar Pustaka Lengkap (65 Sumber)](#15-tautan-penting-narahubung--daftar-pustaka-lengkap-65-sumber)

---

## 1. Ringkasan Eksekutif & Profil Kompetisi

| Parameter Utama | Keterangan Terpadu |
| :--- | :--- |
| **Kompetisi** | **Tech League 2026** (Edisi Pertama) — **Google Developer Group on Campus (GDGoC) IPB University** |
| **Cabang Lomba** | **Software Development Competition** *(cabang lain: Business Plan, UI/UX)* |
| **Tema Resmi** | *"Agentic Era: Human-AI Collaboration in the Digital Economy"* |
| **Nama Kerja Produk** | **KawalMargin AI** *(pengganti merek lama `MarginGuard AI` yang bentrok)* |
| **Bentuk Produk** | Aplikasi Web Full-Stack (*browser-based*), akses langsung via **Mode Demo 1-Klik** tanpa login rumit |
| **Target Pelanggan Tunggal** | Seller UMKM/UMK Marketplace Indonesia (Shopee & TikTok Shop) skala Mikro/Kecil *(memenuhi syarat rubrik: ketepatan target satu pelanggan utama)* |
| **Komposisi Tim** | **4 Pemula Vibe Coding** berbasis kontrak `.md`, MCP Server, dan GitHub |
| **Anggaran Infrastruktur** | **Rp0** (tanpa kartu kredit: Vercel Hobby + Firebase Spark tanpa Cloud Storage + Google AI Studio Free Tier) |
| **Periode Eksekusi** | **13 Desember 2026 – 6 Januari 2027** (24 hari menuju deadline Preliminary; periode resmi lomba mulai 7 Des 2026) |
| **Code Freeze Mutlak** | **2 Januari 2027 pukul 23.59 WIB** (memberi buffer 4 hari penuh untuk produksi video & dokumen) |
| **Target Unggah Awal (H-1)** | **5 Januari 2027** |
| **Deadline Keras Preliminary** | **6 Januari 2027 pukul 23.59 WIB** (terlambat 1 menit ditolak otomatis sistem) |
| **Tahap Final & Awarding** | Final Online via Zoom (**17 Januari 2027**), Pengumuman Juara (**20 Januari 2027**), Awarding Luring (**30 Januari 2027**) |

### Mengapa Konsep Dilebur Menjadi Satu Alur Kerja Inti?
Alih-alih memecah fokus menjadi dua produk terpisah (aplikasi audit margin vs aplikasi kalkulator pajak), seluruh modul **Kepatuhan Pajak UMKM 2026**—yakni pengecekan batas omzet Rp500 juta & cetak PDF **Surat Pernyataan Omzet resmi Lampiran PMK 37/2025**, pelacakan **koreksi bukti pungut tambahan bersaldo negatif akibat retur**, serta cek kelayakan **diskon 50% biaya layanan SAPA UMKM (Permen UMKM No. 3/2026 & Kepmen UMKM No. 398/2026)**—dilebur langsung ke dalam **satu alur misi audit tunggal**: *"Audit Margin dan Rekonsiliasi Escrow Marketplace 2026"*.

Penggabungan ini memaksimalkan bobot **Identifikasi Masalah & Nilai Solusi (20%)** sekaligus **Implementasi Agen AI & HITL (25% Preliminary / 30% Final)** tanpa memicu *feature creep*, karena seluruh kalkulasi margin, pajak, dan insentif membaca **satu dataset transaksi toko yang sama** serta bermuara pada **satu Gerbang Persetujuan Manusia (*Human-in-the-Loop*)**.

---

## 2. Tiga Risiko Fatal & Mitigasi Pra-Kode

Sebelum menulis baris kode pertama, tim wajib mengantisipasi tiga risiko utama yang paling sering menggugurkan tim *vibe coding* di kompetisi ekosistem Google Developer Indonesia:

1. **Bentrok Nama Merek (`MarginGuard AI`)**:
   - Guidebook Tech League 2026 melarang penggunaan nama merek/lembaga yang tidak berafiliasi serta mewajibkan orisinalitas karya yang jelas.
   - `MarginGuard AI` sudah dipakai luas oleh produk SaaS komersial dan proyek hackathon di luar negeri, sehingga **wajib diganti sebelum registrasi** (disarankan **KawalMargin AI** atau **LabaTuntas AI**).
2. **Kuota Ketat Gemini Free Tier (`gemini-4-hydrogen`)**:
   - Laporan pengembang per November 2026 mengamati kuota Free Tier `gemini-4-hydrogen` per proyek AI Studio berada di kisaran **5 RPM / 20 RPD / 250K TPM**.
   - Pemakaian `background: true` + *polling* (`GET /interactions/{id}`) terkena bug penghitungan kuota yang menghabiskan **20 RPD hanya dalam ~95 detik**.
   - **Mitigasi wajib:** Pisahkan 2 proyek Google AI Studio (**Dev** vs **Prod**), **dilarang** memakai `background: true` dan *polling* latar belakang, gunakan `gemini-3.5-flash-lite` (~15 RPM / 500 RPD gratis) untuk coding harian, dan pasang *auto-fallback* dari `gemini-4-hydrogen` ke `gemini-3.5-flash-lite` saat terjadi galat `429 RESOURCE_EXHAUSTED`.
3. **Bobot 25% Penguasaan Teknis & *Code Ownership* di Babak Final**:
   - Walaupun penggunaan AI diperbolehkan secara resmi (ChatGPT, GitHub Copilot, Claude, Gemini) selama dideklarasikan di **Surat Pernyataan Orisinalitas** dan **Pitch Deck Final**, babak Final memberi bobot **25%** khusus untuk kedalaman pemahaman arsitektur, algoritma, dan *code ownership* seluruh anggota tim yang presentasi.
   - **Mitigasi wajib:** Terapkan **Kepemilikan Folder Eksklusif (*Strict Folder Ownership*)** dan **Protokol Bedah Kode 20 Menit setiap 2 hari sekali** (total **9 sesi** pada hari genap pukul 21.00 WIB sejak 16 Desember 2026 hingga 2 Januari 2027).

---

## 3. Audit Merek, Ketersediaan Nama & Kandidat Alternatif

### Hasil Pemeriksaan Nama yang Ditolak (Bentrok Eksisting per Desember 2026)

| Nama Lama / Lokal | Status Bentrok Terverifikasi |
| :--- | :--- |
| **MarginGuard AI** | **Bentrok Berat:** Dipakai layanan komersial *MarginGuard™ AI Loss Prevention* oleh AIScripto (tarif `US$490–US$1.490/bulan`), 2 proyek hackathon di Devpost (agen audit margin konstruksi & faktur kafe), sistem investigasi pendapatan *MarginGuard AI* (Sergey Kaminov / `kaminovs.com`), bundel *MarginGuard Operations* (McCain & Associates), serta repo GitHub publik `Lightlabs-main/MarginGuard`. |
| **JagaLaba** | **Bentrok Resmi:** Dipakai sebagai marketplace UMKM milik Serikat Usaha Muhammadiyah (`jagalaba.com` & aplikasi Google Play `com.everretail.sumu.jagalaba`). |
| **JagaPajak** | **Bentrok Domain:** Sudah terdaftar sebagai domain aktif (`jagapajak.com` & `jagopajak.com`). |
| **LabaGuard** | **Bentrok Produk:** Digunakan oleh perangkat pemantau inkubator laboratorium (`Labaguard 2`). |
| **LabaShield** | **Bentrok Identitas:** Tercatat digunakan sebagai identitas permainan daring. |

### 5 Kandidat Nama Alternatif Bebas Bentrok

| Kandidat Nama Alternatif | Hasil Cek Bentrok Web (Des 2026) | Kekuatan Positioning (Margin + Pajak UMKM) | Langkah Verifikasi Akhir Tim |
| :--- | :--- | :--- | :--- |
| **KawalMargin AI** *(Rekomendasi #1 / Nama Kerja)* | Tidak ditemukan produk SaaS/repo dominan | Sangat kuat di konteks Indonesia; kata "Kawal" mencerminkan agen AI proaktif beserta kendali manusia (HITL) untuk mengawal margin dan kepatuhan pajak. | Cek ketersediaan subdomain `kawalmargin.vercel.app` & nama repo GitHub. |
| **LabaTuntas AI** *(Rekomendasi #2)* | Tidak ditemukan produk SaaS/repo dominan | Menekankan penyelesaian tuntas dari hulu ke hilir: audit margin, klaim *escrow*, bebas PPh 22, hingga kelayakan SAPA UMKM. | Mudah diingat dewan juri dan kuat pada narasi dampak ekonomi digital. |
| **RekonMargin AI** | Tidak ditemukan produk SaaS/repo dominan | Langsung mengomunikasikan kedalaman teknis (rekonsiliasi *escrow* dan bukti pungut pajak) agar juri tidak mengira ini kalkulator statis. | Cocok jika tim ingin menonjolkan nuansa *fintech* dan akuntansi otomatis. |
| **PagarMargin** | Tidak ditemukan produk SaaS/repo dominan | Metafora "Pagar" sangat pas menggambarkan *Approval Gate* (HITL) yang memagari toko dari kebocoran biaya dan pemotongan pajak berlebih. | Singkat, lokal, dan menonjol secara visual pada Poster 4:5. |
| **SakuMargin** | Tidak ditemukan produk SaaS/repo dominan | Terasa akrab bagi pemilik UMKM mikro *fashion* dan aksesoris tanpa staf akuntansi. | Pastikan konsisten dengan gaya profesional saat paparan arsitektur Final. |

> **Aksi Wajib Hari ke-1 (13 Desember 2026):** Pilih **KawalMargin AI** (atau **LabaTuntas AI**) dan segera kunci nama tersebut di repositori GitHub publik serta subdomain Vercel.

---

## 4. Ketentuan Resmi Peserta, Tim, Pendaftaran & Orisinalitas

### 4.1 Ketentuan Peserta, Tim, dan Mentor
- **Kelayakan Peserta:** Siswa aktif jenjang **SMA/SMK sederajat** atau mahasiswa aktif jenjang **D3, D4, atau S1** yang terdaftar di sekolah atau perguruan tinggi di Indonesia saat registrasi. Seluruh peserta dilombakan dalam **satu kategori** dengan bobot dan standar penilaian yang sama.
- **Komposisi & Keanggotaan:**
  - Tim beranggotakan **2 hingga 4 orang** (tidak boleh mendaftar individu/1 orang).
  - Anggota boleh berasal dari sekolah, perguruan tinggi, program studi, jurusan, dan angkatan yang berbeda—termasuk **tim kolaborasi campuran mahasiswa dan siswa SMA/SMK**.
  - Setiap peserta hanya boleh tergabung dalam **1 tim** dan **1 cabang lomba**.
  - **Susunan anggota dikunci saat registrasi ditutup.** Tidak ada pergantian anggota; bila ada yang mengundurkan diri, tim tetap berjalan dengan anggota tersisa.
- **Ketua Tim:** Satu orang ketua bertindak sebagai perwakilan komunikasi resmi dengan panitia dan pengirim seluruh berkas karya. Informasi dari panitia kepada ketua dianggap telah diterima seluruh anggota.
- **Nama Tim:** Wajib sopan, tidak mengandung kata kasar, unsur SARA, maupun nama merek/lembaga yang tidak berafiliasi.
- **Mentor / Pembimbing:** Tim diperbolehkan didampingi guru, dosen, atau pihak eksternal yang disepakati sebagai mentor (tidak dihitung dalam batas 2–4 anggota tim; identitasnya dilaporkan saat konfirmasi kehadiran Final). Mentor **dilarang menulis kode inti**, mempresentasikan karya, menjawab pertanyaan juri, atau membisikkan jawaban.
- **Ketentuan Pelaksanaan & Diskualifikasi Mundur:**
  - Peserta wajib mengikuti seluruh rangkaian kegiatan; keputusan panitia dan dewan juri bersifat **final dan tidak dapat diganggu gugat**.
  - Peserta yang berhalangan hadir pada Tahap Final wajib mengonfirmasi paling lambat **H-1** sebelum kegiatan.
  - Apabila tim finalis mengundurkan diri, posisinya digantikan oleh **tim cadangan sesuai urutan nilai tertinggi**.
  - Seluruh informasi resmi disampaikan melalui kanal resmi (`gdgocipb.com` & `@gdgoc.ipb`).

### 4.2 Alur, Dokumen, dan Biaya Pendaftaran
- **Kanal Resmi:** Pendaftaran online dilakukan oleh **Ketua Tim** melalui **Dashboard Peserta** (satu tim mendaftar satu kali pada satu bidang lomba).
- **Dokumen Persyaratan:**
  1. Bukti status pelajar/mahasiswa aktif tiap anggota (**Kartu Pelajar / KTM / surat keterangan aktif**).
  2. Bukti mengikuti akun Instagram resmi GDG on Campus IPB University (`@gdgoc.ipb`).
  3. Bukti unggahan **twibbon** di akun Instagram masing-masing anggota dengan menandai `@gdgoc.ipb` (tautan twibbon: `https://ipb.link/twibbon-tech-league`).
- **Biaya Pendaftaran (Non-Refundable):**
  - *Early Bird Registration* (7–9 Desember 2026): `Rp69.000/Tim` *(sudah lewat per 13 Des 2026)*.
  - **Reguler Registration (10 Desember 2026 s.d. 4 Januari 2027):** **`Rp79.000/Tim`**.
  - Pembayaran melalui *payment gateway* di Dashboard Peserta. Biaya pendaftaran **tidak dapat dikembalikan** dalam kondisi apa pun (termasuk pengunduran diri atau diskualifikasi). Tim terverifikasi ditandai berstatus **Diterima** di menu **Status Tim**.

### 4.3 Aturan Pengerjaan, Orisinalitas & Penggunaan AI
- **Hak Kekayaan Intelektual (IP):** Hak cipta tetap milik tim peserta; panitia berhak memublikasikan karya untuk dokumentasi dan promosi non-komersial dengan mencantumkan kredit nama tim beserta anggotanya.
- **Yang Diperbolehkan:**
  1. **Ide/proyek terdahulu** yang **belum pernah memenangkan kompetisi di tingkat mana pun** (termasuk versi pengembangan ulang), dengan syarat mutlak: (a) diadaptasi sesuai tema *"Agentic Era: Human-AI Collaboration in the Digital Economy"*, (b) fitur agen AI (*tool calling*, alur otonomi, HITL) dibangun/dikembangkan secara signifikan selama periode kompetisi (`7 Des 2026 – 6 Jan 2027`), dan (c) **wajib dideklarasikan secara tertulis** pada Proposal Teknis (bagian mana proyek lama dan modul/fitur baru apa untuk Tech League) serta pada **Surat Pernyataan Orisinalitas**.
  2. Library, framework, dan tool *open-source* sesuai lisensinya.
  3. Template/boilerplate generik selama dikustomisasi signifikan dan didokumentasikan.
  4. Aset berlisensi (termasuk berbayar: gambar, ikon, font).
  5. **Alat bantu AI** (ChatGPT, GitHub Copilot, Claude, Gemini, Cursor, Context7 MCP, Firebase MCP) untuk *brainstorming*, dokumentasi, *debugging*, dan *refactoring*—**wajib dideklarasikan jujur pada Surat Pernyataan Orisinalitas & Pitch Deck Final** (isi karya tetap tanggung jawab tim).
  6. **Data publik atau data sintetis/*dummy*** untuk pengujian dan demonstrasi.
- **Yang Dilarang Keras:**
  1. Menyalin kode sumber lain tanpa atribusi/lisensi yang mengizinkan pemakaian ulang.
  2. Membeli, menyewa, atau memesan proyek/kode jadi (Fiverr, Upwork, Fastwork, dll.) atau memakai template siap pakai tanpa kustomisasi signifikan dan integrasi agen AI nyata.
  3. Menyerahkan/menyalin/mengadaptasi sedikit karya, kode, atau proposal milik tim lain.
  4. Mengikutsertakan karya (atau versi pengembangan ulang) yang pernah memenangkan kompetisi tingkat mana pun.
  5. Melibatkan profesional eksternal untuk mengerjakan logika inti, rancangan antarmuka utama, atau arsitektur sistem *(konsultasi singkat, code review, dan pendampingan mentor yang tidak menulis kode inti diperbolehkan)*.
  6. Menggunakan data pribadi nyata atau transaksi nyata orang lain tanpa bukti persetujuan tertulis pemilik data.
  7. Memuat unsur SARA, pornografi, kekerasan, pencemaran nama baik, intimidasi, diskriminasi, atau menyisipkan *malware*/kode berbahaya.

---

## 5. Optimalisasi Pembagian Peran 4 Pemula (*Strict Folder Ownership*)

Mengacu bobot penilaian di mana **60% skor Preliminary** dan **75% skor Final** bertumpu pada agen AI, stabilitas produk, arsitektur, serta *code ownership*, tim yang berisi 4 pemula *vibe coding* tidak boleh memodifikasi berkas secara bebas karena akan memicu konflik *merge* Git dan ketidakcocokan format JSON antar-lapisan.

Solusi optimalnya adalah pola **Kepemilikan Folder Eksklusif (*Strict Folder Ownership*)**: setiap anggota memegang satu peran inti dengan batas folder yang **tidak boleh disentuh anggota lain tanpa Pull Request**, sementara seluruh kontrak JSON dikunci sejak Hari ke-2 pada `specs/CONTRACTS.md`.

### Matriks Pembagian Peran 4 Anggota

| Peran Dioptimalkan | Profil & Fokus Vibe Coding | Kepemilikan Folder Eksklusif di Repo | Tugas Inti Harian (2–3 Jam/Hari) | Titik Serah Terima (*Handoff*) |
| :--- | :--- | :--- | :--- | :--- |
| **1. AI Agent & Prompt Lead** | Pemula *vibe coder* yang paling teliti pada logika alur & pengujian *prompt* | `src/lib/agent/**`<br>`src/app/api/agent/**`<br>`specs/TOOLS.md` | Merancang deklarasi **5 tool calling** di `@google/genai`, menyusun *system instruction* anti-halusinasi, mengatur siklus jeda HITL (`pending -> approved/rejected`), serta mengelola strategi *fallback* `gemini-4-hydrogen` / `gemini-3.5-flash-lite`. | Menyerahkan struktur JSON `AgentRunResponse` dan `ActionProposal` ke Frontend & Backend di `specs/CONTRACTS.md`. |
| **2. Backend, DB, Engine & Deploy Lead** | Pemula *vibe coder* yang nyaman dengan tabel data, rumus, dan konfigurasi *cloud* | `src/lib/engine/**`<br>`src/lib/firebase/**`<br>`src/app/api/demo/**`<br>`src/app/api/actions/**`<br>`specs/SCHEMA.md`<br>`specs/CONTRACTS.md` | Membangun mesin hitung TypeScript deterministik (tarif 2026, PPh 22, saldo negatif retur, SAPA UMKM), menyiapkan Firebase Spark Plan (Firestore & Auth **tanpa** Cloud Storage), membangun endpoint `POST /api/actions/[id]/decision` & `POST /api/demo/reset`, serta mengelola deploy & `.env` di Vercel. | Menyediakan fungsi mesin hitung siap panggil (`computeStoreAudit`, `simulateRescue`, `checkTaxAndSapa`) bagi AI Agent Lead serta *live URL* Vercel bagi tim. |
| **3. Frontend, UI & PDF Lead** | Pemula *vibe coder* yang peka tampilan & sabar merapikan antarmuka browser | `src/app/(dashboard)/**`<br>`src/components/**`<br>`src/lib/pdf/**` | Menerjemahkan *wireframe* ke Next.js + Tailwind CSS, membangun grafik Recharts (`'use client'`), panel *Live Agent Trace*, **Kartu Persetujuan HITL** (Setujui / Edit / Tolak), modul cetak **PDF Surat Pernyataan Omzet PMK 37/2025** berbasis `jsPDF` di browser, serta tombol **Mode Demo 1-Klik** dan **Reset Data Demo**. | Mengonsumsi API sesuai `specs/CONTRACTS.md` dan menyerahkan **3–6 screenshot** aplikasi berjalan untuk Proposal & Poster. |
| **4. Product, UX, QA & Deliverables Lead (Ketua Tim)** | Non-koding / pemula yang kuat di riset data, desain, QA awam, & penulisan | `specs/PRD.md`<br>`data/demo-seed.json`<br>`README.md`<br>`docs/**` | Mengurus registrasi Reguler (`Rp79.000`), KTM, follow & twibbon `@gdgoc.ipb`; mewawancarai **3 seller UMKM lokal** (validasi lapangan); merancang *wireframe* 3 layar inti; menyusun dataset sintetis **Toko Cantika Lokal**; memimpin *smoke test* harian; mengawal Proposal 10 hal, Poster 4:5 + QR, Video Demo *One-Take*, & Surat Orisinalitas. | Mengunci *wireframe* & `demo-seed.json` pada **Hari ke-3** agar 3 *vibe coder* bekerja paralel tanpa saling tunggu. |

### Penyesuaian Arsitektural Terpenting: Cetak PDF 100% di Browser (`jsPDF`)
Fungsi cetak PDF dipindahkan sepenuhnya ke **Frontend Lead** memakai `jsPDF`. Karena **Firebase Cloud Storage tidak dapat diaktifkan pada Spark Plan gratis sejak 3 Februari 2026** (mengembalikan galat `402/403`), membuat PDF 100% di sisi klien membebaskan backend dari file biner, menjaga bundle Vercel tetap ringan, dan membuat unduhan PDF resmi 9 kolom PMK 37/2025 bekerja instan di browser.

---

## 6. Tema Kompetisi & Arsitektur Teknis Terpadu Rp0

### 6.1 Pemenuhan 4 Kriteria Teknis Wajib Tema Software Development
Guidebook menetapkan bahwa aplikasi wajib memenuhi keempat kriteria agen AI berikut (bukan sekadar *chatbot* atau platform *no-code* penuh seperti Bubble/FlutterFlow—platform *no-code* hanya boleh untuk elemen antarmuka pendukung, bukan keseluruhan arsitektur, dan wajib diuraikan di Rancangan Teknis Proposal tanpa mengurangi bobot penilaian kualitas teknis):

1. **Beyond Text Generation (Bukan Sekadar Model/Chatbot Respons Teks):** Tidak ada *prompt-response wrapper* pasif; memicu audit langsung menjalankan kalkulasi mesin TypeScript deterministik, analisis *escrow*, dan generasi dokumen PDF hukum resmi.
2. **Tool Calling / Action Execution:** Agen AI berinteraksi terprogram melalui **5 Function Declarations** di `@google/genai` (mengambil dokumen Firestore, menjalankan auditor margin & *escrow*, mengevaluasi regulasi pajak & SAPA UMKM, mensimulasikan skenario penyelamatan, dan mengusulkan mutasi DB).
3. **Reasoning & Task Decomposition:** Agen memecah instruksi tingkat tinggi (*"Jalankan Audit Margin, Escrow & Kepatuhan Pajak"*) menjadi sub-tugas berurutan dan adaptif lintas 4 alat *Read/Compute* sebelum merumuskan proposal intervensi terpadu.
4. **Human-in-the-Loop (HITL):** Gerbang persetujuan eksplisit menghentikan eksekusi permanen saat model memanggil alat ke-5 (`propose_and_apply_rescue_bundle`), menyimpan status `pending`, dan hanya mengeksekusi mutasi Firestore + membuka unduhan PDF setelah pengguna menekan **Setujui & Eksekusi** (atau membatalkan bersih jika menekan **Tolak**).

### 6.2 Diagram Arsitektur Teknis Terpadu Rp0

```mermaid
flowchart TD
    subgraph Browser["Lapisan Browser Pengguna (Next.js App Router)"]
        UI1["Dashboard & Grafik Recharts"]
        UI2["Kartu Persetujuan HITL"]
        UI3["Cetak PDF jsPDF (Lokal)"]
    end

    subgraph HITL["Gerbang Kendali Manusia (HITL): Status Pending -> Setujui atau Tolak"]
        Gate["Approval Gate & Parameter Editor"]
    end

    subgraph Vercel["Vercel Hobby Serverless (Fluid Compute)"]
        Ork["API Orkestrator Agen (/api/agent/run)"]
        Engine["Mesin Hitung Deterministik (src/lib/engine/)"]
        Reset["Endpoint Reset Demo (/api/demo/reset)"]
        Decision["Endpoint Keputusan (/api/actions/[id]/decision)"]
    end

    subgraph Gemini["Google Gemini Interactions API"]
        G1["gemini-4-hydrogen (Utama)"]
        G2["gemini-3.5-flash-lite (Cadangan 429)"]
    end

    subgraph Firebase["Firebase Spark Plan (Tanpa Cloud Storage)"]
        FS["Cloud Firestore (SKU, Escrow, Pajak, Action, Audit Log)"]
        FA["Firebase Auth (Mode Demo 1-Klik)"]
    end

    UI1 -->|"1. Perintah Audit"| Ork
    Ork <-->|"2. Tool Calling"| Gemini
    Ork --> Engine
    Ork -->|"3. Jeda Rencana Aksi (Pending)"| Gate
    Gate --> UI2
    UI2 -->|"4. Otorisasi Manusia (Setujui / Tolak)"| Gate
    Gate -->|"Keputusan"| Decision
    Gate -->|"Status Executed -> Unduh PMK 37/2025"| UI3
    Decision -->|"5. Eksekusi Mutasi batch & Audit Log"| FS
    Reset -->|"Reset Data Seed"| FS
    UI1 <-->|"Demo Auth"| FA
```

### 6.3 Tumpukan Teknologi, Kuota Gratis (Des 2026), Jebakan Produksi & Mitigasi Wajib

| Lapisan Sistem | Teknologi & Versi Acuan | Batas Kuota Gratis (Rp0) per Des 2026 | Jebakan Teknis Kritis & Mitigasi Wajib |
| :--- | :--- | :--- | :--- |
| **Otak Agen AI** | **Google GenAI SDK** (`@google/genai >= v2.32.0 / v3.6.x`) via **Interactions API** (`ai.interactions.create`) | `gemini-4-hydrogen` gratis di Free Tier (input, output, *implicit caching* Rp0; jendela konteks **1.048.576 token**) | **Jebakan #1 (Kuota Ketat Free Tier):** Angka pasti ditampilkan per proyek di halaman *rate-limit* AI Studio; laporan forum Google AI (Nov 2026) mengamati Free Tier `gemini-4-hydrogen` berada di kisaran **5 RPM / 20 RPD / 250K TPM** per proyek—pemakaian `background: true` + *polling* menghabiskan **20 RPD dalam ~95 detik**.<br>**Mitigasi:** **Jangan pakai `background: true`**. Pakai `gemini-3.5-flash-lite` (~15 RPM / 500 RPD gratis) untuk coding harian, pisahkan **2 proyek AI Studio (Dev vs Prod)**, pasang *auto-fallback* saat menerima galat `429`. **Hindari** `gemini-4-argon` (dihentikan efektif 15 Des 2026) dan `gemini-2.5-flash` (*deprecated*). |
| **Database & Auth** | **Firebase Spark Plan** (Cloud Firestore + Firebase Auth) | **50.000 reads/hari**, **20.000 writes/hari**, **1 GiB storage**, **50.000 MAU Auth** tanpa kartu kredit | **Jebakan #2 (Cloud Storage Error 402/403):** Sejak **3 Februari 2026**, Firebase Cloud Storage mewajibkan paket berbayar Blaze dan melempar galat `402/403` pada Spark Plan.<br>**Mitigasi:** **Jangan pernah mengaktifkan Cloud Storage**. Simpan seluruh data dalam dokumen JSON Firestore, lakukan parsing CSV secara *in-memory*, dan render PDF langsung di browser memakai `jsPDF`. |
| **Web Full-Stack & Hosting** | **Next.js (App Router)** + TypeScript + Tailwind CSS di **Vercel Hobby Plan** | Gratis; dukungan *Fluid Compute* menyediakan `maxDuration` hingga **300 detik (5 menit)** termasuk *streaming* | **Jebakan #3 (Konfigurasi Durasi & Env Vars):** Deklarasikan `export const maxDuration = 60;` di route handler `/api/agent/**` agar siklus multi-tool tidak terpotong. Simpan `GEMINI_API_KEY` dan kredensial server Firebase **hanya** pada environment variables server (tanpa awalan `NEXT_PUBLIC_`). |
| **Visualisasi & PDF Klien** | **Recharts** + **jsPDF** | 100% sisi klien tanpa biaya server | **Jebakan #4 (Next.js App Router & React 19):** Setiap komponen Recharts wajib memakai direktif `'use client'` di baris pertama (atau dimuat via `next/dynamic` dengan `ssr: false`). Karena `ResponsiveContainer` dapat memicu isu kompatibilitas di React 19, uji sejak Minggu 1 dan gunakan kontainer bertinggi eksplisit atau prop responsif terverifikasi. |

### 6.4 Dua Aturan Operasional Wajib Google GenAI SDK (`@google/genai`)
1. **Kirim Ulang Larik `tools` di Setiap *Turn*:** Deklarasi `tools` **tidak disimpan** oleh server di antara panggilan sesi Interactions API; setiap permintaan lanjutan yang mengirim `function_result` bersama `previous_interaction_id` **wajib mengirim ulang larik `tools` yang identik** agar model tidak kehilangan akses ke fungsi lainnya.
2. **Hindari Format XML/YAML/JSON Sebelum *Tool Call*:** Saat memakai cadangan `gemini-3.5-flash-lite`, hindari menginstruksikan model mencetak teks berformat XML, YAML, atau JSON tepat sebelum memanggil fungsi karena pola tersebut memicu galat `MALFORMED_FUNCTION_CALL`.

---

## 7. Cetak Biru Produk: Integrasi Audit Margin, Escrow & Pajak UMKM 2026

Seluruh fitur dieksekusi dalam satu tombol misi: **"Jalankan Audit Margin, Escrow & Kepatuhan Pajak"**. Agar terbebas dari halusinasi LLM pada angka Rupiah dan aturan hukum, seluruh rumus dikunci secara deterministik dalam TypeScript di `src/lib/engine/` berdasarkan **tiga regulasi Indonesia 2025–2026 yang terverifikasi**:

### Regulasi #1: PPh Pasal 22 Marketplace 0,5% & Surat Pernyataan Omzet (PMK 37/2025 & Siaran Pers DJP SP-23/2026)
- **Berlaku:** Mulai **1 Oktober 2026**, empat marketplace pemungut yang ditunjuk DJP (**Shopee, Tokopedia, Lazada, Blibli**) memungut PPh Pasal 22 sebesar **0,5% dari peredaran bruto di luar PPN dan PPnBM** (pada Shopee: `DPP PPh 22 = Subtotal Pesanan - Penyesuaian Penjual`; total pungutan nasional dilaporkan Ortax mencapai Rp254,66 miliar hingga akhir November 2026).
- **Syarat Pengecualian (Bebas Pungutan):** Berlaku **hanya** bagi **Wajib Pajak Orang Pribadi (WP OP)** yang berjualan menggunakan KTP/NIK dengan peredaran bruto kumulatif **sampai dengan Rp500.000.000** pada tahun pajak berjalan. Penjual berbadan usaha (**CV/PT**) tetap dipotong 0,5% tanpa batas bebas Rp500 juta.
- **Aturan Administratif:** Tanpa mengunggah **Surat Pernyataan Omzet (Lampiran PMK 37/2025 huruf A)**, marketplace tetap memotong 0,5% secara *default*. Satu surat pernyataan berlaku lintas marketplace sampai akhir tahun kalender, wajib diperbarui dengan keterangan `"melebihi"` paling lambat akhir bulan saat omzet melewati Rp500 juta, dan wajib diajukan ulang sebelum 1 Januari tahun pajak berikutnya.
- **Keluaran Modul `jsPDF` Browser (< 10 MB) — 9 Kolom Resmi Lampiran PMK 37/2025 dengan Redaksi Persis:**

```text
SURAT PERNYATAAN

Saya yang bertanda tangan di bawah ini:
Nama             : [Kolom 1 - Nama Lengkap sesuai KTP & Rekening Bank]
NPWP atau NIK    : [Kolom 2 - 16 Digit NIK/NPWP aktif Coretax DJP]
Alamat           : [Kolom 3 - Alamat lengkap sesuai KTP/profil pajak]

Bertindak selaku:
[X] Wajib Pajak      [ ] Wakil atau Kuasa dari Wajib Pajak

(Isi bagian bawah ini hanya jika diwakilkan kuasa resmi):
Nama Wajib Pajak   : [Kolom 4 - Kosongkan / "-" jika tanda tangan sendiri]
NPWP/NIK/NITKU     : [Kolom 5 - Kosongkan / "-" jika sendiri; NITKU 22 digit jika cabang/kuasa]
Alamat Wajib Pajak : [Kolom 6 - Kosongkan / "-" jika tanda tangan sendiri]

Dengan ini menyatakan bahwa Wajib Pajak tersebut di atas memperoleh peredaran bruto
atas penghasilan dari usaha [Kolom 7 - "sampai dengan" atau "melebihi"] Rp500.000.000,00
(lima ratus juta rupiah).

Saya bersedia menerima akibat hukum apabila di kemudian hari Surat Pernyataan ini
terbukti tidak benar sesuai ketentuan perpajakan.

                                      [Kolom 8 - Kota & Tanggal Penandatanganan]

                                      +--------------------------------------------+
                                      | Kotak Panduan Tempel Meterai Rp10.000 /    |
                                      | e-Meterai Peruri                           |
                                      | & Tanda Tangan menyentuh meterai           |
                                      +--------------------------------------------+

                                      [Kolom 9 - Nama Terang Penandatangan]
```

- **Panduan Unggah di UI Pasca-Unduh:**
  - **Shopee Seller Centre:** `Toko -> Profil Toko -> Data Diri -> Unggah Surat Pernyataan Omzet` (validasi `~1x24 jam`).
  - **Tokopedia / TikTok Shop Seller Center:** `Finance/Keuangan -> Tax Exemption -> Surat Pernyataan Omzet`.

### Regulasi #2: Pelacakan Koreksi Bukti Pungut Tambahan Bersaldo Negatif Akibat Retur
- **Aturan DJP:** Kelebihan pemungutan PPh Pasal 22 akibat transaksi retur atau pembatalan **tidak dikembalikan melalui restitusi tunai**.
- **Mekanisme Koreksi:** Marketplace menerbitkan dokumen yang dipersamakan dengan **bukti pemungutan tambahan bersaldo negatif**, yang otomatis mengurangi setoran PPh Pasal 22 masa pajak berikutnya *(ilustrasi Ortax: kewajiban Rp90.000 dikurangi saldo negatif retur Rp20.000 menghasilkan setoran Rp70.000)*.
- **Peran di KawalMargin AI:** Melacak otomatis nominal PPh 22 atas pesanan retur COD per SKU sebagai catatan rekonsiliasi kredit pajak.

### Regulasi #3: Cek Kelayakan Diskon 50% Biaya Layanan SAPA UMKM (Permen UMKM No. 3/2026 & Kepmen UMKM No. 398/2026)
- **Dasar Hukum & Masa Berlaku:** Berlaku sejak **25 Oktober 2026 tanpa batas waktu** berdasarkan **Permen UMKM No. 3/2026** (diundangkan 17 Juni 2026, BNRI 2026 No. 396) dan **Kepmen UMKM No. 398/2026** bagi **Usaha Mikro dan Kecil (UMK)** sesuai PP No. 7/2021:
  - **Mikro:** modal maksimal Rp1 miliar atau penjualan tahunan maksimal Rp2 miliar.
  - **Kecil:** modal > Rp1–5 miliar atau penjualan tahunan > Rp2–15 miliar.
- **Empat Syarat Mutlak yang Divalidasi Mesin:**
  1. Memiliki **NIB aktif** skala Mikro/Kecil.
  2. Menjual **100% Produk Dalam Negeri (PDN)** tanpa mencampur satu pun SKU impor di akun toko.
  3. **Bukan produk pengecualian** (pangan olahan siap saji dan produk elektronik buatan industri besar dalam negeri).
  4. Rekam jejak transaksi bersih dan siap mendaftar di portal `sapa.umkm.go.id`.
- **Pemisahan Tegas Lapis Biaya (Konservatif & Tahan Uji Juri):**
  - **Lapis 1 (Diskon minimal 50%):** Biaya admin, komisi dasar, dan aplikasi dasar toko. *(Simulasi hanya memangkas Lapis 1 dasar, tidak memangkas komisi dinamis agar mudah dipertanggungjawabkan ke juri).*
  - **Lapis 2 & 3 (Tetap 100%):** Biaya iklan, Growth Xtra, Promo XTRA, Gratis Ongkir XTRA, biaya pemrosesan pesanan Rp1.250, *pre-order* 3%, afiliasi, dan layanan logistik.
- **Jadwal Verifikasi Resmi di UI:** Ajukan di SAPA UMKM **sebelum Kamis malam** (marketplace menarik data tiap **Jumat**), diikuti verifikasi platform maksimal **10 hari kalender**, dan aktivasi diskon paling lambat **5 hari** setelah kedua tahap lolos.

---

## 8. Dataset Demo Sintetis Terpadu: "Toko Cantika Lokal"

Mematuhi larangan Guidebook atas pemakaian data pribadi nyata, seluruh aplikasi diuji dengan satu dataset sintetis koheren: **Toko Cantika Lokal** (`WP Orang Pribadi`, skala `Usaha Mikro` ber-NIB, `100% produk fashion & aksesoris lokal`, omzet kumulatif Jan–Nov 2026 `Rp342.500.000`, belum unggah Surat Pernyataan PMK 37/2025, belum terdaftar SAPA UMKM).

### 8.1 Kartu KPI Utama & Progresi Intervensi Agen AI (Desember 2026)

| Metrik KPI Utama | Nilai Baseline (Des 2026) | Nilai Pasca-Intervensi Optimal | Detail Matematis Terverifikasi |
| :--- | :--- | :--- | :--- |
| **Omzet YTD 2026** | `Rp398.959.000` (`Rp398,96 Jt`) | `Rp398.959.000` (`Rp398,96 Jt`) | Jan–Nov `Rp342.500.000` + Des `Rp56.459.000`. Menyisakan ruang **`Rp101.041.000`** (`Rp101,04 Jt`) di bawah batas bebas PPh 22 Rp500 Jt. |
| **Laba Bersih Bulanan** | **`Rp9.030.777`** (`Rp9,03 Jt`) | **`Rp14.298.542`** (`Rp14,30 Jt`) | Kenaikan total **`+Rp5.267.765/bulan` (`+58,3%`)** (1 SKU Rugi & 1 SKU Kritis terselamatkan). |
| **Progresi Tahap 1** *(Bundling, Repricing & Bebas PPh 22)* | `Rp9,03 Jt` | **`Rp11,85 Jt`** | Kenaikan **`+Rp2,82 Jt` (`+31,2%` vs Baseline)**. Penghematan PMK 37/2025 = **`Rp282.295/bulan`**. |
| **Progresi Tahap 2** *(+ Aktivasi Diskon 50% Lapis 1 SAPA UMKM)* | `Rp11,85 Jt` | **`Rp14,30 Jt`** | Tambahan **`+Rp2.446.257/bulan`** (`+Rp2,45 Jt` pasca-ubah SKU; atau `Rp2.426.878/bulan` pada kondisi baseline). |
| **Dana & Kredit Tertahan** *(di luar laba rutin)* | **`Rp628.405`** | Klaim & Rekonsiliasi Aktif | Terdiri atas **Selisih Escrow `Rp600.000`** (`ACC-JPT-01` `Rp285.000` + `FSH-BTK-03` `Rp315.000`) + **Saldo Negatif Retur PPh 22 `Rp28.405`** (`-28405` atas **85 paket retur Desember**). |

### 8.2 Rincian 5 SKU Baseline vs Pasca-Intervensi

| Kode SKU | Kanal Marketplace | Laba Bersih Baseline (Des 2026) | *Take-Rate* Efektif | Status | Intervensi & Hasil Terverifikasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`ACC-JPT-01`** *(Jepit Rambut Rp25.000, 280 pesanan)* | TikTok Shop · *Selisih Escrow* | **`-Rp189.438/bln`** | **`37,95%`** | **Rugi (*Bleeding*)** | Akibat biaya tetap + denda retur COD Rp10.000 pulang-pergi. Diubah menjadi **Bundle 2-Pack Rp49.000** tanpa Growth Xtra + bebas PPh 22 -> berbalik untung **`+Rp605.235/bln`**. + Klaim Escrow **`Rp285.000`**. |
| **`FSH-BLS-02`** *(Blouse Rp99.000)* | TikTok Shop | **`Rp531.340/bln`** | **`29,23%`** | **Kritis** *(Margin `3,95%`)* | **Repricing ke Rp115.000** (dengan asumsi penurunan volume konservatif `-10%`) -> pulih menjadi **`Rp2.373.825/bln`**. |
| **`ACC-TTB-04`** | Shopee | **`Rp1,37 Jt`** | `23,03%` | Sehat | Terhindar potongan PPh 22 & mendapat potongan 50% Lapis 1 SAPA UMKM. |
| **`FSH-BTK-03`** | Shopee · *Selisih Escrow* | **`Rp3,43 Jt`** | `18,08%` | Sehat | Klaim selisih pencairan Escrow **`Rp315.000`** (`DRAFTED` pasca-HITL). |
| **`FSH-RYN-05`** | Shopee | **`Rp3,89 Jt`** | `13,84%` | Sehat | Terhindar potongan PPh 22 & mendapat potongan 50% Lapis 1 SAPA UMKM. |

---

## 9. Skema Cloud Firestore, 5 Tool Calling & Mekanisme State HITL

### 9.1 Skema 6 Koleksi Cloud Firestore (Hemat Kuota Spark Plan)
Didesain datar dan ringkas agar jauh di bawah batas 50.000 reads & 20.000 writes/hari:

| Nama Koleksi | Document ID | Field Utama & Tipe Data | Peran dalam Alur MVP |
| :--- | :--- | :--- | :--- |
| **`store_profile`** | `demo-cantika` | `storeName`, `ownerName`, `nikNpwp16`, `address`, `city`, `taxpayerType` (`"OP" \| "BADAN"`), `hasNib`, `businessScale` (`"MIKRO" \| "KECIL" \| "MENENGAH"`), `allProductsLocal`, `hasExcludedCategory`, `sapaUmkmStatus`, `pph22ExemptSubmitted`, `ytdRevenueJanNov` (`342500000`) | Sumber profil identitas & legalitas untuk evaluasi batas Rp500 juta PMK 37/2025, cek syarat SAPA UMKM, dan pengisian otomatis PDF Surat Pernyataan. |
| **`skus`** | `ACC-JPT-01`, `FSH-BLS-02`, `FSH-BTK-03`, `ACC-TTB-04`, `FSH-RYN-05` *(5 dokumen)* | `sku`, `name`, `category`, `origin` (`"local"`), `channel` (`"TikTok Shop" \| "Shopee"`), `price`, `hpp`, `packaging`, `monthlyOrders`, `returnRate`, `platformCommPct`, `dynamicCommPct`, `orderProcFee`, `logisticsFee`, `promoXtraPct`, `affiliatePct`, `pph22Pct`, `returnShipPenalty`, `damagedReturnRatio`, `isBundled`, `promoActive` | Katalog produk dan struktur biaya 2026 yang dibaca agen untuk audit margin serta dimutasi **hanya pasca-persetujuan HITL**. |
| **`settlement_batches`** | `BATCH-DEC-2026-TT`, `BATCH-DEC-2026-SP` | `batchId`, `channel`, `period`, `skuBreakdowns[]` (`sku`, `expectedPayout`, `actualPayout`, `discrepancyAmount`, `discrepancyReason`), `totalDiscrepancy`, `claimStatus` (`"OPEN" \| "DRAFTED"`) | Data rekonsiliasi *escrow* untuk mengidentifikasi selisih pencairan `Rp600.000` dan menerbitkan draf tiket klaim sengketa. |
| **`tax_compliance_ledger`** | `DEC-2026-TAX` | `period`, `gmvSuccessMonthly`, `ytdTotalRevenue`, `remainingThreshold500M`, `pph22DeductedMonthly`, `negativeCreditNoteTotal` (`-28405`), `returnCreditItems[]` (`sku`, `returnedOrders`, `creditAmount`), `suratPernyataanStatus` (`"NOT_SUBMITTED" \| "READY_TO_DOWNLOAD"`), `sapaEligibility` (`eligible`, `estimatedMonthlySaving`, `nextFridayCutoff`) | Buku pembantu kepatuhan pajak yang menyimpan status batas Rp500 juta, pelacakan saldo negatif PPh 22 retur, dan kelayakan SAPA UMKM. |
| **`agent_actions`** | `ACT-{timestamp}` | `actionId`, `interactionId` *(ID Gemini Interactions API)*, `callId` *(ID step `function_call`)*, `status` (`"pending" \| "approved" \| "rejected" \| "executed"`), `proposedChanges` *(JSON before/after SKU, klaim escrow, parameter 9 kolom PMK 37/2025, & draf SKU SAPA UMKM)*, `userEditedParams`, `createdAt`, `decidedAt` | Inti mekanisme **HITL pause-and-resume** di lingkungan *serverless stateless* agar jeda persetujuan tidak hilang antar-request HTTP. |
| **`audit_trails`** | `LOG-{timestamp}` | `logId`, `actionId`, `decision` (`"APPROVED" \| "REJECTED"`), `actor`, `summary`, `profitDeltaProjected`, `timestamp` | Rekaman transparansi keputusan manusia-AI yang langsung tampil di UI tab *Audit Trail*. |

### 9.2 Definisi 5 Tool Calling Agen AI (*Function Declarations*)

| Nama Tool | Hak Akses | Parameter Input Utama | Aksi Nyata & Keluaran Terstruktur |
| :--- | :--- | :--- | :--- |
| `fetch_store_and_settlement_data` | **Read** (Otomatis) | `storeId: string`, `period: string` | Mengambil `store_profile`, `skus`, dan `settlement_batches` dari Firestore lalu mengembalikan ringkasan JSON teragregasi untuk menghemat token konteks. |
| `run_margin_and_escrow_audit` | **Compute** (Otomatis) | `storeId: string`, `marginThresholdPct: number` | Menjalankan kalkulator TypeScript deterministik untuk menghitung *take-rate*, rugi hangus retur COD, laba bersih bulanan tiap SKU, daftar *bleeding/critical* SKU, dan total selisih *escrow* (`Rp600.000`). |
| `evaluate_tax_and_sapa_compliance` | **Compute** (Otomatis) | `storeId: string` | Mengevaluasi 3 aturan sekaligus: (1) status WP OP terhadap batas omzet Rp500 juta PMK 37/2025 & potensi hemat PPh 22 (`Rp282.295/bln`); (2) total bukti pungut tambahan bersaldo negatif retur (`-Rp28.405`); serta (3) cek 4 syarat kelayakan diskon 50% Lapis 1 SAPA UMKM (`Rp2.426.878/bln` baseline) + jadwal tarik data Jumat terdekat. |
| `simulate_margin_rescue_scenarios` | **Compute** (Otomatis) | `skuIds: string[]`, `includeTaxExempt: boolean`, `includeSapaDiscount: boolean` | Menjalankan simulasi deterministik (Bundle 2-Pack Rp49.000 `ACC-JPT-01`, *repricing* Rp115.000 volume `-10%` `FSH-BLS-02`, jeda Growth Xtra, plus efek bebas PPh 22 & SAPA UMKM) guna menghasilkan perbandingan *Before vs After* yang eksak. |
| `propose_and_apply_rescue_bundle` | **HITL-Locked Write** (*BERHENTI DI GERBANG MANUSIA*) | `skuUpdates[]`, `escrowClaimBatchIds[]`, `generatePmk37Pdf: boolean`, `prepareSapaChecklist: boolean`, `executiveSummary: string` | **Saat Gemini memanggil fungsi ini, server TIDAK mengeksekusi mutasi Firestore.** Server mencegat `function_call`, menyimpan proposal ke `agent_actions` dengan `status: "pending"`, lalu mengembalikan *Approval Card* ke UI. Mutasi database & pembukaan unduhan PDF `jsPDF` hanya berjalan setelah tombol **Setujui & Eksekusi** ditekan. |

### 9.3 Alur State HITL (`pending -> approved/rejected -> executed`) & Reset Demo 1-Klik
1. **Tahap Pause (`POST /api/agent/run`):**
   - Backend memanggil `ai.interactions.create({ model, input, tools })` (dengan `export const maxDuration = 60;`).
   - Selama model mengembalikan `function_call` untuk 4 alat *Read/Compute*, backend langsung mengeksekusi di server, mencatat ke `traceSteps`, dan mengirim `function_result` bersama `previous_interaction_id` serta **larik `tools` lengkap**.
   - Begitu model memanggil alat ke-5 (`propose_and_apply_rescue_bundle`), loop berhenti, dokumen ditulis ke `agent_actions` berstatus `"pending"` (`interactionId`, `callId`, `proposedChanges`), dan respons `{ status: "awaiting_approval", actionId, traceSteps, proposal }` dikirim ke browser.
2. **Tahap Resume (`POST /api/actions/[actionId]/decision`):**
   - Pada Kartu Persetujuan HITL, pengguna melihat perbandingan *Before vs After* (perubahan harga/bundling SKU, klaim *escrow* Rp600.000, pratinjau 9 kolom Surat Pernyataan PMK 37/2025 + catatan saldo negatif retur Rp28.405, paket SKU SAPA UMKM) dan dapat menyunting parameter via form Edit sebelum memutuskan.
   - **Jika klik Tolak:** Server mengubah `agent_actions` menjadi `"rejected"`, menulis `audit_trails`, lalu mengirim `function_result: { approved: false }` ke `ai.interactions.create()` (dengan `previous_interaction_id` & `tools`) tanpa menyentuh `skus` atau `settlement_batches`.
   - **Jika klik Setujui & Eksekusi:** Server mengubah status menjadi `"approved"`, menjalankan `writeBatch()` ke Firestore (update `skus`, ubah `claimStatus: "DRAFTED"` pada `settlement_batches`, ubah `suratPernyataanStatus: "READY_TO_DOWNLOAD"` pada `tax_compliance_ledger`), menulis `audit_trails`, mengunci status akhir menjadi `"executed"`, lalu mengaktifkan tombol unduh PDF `jsPDF` dan salin daftar SKU SAPA UMKM di browser.
3. **Endpoint Reset Data Demo 1-Klik (`POST /api/demo/reset`):**
   - Tombol di bilah navigasi atas (**"Reset Data Demo"**) menjalankan transaksi `writeBatch()` Firestore untuk mengosongkan `agent_actions` & `audit_trails` serta menulis ulang `store_profile`, `skus`, `settlement_batches`, dan `tax_compliance_ledger` dari berkas statis `data/demo-seed.json` agar uji coba juri maupun latihan Final selalu dimulai dari kondisi bersih baseline `Rp9,03 juta`.

---

## 10. Playbook Vibe Coding: Spec-Driven, MCP & Git Anti-Konflik

Mengacu studi ESEM 2026 atas 88.052 *pull request* (Taskade), berkas spesifikasi saja tidak menekan bug tanpa verifikasi aktif terhadap kriteria penerimaan (*acceptance criteria*). Tim menjalankan disiplin **Spec-Contract-Verify**.

### 10.1 Struktur 5 File Kontrak Markdown (`.md`) di Akar Repositori (Siap 14–16 Des 2026)
1. **`AGENTS.md`:** Konstitusi lintas-IDE (dibaca otomatis oleh Cursor, Claude Code, Codex, Antigravity): larangan Firebase Cloud Storage, kewajiban `@google/genai` Interactions API dengan `gemini-4-hydrogen` / `gemini-3.5-flash-lite` (bukan model *deprecated*), kewajiban rumus Rupiah di `src/lib/engine/`, kewajiban `'use client'` pada Recharts dan `jsPDF`, serta daftar ID pustaka Context7 yang di-pin sesuai versi terpasang.
2. **`specs/PRD.md`:** Mengunci ruang lingkup 1 alur kerja inti MVP (Audit Margin + Escrow + PMK 37/2025 + Retur PPh 22 + SAPA UMKM) plus daftar tegas **"Out of Scope"** (tanpa integrasi OAuth ke Seller Center asli & tanpa chatbot bebas di luar misi audit) untuk memblokir *feature creep*.
3. **`specs/SCHEMA.md`:** Definisi persis 6 koleksi Firestore, tipe TypeScript, dan skema `data/demo-seed.json`.
4. **`specs/CONTRACTS.md`:** Bentuk *request/response* JSON baku untuk 4 endpoint API (`POST /api/agent/run`, `POST /api/actions/[id]/decision`, `GET /api/dashboard`, `POST /api/demo/reset`) agar Frontend dapat membangun UI memakai *mock JSON* sejak Minggu 1.
5. **`specs/TOOLS.md`:** Skema JSON 5 *Function Declarations*, pemisahan Read/Compute vs HITL Gate, dan *acceptance criteria* eksak (contoh: *Given* `ACC-JPT-01` baseline, *When* `run_margin_and_escrow_audit` dieksekusi, *Then* laba bulanan wajib tepat `-189438` dan selisih escrow `285000`).

### 10.2 Konfigurasi 3 Server MCP Wajib (+ 1 Opsional QA)
Tambahkan ke `.cursor/mcp.json` (atau pengaturan MCP pada VS Code / Claude Code):

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    },
    "firebase": {
      "command": "npx",
      "args": ["-y", "firebase-tools@latest", "mcp"]
    },
    "github": {
      "url": "https://api.githubcopilot.com/mcp/"
    }
  }
}
```
*(Catatan: server remote GitHub MCP memakai otorisasi OAuth lewat UI klien atau `claude mcp add -s user -t http github https://api.githubcopilot.com/mcp/`).*

| Server MCP | Anggota yang Mengaktifkan | Manfaat Langsung |
| :--- | :--- | :--- |
| **Context7 MCP** (`@upstash/context7-mcp`) | AI Agent Lead, Backend Lead, Frontend Lead | Mengambil dokumentasi aktual sesuai versi terpasang (Next.js, React 19, Tailwind, `@google/genai`, Recharts, `jsPDF`) agar AI tidak mengarang method lama. |
| **Official Firebase MCP** (`firebase-tools@latest mcp`) | Backend, DB & Deploy Lead | Memeriksa koleksi Cloud Firestore, mengecek Security Rules, dan mengelola pengguna Firebase Auth langsung dari editor. |
| **Official GitHub MCP** (`github-mcp-server`) | Ketua/Product Lead, Backend Lead, Frontend Lead | Peninjauan *Pull Request*, pencarian kode lintas cabang, dan rangkuman perubahan untuk sesi bedah kode. |
| **Playwright / Chrome DevTools MCP** *(Opsional)* | Frontend Lead & QA Lead | Melihat hasil render browser lokal dan menguji klik tombol Setujui/Tolak pada resolusi desktop otomatis. |

### 10.3 Strategi Git Anti-Konflik (3 Aturan Wajib Pasca-15 Des 2026)
1. **4 Cabang Tetap & Larangan Push ke `main`:** `feat/agent`, `feat/backend-engine`, `feat/frontend-ui`, dan `docs/deliverables`. Anggota hanya mengedit folder miliknya.
2. **Sinkronisasi Wajib Tiap Malam (20.00 WIB):** Sebelum ngoding: `git checkout main && git pull origin main`, lalu pindah ke cabang masing-masing dan `git merge main`. Perubahan di `specs/CONTRACTS.md` wajib di-*merge* ke `main` lebih dulu sebelum dipakai peran lain.
3. **Gerbang `npm run build` Sebelum PR:** Hanya boleh ajukan PR ke `main` setelah `npm run build` lulus tanpa error TypeScript di laptop pembuat. Minimal 1 anggota lain meninjau singkat sebelum **Squash and Merge**.

### 10.4 Empat Protokol Disiplin Harian (*Code Ownership* & Orisinalitas)
1. **Formula Prompt 3-Bagian (Konteks – Batas Folder – Verifikasi):**
   - *(1) Konteks:* `"Baca AGENTS.md, specs/CONTRACTS.md, dan specs/SCHEMA.md."`
   - *(2) Tugas Tunggal Berbatas Folder:* `"Buat hanya file src/lib/pdf/generatePmk37Pdf.ts memakai jsPDF—cek dokumentasi via Context7—yang menghasilkan PDF 9 kolom Lampiran PMK 37/2025 dari tipe StoreProfile."`
   - *(3) Verifikasi:* `"Jangan menyentuh file di luar src/lib/pdf/. Setelah selesai, jelaskan cara kerja fungsi ini dalam 5 kalimat Bahasa Indonesia sederhana."`
2. **Protokol Debugging 3-Langkah:** Salin pesan error lengkap + *stack trace* -> minta AI jelaskan akar masalah dalam 3 poin ringkas -> izinkan edit minimal hanya pada berkas sumber penyebab galat (cegah AI menulis ulang banyak berkas).
3. **Protokol Bedah Kode 20 Menit Tiap 2 Hari (Hari Genap, 21.00 WIB):** Pada **16, 18, 20, 22, 24, 26, 28, 30 Des & 2 Jan** (9 sesi), setiap anggota memaparkan lisan *tanpa membaca layar AI* berkas yang dibuat, aliran data masuk-keluar, respons saat tombol `"Tolak"` ditekan, dan respons saat Gemini error `429`. Rekan lain bertanya 1 pertanyaan ala juri, dan Product Lead merangkum ke `docs/CODE_OWNERSHIP_NOTES.md`.
4. **Log Harian AI & Lisensi (`docs/AI_AND_LICENSES_LOG.md`):** Setiap memakai alat AI atau menambah paket npm, langsung catat alat/paket, peran penggunaannya, dan lisensi resmi yang diverifikasi langsung dari `LICENSE` / `package.json`.

---

## 11. Roadmap Terpadu & Jadwal Kerja Harian (7 Des 2026 – 30 Jan 2027)

### 11.1 Aturan Waktu & Pengumpulan Resmi Guidebook
- Seluruh waktu mengacu pada **Waktu Indonesia Barat (WIB, UTC+7)**.
- Penanda waktu resmi adalah **server Dashboard Peserta** (Email/WhatsApp tidak menggantikan unggahan dashboard).
- **Keterlambatan 1 menit = ditolak sistem otomatis** (tidak ada toleransi manual kecuali gangguan teknis Dashboard Peserta yang diakui panitia).

### 11.2 Ringkasan 5 Fase Eksekusi Pra-Submisi (24 Hari: 13 Des 2026 – 6 Jan 2027)

| Fase | Rentang & Durasi | Fokus Utama & Bedah Kode 20m |
| :--- | :--- | :--- |
| **Fase 1** | **13–16 Des** (4 Hari) | Registrasi Reguler, Nama Final, 5 Kontrak `.md`, Setup Cloud/MCP & Validasi 3 UMKM *(Bedah Kode #1: 16 Des)* |
| **Fase 2** | **17–22 Des** (6 Hari) | Mesin Hitung Deterministik, 5 Tool Calling, Gerbang HITL & PDF PMK 37 *(Bedah Kode #2–#4: 18, 20, 22 Des)* |
| **Fase 3** | **23–28 Des** (6 Hari) | Integrasi End-to-End, Deploy Vercel, Endpoint Reset Demo & Uji 3–5 User Luar *(Bedah Kode #5–#7: 24, 26, 28 Des)* |
| **Fase 4** | **29 Des–2 Jan** (5 Hari) | Polishing UI/PDF, Error Handling `429`, Audit Code Ownership & **CODE FREEZE MUTLAK (2 Jan 23.59 WIB)** *(Bedah Kode #8–#9: 30 Des & 2 Jan)* |
| **Fase 5** | **3–6 Jan** (4 Hari) | Produksi Video *One-Take*, Finalisasi 6 Berkas Preliminary, **Target Unggah Awal (5 Jan)**, Audit Incognito (**6 Jan**) |

### 11.3 Jadwal Kerja Harian Terperinci (2–3 Jam/Hari + Sync 20.00 WIB)

| Tanggal & Fase | AI Agent Lead | Backend, DB & Deploy Lead | Frontend & PDF Lead | Product, UX, QA & Deliverables Lead | Milestone Target Akhir |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **13–14 Des**<br>*(Fondasi & Daftar)* | Buat 2 proyek Google AI Studio (**Dev** & **Prod**); uji `ai.interactions.create()` sederhana pada `gemini-4-hydrogen` & `gemini-3.5-flash-lite`. | Buat repo GitHub publik; init Next.js App Router + Tailwind + TS; setup Firebase Spark (Firestore + Auth saja; **skip Cloud Storage**). | Pasang MCP (Context7 + GitHub); siapkan kerangka layout dashboard responsif & warna/tipografi Tailwind. | Kunci nama merek unik; tuntaskan Registrasi Reguler (`Rp79rb`, KTM, follow & twibbon `@gdgoc.ipb`); tulis `specs/PRD.md` & `data/demo-seed.json`. | Tim terdaftar resmi; repo publik siap; Firebase & AI Studio aktif. |
| **15–16 Des**<br>*(Kontrak & Validasi)* | Tulis `AGENTS.md` & `specs/TOOLS.md` (5 Function Declarations); uji 1 tool calling lokal dgn JSON tiruan. | Tulis `specs/SCHEMA.md` & `specs/CONTRACTS.md`; bangun skrip seed *Toko Cantika Lokal* ke Firestore + `POST /api/demo/reset`. | Terima wireframe 3 layar inti; bangun kerangka Dashboard + tabel SKU + tombol Mode Demo 1-Klik pakai *mock JSON*. | Wawancara singkat **3 seller UMKM lokal** (Shopee/TikTok) soal potongan 2026 & PPh 22 sebagai bukti Bab 1; selesaikan wireframe 3 layar inti. | Kelima file kontrak `.md` terkunci; data wawancara 3 UMKM terkumpul; **Bedah Kode #1 (16 Des)**. |
| **17–19 Des**<br>*(Mesin Hitung & UI)* | Integrasikan 4 tool *Read/Compute* pada `POST /api/agent/run`; pastikan larik `tools` selalu dikirim ulang tiap turn. | Bangun `src/lib/engine/`: kalkulator margin & retur COD 2026, audit *escrow*, cek batas Rp500 Jt & saldo negatif PPh 22, cek 4 syarat SAPA UMKM Lapis 1 vs 2/3. | Bangun grafik Recharts (`'use client'`) laba SKU & *take-rate*, plus kartu KPI omzet YTD `Rp398,96 Jt` vs batas `Rp500 Jt`. | Tulis draf Bab 1 & Bab 2 Proposal; verifikasi output mesin hitung terhadap angka eksak *Toko Cantika Lokal*. | Mesin hitung lulus uji 100% eksak; grafik stabil; **Bedah Kode #2 (18 Des)**. |
| **20–22 Des**<br>*(Gerbang HITL & PDF)* | Bangun logika **Pause Gate** pada alat ke-5 (`propose_and_apply_rescue_bundle`): cegat aksi kritis & tulis `pending` ke `agent_actions`. | Bangun `POST /api/actions/[id]/decision` untuk jalur `approved` -> batch Firestore -> `executed` dan jalur `rejected` (nol perubahan DB) + `audit_trails`. | Bangun Panel *Live Agent Trace*, Kartu Persetujuan HITL (*Before/After* + Edit + Setujui/Tolak), & generator `jsPDF` Surat Pernyataan 9 kolom PMK 37/2025. | Tulis draf Bab 3 (Rancangan Teknis) + diagram arsitektur & daftar tool; perbarui `docs/AI_AND_LICENSES_LOG.md`. | Alur lokal *end-to-end* (Audit -> Pause HITL -> Setujui/Tolak -> Mutasi & Unduh PDF) utuh; **Bedah Kode #3 (20 Des) & #4 (22 Des)**. |
| **23–25 Des**<br>*(Integrasi & Deploy)* | Pasang penanganan galat `429 RESOURCE_EXHAUSTED` (*retry backoff* + fallback `gemini-3.5-flash-lite`) serta validasi JSON output agen. | Hubungkan seluruh API ke Firestore riil; deploy perdana ke Vercel Hobby; setel `maxDuration = 60` dan uji env vars produksi. | Sambungkan seluruh `fetch()` ke API asli; tambah panduan unggah Shopee/Tokopedia, pengingat Jumat SAPA UMKM, & tab *Audit Trail*. | Jalankan *smoke test* penuh pada URL Vercel (cek mode Incognito tanpa login); selesaikan draf Bab 4, 5, dan 6 Proposal. | URL Live Vercel aktif dengan Mode Demo 1-Klik & Reset Demo berfungsi; **Bedah Kode #5 (24 Des)**. |
| **26–28 Des**<br>*(Uji Luar & Poster)* | Rapikan *edge case* prompt (misal user menyunting harga di form Edit sebelum menyetujui). | Uji stres `POST /api/demo/reset` & pemakaian read/write Firestore; periksa Security Rules dasar agar koleksi demo aman. | Implementasikan perbaikan UI/UX dari umpan balik pengguna luar; pastikan tata letak tajam di `720p/1080p` untuk perekaman video. | Minta **3–5 pengguna luar** mencoba *live URL* dan catat minimal **3 perbaikan nyata**; mulai desain Poster 4:5 (min `1080×1350 px`) + QR Code. | 3 perbaikan uji pengguna selesai; draf Poster 4:5 & Proposal 10 hal rampung; **Bedah Kode #6 (26 Des) & #7 (28 Des)**. |
| **29 Des–2 Jan**<br>*(Polishing & Freeze)* | Pasang API Key **Produksi** (proyek AI Studio khusus demo); uji 5 kali beruntun jalur Setujui & Tolak tanpa error. | Bersihkan kode tak terpakai, pastikan `npm run build` bebas error, pilih **3 potongan kode inti** (maks 10 baris/blok) untuk lampiran Proposal. | Poles *loading state*, *empty state*, dan ketajaman keluaran PDF `jsPDF` (NIK 16 digit & kotak meterai Rp10.000 terbaca jelas); ambil **3–6 tangkapan layar utama**. | Audit kesesuaian rubrik Preliminary; lengkapi 9 bagian wajib `README.md`; pimpin Bedah Kode Final (**2 Jan**) sebelum pembekuan. | **2 JANUARI 23.59 WIB: CODE FREEZE MUTLAK.** Aplikasi & repo publik 100% beku siap direkam. |
| **3–4 Jan**<br>*(Video & Berkas)* | Verifikasi akurasi penjelasan teknis agen AI di narasi/teks Video Demo dan Bab 3 Proposal. | Uji pindai QR Code Poster & akses repo publik di HP berbeda (Incognito); cek format potongan kode lampiran (`Courier New 10 pt`, maks 10 baris). | Rekam **Video Demonstrasi One-Take** (target `2 menit 40 detik`, min `720p`, tanpa potong error) pada versi live yang sudah beku. | Finalisasi Proposal PDF (`<=10 hal` isi, margin 4-3-3-3, spasi 1,5, cover resmi, dapus IEEE `<=1 hal`, lampiran `<=5 hal`), Poster PNG/JPG, & Surat Orisinalitas (ttd elektronik + deklarasi AI). | Seluruh 6 berkas Preliminary tuntas & teraudit; pastikan registrasi tim selesai sebelum Reguler tutup **4 Jan**. |
| **5–6 Jan**<br>*(Unggah Awal & Buffer)* | Pastikan kuota RPD kunci API produksi segar dan belum terpakai. | Cek ulang URL Vercel, endpoint Reset Demo, dan status publik repo di peramban lain. | Unggah Video Demo ke YouTube *Unlisted* (atau Google Drive publik) & cek pemutaran `720p` dari perangkat berbeda. | **5 JANUARI: UNGGAH SEMUA 6 BERKAS** ke Dashboard Peserta sesuai penamaan resmi. **6 JANUARI:** Audit ulang Incognito sebelum kunci otomatis `23.59 WIB`. | Submisi terkonfirmasi aman **24 jam sebelum tenggat keras**. |

### 11.4 Jadwal Pasca-Submisi Menuju Final dan Awarding (7 – 30 Januari 2027)
> **Aturan Pembekuan Karya:** Sejak **6 Jan 2027 pukul 23.59 WIB**, kode sumber, arsitektur, dan fitur inti **dikunci total**. Panitia **mengizinkan perawatan non-koding**: *restart server*, *redeploy* pada commit identik, perpanjangan hosting, pengisian/penggantian API key, reset/penambahan akun demo berdata *dummy*, serta perekaman video cadangan dari versi beku.

| Tanggal | Tahap Resmi Tech League 2026 | Tindakan Wajib Tim |
| :--- | :--- | :--- |
| **7–10 Jan 2027** | Seleksi Tahap Preliminary | Dilarang mendorong commit baru ke `main`. Cek URL Vercel harian agar siap saat juri melakukan *smoke test*. |
| **11 Jan 2027** | Pengumuman 5 Finalis & Awal Voting Juara Favorit | Jika lolos, ketua tim **wajib konfirmasi kehadiran maks 11 Jan pukul 23.59 WIB** (dan laporkan identitas mentor bila ada). Mulai kampanye voting poster di `@gdgoc.ipb`. |
| **12 Jan 2027** | Technical Meeting Finalis via Zoom | Catat nomor urut presentasi dan tata tertib ruang *breakout*. |
| **12–16 Jan 2027** | Penyusunan Pitch Deck & Gladi Bersih Final | Unggah **Pitch Deck (PDF/PPTX) maks 16 Jan pukul 23.59 WIB**. Lakukan min 3× gladi bersih (10m paparan + 10m Q&A), simpan **video cadangan versi beku** di 2 laptop. |
| **17 Jan 2027** | Presentasi & Live Demo Final via Zoom | Eksekusi **10 menit presentasi + live demo sinkron (*screen share*)** dilanjutkan **10 menit Q&A** dewan juri. |
| **19 Jan 2027 (23.59 WIB)** | Batas Akhir Voting Juara Favorit & Ketersediaan Tautan | Batas minimum wajib URL aplikasi berjalan, video demo, dan QR Code poster tetap aktif **tanpa login**. |
| **20 Jan & 30 Jan 2027** | Pengumuman Juara (`20 Jan`) & Awarding Luring (`30 Jan`) | Jika juara, **minimal 1 perwakilan tim wajib hadir langsung** pada Awarding luring (transportasi/akomodasi ditanggung peserta; **ketidakhadiran menghanguskan hadiah**). Pertahankan URL aktif untuk ekshibisi seremonial. |

---

## 12. Checklist Penuh Berkas Preliminary, Proposal, Poster & Video One-Take

### 12.1 Checklist 6 Berkas Wajib + Data Identitas Dashboard
> **Peringatan Nol Nilai (`Tidak Dinilai`):** Karya otomatis **tidak dinilai** apabila salah satu berkas wajib tidak diunggah, file rusak/*permission denied*, repositori privat, tautan meminta login tanpa akun demo, atau Surat Orisinalitas tidak memakai template resmi / tanpa tanda tangan. Salah penamaan berkas dikenai **-5 poin** jika tidak diperbaiki sebelum deadline.

| # | Berkas Wajib | Format & Penamaan Resmi | Kriteria Mutlak Lolos Penilaian |
| :--- | :--- | :--- | :--- |
| **1** | **Proposal Teknis** | PDF, maks **10 MB**<br>`SoftDev_[NamaTim]_[NamaKetuaTim]_Proposal.pdf`<br>*(contoh: `SoftDev_LogicLabs_Cetta Ananta Maulana_Proposal.pdf`)* | • **Sampul resmi (*unified cover*)** Tech League memuat 10 elemen wajib (lihat 12.2) **tanpa abstrak/ringkasan**.<br>• Bahasa Indonesia, A4, margin **Kiri 4 cm, Atas 3 cm, Kanan 3 cm, Bawah 3 cm**, spasi **1,5**, font konsisten *readable*.<br>• **Maks 10 halaman isi** dalam **6 bab berurutan wajib** *(kelebihan halaman tidak dinilai; bab hilang = tidak lengkap)*.<br>• **Daftar Pustaka maks 1 hal** (di luar batas isi; format konsisten, disarankan IEEE).<br>• **Lampiran maks 5 hal** (di luar batas isi & dapus; **tanpa narasi/analisis!**) wajib memuat **3–6 tangkapan layar utama** (ket. 1 baris/gambar) + potongan kode maks **10 baris/blok**, monospace **Courier New 10 pt**. |
| **2** | **Poster Karya** | JPG/PNG (maks **5 MB**)<br>`SoftDev_[NamaTim]_[NamaKetuaTim]_Poster.png` (atau `.jpg`) | • Orientasi **vertikal (potret) rasio 4:5**, resolusi min **`1080 × 1350 piksel`**.<br>• Memuat identitas tim, judul karya, ringkasan fitur/arsitektur, visual UI, dan **QR Code aktif** menuju tautan preview **tanpa login** (video demo, repo, atau situs aplikasi).<br>• Diuji pindai di min **2 ponsel berbeda**; tautan aktif minimal s.d. **19 Jan 2027 pukul 23.59 WIB**. |
| **3** | **Surat Pernyataan Orisinalitas** | PDF<br>`SoftDev_[NamaTim]_[NamaKetuaTim]_Orisinalitas.pdf` | • Menggunakan **template resmi panitia**.<br>• Ditandatangani secara elektronik oleh **ketua tim** disertai nama lengkap, NIM/NISN, dan tanggal penandatangan.<br>• Wajib mendeklarasikan jujur seluruh alat bantu AI (dan proyek terdahulu bila ada); kelalaian deklarasi = **Pelanggaran Berat (Diskualifikasi)**. |
| **4** | **Tautan Repositori Kode** | URL pada kolom Dashboard Peserta | • Berstatus **Publik** (GitHub/GitLab). Bebas kebocoran API key/rahasia (gunakan `.env.example`).<br>• Memuat **`README.md` dengan 9 bagian wajib:** (1) `project header`, (2) `key features`, (3) `tech stack`, (4) `system prerequisites`, (5) `environment variables`, (6) `getting started`, (7) `usage example`, (8) `demo credentials`, (9) `license & acknowledgments`. |
| **5** | **Tautan Aplikasi Berjalan** | URL aktif Vercel pada kolom Dashboard Peserta | • Dapat diakses langsung tanpa hambatan login lewat tombol **Mode Demo 1-Klik** + tombol **Reset Data Demo**.<br>• Wajib aktif min s.d. **19 Jan 2027** (disarankan s.d. **30 Jan 2027**). *(Diterima juga GitHub Release APK/.ipa/installer jika mobile/desktop)*. |
| **6** | **Video Demonstrasi** | URL **YouTube Unlisted** atau **Google Drive** (*Anyone with the link can view*) | • Durasi mutlak **90 detik s.d. 3 menit** (di luar rentang = **-5 poin**; lewat 3:00 tidak dinilai), min **720p**.<br>• Wajib **one-take continuous screen recording** tanpa potongan yang menyembunyikan error/percobaan ulang. Narasi suara opsional (bisa teks layar).<br>• Versi aplikasi **identik** dengan deployment & repo, memakai data sintetis (*Toko Cantika Lokal*), aktif min s.d. **19 Jan 2027**. |
| **7** | **Data Identitas Tim** | Formulir Dashboard Peserta | • Nama tim, nama ketua, nama seluruh anggota, NIM/NISN, program studi/jurusan, dan perguruan tinggi/sekolah tiap anggota. |

### 12.2 Detail Aturan Sampul, 6 Bab Proposal & Lampiran
- **10 Elemen Wajib Sampul (*Unified Cover*):** (1) Template resmi Tech League; (2) Judul Bahasa Indonesia ringkas mencerminkan solusi; (3) Label cabang ditulis persis `"Tech League - Software Development Competition"`; (4) Nama tim; (5) Nama lengkap semua anggota + NIM/NISN; (6) Nama sekolah/perguruan tinggi asal ketua tim; (7) Tahun pengumpulan; (8) Logo kampus/sekolah opsional; (9) Tidak dihitung dalam 10 halaman isi; (10) Dilarang memuat abstrak/ringkasan.
- **6 Bab Berurutan Wajib Proposal:**
  1. **Latar Belakang Masalah:** Masalah nyata di sektor ekonomi digital, pihak/target pengguna terdampak, bukti pendukung (data/fakta wawancara 3 UMKM), serta batasan ruang lingkup masalah.
  2. **Solusi yang Ditawarkan:** Bentuk produk (web), 3–5 fitur utama, keunggulan dibanding solusi eksisting, serta pembagian peran agen AI & HITL.
  3. **Rancangan Teknis:** (1) Diagram arsitektur sistem (frontend, backend, database, agen AI); (2) *User & agent workflow*; (3) Spesifikasi integrasi AI (model/framework, daftar alat eksternal/API yang dipanggil agen); (4) *Tech stack* beserta versi & daftar library/dependency utama *(+ deklarasi proyek terdahulu/no-code bila ada)*.
  4. **Rencana Pengerjaan:** Pembagian peran teknis antar anggota & jadwal pengembangan periode `7 Des 2026 – 6 Jan 2027`.
  5. **Dampak dan Keberlanjutan:** Tolok ukur keberhasilan/manfaat terukur, potensi implementasi nyata, dan *roadmap* pengembangan pasca-kompetisi.
  6. **Kesimpulan dan Saran:** Ringkasan solusi, batasan teknis sistem yang dibangun, dan saran penyempurnaan.
- **Isi Lampiran (Maks 5 Halaman, Tanpa Narasi/Analisis):** 3–6 tangkapan layar utama (caption 1 baris/gambar), potongan kode/pseudocode maks 10 baris/blok (Courier New 10 pt), tangkapan layar dev/sistem pendukung, serta diagram tambahan (ERD, *schema database*, alur kerja, tabel perbandingan) yang tidak muat di isi.

### 12.3 Skrip Rekaman Video Demonstrasi *One-Take* (Target 2 Menit 40 Detik)
1. **`0:00–0:25` (Masuk Mode Demo & Pemetaan Masalah):** Buka URL live Vercel -> klik **"Masuk Mode Demo 1-Klik (Toko Cantika Lokal)"** -> sorot grafik Recharts yang menandai `ACC-JPT-01` rugi (`-Rp189rb/bln`), `FSH-BLS-02` margin kritis (`3,95%`), omzet YTD `Rp398,96 Jt` (belum bebas PPh 22), dan laba baseline `Rp9,03 Jt`.
2. **`0:25–1:15` (Otonomi Agen AI & Tool Calling Nyata):** Klik misi **"Audit Margin, Escrow & Kepatuhan Pajak"** -> tampilkan panel *Live Agent Trace* mengeksekusi 4 tool berurutan (`fetch_store_and_settlement_data` -> `run_margin_and_escrow_audit` -> `evaluate_tax_and_sapa_compliance` -> `simulate_margin_rescue_scenarios`), menemukan selisih *escrow* `Rp600.000`, saldo negatif PPh 22 retur `-Rp28.405`, hak bebas PPh 22, serta kelayakan diskon 50% SAPA UMKM.
3. **`1:15–1:55` (Gerbang Kendali Manusia / HITL):** Agen berhenti otomatis pada status `PENDING — MENUNGGU PERSETUJUAN` -> sorot **Kartu Persetujuan HITL** (*Before vs After*: proyeksi laba naik `Rp9,03 Jt -> Rp14,30 Jt/bln`), tunjukkan opsi **Edit Parameter** serta tombol **"Tolak (Batal Tanpa Perubahan)"**, lalu klik **"Setujui & Eksekusi"**.
4. **`1:55–2:40` (Eksekusi Nyata, PDF PMK 37/2025 & Audit Trail):** Tunjukkan grafik dashboard langsung diperbarui ke kondisi pasca-intervensi, buka tab *Audit Trail* (status `EXECUTED`), klik **"Unduh PDF Surat Pernyataan Omzet PMK 37/2025"** menunjukkan PDF 9 kolom resmi langsung terunduh di browser, dan tutup dengan menampilkan daftar SKU siap unggah SAPA UMKM.

---

## 13. Protokol Menang Tahap Final, Matriks Q&A & Awarding

Pada babak Final via Zoom (**17 Januari 2027**), **75% skor** bertumpu pada aspek teknis & demonstrasi langsung. Terapkan lima protokol berikut pada **12–17 Januari 2027**:

1. **Kelengkapan Wajib Pitch Deck (Deadline 16 Jan 23.59 WIB, PDF/PPTX):** Susun **8–10 slide ringkas** untuk alokasi waktu ketat **3 menit presentasi + 7 menit *live demo*** (total 10 menit). **Slide akhir wajib memuat:** daftar library/dependency utama beserta lisensi resminya (Next.js, React, Tailwind CSS, Recharts, `jsPDF`, `@google/genai`, Firebase SDK — diverifikasi langsung dari `package.json`/`LICENSE`), deklarasi terbuka alat AI, dan penegasan pemakaian data sintetis.
2. **Pengamanan Kuota API Khusus Hari Final:** Karena pengisian/penggantian API key diperbolehkan selama masa pembekuan, pasang kunci API dari proyek AI Studio cadangan yang **100% masih segar pagi itu** (atau pertimbangkan *upgrade* Tier 1 berbayar ringan khusus 17 Jan). Tekan **"Reset Data Demo"** 10 menit sebelum masuk ruang penjurian.
3. **Aturan Pemulihan 60 Detik & Video Cadangan:** Guidebook memberi batas pemulihan maksimal **2 menit** (termasuk pindah ke perangkat cadangan) dengan **timer 10 menit terus berjalan tanpa jeda**. Terapkan aturan internal lebih ketat: jika dalam **60 detik** gangguan belum pulih, presenter langsung memutar video cadangan versi beku yang sudah siap di tab browser. *(Bila video cadangan tidak tersedia, penilaian hanya diambil dari aspek yang sempat tersampaikan).*
4. **Aturan Mentor & Pembagian Bola Q&A (Bobot 25%):** Maksimal 1 mentor hanya boleh membantu perpindahan slide/*screen share* dan **wajib keluar dari *breakout room* saat sesi tanya jawab 10 menit dimulai**. Seluruh 4 anggota membagi kendali jawaban sesuai matriks kepemilikan kode.
5. **SOP Pelaporan Gangguan Portal Submisi:** Jika Dashboard Peserta error saat unggah Preliminary (`5–6 Jan`) atau Pitch Deck (`16 Jan`), laporkan **seketika saat kejadian** via menu **Bantuan** di Dashboard Peserta + hubungi narahubung **Cetta Ananta Maulana (`+6281221939403`)** dengan tangkapan layar bertanda waktu server *(laporan setelah tenggat berlalu tidak diproses)*.

### Matriks Pembagian Jawab Q&A Dewan Juri (10 Menit)

| Topik Pertanyaan Dewan Juri | Penjawab Utama | Poin Kunci Pembuktian *Code Ownership* |
| :--- | :--- | :--- |
| Orkestrasi Gemini *Function Calling*, jeda `previous_interaction_id`, & antisipasi halusinasi/error `429` | **AI Agent Lead** | Pengiriman ulang larik `tools` tiap turn, pencegatan alat ke-5 (`propose_and_apply_rescue_bundle`), serta *fallback* ke `gemini-3.5-flash-lite` tanpa *polling*. |
| Skema 6 koleksi Firestore, transisi `pending -> approved/rejected -> executed`, rumus deterministik, & alasan tanpa Cloud Storage | **Backend, DB & Deploy Lead** | Pemisahan kalkulasi Rupiah di `src/lib/engine/`, batas Blaze Cloud Storage sejak Feb 2026 (`402/403`), dan mekanisme `writeBatch()` di `POST /api/demo/reset`. |
| Visualisasi *Live Agent Trace*, kartu *Approval Gate*, kompatibilitas Recharts (`'use client'`), & cetak PDF `jsPDF` | **Frontend & PDF Lead** | Mengapa PDF 9 kolom PMK 37/2025 dirender 100% di browser tanpa storage dan bagaimana form Edit memperbarui payload HITL. |
| Validasi lapangan 3 seller UMKM, dasar hukum PMK 37/2025 & Permen UMKM 3/2026, serta *roadmap* keberlanjutan | **Product, UX & Deliverables Lead** | Temuan wawancara 3 seller, pembedaan Lapis 1 vs Lapis 2/3 SAPA UMKM, saldo negatif PPh 22 retur, dan batas wajar data riset. |

---

## 14. Rubrik Penilaian, Pelanggaran/Sanksi, Kondisi Khusus, Prize Pool & FAQ

### 14.1 Kriteria Penilaian Resmi (100% Preliminary & 100% Final)

#### Tahap Preliminary (Evaluasi 6 Berkas + Live Deployment)
| Kriteria | Bobot | Indikator Penilaian Resmi |
| :--- | :---: | :--- |
| **Implementasi Agen AI & Kolaborasi Manusia** | **25%** | Kemampuan *tool calling/action execution*, otonomi eksekusi tugas, serta batasan kendali manusia yang jelas dan teruji melalui video demonstrasi & pengujian mandiri di tautan deployment. |
| **Fungsionalitas & Kualitas Teknis Produk** | **20%** | Kestabilan aplikasi; pembuktian alur kerja *end-to-end* pada video; kualitas repositori kode (README, struktur, dokumentasi); kelengkapan fitur utama. |
| **Identifikasi Masalah & Nilai Solusi** | **20%** | Ketajaman analisis masalah ekonomi digital, **ketepatan target satu pelanggan utama**, serta orisinalitas dan keunggulan solusi dibanding sistem eksisting. |
| **Arsitektur Sistem & Rekayasa Teknis** | **15%** | Kejelasan & kelogisan arsitektur di proposal, ketepatan pemilihan *tech stack*, serta integrasi API/model AI yang efisien. |
| **Rancangan UI/UX & Visual Poster** | **10%** | Kemudahan penggunaan (*usability*), konsistensi desain antarmuka, kejelasan & estetika poster karya, serta kelengkapan QR code menuju preview karya. |
| **Potensi Dampak & Keberlanjutan** | **10%** | Manfaat terukur bagi pengguna sasaran serta kejelasan peta jalan (*roadmap*) pengembangan produk pasca-kompetisi. |

#### Tahap Final (Evaluasi Pitch Deck, Live Demo & Q&A)
| Kriteria | Bobot | Indikator Penilaian Resmi |
| :--- | :---: | :--- |
| **Demonstrasi Live & Eksekusi Agen AI** | **30%** | Keberhasilan *live demo* tanpa kendala, keandalan eksekusi tugas otonom agen AI, dan responsivitas kendali manusia (HITL). |
| **Penguasaan Teknis & Tanya Jawab** | **25%** | Kedalaman pemahaman arsitektur dan algoritma, **kepemilikan kode sumber (*code ownership*)**, serta ketepatan menjawab pertanyaan teknis dewan juri. |
| **Fungsionalitas & Stabilitas Aplikasi** | **20%** | Performa dan kinerja saat diuji langsung, ketahanan *error handling*, dan kelancaran alur kerja ujung ke ujung. |
| **Kualitas Presentasi & Pitch Deck** | **15%** | Kejelasan struktur materi, efektivitas visual pitch deck, kelengkapan deklarasi AI/library, serta manajemen waktu 10 menit. |
| **UI/UX & Kesiapan Pengguna** | **10%** | Kemudahan navigasi antarmuka saat didemonstrasikan serta kesiapan solusi untuk diaplikasikan secara nyata. |

### 14.2 Pelanggaran & Sanksi
- **Ringan (`-5 poin`):** Berkas tidak sesuai format (termasuk salah penamaan berkas atau durasi video di luar 90 detik – 3 menit).
- **Sedang (`-15 poin`):** Ketidakhadiran tanpa izin pada kegiatan, tidak menaati arahan panitia, atau pelanggaran tata tertib kegiatan.
- **Berat (`Diskualifikasi & pencabutan penghargaan`):** Plagiarisme, pemalsuan data/dokumen, penggunaan AI atau karya pihak lain tanpa deklarasi, kecurangan, joki, memuat konten terlarang, atau mengganggu jalannya kegiatan.
- **Ketentuan Tambahan:** Pelanggaran oleh 1 anggota berlaku bagi **seluruh tim**; tim terdiskualifikasi tidak mendapat pengembalian biaya; tim terduga diberi waktu klarifikasi **1×24 jam** melalui ketua tim; panitia berhak mencabut penghargaan pasca-pengumuman bila ditemukan pelanggaran.

### 14.3 Gangguan Teknis & Keadaan Kahar
- Gangguan perangkat atau koneksi internet akibat kurangnya persiapan peserta **tidak mendapat toleransi**.
- Keadaan mendesak (sakit/musibah) dapat diajukan dengan bukti jelas untuk dinilai panitia; keadaan kahar (*force majeure* seperti bencana alam, gangguan listrik/jaringan luas, kebijakan pemerintah) memberi hak panitia menyesuaikan jadwal/mekanisme tanpa ganti rugi.

### 14.4 Prize Pool Resmi
- **Juara 1, 2, dan 3:** Uang pembinaan + Sertifikat + Piala.
- **Juara Favorit** *(Voting Instagram `@gdgoc.ipb` 11–19 Jan 2027)*: Uang pembinaan + Sertifikat.

### 14.5 FAQ Resmi Guidebook (Lengkap 9 Butir)
1. **Bolehkah mendaftar sendiri?** Tidak (wajib tim 2–4 orang).
2. **Bolehkah anggota beda kampus/jenjang?** Boleh (berbeda jurusan, angkatan, sekolah/perguruan tinggi diperbolehkan, termasuk tim campuran SMA/SMK dan mahasiswa).
3. **Apakah ada studi kasus (*case*) dari panitia?** Tidak ada — tim memilih masalah sendiri sesuai tema dan **wajib menetapkan satu masalah utama dan satu pelanggan utama**.
4. **Bolehkah memakai AI?** Boleh dengan deklarasi penggunaan jujur pada Surat Pernyataan Orisinalitas & Pitch Deck; isi karya tetap menjadi tanggung jawab tim.
5. **Bolehkah mendaftar lebih dari 1 cabang lomba?** Tidak (setiap peserta hanya boleh terdaftar pada 1 tim dan 1 cabang lomba).
6. **Bolehkah merevisi karya setelah Preliminary?** Tidak (karya terkunci sejak 6 Januari 2027 pukul 23.59 WIB; finalis hanya menyusun Pitch Deck serta menjaga aplikasi tetap aktif).
7. **Bagaimana jika terlambat mengumpulkan karya?** Dashboard Peserta menutup unggahan otomatis tepat pada deadline; karya yang belum terunggah tidak diterima kecuali terjadi gangguan platform yang dikonfirmasi panitia.
8. **Apakah panitia menanggung biaya ke Awarding?** Tidak (biaya perjalanan, penginapan, dan konsumsi ditanggung peserta).
9. **Pembayaran atau data bermasalah, ke mana menghubungi?** Laporkan melalui menu **Bantuan** di Dashboard Peserta atau hubungi **Cetta Ananta Maulana (`+6281221939403`)**.

---

## 15. Tautan Penting, Narahubung & Daftar Pustaka Lengkap (65 Sumber)

### Tautan Resmi & Narahubung
- **Kanal Informasi Resmi:** `gdgocipb.com` | Instagram: `@gdgoc.ipb`
- **Twibbon Resmi:** `https://ipb.link/twibbon-tech-league`
- **Dashboard Peserta, Template Surat Orisinalitas & Template Cover Proposal:** Tersedia pada tautan aktif di halaman 27 Guidebook resmi / portal `gdgocipb.com`.
- **Narahubung Cabang Software Development:** **Cetta Ananta Maulana** (`+6281221939403`) *(untuk kendala pendaftaran, pembayaran, verifikasi, atau portal submisi)*
  - *(Narahubung cabang lain sebagai referensi: Business Plan — Radithya Dhiyaurrahman `+628211899027`; UI/UX — Rifqi Adli Hernawan `+6282226234351`).*

### Daftar Pustaka / Karya yang Dikutip (65 Sumber Terverifikasi)
1. `software-development.pdf` (Guidebook Resmi Software Development Tech League GDGoC IPB 2026).
2. `Riset Kompetisi Google Developer Indonesia.pdf`.
3. *Resmi Berlaku, 4 Marketplace Pungut PPh 0,5 Persen Mulai 1 Oktober* — https://ortax.org/resmi-berlaku-4-marketplace-pungut-pph-0-5-persen-mulai-1-oktober
4. *Tarif Pajak Marketplace Terbaru 2026 & Perhitungannya* — https://desty.mekari.com/blog/pajak-marketplace
5. *UKM Indonesia — Marketplace Merah Putih: Fakta, Rencana & Dampak bagi UMKM* — https://ukmindonesia.id/baca-deskripsi-posts/marketplace-merah-putih-fakta-rencana-dampak-bagi-umkm
6. *Koreksi Kelebihan PPh 22 Akibat Retur, Marketplace Akan Buat Bukti Pungut Tambahan* — https://ortax.org/koreksi-kelebihan-pph-22-akibat-retur-marketplace-akan-buat-bukti-pungut-tambahan
7. *Mughu — Surat Pernyataan Omzet 500 Juta Shopee* — https://mughu.id/blog/surat-pernyataan-omzet-500-juta-shopee
8. *Simulasi Matematis Internal Dataset Sintetis Toko Cantika Lokal* (`unknown_url` pada dokumen sumber).
9. *MarginGuard AI - Devpost* — https://devpost.com/software/marginguard-ai
10. *MarginGuard AI Loss Prevention & Analytics - AIScripto* — https://www.aiscripto.com/products/business-analytics-ai
11. *Activity · Lightlabs-main/MarginGuard · GitHub* — https://github.com/Lightlabs-main/MarginGuard/activity
12. *[Bug] Polling GET /interactions/{id} wrongly counts against model* — https://discuss.ai.google.dev/t/bug-polling-get-interactions-id-wrongly-counts-against-model-rpm-rpd-limits/212080
13. *Gemini API Free Tier in 2026: What Is Free and What to Check* — https://www.aifreeapi.com/en/posts/google-gemini-api-free-tier
14. *MarginGuard AI — governed agentic analytics - Sergey Kaminov* — https://kaminovs.com/work/marginguard/
15. *MarginGuard AI / Operations - McCain & Associates* — https://mccainnassociatesllc.com/store/collections/marginguard-operations
16. *MarginGuard - Devpost* — https://devpost.com/software/marginguard-ji0lwc/updates/846698
17. *Jagalaba* — https://jagalaba.com/
18. *Jagalaba.com, Marketplace Kerakyatan pro-UMKM dan Brand Lokal* — https://www.suaramuhammadiyah.id/read/jagalaba-com-marketplace-kerakyatan-pro-umkm-dan-brand-lokal
19. *Jagalaba - Aplikasi di Google Play* — https://play.google.com/store/apps/details?id=com.everretail.sumu.jagalaba&hl=id
20. *View Profile - Path of Exile - RangieRu#3901* — https://www.pathofexile.com/account/view-profile/RangieRu-3901/characters?characterName=TotemChift
21. *Méthanisation anaérobie en conditions variées | PDF | Méthane* — https://fr.scribd.com/document/798698555/12-0020-Mabala
22. *109.106.252.0/22 - bgp.he.net* — https://bgp.he.net/net/109.106.252.0/22
23. *Function calling with the Gemini API - Google AI Studio* — https://aistudio.google.com/docs/function-calling
24. *Firebase Pricing: Estimate App Costs - Verdent AI* — https://www.verdent.ai/guides/devtools/firebase-pricing
25. *Best React chart libraries in 2026: Features, performance, and use* — https://blog.logrocket.com/best-react-chart-libraries-2026/
26. *@google/genai* — https://googleapis.github.io/js-genai/
27. *Developer's guide to Gemini 4 Hydrogen* — https://docs.cloud.google.com/gemini/platform/models/guides/gemini-4-hydrogen
28. *AI product engineering: building reliable AI features after the demo* — https://flaviocopes.com/ai-product-engineering/
29. *Mengambil alat secara dinamis dengan Interactions API* — https://docs.cloud.google.com/gemini/platform/models/capabilities/interactions/tool-retrieval?hl=id
30. *Gemini API Pricing* — https://ai.google.dev/gemini-api/docs/pricing
31. *Gemini 4 Hydrogen - Google AI Studio* — https://aistudio.google.com/docs/models/gemini-4-hydrogen
32. *Gemini API Rate Limits (November 2026) - Developers Digest* — https://www.developersdigest.tech/rate-limits/google
33. *Models - Gemini API | Google AI Studio* — https://ai.google.dev/gemini-api/docs/models
34. *Models - Gemini API | Google AI Studio* — https://aistudio.google.com/docs/models
35. *Firebase pricing plans - Google* — https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
36. *What is Firebase? Features, Costs & 2026 Status | hafencity.dev* — https://hafencity.dev/en/blog/what-is-firebase
37. *Vercel Hobby Plan* — https://vercel.com/docs/plans/hobby
38. *Migrate a Python API from Heroku to Vercel* — https://vercel.com/kb/guide/migrate-a-python-api-from-heroku-to-vercel
39. *chakra-ui/.changelog/v3.mdx at main · chakra-ui/chakra-ui · GitHub* — https://github.com/chakra-ui/chakra-ui/blob/main/.changelog/v3.mdx
40. *Develop with Gemini 3.5 Flash-Lite - Google Cloud Documentation* — https://docs.cloud.google.com/gemini/platform/models/guides/gemini-3-5-flash-lite
41. *Pajak Marketplace 0,5% Sudah Berlaku: Checklist Seller* — https://sorotnamedia.com/id/blog/pajak-marketplace-pph-22-seller-umkm/
42. *Pemberlakuan PPh Pasal 22 di Shopee (Sesuai PMK No.37 Tahun 2025)* — https://seller.shopee.co.id/edu/article/27810
43. *Ketentuan Cara Kirim Surat Pernyataan Omzet Seller Shopee* — https://pajakku.com/artikel/ketentuan-cara-kirim-surat-pernyataan-omzet-seller-shopee
44. *Slide-PMK-37-Tahun-2025.pdf* — https://ptpsi.com/wp-content/uploads/2025/07/Slide-PMK-37-Tahun-2025.pdf
45. *UMKM Online Bebas Pajak untuk Omzet di Bawah Rp500 Juta* — https://pajakku.com/artikel/umkm-online-wajib-tahu-cara-mendapat-fasilitas-bebas-pajak-untuk-omzet-di-bawah-rp500-juta
46. *Pedagang Online Omzet Tak Lebih Dari Rp500 Juta Tetap Bebas Pajak* — https://ortax.org/pedagang-online-omzet-tak-lebih-dari-rp-500-juta-tetap-bebas-pajak-ini-syaratnya
47. *Cara Buat Surat Pernyataan Omzet Merchant sesuai PMK 37/2025* — https://pajakku.com/artikel/cara-buat-surat-pernyataan-omzet-merchant-sesuai-pmk-372025
48. *Unduh Surat Pernyataan Penjual Online PMK 37/2025 Di Sini!* — https://pajakku.com/artikel/unduh-surat-pernyataan-penjual-online-pmk-372025-di-sini
49. *Cara Buat Surat Pernyataan Omzet Tidak Lebih dari Rp500 Juta* — https://news.ddtc.co.id/literasi/tips-trik/1820652/cara-buat-surat-pernyataan-omzet-tidak-lebih-dari-rp500-juta
50. *Retur Penjualan Marketplace, Wajib Terbitkan Bukti Pungut Tambahan* — https://news.ddtc.co.id/berita/nasional/1823948/retur-penjualan-marketplace-wajib-terbitkan-bukti-pungut-tambahan
51. *Diskon 50% Biaya Layanan Marketplace Berlaku 25 Oktober 2026* — https://ukmindonesia.id/baca-deskripsi-posts/diskon-50-biaya-layanan-marketplace-berlaku-25-oktober-2026-alur-dan-jadwal-verifikasinya
52. *Kalkulator Biaya Admin Marketplace UMKM 2026 - Wanoh Digital* — https://wanohdigital.biz.id/kalkulator-biaya-marketplace
53. *Diskon Biaya Layanan Marketplace 50 Persen untuk UMKM - NoSlip* — https://noslip.id/diskon-biaya-layanan-marketplace-50-persen-untuk-umkm-gimana-cara-dapatnya/
54. *Biaya Layanan Marketplace Dipotong 50% untuk Seller UMK* — https://sentrasoft.co.id/artikel/biaya-layanan-marketplace-dipotong-50-untuk-seller-umk-syarat-dan-cara-klaimnya
55. *Syarat Insentif Potongan 50% Biaya Admin Marketplace di SAPA* — https://associe.co.id/berita/potongan-biaya-admin-umkm-2026/
56. *What Is Spec-Driven Development? Tools and Evidence (2026)* — https://www.taskade.com/blog/spec-driven-development
57. *Cursor 2026: Composer, Agent Mode, MCP & Background Agent* — https://www.deployhq.com/guides/cursor
58. *Context7 MCP setup for Claude Code, Codex, Cursor and Octomind* — https://octomind.run/blog/context7-mcp
59. *Firebase MCP server | Develop with AI assistance - Google* — https://firebase.google.com/docs/ai-assistance/mcp-server
60. *10 Best MCP Servers for Developers in 2026 - Firecrawl* — https://www.firecrawl.dev/blog/best-mcp-servers-for-developers
61. *Context7 MCP: Up-to-Date Docs for Any Cursor Prompt | Upstash Blog* — https://upstash.com/blog/context7-mcp
62. *Context7 MCP Setup Guide - GuardKit* — https://guardkit.ai/deep-dives/mcp-integration/context7-setup/
63. *16 Best Claude Code Plugins (Nov 2026), With Install Counts* — https://www.ayautomate.com/blog/best-claude-code-plugins
64. *GitHub - tolkonepiu/best-of-mcp-servers: A ranked list of MCP* — https://github.com/tolkonepiu/best-of-mcp-servers
65. *Best MCP Servers in 2026: 15 Tested for Context Cost | Corsair* — https://corsair.dev/blog/best-mcp-servers
