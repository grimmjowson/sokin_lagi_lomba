import type { AgentPorts, SkuUpdateInput } from "./ports";
import type { AgentTool, GatheredToolResult } from "./types";

export interface FetchStoreArgs extends Record<string, unknown> {
  storeId?: string;
  period?: string;
}

export interface RunAuditArgs extends Record<string, unknown> {
  storeId?: string;
  marginThresholdPct?: number;
}

export interface EvaluateTaxArgs extends Record<string, unknown> {
  storeId?: string;
}

export interface SimulateRescueArgs extends Record<string, unknown> {
  storeId?: string;
  skuIds?: string[];
  includeTaxExempt?: boolean;
  includeSapaDiscount?: boolean;
}

export interface ProposeRescueBundleArgs extends Record<string, unknown> {
  skuUpdates: SkuUpdateInput[];
  escrowClaimBatchIds: string[];
  generatePmk37Pdf: boolean;
  prepareSapaChecklist: boolean;
  executiveSummary: string;
}

function parseStrictBoolean(value: unknown): boolean | undefined {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "1" || normalized === "yes") {
      return true;
    }
    if (normalized === "false" || normalized === "0" || normalized === "no") {
      return false;
    }
  }
  return undefined;
}

function findBooleanByKeysOrPattern(
  rawArgs: Record<string, unknown>,
  aliases: string[],
  pattern: RegExp,
): boolean | undefined {
  for (const key of aliases) {
    const parsed = parseStrictBoolean(rawArgs[key]);
    if (parsed !== undefined) {
      return parsed;
    }
  }
  for (const [key, value] of Object.entries(rawArgs)) {
    if (pattern.test(key)) {
      const parsed = parseStrictBoolean(value);
      if (parsed !== undefined) {
        return parsed;
      }
    }
  }
  return undefined;
}

function findLatestToolResult(
  gatheredResults: GatheredToolResult[],
  toolName: string,
): Record<string, unknown> | null {
  for (let i = gatheredResults.length - 1; i >= 0; i--) {
    const entry = gatheredResults[i];
    if (
      entry.toolName === toolName &&
      !entry.isError &&
      entry.result &&
      typeof entry.result === "object"
    ) {
      return entry.result as Record<string, unknown>;
    }
  }
  return null;
}

function extractPhase1Allowlists(gatheredResults: GatheredToolResult[]): {
  knownSkus: Set<string>;
  simulatedPriceBySku: Map<string, number>;
  knownBatchIds: Set<string>;
} {
  const knownSkus = new Set<string>();
  const simulatedPriceBySku = new Map<string, number>();
  const knownBatchIds = new Set<string>();

  const storeResult = findLatestToolResult(
    gatheredResults,
    "fetch_store_and_settlement_data",
  );
  if (Array.isArray(storeResult?.skus)) {
    for (const item of storeResult.skus) {
      if (item && typeof item === "object" && typeof (item as { sku?: unknown }).sku === "string") {
        const sku = (item as { sku: string }).sku.trim();
        if (sku) knownSkus.add(sku);
      }
    }
  }
  if (Array.isArray(storeResult?.settlementBatches)) {
    for (const batch of storeResult.settlementBatches) {
      if (
        batch &&
        typeof batch === "object" &&
        typeof (batch as { batchId?: unknown }).batchId === "string"
      ) {
        const batchId = (batch as { batchId: string }).batchId.trim();
        const discrepancy = Number((batch as { totalDiscrepancy?: unknown }).totalDiscrepancy ?? 0);
        if (batchId && discrepancy > 0) knownBatchIds.add(batchId);
      }
    }
  }

  const auditResult = findLatestToolResult(
    gatheredResults,
    "run_margin_and_escrow_audit",
  );
  if (Array.isArray(auditResult?.skuAudits)) {
    for (const row of auditResult.skuAudits) {
      if (row && typeof row === "object" && typeof (row as { sku?: unknown }).sku === "string") {
        const sku = (row as { sku: string }).sku.trim();
        if (sku) knownSkus.add(sku);
      }
    }
  }
  if (Array.isArray(auditResult?.discrepancyBatchIds)) {
    for (const id of auditResult.discrepancyBatchIds) {
      const batchId = String(id ?? "").trim();
      if (batchId) knownBatchIds.add(batchId);
    }
  }

  const simResult = findLatestToolResult(
    gatheredResults,
    "simulate_margin_rescue_scenarios",
  );
  if (Array.isArray(simResult?.skuScenarios)) {
    for (const scenario of simResult.skuScenarios) {
      if (!scenario || typeof scenario !== "object") continue;
      const rec = scenario as { sku?: unknown; newPrice?: unknown };
      const sku = typeof rec.sku === "string" ? rec.sku.trim() : "";
      const price = Number(rec.newPrice);
      if (sku) {
        knownSkus.add(sku);
        if (Number.isFinite(price) && price > 0) {
          simulatedPriceBySku.set(sku, price);
        }
      }
    }
  }

  return { knownSkus, simulatedPriceBySku, knownBatchIds };
}

