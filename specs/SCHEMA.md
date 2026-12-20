# KawalMargin AI — Cloud Firestore Schema (`feat/backend-engine`)

## 1. Isolasi Data per Sesi (Anonymous Auth)
Untuk mencegah data saling timpa saat beberapa juri menguji URL Vercel secara bersamaan (tanpa form login), seluruh data diisolasi di bawah dokumen sesi milik `uid` Firebase Anonymous Auth:

`sessions/{uid}/{collectionName}/{docId}`

> **Larangan Keras:** Firebase Cloud Storage **tidak diaktifkan** (Spark Plan Rp0). Semua data disimpan sebagai dokumen JSON Firestore; cetak PDF PMK 37/2025 berjalan 100% di sisi browser (`jsPDF`).

---

## 2. Definisi 6 Koleksi Firestore

### a. `sessions/{uid}/store_profile` (`docId: "demo-cantika"`)
Profil legalitas & omzet toko untuk evaluasi batas Rp500 juta PMK 37/2025, cek 4 syarat SAPA UMKM, dan pengisian 9 kolom PDF Surat Pernyataan.
- `storeName`: `string`
- `ownerName`: `string`
- `nikNpwp16`: `string`
- `address`: `string`
- `city`: `string`
- `taxpayerType`: `"OP" | "BADAN"`
- `hasNib`: `boolean`
- `businessScale`: `"MIKRO" | "KECIL" | "MENENGAH"`
- `allProductsLocal`: `boolean`
- `hasExcludedCategory`: `boolean`
- `sapaUmkmStatus`: `"NOT_REGISTERED" | "PENDING" | "ACTIVE"`
- `pph22ExemptSubmitted`: `boolean`
- `ytdRevenueJanNov`: `number` (baseline: `342500000`)

### b. `sessions/{uid}/skus` (`docId: "ACC-JPT-01"`, dst. — 5 dokumen)
Katalog SKU & struktur biaya marketplace 2026. **Hanya boleh dimutasi pasca-persetujuan HITL (`approved`).**
- `sku`, `name`, `category`: `string`
- `origin`: `"local" | "import"`
- `channel`: `"TikTok Shop" | "Shopee"`
- `price`, `hpp`, `packaging`, `monthlyOrders`: `number`
- `returnRate`: `number` (rasio 0–1)
- `platformCommPct`, `dynamicCommPct`, `promoXtraPct`, `affiliatePct`, `pph22Pct`: `number`
- `orderProcFee`, `logisticsFee`, `returnShipPenalty`, `damagedReturnRatio`: `number`
- `isBundled`, `promoActive`: `boolean`

### c. `sessions/{uid}/settlement_batches` (`docId: "BATCH-DEC-2026-TT"`, `"BATCH-DEC-2026-SP"`)
Data rekonsiliasi *escrow* & draf tiket klaim sengketa.
- `batchId`, `period`: `string`
- `channel`: `"TikTok Shop" | "Shopee"`
- `skuBreakdowns`: `Array<{ sku, expectedPayout, actualPayout, discrepancyAmount, discrepancyReason }>`
- `totalDiscrepancy`: `number`
- `claimStatus`: `"OPEN" | "DRAFTED"`

### d. `sessions/{uid}/tax_compliance_ledger` (`docId: "DEC-2026-TAX"`)
Buku pembantu kepatuhan PMK 37/2025, saldo negatif retur PPh 22, dan kelayakan SAPA UMKM.
- `period`: `string`
- `gmvSuccessMonthly`, `ytdTotalRevenue`, `remainingThreshold500M`, `pph22DeductedMonthly`: `number`
- `negativeCreditNoteTotal`: `number` (baseline: `-28405`)
- `returnCreditItems`: `Array<{ sku, returnedOrders, creditAmount }>`
- `suratPernyataanStatus`: `"NOT_SUBMITTED" | "READY_TO_DOWNLOAD"`
- `sapaEligibility`: `{ eligible: boolean; estimatedMonthlySaving: number; nextFridayCutoff: string }`

### e. `sessions/{uid}/agent_actions` (`docId: "ACT-{timestamp}"`)
State *pause-and-resume* Gerbang HITL untuk lingkungan *serverless* Vercel & Opsi B 2-Tier Routing (`AGENTS.md` §5).
- `actionId`, `interactionId`, `callId`: `string`
- `modelUsed`: `string` *(wajib untuk `resumeAgent` pada Opsi B)*
- `toolName`: `string` *(wajib untuk `resumeAgent` pada Opsi B)*
- `status`: `"pending" | "approved" | "rejected" | "executed"`
- `proposedChanges`: `Record<string, unknown>`
- `userEditedParams`: `Record<string, unknown> | null`
- `createdAt`: `string` (ISO-8601)
- `decidedAt`: `string | null`

### f. `sessions/{uid}/audit_trails` (`docId: "LOG-{timestamp}"`)
Rekaman permanen keputusan manusia (Setujui / Tolak) yang ditampilkan pada tab *Audit Trail*.
- `logId`, `actionId`, `actor`, `summary`: `string`
- `decision`: `"APPROVED" | "REJECTED"`
- `profitDeltaProjected`: `number`
- `timestamp`: `string` (ISO-8601)