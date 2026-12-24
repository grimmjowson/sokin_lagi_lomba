import type { AgentPorts, SkuUpdateInput } from "./ports.js";
import type { AgentTool, GatheredToolResult } from "./types.js";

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

function findBooleanByKeysOrPattern(
  rawArgs: Record<string, unknown>,
  aliases: string[],
  pattern: RegExp,
): boolean | undefined {
  for (const key of aliases) {
    if (typeof rawArgs[key] === "boolean") {
      return rawArgs[key];
    }
  }
  for (const [key, value] of Object.entries(rawArgs)) {
    if (typeof value === "boolean" && pattern.test(key)) {
      return value;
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

/**
 * Menormalisasi argumen mentah LLM untuk `propose_and_apply_rescue_bundle` agar typo
 * nama key (mis. `extractPmk37Pdf`) atau field yang terlewat tetap aman secara deterministik.
 */
export function normalizeRescueBundleArgs(
  rawArgs: Record<string, unknown>,
  gatheredResults: GatheredToolResult[],
): ProposeRescueBundleArgs {
  const taxResult = findLatestToolResult(
    gatheredResults,
    "evaluate_tax_and_sapa_compliance",
  );

  const rawSkuUpdates = Array.isArray(rawArgs.skuUpdates)
    ? rawArgs.skuUpdates
    : Array.isArray(rawArgs.sku_updates)
      ? rawArgs.sku_updates
      : [];

  const skuUpdates: SkuUpdateInput[] = rawSkuUpdates
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === "object"),
    )
    .map((item) => {
      const parsedPrice = Number(item.newPrice ?? item.new_price);
      return {
        sku: String(item.sku ?? "").trim(),
        newPrice: Number.isFinite(parsedPrice) ? parsedPrice : 0,
        isBundled: Boolean(item.isBundled ?? item.is_bundled),
        promoActive: Boolean(item.promoActive ?? item.promo_active),
        rationale: String(item.rationale ?? "").trim(),
      };
    })
    .filter((item) => item.sku.length > 0);

  const rawBatchIds = Array.isArray(rawArgs.escrowClaimBatchIds)
    ? rawArgs.escrowClaimBatchIds
    : Array.isArray(rawArgs.escrow_claim_batch_ids)
      ? rawArgs.escrow_claim_batch_ids
      : Array.isArray(rawArgs.escrowBatchIds)
        ? rawArgs.escrowBatchIds
        : [];

  const escrowClaimBatchIds = rawBatchIds
    .map((id) => String(id ?? "").trim())
    .filter((id) => id.length > 0);

  const resolvedPmk37 =
    typeof rawArgs.generatePmk37Pdf === "boolean"
      ? rawArgs.generatePmk37Pdf
      : (findBooleanByKeysOrPattern(
          rawArgs,
          [
            "extractPmk37Pdf",
            "preparePmk37Pdf",
            "createPmk37Pdf",
            "generate_pmk37_pdf",
            "pmk37Pdf",
          ],
          /pmk.*37|pph.*22.*pdf/i,
        ) ?? Boolean(taxResult?.pmk37ExemptEligible));

  const resolvedSapa =
    typeof rawArgs.prepareSapaChecklist === "boolean"
      ? rawArgs.prepareSapaChecklist
      : (findBooleanByKeysOrPattern(
          rawArgs,
          [
            "generateSapaChecklist",
            "createSapaChecklist",
            "prepare_sapa_checklist",
            "sapaChecklist",
          ],
          /sapa.*checklist|checklist.*sapa/i,
        ) ?? Boolean(taxResult?.sapaEligible));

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
        skuIds: args?.skuIds,
        includeTaxExempt: args?.includeTaxExempt,
        includeSapaDiscount: args?.includeSapaDiscount,
      }),
  };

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
              "Key wajib `skuUpdates`: daftar usulan perubahan harga/bundling/promo SKU.",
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
              "Key wajib `escrowClaimBatchIds`: daftar batchId settlement yang diajukan draf klaim selisih escrow-nya.",
          },
          generatePmk37Pdf: {
            type: "boolean",
            description:
              "Key wajib `generatePmk37Pdf` (harus persis bernama `generatePmk37Pdf`): true jika toko layak menyiapkan PDF Surat Pernyataan Omzet PMK 37/2025.",
          },
          prepareSapaChecklist: {
            type: "boolean",
            description:
              "Key wajib `prepareSapaChecklist` (harus persis bernama `prepareSapaChecklist`): true jika toko layak menyiapkan checklist pendaftaran diskon 50% Lapis 1 SAPA UMKM.",
          },
          executiveSummary: {
            type: "string",
            description:
              "Key wajib `executiveSummary`: ringkasan eksekutif singkat dan tajam dalam Bahasa Indonesia natural untuk Kartu Persetujuan HITL.",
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

  return [
    fetchStoreAndSettlementDataTool,
    runMarginAndEscrowAuditTool,
    evaluateTaxAndSapaComplianceTool,
    simulateMarginRescueScenariosTool,
    proposeAndApplyRescueBundleTool,
  ];
}