/**
 * Menormalisasi argumen mentah LLM untuk `propose_and_apply_rescue_bundle` agar typo
 * nama key (mis. `extractPmk37Pdf`), boolean berbentuk string, harga invalid, atau SKU/batch
 * asing tetap aman secara deterministik.
 */
export function normalizeRescueBundleArgs(
  rawArgs: Record<string, unknown>,
  gatheredResults: GatheredToolResult[],
): ProposeRescueBundleArgs {
  const taxResult = findLatestToolResult(
    gatheredResults,
    "evaluate_tax_and_sapa_compliance",
  );
  const { knownSkus, simulatedPriceBySku, knownBatchIds } =
    extractPhase1Allowlists(gatheredResults);

  const rawSkuUpdates = Array.isArray(rawArgs.skuUpdates)
    ? rawArgs.skuUpdates
    : Array.isArray(rawArgs.sku_updates)
      ? rawArgs.sku_updates
      : [];

  const seenSkus = new Set<string>();
  const skuUpdates: SkuUpdateInput[] = [];
  for (const item of rawSkuUpdates) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const sku = String(rec.sku ?? "").trim();
    if (!sku || seenSkus.has(sku)) continue;
    if (knownSkus.size > 0 && !knownSkus.has(sku)) continue;

    const parsedPrice = Number(rec.newPrice ?? rec.new_price);
    const fallbackPrice = simulatedPriceBySku.get(sku);
    const newPrice =
      Number.isFinite(parsedPrice) && parsedPrice > 0
        ? parsedPrice
        : fallbackPrice;
    if (newPrice === undefined || !Number.isFinite(newPrice) || newPrice <= 0) {
      continue;
    }

    seenSkus.add(sku);
    skuUpdates.push({
      sku,
      newPrice,
      isBundled: parseStrictBoolean(rec.isBundled ?? rec.is_bundled) ?? false,
      promoActive:
        parseStrictBoolean(rec.promoActive ?? rec.promo_active) ?? false,
      rationale: String(rec.rationale ?? "").trim(),
    });
  }

  const rawBatchIds = Array.isArray(rawArgs.escrowClaimBatchIds)
    ? rawArgs.escrowClaimBatchIds
    : Array.isArray(rawArgs.escrow_claim_batch_ids)
      ? rawArgs.escrow_claim_batch_ids
      : Array.isArray(rawArgs.escrowBatchIds)
        ? rawArgs.escrowBatchIds
        : [];

  const seenBatchIds = new Set<string>();
  const escrowClaimBatchIds: string[] = [];
  for (const rawId of rawBatchIds) {
    const id = String(rawId ?? "").trim();
    if (!id || seenBatchIds.has(id)) continue;
    if (knownBatchIds.size > 0 && !knownBatchIds.has(id)) continue;
    seenBatchIds.add(id);
    escrowClaimBatchIds.push(id);
  }

  const pmk37Eligible =
    typeof taxResult?.pmk37ExemptEligible === "boolean"
      ? taxResult.pmk37ExemptEligible
      : undefined;
  const sapaEligible =
    typeof taxResult?.sapaEligible === "boolean"
      ? taxResult.sapaEligible
      : undefined;

  const rawPmk37 =
    parseStrictBoolean(rawArgs.generatePmk37Pdf) ??
    findBooleanByKeysOrPattern(
      rawArgs,
      [
        "extractPmk37Pdf",
        "preparePmk37Pdf",
        "createPmk37Pdf",
        "generate_pmk37_pdf",
        "pmk37Pdf",
      ],
      /pmk.*37|pph.*22.*pdf/i,
    ) ??
    (pmk37Eligible ?? false);

  const rawSapa =
    parseStrictBoolean(rawArgs.prepareSapaChecklist) ??
    findBooleanByKeysOrPattern(
      rawArgs,
      [
        "generateSapaChecklist",
        "createSapaChecklist",
        "prepare_sapa_checklist",
        "sapaChecklist",
      ],
      /sapa.*checklist|checklist.*sapa/i,
    ) ??
    (sapaEligible ?? false);

  // Enforce verified compliance eligibility: never enable tax/SAPA flags when engine returned false.
  const resolvedPmk37 = pmk37Eligible === false ? false : rawPmk37;
  const resolvedSapa = sapaEligible === false ? false : rawSapa;

  const rawSummary = rawArgs.executiveSummary ?? rawArgs.executive_summary ?? "";
  const executiveSummary =
    typeof rawSummary === "string" ? rawSummary.trim() : String(rawSummary);

  return {
    skuUpdates,
    escrowClaimBatchIds,
    generatePmk37Pdf: resolvedPmk37,
    prepareSapaChecklist: resolvedSapa,
    executiveSummary,
  };
}

