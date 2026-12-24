import { GoogleGenAI, type Interactions } from "@google/genai";
import type {
  AgentRunResult,
  AgentTool,
  GatheredToolResult,
  ResumeAgentInput,
  ResumeAgentResult,
  RunAgentInput,
  TraceStep,
} from "./types.js";

const PHASE1_MODEL = "gemini-3.5-flash-lite";
const PHASE2_PRIMARY_MODEL = "gemini-4-hydrogen";
const PHASE2_FALLBACK_MODEL = "gemini-3.5-flash-lite";
const RESUME_DETERMINISTIC_MODEL = "deterministic-fallback";
const DEFAULT_MAX_PHASE1_TURNS = 8;
const RATE_LIMIT_RETRY_BACKOFF_MS = 1_500;

const DEFAULT_PHASE1_INSTRUCTION = [
  "Kamu adalah asisten pengumpul data.",
  "Gunakan tool yang tersedia untuk mengumpulkan seluruh data dan hasil kalkulasi yang dibutuhkan.",
  "Jangan menghitung angka bisnis sendiri; ambil semua angka dari hasil tool.",
  "Setelah seluruh tool selesai dipanggil, langsung balas sangat singkat hanya dengan \"DATA_READY\" tanpa menulis ringkasan Markdown panjang.",
].join(" ");

const DEFAULT_PHASE2_INSTRUCTION = [
  "Kamu adalah asisten pengambil keputusan berdasarkan fakta.",
  "Gunakan hanya angka, periode, dan fakta persis dari hasil tool Fase 1 tanpa menghitung ulang atau mengarang angka baru, serta pertahankan penyebutan periode resmi sesuai data tool (\"Jan–Nov 2026\" untuk akumulasi YTD berjalan dan \"Desember 2026\" untuk periode audit aktif).",
  "Saat ada aksi perubahan yang memerlukan persetujuan pengguna dan belum ada keputusan manusia, langsung panggil tool persetujuan yang tersedia agar pengguna dapat meninjau paket aksinya.",
  "Saat keputusan manusia sudah diterima dari hasil tool, langsung sampaikan ringkasan akhirnya tanpa memanggil tool lagi.",
  "Untuk program SAPA UMKM (Permen UMKM No. 3/2026), jelaskan secara akurat bahwa diskon 50% berlaku khusus untuk biaya Lapis 1 (biaya admin, komisi dasar, dan biaya aplikasi dasar toko), sementara biaya Lapis 2 dan Lapis 3 (logistik/ongkir, iklan, promo/Growth Xtra, afiliasi, serta biaya pemrosesan pesanan) tetap berlaku penuh 100%.",
  "Untuk status keputusan HITL, sampaikan secara eksplisit sesuai nilai approved: jika approved bernilai true, nyatakan bahwa paket aksi telah disetujui secara eksplisit oleh pemilik toko/manusia melalui gerbang persetujuan HITL sebelum diterapkan; jika false, nyatakan bahwa aksi ditolak oleh pemilik toko/manusia sehingga seluruh data toko tetap utuh.",
  "Dalam ringkasan eksekutif maupun ringkasan akhir, cantumkan ketiga pilar kepatuhan secara lengkap sesuai hasil tool: (1) status bebas PPh 22 PMK 37/2025 untuk omzet YTD 2026 di bawah Rp500 juta (gabungan Jan–Nov 2026 dan Desember 2026), (2) pelacakan bukti pungut tambahan bersaldo negatif akibat retur PPh 22 Desember 2026 (tegaskan sebagai kredit pajak/pengurang bukan restitusi tunai, beserta nominal negatif dan jumlah paket retur dari hasil tool), serta (3) kelayakan diskon 50% biaya Lapis 1 SAPA UMKM.",
  "Tulis jawaban langsung kepada pemilik toko dalam Bahasa Indonesia yang ringkas, tajam, dan natural untuk dibaca cepat dalam demo singkat.",
].join(" ");

function nowIso(): string {
  return new Date().toISOString();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createSimulatedRateLimitError(model: string): Error & { status: number } {
  const err = new Error(
    `429 RESOURCE_EXHAUSTED (simulated rate limit on ${model})`,
  ) as Error & { status: number };
  err.status = 429;
  return err;
}

function getClient(apiKey?: string): GoogleGenAI {
  const key = apiKey ?? process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY belum diset di environment.");
  }
  return new GoogleGenAI({ apiKey: key });
}

