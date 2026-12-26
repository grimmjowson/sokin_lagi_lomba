import { resumeAgent, runAgent } from "./engine";
import type { AgentPorts } from "./ports";
import {
  createKawalMarginHitlTools,
  createKawalMarginTools,
  type ProposeRescueBundleArgs,
} from "./tools";
import type {
  GatheredToolResult,
  HitlDecision,
  ResumeAgentResult,
  TraceStep,
} from "./types";

export const DEFAULT_AUDIT_STORE_ID = "demo-cantika";
export const DEFAULT_AUDIT_PERIOD = "DEC-2026";
export const DEFAULT_HITL_TOOL_NAME = "propose_and_apply_rescue_bundle";

export interface EditableHitlParamsView {
  accBundlePrice: number;
  fshReprice: number;
  generatePmk37Pdf: boolean;
  prepareSapaChecklist: boolean;
}

export interface UiTraceStep {
  id: string;
  order: number;
  toolName: string;
  access: "READ" | "COMPUTE" | "HITL-LOCKED WRITE";
  status: "pending" | "running" | "done" | "paused" | "rejected";
  durationMs?: number;
  summary: string;
}

export interface RunKawalMarginAuditInput {
  ports: AgentPorts;
  storeId?: string;
  period?: string;
  userPrompt?: string;
  simulateRateLimit?: boolean;
  apiKey?: string;
}

export interface RunKawalMarginAuditAwaitingResult {
  status: "awaiting_approval";
  storeId: string;
  period: string;
  actionId: string;
  interactionId: string;
  callId: string;
  modelUsed: string;
  fallbackUsed: boolean;
  fallbackTriggered: boolean;
  toolName: string;
  proposal: ProposeRescueBundleArgs;
  proposedArgs: ProposeRescueBundleArgs;
  editableParams: EditableHitlParamsView;
  traceSteps: UiTraceStep[];
  rawTraceSteps: TraceStep[];
  gatheredResults: GatheredToolResult[];
}

export interface RunKawalMarginAuditCompletedResult {
  status: "completed";
  storeId: string;
  period: string;
  interactionId: string;
  modelUsed: string;
  fallbackUsed: boolean;
  fallbackTriggered: boolean;
  finalText: string;
  traceSteps: UiTraceStep[];
  rawTraceSteps: TraceStep[];
  gatheredResults: GatheredToolResult[];
}

export type RunKawalMarginAuditResult =
  | RunKawalMarginAuditAwaitingResult
  | RunKawalMarginAuditCompletedResult;

export interface ResumeKawalMarginAuditInput {
  ports?: AgentPorts;
  interactionId: string;
  callId: string;
  modelUsed: string;
  toolName?: string;
  decision: HitlDecision;
  traceSteps?: TraceStep[];
  apiKey?: string;
  simulateRateLimit?: boolean;
}

const TOOL_ACCESS_MAP: Record<string, UiTraceStep["access"]> = {
  fetch_store_and_settlement_data: "READ",
  run_margin_and_escrow_audit: "COMPUTE",
  evaluate_tax_and_sapa_compliance: "COMPUTE",
  simulate_margin_rescue_scenarios: "COMPUTE",
  propose_and_apply_rescue_bundle: "HITL-LOCKED WRITE",
};

const TOOL_SUMMARY_MAP: Record<string, string> = {
  fetch_store_and_settlement_data:
    "Memuat profil toko, katalog SKU, dan batch rekonsiliasi escrow.",
  run_margin_and_escrow_audit:
    "Menghitung laba bersih per SKU, take-rate efektif, dan selisih escrow deterministik.",
  evaluate_tax_and_sapa_compliance:
    "Mengevaluasi bebas PPh 22 PMK 37/2025, saldo negatif retur, dan syarat SAPA UMKM Lapis 1.",
  simulate_margin_rescue_scenarios:
    "Mensimulasikan proyeksi laba bersih Before vs After (Bundle/Repricing + Pajak + SAPA 50%).",
  propose_and_apply_rescue_bundle:
    "Berhenti otomatis di gerbang HITL — menunggu verifikasi dan persetujuan pemilik toko.",
};