/**
 * Deklarasi statis tool gerbang HITL tanpa ketergantungan `ports`,
 * dipakai oleh `resumeKawalMarginAudit` dan `createKawalMarginTools`.
 */
export function createKawalMarginHitlTools(): AgentTool[] {
  const proposeAndApplyRescueBundleTool: AgentTool<ProposeRescueBundleArgs> = {
    mode: "hitl_gate",
    declaration: {
      type: "function",
      name: "propose_and_apply_rescue_bundle",
      description:
        "Mengajukan paket perbaikan terpadu untuk disetujui manusia (HITL) sebelum data diubah. WAJIB gunakan nama key persis: skuUpdates, escrowClaimBatchIds, generatePmk37Pdf, prepareSapaChecklist, dan executiveSummary.",
      parameters: {
        type: "object",
        properties: {
          skuUpdates: {
            type: "array",
            description:
              "Daftar usulan perubahan harga/bundling/promo SKU.",
            items: {
              type: "object",
              properties: {
                sku: { type: "string" },
                newPrice: { type: "number" },
                isBundled: { type: "boolean" },
                promoActive: { type: "boolean" },
                rationale: { type: "string" },
              },
              required: ["sku", "newPrice", "isBundled", "promoActive", "rationale"],
            },
          },
          escrowClaimBatchIds: {
            type: "array",
            items: { type: "string" },
            description:
              "Daftar batchId settlement yang diajukan draf klaim selisih escrow-nya.",
          },
          generatePmk37Pdf: {
            type: "boolean",
            description:
              "True jika toko layak menyiapkan PDF Surat Pernyataan Omzet PMK 37/2025.",
          },
          prepareSapaChecklist: {
            type: "boolean",
            description:
              "True jika toko layak menyiapkan checklist pendaftaran diskon 50% Lapis 1 SAPA UMKM.",
          },
          executiveSummary: {
            type: "string",
            description:
              "Ringkasan eksekutif singkat dan tajam dalam Bahasa Indonesia natural untuk Kartu Persetujuan HITL.",
          },
        },
        required: [
          "skuUpdates",
          "escrowClaimBatchIds",
          "generatePmk37Pdf",
          "prepareSapaChecklist",
          "executiveSummary",
        ],
      },
    },
    normalizeArgs: normalizeRescueBundleArgs,
  };

  return [proposeAndApplyRescueBundleTool];
}

/**
 * Factory 5 tool resmi KawalMargin AI yang seluruh handler-nya mendelegasikan
 * operasi baca & kalkulasi deterministik ke AgentPorts (tanpa rumus di lapisan tool).
 */