function resolvePhase2Model(simulateRateLimit?: boolean): string {
  if (simulateRateLimit) {
    return PHASE2_PRIMARY_MODEL;
  }
  return process.env.USE_MAIN_MODEL_FOR_PHASE2 === "false"
    ? PHASE2_FALLBACK_MODEL
    : PHASE2_PRIMARY_MODEL;
}

type FallbackErrorCategory = "rate_limit" | "transient_server";

interface FallbackErrorInfo {
  eligible: boolean;
  category?: FallbackErrorCategory;
  statusCode?: number;
  code?: string;
  reasonLabel: string;
}

const TRANSIENT_SERVER_STATUSES = new Set([500, 502, 503, 504]);
const RATE_LIMIT_PATTERN = /429|RESOURCE_EXHAUSTED|rate_limit/i;
const TRANSIENT_SERVER_PATTERN =
  /service_unavailable|\bUNAVAILABLE\b|high demand|overloaded/i;

function readNumericStatus(...candidates: unknown[]): number | undefined {
  for (const val of candidates) {
    if (typeof val === "number" && Number.isFinite(val)) {
      return val;
    }
  }
  return undefined;
}

function readStringField(...candidates: unknown[]): string | undefined {
  for (const val of candidates) {
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }
  return undefined;
}

function classifyFallbackError(err: unknown): FallbackErrorInfo {
  if (!err || typeof err !== "object") {
    return { eligible: false, reasonLabel: "unknown_error" };
  }

  const record = err as {
    status?: unknown;
    statusCode?: unknown;
    message?: unknown;
    cause?: {
      status?: unknown;
      statusCode?: unknown;
      message?: unknown;
      code?: unknown;
    };
    error?: {
      code?: unknown;
      status?: unknown;
      message?: unknown;
      error?: {
        code?: unknown;
        status?: unknown;
        message?: unknown;
      };
    };
  };

  const statusCode = readNumericStatus(
    record.status,
    record.statusCode,
    record.cause?.statusCode,
    record.cause?.status,
    record.error?.error?.code,
    record.error?.code,
  );

  const code = readStringField(
    record.error?.error?.code,
    record.error?.code,
    record.error?.error?.status,
    record.error?.status,
    record.cause?.code,
  );

  const combinedText = [
    code,
    readStringField(
      record.message,
      record.error?.error?.message,
      record.error?.message,
      record.cause?.message,
    ),
  ]
    .filter(Boolean)
    .join(" ");

  const formatReason = (fallbackTag: string): string => {
    if (statusCode !== undefined && code) return `${statusCode} (${code})`;
    if (statusCode !== undefined) return `${statusCode} (${fallbackTag})`;
    if (code) return code;
    return fallbackTag;
  };

  if (statusCode === 429 || RATE_LIMIT_PATTERN.test(combinedText)) {
    return {
      eligible: true,
      category: "rate_limit",
      statusCode,
      code,
      reasonLabel: formatReason("RESOURCE_EXHAUSTED"),
    };
  }

  if (
    (statusCode !== undefined && TRANSIENT_SERVER_STATUSES.has(statusCode)) ||
    TRANSIENT_SERVER_PATTERN.test(combinedText)
  ) {
    return {
      eligible: true,
      category: "transient_server",
      statusCode,
      code,
      reasonLabel: formatReason("service_unavailable"),
    };
  }

  return {
    eligible: false,
    statusCode,
    code,
    reasonLabel: formatReason("non_fallback_error"),
  };
}

/**
 * Memeriksa apakah error SDK (429 rate limit atau 500/502/503/504 gangguan server sementara)
 * layak ditangani dengan auto-fallback ke model cadangan.
 */
export function isFallbackEligibleError(err: unknown): boolean {
  return classifyFallbackError(err).eligible;
}

function extractModelText(interaction: Interactions.Interaction): string {
  if (interaction.output_text) {
    return interaction.output_text;
  }
  const chunks: string[] = [];
  for (const step of interaction.steps ?? []) {
    if (step.type === "model_output") {
      for (const item of step.content ?? []) {
        if (item.type === "text" && item.text) {
          chunks.push(item.text);
        }
      }
    }
  }
  return chunks.join("\n").trim();
}

function extractFunctionCalls(
  interaction: Interactions.Interaction,
): Interactions.FunctionCallStep[] {
  return (interaction.steps ?? []).filter(
    (step): step is Interactions.FunctionCallStep => step.type === "function_call",
  );
}