export function buildDefaultAuditPrompt(storeId: string, period: string): string {
  return (
    `Lakukan audit margin penuh untuk toko ${storeId} periode ${period}: ` +
    "ambil data toko & settlement, jalankan audit margin dan selisih escrow dengan ambang batas 10%, " +
    "evaluasi kepatuhan pajak PMK 37/2025 & kelayakan diskon 50% Lapis 1 SAPA UMKM, " +
    "simulasikan skenario penyelamatan margin (termasuk bebas PPh 22 dan diskon SAPA UMKM), " +
    "lalu ajukan paket aksi penyelamatan terpadu untuk persetujuan pemilik toko."
  );
}

/**
 * Memetakan argumen proposal tool ke-5 (ProposeRescueBundleArgs) ke bentuk parameter
 * ringkas yang dapat diedit di Kartu Persetujuan HITL Frontend.
 */
export function mapProposalToEditableParams(
  proposedArgs: Record<string, unknown>,
  gatheredResults?: GatheredToolResult[],
): EditableHitlParamsView {
  const skuUpdates = Array.isArray(proposedArgs.skuUpdates)
    ? (proposedArgs.skuUpdates as Array<Record<string, unknown>>)
    : [];

  const accUpdate = skuUpdates.find((item) => item?.sku === "ACC-JPT-01");
  const fshUpdate = skuUpdates.find((item) => item?.sku === "FSH-BLS-02");

  const accPrice = Number(accUpdate?.newPrice);
  const fshPrice = Number(fshUpdate?.newPrice);

  let pmk37Eligible: boolean | undefined;
  let sapaEligible: boolean | undefined;
  if (Array.isArray(gatheredResults)) {
    for (let i = gatheredResults.length - 1; i >= 0; i--) {
      const entry = gatheredResults[i];
      if (
        entry.toolName === "evaluate_tax_and_sapa_compliance" &&
        !entry.isError &&
        entry.result &&
        typeof entry.result === "object"
      ) {
        const rec = entry.result as Record<string, unknown>;
        if (typeof rec.pmk37ExemptEligible === "boolean") {
          pmk37Eligible = rec.pmk37ExemptEligible;
        }
        if (typeof rec.sapaEligible === "boolean") {
          sapaEligible = rec.sapaEligible;
        }
        break;
      }
    }
  }

  // Fail-closed: only enable tax/SAPA flags when explicitly true AND not ruled ineligible by engine.
  const proposedPmk37 = proposedArgs.generatePmk37Pdf === true;
  const proposedSapa = proposedArgs.prepareSapaChecklist === true;

  return {
    accBundlePrice: Number.isFinite(accPrice) && accPrice > 0 ? accPrice : 49_000,
    fshReprice: Number.isFinite(fshPrice) && fshPrice > 0 ? fshPrice : 115_000,
    generatePmk37Pdf: pmk37Eligible === false ? false : proposedPmk37,
    prepareSapaChecklist: sapaEligible === false ? false : proposedSapa,
  };
}

/**
 * Mengonversi trace mentah mesin Opsi B menjadi daftar langkah ringkas untuk UI Frontend,
 * termasuk durasi eksekusi (`durationMs`), status error (`rejected`), retry, dan event fallback.
 */
export function mapTraceStepsToUi(traceSteps: TraceStep[]): UiTraceStep[] {
  const steps: UiTraceStep[] = [];
  const callStartById = new Map<string, number>();
  const callStartByTool = new Map<string, number>();
  let order = 1;

  for (const step of traceSteps) {
    const stepMs = Date.parse(step.timestamp);

    if (step.type === "tool_call" && step.toolName) {
      if (Number.isFinite(stepMs)) {
        if (step.callId) callStartById.set(step.callId, stepMs);
        callStartByTool.set(step.toolName, stepMs);
      }
      continue;
    }

    if (step.type === "fallback") {
      steps.push({
        id: `step-${order}`,
        order,
        toolName: "model_fallback",
        access: "COMPUTE",
        status: "done",
        summary:
          step.error?.trim() ||
          `Auto-fallback ke model cadangan (${step.model}).`,
      });
      order += 1;
      continue;
    }

    if (!step.toolName) continue;
    if (step.type !== "tool_result" && step.type !== "hitl_intercept") continue;

    const toolName = step.toolName;
    const isHitl = step.type === "hitl_intercept";
    const status: UiTraceStep["status"] = isHitl
      ? "paused"
      : step.error
        ? "rejected"
        : "done";
    const summary = step.error
      ? `Error: ${step.error}`
      : (TOOL_SUMMARY_MAP[toolName] ?? `Menjalankan ${toolName}.`);

    let durationMs: number | undefined;
    if (!isHitl && Number.isFinite(stepMs)) {
      const startMs =
        (step.callId ? callStartById.get(step.callId) : undefined) ??
        callStartByTool.get(toolName);
      if (startMs !== undefined && Number.isFinite(startMs)) {
        durationMs = Math.max(0, stepMs - startMs);
      }
    }

    steps.push({
      id: `step-${order}`,
      order,
      toolName,
      access:
        TOOL_ACCESS_MAP[toolName] ??
        (isHitl ? "HITL-LOCKED WRITE" : "COMPUTE"),
      status,
      ...(durationMs !== undefined ? { durationMs } : {}),
      summary,
    });
    order += 1;
  }

  return steps;
}

