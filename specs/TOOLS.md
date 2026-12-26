# specs/TOOLS.md — Spesifikasi Tool Calling Netto (Opsi B: 2-Tier Routing & Port-Decoupled)

> **Status:** Draft Baseline v1 (siap dikunci/disesuaikan bersama Backend & Frontend Lead saat Rapat Tim).
> Seluruh tool terhubung melalui **Port Interface** (`AgentDataPort`, `AgentEnginePort`, `AgentActionStorePort`)—tidak boleh mengimpor SDK database atau logika backend secara langsung di lapisan agen.

---

## 1. Aturan Eksekusi & Routing (Opsi B)
1. **Fase 1 — Gather & Compute (`gemini-3.5-flash-lite`):**
   - Hanya menerima 4 tool bertipe `"auto"` (#1 s.d. #4).
   - Menjalankan *multi-turn loop* memakai `ai.interactions.create()` dengan `previous_interaction_id`.
   - **WAJIB** melampirkan ulang larik `autoTools` secara lengkap dan identik di setiap giliran (`turn`).
   - Dilarang memakai `background: true` / *polling*, dan dilarang menyuruh model mencetak XML/YAML/JSON sebelum memanggil fungsi.
   - Setiap panggilan & hasil tool dicatat ke `traceSteps` dan `gatheredResults`.
2. **Fase 2 — Reasoning & HITL Proposal (`gemini-4-hydrogen`, fallback `gemini-3.5-flash-lite`):**
   - Menerima `gatheredResults` dari Fase 1 dan **HANYA** menerima tool bertipe `"hitl_gate"` (#5).
   - Saat `USE_MAIN_MODEL_FOR_PHASE2=false` (mode dev harian) atau saat terjadi error `429 RESOURCE_EXHAUSTED` maupun gangguan server sementara `5xx` (seperti `503 UNAVAILABLE`), otomatis memakai `gemini-3.5-flash-lite`.
   - **PAUSE GATE:** Begitu model memanggil tool `"hitl_gate"`, mesin WAJIB mencegat eksekusi (tidak mengubah data apa pun), menyimpan proposal + `interactionId` + `callId` + `modelUsed` melalui `AgentActionStorePort` dengan status `"pending"`, lalu mengembalikan `{ status: "awaiting_approval", actionId, traceSteps, proposal }`.
3. **Resume HITL:**
   - Dipicu setelah manusia memilih **Setujui** atau **Tolak** (lewat endpoint decision Backend).
   - Mengirim `function_result` (`approved: true/false`) ke `ai.interactions.create()` menggunakan `modelUsed` yang sama, `previous_interaction_id`, dan melampirkan ulang larik `hitlTools`.
4. **Anti-Halusinasi Angka:**
   - LLM dilarang menghitung Rupiah, persentase margin, selisih escrow, pajak PPh 22, atau diskon SAPA UMKM sendiri. Semua angka wajib bersumber dari output `AgentEnginePort`.

---

## 2. Peta Tool ke Port & Mode Eksekusi

| # | Nama Tool | Mode | Fase Routing | Port Tujuan |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `fetch_store_and_settlement_data` | `"auto"` (Read) | Fase 1 (`flash-lite`) | `AgentDataPort` |
| 2 | `run_margin_and_escrow_audit` | `"auto"` (Compute) | Fase 1 (`flash-lite`) | `AgentEnginePort` |
| 3 | `evaluate_tax_and_sapa_compliance` | `"auto"` (Compute) | Fase 1 (`flash-lite`) | `AgentEnginePort` |
| 4 | `simulate_margin_rescue_scenarios` | `"auto"` (Compute) | Fase 1 (`flash-lite`) | `AgentEnginePort` |
| 5 | `propose_and_apply_rescue_bundle` | `"hitl_gate"` (Write) | Fase 2 (`hydrogen` / fallback) | `AgentActionStorePort` (Pause) |

---

## 3. Skema JSON 5 Function Declarations

### Tool 1: `fetch_store_and_settlement_data` (`mode: "auto"`)
Mengambil profil toko, daftar SKU beserta struktur biaya, dan data rekonsiliasi settlement/escrow dalam bentuk ringkasan teragregasi (hemat token).

```json
{
  "name": "fetch_store_and_settlement_data",
  "description": "Mengambil profil toko, katalog SKU beserta struktur biaya 2026, dan data rekonsiliasi settlement/escrow untuk satu periode audit.",
  "parameters": {
    "type": "object",
    "properties": {
      "storeId": {
        "type": "string",
        "description": "ID unik toko (contoh: 'demo-cantika')."
      },
      "period": {
        "type": "string",
        "description": "Periode audit bulanan (contoh: 'DEC-2026' atau '2026-12')."
      }
    },
    "required": ["storeId", "period"]
  }
}
```

### Tool 2: `run_margin_and_escrow_audit` (`mode: "auto"`)
Menjalankan mesin hitung deterministik untuk mendapatkan take-rate efektif, rugi retur COD, laba bersih per SKU, daftar SKU rugi/kritis, dan total selisih escrow.

```json
{
  "name": "run_margin_and_escrow_audit",
  "description": "Menjalankan audit deterministik margin bersih, take-rate efektif, rugi retur COD per SKU, dan total selisih pencairan escrow.",
  "parameters": {
    "type": "object",
    "properties": {
      "storeId": {
        "type": "string",
        "description": "ID toko yang diaudit."
      },
      "marginThresholdPct": {
        "type": "number",
        "description": "Ambang batas persentase margin sehat untuk menandai SKU kritis (default: 10)."
      }
    },
    "required": ["storeId", "marginThresholdPct"]
  }
}
```

### Tool 3: `evaluate_tax_and_sapa_compliance` (`mode: "auto"`)
Mengevaluasi hak bebas PPh 22 (PMK 37/2025 batas Rp500 juta WP OP), saldo negatif retur PPh 22, serta kelayakan diskon 50% biaya layanan Lapis 1 SAPA UMKM (Permen UMKM No. 3/2026).

```json
{
  "name": "evaluate_tax_and_sapa_compliance",
  "description": "Mengevaluasi status batas omzet Rp500 juta PMK 37/2025, total bukti pungut tambahan bersaldo negatif akibat retur PPh 22, dan kelayakan diskon 50% Lapis 1 SAPA UMKM beserta jadwal tarik data Jumat terdekat.",
  "parameters": {
    "type": "object",
    "properties": {
      "storeId": {
        "type": "string",
        "description": "ID toko yang dievaluasi kepatuhan pajak dan kelayakan SAPA UMKM-nya."
      }
    },
    "required": ["storeId"]
  }
}
```

### Tool 4: `simulate_margin_rescue_scenarios` (`mode: "auto"`)
Menjalankan simulasi deterministik Before vs After untuk skenario penyelamatan SKU (bundling, repricing, jeda Growth Xtra) plus efek bebas PPh 22 dan diskon 50% Lapis 1 SAPA UMKM.

```json
{
  "name": "simulate_margin_rescue_scenarios",
  "description": "Mensimulasikan proyeksi laba bersih Before vs After secara deterministik untuk paket perbaikan SKU, pembebasan PPh 22, dan aktivasi diskon 50% Lapis 1 SAPA UMKM.",
  "parameters": {
    "type": "object",
    "properties": {
      "storeId": {
        "type": "string",
        "description": "ID toko yang disimulasikan (opsional, default toko aktif)."
      },
      "skuIds": {
        "type": "array",
        "items": { "type": "string" },
        "description": "Daftar kode SKU yang disimulasikan intervensinya (contoh: ['ACC-JPT-01', 'FSH-BLS-02'])."
      },
      "includeTaxExempt": {
        "type": "boolean",
        "description": "Sertakan dampak penghematan bebas PPh 22 (0,5%) dalam simulasi."
      },
      "includeSapaDiscount": {
        "type": "boolean",
        "description": "Sertakan dampak diskon 50% biaya layanan Lapis 1 SAPA UMKM dalam simulasi."
      }
    },
    "required": ["skuIds", "includeTaxExempt", "includeSapaDiscount"]
  }
}
```

### Tool 5: `propose_and_apply_rescue_bundle` (`mode: "hitl_gate"`)
Mengajukan paket perbaikan terpadu. **WAJIB DICEGAT** oleh mesin sebelum mengubah data apa pun sampai manusia menyetujui.

```json
{
  "name": "propose_and_apply_rescue_bundle",
  "description": "Mengajukan paket perbaikan margin, draf klaim selisih escrow, kesiapan PDF Surat Pernyataan PMK 37/2025, dan checklist SAPA UMKM untuk disetujui manusia (HITL) sebelum data diubah.",
  "parameters": {
    "type": "object",
    "properties": {
      "skuUpdates": {
        "type": "array",
        "description": "Daftar usulan perubahan harga/bundling/promo SKU.",
        "items": {
          "type": "object",
          "properties": {
            "sku": { "type": "string" },
            "newPrice": { "type": "number" },
            "isBundled": { "type": "boolean" },
            "promoActive": { "type": "boolean" },
            "rationale": { "type": "string" }
          },
          "required": ["sku", "newPrice", "isBundled", "promoActive", "rationale"]
        }
      },
      "escrowClaimBatchIds": {
        "type": "array",
        "items": { "type": "string" },
        "description": "Daftar batchId settlement yang diajukan draf klaim selisih escrow-nya."
      },
      "generatePmk37Pdf": {
        "type": "boolean",
        "description": "True jika toko layak menyiapkan Surat Pernyataan Omzet PMK 37/2025."
      },
      "prepareSapaChecklist": {
        "type": "boolean",
        "description": "True jika toko layak menyiapkan checklist pendaftaran SAPA UMKM."
      },
      "executiveSummary": {
        "type": "string",
        "description": "Ringkasan eksekutif singkat dan tajam dalam Bahasa Indonesia natural untuk ditampilkan di Kartu Persetujuan HITL."
      }
    },
    "required": [
      "skuUpdates",
      "escrowClaimBatchIds",
      "generatePmk37Pdf",
      "prepareSapaChecklist",
      "executiveSummary"
    ]
  }
}
```

---

## 4. Kriteria Uji Penerimaan Eksak (Dataset Baseline: `demo-cantika` / `2026-12`)
Seluruh angka di bawah ini dikunci terhadap output deterministik aktual `src/lib/engine/` (`computeStoreAudit`, `checkTaxAndSapa`, `simulateRescue`):

- **Audit Margin & Escrow (`run_margin_and_escrow_audit`):**
  - Total laba bersih bulanan baseline = `8012556` (`Rp8,01 Jt`).
  - `ACC-JPT-01`: laba bersih bulanan = `-315945` (margin `-4.51%`, take-rate `33.16%`), status `RUGI` (`BLEEDING`), selisih escrow = `135000`.
  - `FSH-BLS-02`: laba bersih bulanan = `272868` (margin `2.03%`, take-rate `24.38%`), status `KRITIS` (`CRITICAL`), selisih escrow = `150000`.
  - `ACC-TTB-04`: `1298108` (escrow `65000`); `FSH-BTK-03`: `3118250` (escrow `125000`); `FSH-RYN-05`: `3639275` (escrow `125000`).
  - Total selisih escrow = `600000` (`BATCH-DEC-2026-TT`: `285000` + `BATCH-DEC-2026-SP`: `315000`).
- **Kepatuhan Pajak & SAPA (`evaluate_tax_and_sapa_compliance`):**
  - Omzet YTD 2026 jauh di bawah batas Rp500 Jt (`ytdRevenueJanNov: 342500000` + GMV sukses Desember); WP OP layak bebas PPh 22 0,5% via Surat Pernyataan PMK 37/2025.
  - Pelacakan bukti pungut tambahan bersaldo negatif retur PPh 22 atas `85` paket retur Desember (`-28405` / `-28409` pembulatan granular).
  - Layak diskon 50% Lapis 1 SAPA UMKM (estimasi hemat Lapis 1 baseline `2170161`–`2421260`/bulan, dengan `nextFridayCutoff` dihitung dinamis ke Jumat berikutnya).
- **Simulasi Penyelamatan (`simulate_margin_rescue_scenarios`):**
  - `ACC-JPT-01` (Bundle 2-Pack `Rp49.000`, nonaktif Promo/Growth Xtra) + `FSH-BLS-02` (Repricing `Rp115.000`, asumsi volume `-10%`) + Bebas PPh 22 + Diskon 50% Lapis 1 SAPA UMKM.
  - Total laba bersih pasca-intervensi optimal = `12834680` (`Rp12,83 Jt`), kenaikan `+4822124` (`+Rp4,82 Jt` / `+60.2%`).
- **Gerbang HITL (`propose_and_apply_rescue_bundle`):**
  - Saat tool dipanggil, tidak ada mutasi data toko/SKU/settlement.
  - Proposal tersimpan lewat `AgentActionStorePort` dengan `status: "pending"`, `interactionId`, `callId`, dan `modelUsed`.
  - Jika ditolak (`approved: false`), data toko tetap 100% utuh dan status berubah menjadi `"rejected"`.