function serializeToolResult(result: unknown): string {
  return typeof result === "string" ? result : JSON.stringify(result);
}

async function runPhase1GatherLoop(
  ai: GoogleGenAI,
  userPrompt: string,
  autoTools: AgentTool[],
  systemInstruction: string,
  maxTurns: number,
  traceSteps: TraceStep[],
): Promise<{ gatheredResults: GatheredToolResult[]; phase1Summary: string }> {
  const gatheredResults: GatheredToolResult[] = [];

  if (autoTools.length === 0) {
    return { gatheredResults, phase1Summary: "" };
  }

  const declarations: Interactions.Tool[] = autoTools.map((tool) => tool.declaration);
  const toolMap = new Map(
    autoTools.map((tool) => [tool.declaration.name ?? "", tool]),
  );

  let previousInteractionId: string | undefined;
  let nextInput: Interactions.CreateModelInteractionParamsNonStreaming["input"] = userPrompt;

  for (let turn = 1; turn <= maxTurns; turn++) {
    const interaction = await ai.interactions.create({
      model: PHASE1_MODEL,
      system_instruction: systemInstruction,
      input: nextInput,
      tools: declarations,
      ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
    });

    previousInteractionId = interaction.id;
    const functionCalls = extractFunctionCalls(interaction);

    if (functionCalls.length === 0) {
      const text = extractModelText(interaction);
      traceSteps.push({
        phase: "phase1",
        turn,
        type: "model_output",
        model: PHASE1_MODEL,
        text,
        timestamp: nowIso(),
      });
      return { gatheredResults, phase1Summary: text };
    }

    const functionResults: Interactions.FunctionResultStep[] = [];

    for (const call of functionCalls) {
      const args = (call.arguments ?? {}) as Record<string, unknown>;
      traceSteps.push({
        phase: "phase1",
        turn,
        type: "tool_call",
        model: PHASE1_MODEL,
        toolName: call.name,
        callId: call.id,
        args,
        timestamp: nowIso(),
      });

      const tool = toolMap.get(call.name);
      if (!tool?.handler) {
        const errorMsg = `Tool "${call.name}" tidak tersedia pada Fase 1.`;
        gatheredResults.push({
          callId: call.id,
          toolName: call.name,
          args,
          result: { error: errorMsg },
          isError: true,
        });
        traceSteps.push({
          phase: "phase1",
          turn,
          type: "tool_result",
          model: PHASE1_MODEL,
          toolName: call.name,
          callId: call.id,
          error: errorMsg,
          timestamp: nowIso(),
        });
        functionResults.push({
          type: "function_result",
          call_id: call.id,
          name: call.name,
          is_error: true,
          result: errorMsg,
        });
        continue;
      }

      try {
        const output = await tool.handler(args);
        gatheredResults.push({
          callId: call.id,
          toolName: call.name,
          args,
          result: output,
        });
        traceSteps.push({
          phase: "phase1",
          turn,
          type: "tool_result",
          model: PHASE1_MODEL,
          toolName: call.name,
          callId: call.id,
          result: output,
          timestamp: nowIso(),
        });
        functionResults.push({
          type: "function_result",
          call_id: call.id,
          name: call.name,
          result: serializeToolResult(output),
        });
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        gatheredResults.push({
          callId: call.id,
          toolName: call.name,
          args,
          result: { error: errorMsg },
          isError: true,
        });
        traceSteps.push({
          phase: "phase1",
          turn,
          type: "tool_result",
          model: PHASE1_MODEL,
          toolName: call.name,
          callId: call.id,
          error: errorMsg,
          timestamp: nowIso(),
        });
        functionResults.push({
          type: "function_result",
          call_id: call.id,
          name: call.name,
          is_error: true,
          result: errorMsg,
        });
      }
    }

    // Kirim ulang seluruh declarations dan previous_interaction_id sesuai aturan Interactions API.
    nextInput = functionResults;
  }

  throw new Error(`Fase 1 melebihi batas maksimum ${maxTurns} giliran.`);
}