export function createKawalMarginTools(ports: AgentPorts): AgentTool[] {
  const fetchStoreAndSettlementDataTool: AgentTool<FetchStoreArgs> = {
    mode: "auto",
    declaration: {
      type: "function",
      name: "fetch_store_and_settlement_data",
      description:
        "Mengambil profil toko, katalog SKU beserta struktur biaya 2026, dan data rekonsiliasi settlement/escrow untuk satu periode audit.",
      parameters: {
        type: "object",
        properties: {
          storeId: {
            type: "string",
            description: "ID unik toko (contoh: 'demo-cantika').",
          },
          period: {
            type: "string",
            description: "Periode audit bulanan (contoh: 'DEC-2026' atau '2026-12').",
          },
        },
        required: ["storeId", "period"],
      },
    },
    handler: async (args) =>
      ports.data.getStoreAndSettlementData({
        storeId: args?.storeId,
        period: args?.period,
      }),
  };

  const runMarginAndEscrowAuditTool: AgentTool<RunAuditArgs> = {
    mode: "auto",
    declaration: {
      type: "function",
      name: "run_margin_and_escrow_audit",
      description:
        "Menjalankan audit deterministik margin bersih, take-rate efektif, rugi retur COD per SKU, dan total selisih pencairan escrow.",
      parameters: {
        type: "object",
        properties: {
          storeId: {
            type: "string",
            description: "ID toko yang diaudit.",
          },
          marginThresholdPct: {
            type: "number",
            description:
              "Ambang batas persentase margin sehat untuk menandai SKU kritis (default: 10).",
          },
        },
        required: ["storeId", "marginThresholdPct"],
      },
    },
    handler: async (args) =>
      ports.engine.runMarginAndEscrowAudit({
        storeId: args?.storeId,
        marginThresholdPct: args?.marginThresholdPct,
      }),
  };

  const evaluateTaxAndSapaComplianceTool: AgentTool<EvaluateTaxArgs> = {
    mode: "auto",
    declaration: {
      type: "function",
      name: "evaluate_tax_and_sapa_compliance",
      description:
        "Mengevaluasi status batas omzet Rp500 juta PMK 37/2025, total bukti pungut tambahan bersaldo negatif akibat retur PPh 22, dan kelayakan diskon 50% Lapis 1 SAPA UMKM beserta jadwal tarik data Jumat terdekat.",
      parameters: {
        type: "object",
        properties: {
          storeId: {
            type: "string",
            description:
              "ID toko yang dievaluasi kepatuhan pajak dan kelayakan SAPA UMKM-nya.",
          },
        },
        required: ["storeId"],
      },
    },
    handler: async (args) =>
      ports.engine.evaluateTaxAndSapaCompliance({
        storeId: args?.storeId,
      }),
  };

  const simulateMarginRescueScenariosTool: AgentTool<SimulateRescueArgs> = {
    mode: "auto",
    declaration: {
      type: "function",
      name: "simulate_margin_rescue_scenarios",
      description:
        "Mensimulasikan proyeksi laba bersih Before vs After secara deterministik untuk paket perbaikan SKU, pembebasan PPh 22, dan aktivasi diskon 50% Lapis 1 SAPA UMKM.",
      parameters: {
        type: "object",
        properties: {
          storeId: {
            type: "string",
            description: "ID toko yang disimulasikan (opsional, default toko aktif).",
          },
          skuIds: {
            type: "array",
            items: { type: "string" },
            description:
              "Daftar kode SKU yang disimulasikan intervensinya (contoh: ['ACC-JPT-01', 'FSH-BLS-02']).",
          },
          includeTaxExempt: {
            type: "boolean",
            description:
              "Sertakan dampak penghematan bebas PPh 22 (0,5%) dalam simulasi.",
          },
          includeSapaDiscount: {
            type: "boolean",
            description:
              "Sertakan dampak diskon 50% biaya layanan Lapis 1 SAPA UMKM dalam simulasi.",
          },
        },
        required: ["skuIds", "includeTaxExempt", "includeSapaDiscount"],
      },
    },
    handler: async (args) =>
      ports.engine.simulateMarginRescueScenarios({
        storeId: args?.storeId,
        skuIds: args?.skuIds,
        includeTaxExempt: args?.includeTaxExempt,
        includeSapaDiscount: args?.includeSapaDiscount,
      }),
  };

  return [
    fetchStoreAndSettlementDataTool,
    runMarginAndEscrowAuditTool,
    evaluateTaxAndSapaComplianceTool,
    simulateMarginRescueScenariosTool,
    ...createKawalMarginHitlTools(),
  ];
}