/**
 * Menjalankan misi audit 2-tier (Fase 1 -> Fase 2) dan otomatis menyimpan pending action
 * ke `ports.actionStore` saat agen berhenti di gerbang HITL.
 */
export async function runKawalMarginAudit(
  input: RunKawalMarginAuditInput,
): Promise<RunKawalMarginAuditResult> {
  const storeId = input.storeId?.trim() || DEFAULT_AUDIT_STORE_ID;
  const period = input.period?.trim() || DEFAULT_AUDIT_PERIOD;
  const userPrompt =
    input.userPrompt?.trim() || buildDefaultAuditPrompt(storeId, period);

  const tools = createKawalMarginTools(input.ports);
  const runResult = await runAgent({
    userPrompt,
    tools,
    simulateRateLimit: input.simulateRateLimit,
    apiKey: input.apiKey,
  });

  const fallbackUsed = Boolean(runResult.fallbackUsed);
  const uiTraceSteps = mapTraceStepsToUi(runResult.traceSteps);

  if (runResult.status === "awaiting_approval") {
    const pendingAction = await input.ports.actionStore.savePendingAction({
      interactionId: runResult.interactionId,
      callId: runResult.callId,
      modelUsed: runResult.modelUsed,
      toolName: runResult.toolName,
      proposedChanges: runResult.proposedArgs,
    });

    const proposedArgs = runResult.proposedArgs as ProposeRescueBundleArgs;

    return {
      status: "awaiting_approval",
      storeId,
      period,
      actionId: pendingAction.actionId,
      interactionId: runResult.interactionId,
      callId: runResult.callId,
      modelUsed: runResult.modelUsed,
      fallbackUsed,
      fallbackTriggered: fallbackUsed,
      toolName: runResult.toolName,
      proposal: proposedArgs,
      proposedArgs,
      editableParams: mapProposalToEditableParams(
        runResult.proposedArgs,
        runResult.gatheredResults,
      ),
      traceSteps: uiTraceSteps,
      rawTraceSteps: runResult.traceSteps,
      gatheredResults: runResult.gatheredResults,
    };
  }

  return {
    status: "completed",
    storeId,
    period,
    interactionId: runResult.interactionId,
    modelUsed: runResult.modelUsed,
    fallbackUsed,
    fallbackTriggered: fallbackUsed,
    finalText: runResult.finalText,
    traceSteps: uiTraceSteps,
    rawTraceSteps: runResult.traceSteps,
    gatheredResults: runResult.gatheredResults,
  };
}

/**
 * Helper siap pakai untuk dipanggil Backend (`POST /api/actions/[id]/decision`) setelah
 * keputusan HITL manusia disimpan, agar sesi Interactions API dilanjutkan secara aman
 * (termasuk auto-fallback deterministik bila terkena 429/5xx).
 */
export async function resumeKawalMarginAudit(
  input: ResumeKawalMarginAuditInput,
): Promise<ResumeAgentResult> {
  const hitlTools = createKawalMarginHitlTools();

  return resumeAgent({
    interactionId: input.interactionId,
    callId: input.callId,
    modelUsed: input.modelUsed,
    toolName: input.toolName ?? DEFAULT_HITL_TOOL_NAME,
    hitlTools,
    decision: input.decision,
    traceSteps: input.traceSteps,
    apiKey: input.apiKey,
    simulateRateLimit: input.simulateRateLimit,
  });
}