async function invokeInteraction(
  ai: GoogleGenAI,
  params: Interactions.CreateModelInteractionParamsNonStreaming,
  options?: { disableSdkRetries?: boolean; simulateRateLimit?: boolean },
): Promise<Interactions.Interaction> {
  if (options?.simulateRateLimit) {
    throw createSimulatedRateLimitError(params.model);
  }
  const requestOptions = options?.disableSdkRetries
    ? { retries: { strategy: "none" as const } }
    : undefined;
  return ai.interactions.create({ ...params, stream: false }, requestOptions);
}

async function createPhase2InteractionWithFallback(
  ai: GoogleGenAI,
  params: Omit<Interactions.CreateModelInteractionParamsNonStreaming, "model" | "stream">,
  preferredModel: string,
  traceSteps: TraceStep[],
  simulateRateLimit?: boolean,
): Promise<{
  interaction: Interactions.Interaction;
  modelUsed: string;
  fallbackUsed: boolean;
}> {
  const canFallback = preferredModel !== PHASE2_FALLBACK_MODEL;
  const shouldSimulatePrimary429 = Boolean(simulateRateLimit && canFallback);

  const runFallbackCall = async (errorDetail: string) => {
    traceSteps.push({
      phase: "phase2",
      turn: 1,
      type: "fallback",
      model: PHASE2_FALLBACK_MODEL,
      error: errorDetail,
      timestamp: nowIso(),
    });

    const interaction = await invokeInteraction(ai, {
      ...params,
      model: PHASE2_FALLBACK_MODEL,
    });
    return {
      interaction,
      modelUsed: PHASE2_FALLBACK_MODEL,
      fallbackUsed: true,
    };
  };

  try {
    const interaction = await invokeInteraction(
      ai,
      { ...params, model: preferredModel },
      { disableSdkRetries: canFallback, simulateRateLimit: shouldSimulatePrimary429 },
    );
    return { interaction, modelUsed: preferredModel, fallbackUsed: false };
  } catch (err) {
    if (!canFallback || !isFallbackEligibleError(err)) {
      throw err;
    }

    const firstInfo = classifyFallbackError(err);

    // Untuk 503 / service_unavailable / 5xx sementara: langsung fallback cepat tanpa menunggu retry-after.
    if (firstInfo.category === "transient_server") {
      return runFallbackCall(
        `${firstInfo.reasonLabel} pada ${preferredModel}; langsung auto-fallback cepat ke ${PHASE2_FALLBACK_MODEL} tanpa menunggu retry-after.`,
      );
    }

    // Untuk 429: lakukan 1x retry backoff singkat sebelum berpindah ke model cadangan.
    await sleep(RATE_LIMIT_RETRY_BACKOFF_MS);
    try {
      const interaction = await invokeInteraction(
        ai,
        { ...params, model: preferredModel },
        { disableSdkRetries: true, simulateRateLimit: shouldSimulatePrimary429 },
      );
      return { interaction, modelUsed: preferredModel, fallbackUsed: false };
    } catch (retryErr) {
      if (!isFallbackEligibleError(retryErr)) {
        throw retryErr;
      }

      const retryInfo = classifyFallbackError(retryErr);
      const reasonPrefix = shouldSimulatePrimary429
        ? `Simulasi ${retryInfo.reasonLabel}`
        : retryInfo.reasonLabel;
      return runFallbackCall(
        `${reasonPrefix} pada ${preferredModel} setelah 1x retry (${RATE_LIMIT_RETRY_BACKOFF_MS}ms); auto-fallback ke ${PHASE2_FALLBACK_MODEL}.`,
      );
    }
  }
}

function buildDeterministicResumeFallbackText(
  input: ResumeAgentInput,
  reasonLabel: string,
): string {
  const decisionLine = input.decision.approved
    ? `Aksi "${input.toolName}" telah disetujui secara eksplisit oleh pengguna/manusia melalui gerbang persetujuan HITL dan diterapkan sesuai hasil eksekusi.`
    : `Aksi "${input.toolName}" telah ditolak secara eksplisit oleh pengguna/manusia melalui gerbang persetujuan HITL sehingga tidak ada perubahan data yang diterapkan.`;

  const detailLine =
    input.decision.resultData !== undefined
      ? `Detail status terverifikasi: ${serializeToolResult(input.decision.resultData)}`
      : "Detail status terverifikasi: tanpa payload tambahan.";

  return [
    decisionLine,
    detailLine,
    `Catatan: Ringkasan ini dibuat melalui mode fallback deterministik karena model mengalami gangguan ${reasonLabel} saat melanjutkan sesi.`,
  ].join("\n");
}

/**
 * Menjalankan mesin orkestrasi AI Agent Opsi B:
 * Fase 1 (auto tools via flash-lite) -> Fase 2 (reasoning & cegat HITL via model utama/fallback).
 */
export async function runAgent(input: RunAgentInput): Promise<AgentRunResult> {
  const ai = getClient(input.apiKey);
  const traceSteps: TraceStep[] = [];

  const autoTools = input.tools.filter((tool) => tool.mode === "auto");
  const hitlTools = input.tools.filter((tool) => tool.mode === "hitl_gate");

  const { gatheredResults, phase1Summary } = await runPhase1GatherLoop(
    ai,
    input.userPrompt,
    autoTools,
    input.phase1SystemInstruction ?? DEFAULT_PHASE1_INSTRUCTION,
    input.maxPhase1Turns ?? DEFAULT_MAX_PHASE1_TURNS,
    traceSteps,
  );

  const phase2Input = [
    `Permintaan pengguna: ${input.userPrompt}`,
    "",
    "Data & hasil kalkulasi terverifikasi dari Fase 1:",
    JSON.stringify(gatheredResults, null, 2),
    ...(phase1Summary ? ["", `Ringkasan Fase 1: ${phase1Summary}`] : []),
  ].join("\n");

  const hitlDeclarations: Interactions.Tool[] = hitlTools.map((tool) => tool.declaration);
  const preferredPhase2Model = resolvePhase2Model(input.simulateRateLimit);

  const { interaction, modelUsed, fallbackUsed } =
    await createPhase2InteractionWithFallback(
      ai,
      {
        system_instruction: input.phase2SystemInstruction ?? DEFAULT_PHASE2_INSTRUCTION,
        input: phase2Input,
        ...(hitlDeclarations.length > 0 ? { tools: hitlDeclarations } : {}),
      },
      preferredPhase2Model,
      traceSteps,
      input.simulateRateLimit,
    );

  const hitlToolMap = new Map(
    hitlTools.map((tool) => [tool.declaration.name ?? "", tool]),
  );
  const hitlCall = extractFunctionCalls(interaction).find((call) =>
    hitlToolMap.has(call.name),
  );

  if (hitlCall) {
    const rawArgs = (hitlCall.arguments ?? {}) as Record<string, unknown>;
    const matchedHitlTool = hitlToolMap.get(hitlCall.name);
    const proposedArgs = matchedHitlTool?.normalizeArgs
      ? matchedHitlTool.normalizeArgs(rawArgs, gatheredResults)
      : rawArgs;
    traceSteps.push({
      phase: "phase2",
      turn: 1,
      type: "hitl_intercept",
      model: modelUsed,
      toolName: hitlCall.name,
      callId: hitlCall.id,
      args: proposedArgs,
      timestamp: nowIso(),
    });

    return {
      status: "awaiting_approval",
      interactionId: interaction.id,
      callId: hitlCall.id,
      modelUsed,
      fallbackUsed,
      toolName: hitlCall.name,
      proposedArgs,
      traceSteps,
      gatheredResults,
    };
  }

  const finalText = extractModelText(interaction);
  traceSteps.push({
    phase: "phase2",
    turn: 1,
    type: "model_output",
    model: modelUsed,
    text: finalText,
    timestamp: nowIso(),
  });

  return {
    status: "completed",
    interactionId: interaction.id,
    modelUsed,
    fallbackUsed,
    finalText,
    traceSteps,
    gatheredResults,
  };
}

/**
 * Melanjutkan sesi interaksi yang tertunda setelah manusia memutuskan Approve atau Reject.
 */
export async function resumeAgent(input: ResumeAgentInput): Promise<ResumeAgentResult> {
  const ai = getClient(input.apiKey);
  const traceSteps: TraceStep[] = [...(input.traceSteps ?? [])];
  const hitlDeclarations: Interactions.Tool[] = input.hitlTools.map(
    (tool) => tool.declaration,
  );

  const functionResultPayload = {
    approved: input.decision.approved,
    status: input.decision.approved ? "approved_and_applied" : "rejected_by_human",
    resultData: input.decision.resultData ?? null,
  };

  traceSteps.push({
    phase: "resume",
    turn: 1,
    type: "tool_result",
    model: input.modelUsed,
    toolName: input.toolName,
    callId: input.callId,
    result: functionResultPayload,
    timestamp: nowIso(),
  });

  const resumeStep: Interactions.FunctionResultStep = {
    type: "function_result",
    call_id: input.callId,
    name: input.toolName,
    result: serializeToolResult(functionResultPayload),
  };

  // Wajib kirim ulang hitlTools beserta previous_interaction_id dan modelUsed yang sama.
  const resumeParams: Interactions.CreateModelInteractionParamsNonStreaming = {
    model: input.modelUsed,
    previous_interaction_id: input.interactionId,
    system_instruction: input.phase2SystemInstruction ?? DEFAULT_PHASE2_INSTRUCTION,
    tools: hitlDeclarations,
    input: [resumeStep],
  };

  const buildResumeFallbackResult = (errorInfo: FallbackErrorInfo, retried: boolean) => {
    const retryNote = retried ? ` setelah 1x retry (${RATE_LIMIT_RETRY_BACKOFF_MS}ms)` : " (fallback cepat tanpa menunggu retry-after)";
    traceSteps.push({
      phase: "resume",
      turn: 1,
      type: "fallback",
      model: RESUME_DETERMINISTIC_MODEL,
      error: `${errorInfo.reasonLabel} pada ${input.modelUsed} saat resumeAgent${retryNote}; beralih ke ringkasan deterministik aman.`,
      timestamp: nowIso(),
    });
    const fallbackText = buildDeterministicResumeFallbackText(
      input,
      errorInfo.reasonLabel,
    );
    traceSteps.push({
      phase: "resume",
      turn: 1,
      type: "model_output",
      model: RESUME_DETERMINISTIC_MODEL,
      text: fallbackText,
      timestamp: nowIso(),
    });
    return {
      status: "completed" as const,
      interactionId: input.interactionId,
      modelUsed: RESUME_DETERMINISTIC_MODEL,
      fallbackUsed: true,
      finalText: fallbackText,
      traceSteps,
    };
  };

  let interaction: Interactions.Interaction;
  try {
    interaction = await invokeInteraction(ai, resumeParams, {
      disableSdkRetries: true,
      simulateRateLimit: input.simulateRateLimit,
    });
  } catch (err) {
    if (!isFallbackEligibleError(err)) {
      throw err;
    }

    const firstInfo = classifyFallbackError(err);
    if (firstInfo.category === "transient_server") {
      return buildResumeFallbackResult(firstInfo, false);
    }

    await sleep(RATE_LIMIT_RETRY_BACKOFF_MS);
    try {
      interaction = await invokeInteraction(ai, resumeParams, {
        disableSdkRetries: true,
        simulateRateLimit: input.simulateRateLimit,
      });
    } catch (retryErr) {
      if (!isFallbackEligibleError(retryErr)) {
        throw retryErr;
      }

      // previous_interaction_id tidak dapat berpindah lintas model, jadi gunakan ringkasan deterministik aman.
      return buildResumeFallbackResult(classifyFallbackError(retryErr), true);
    }
  }

  const followUpCall = extractFunctionCalls(interaction)[0];
  if (followUpCall) {
    const rawArgs = (followUpCall.arguments ?? {}) as Record<string, unknown>;
    const matchedHitlTool = input.hitlTools.find(
      (tool) => tool.declaration.name === followUpCall.name,
    );
    const proposedArgs = matchedHitlTool?.normalizeArgs
      ? matchedHitlTool.normalizeArgs(rawArgs, [])
      : rawArgs;
    traceSteps.push({
      phase: "resume",
      turn: 2,
      type: "hitl_intercept",
      model: input.modelUsed,
      toolName: followUpCall.name,
      callId: followUpCall.id,
      args: proposedArgs,
      timestamp: nowIso(),
    });
    return {
      status: "awaiting_approval",
      interactionId: interaction.id,
      modelUsed: input.modelUsed,
      fallbackUsed: false,
      finalText: extractModelText(interaction),
      traceSteps,
      callId: followUpCall.id,
      toolName: followUpCall.name,
      proposedArgs,
    };
  }

  const finalText = extractModelText(interaction);
  traceSteps.push({
    phase: "resume",
    turn: 1,
    type: "model_output",
    model: input.modelUsed,
    text: finalText,
    timestamp: nowIso(),
  });

  return {
    status: "completed",
    interactionId: interaction.id,
    modelUsed: input.modelUsed,
    fallbackUsed: false,
    finalText,
    traceSteps,
  };
}
