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
const DEFAULT_MAX_PHASE1_TURNS = 8;

const DEFAULT_PHASE1_INSTRUCTION = [
  "Kamu adalah asisten pengumpul data.",
  "Gunakan tool yang tersedia untuk mengumpulkan seluruh data dan hasil kalkulasi yang dibutuhkan.",
  "Jangan menghitung angka bisnis sendiri; ambil semua angka dari hasil tool.",
  "Setelah seluruh data terkumpul, buat ringkasan singkat berbasis fakta dari tool.",
].join(" ");

const DEFAULT_PHASE2_INSTRUCTION = [
  "Kamu adalah asisten pengambil keputusan berdasarkan fakta.",
  "Gunakan hanya angka dan fakta yang diberikan dari ringkasan hasil tool Fase 1.",
  "Jangan menghitung ulang atau mengarang angka baru.",
  "Jika ada aksi perubahan yang perlu persetujuan pengguna, panggil tool persetujuan yang tersedia.",
].join(" ");

function nowIso(): string {
  return new Date().toISOString();
}

function getClient(apiKey?: string): GoogleGenAI {
  const key = apiKey ?? process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY belum diset di environment.");
  }
  return new GoogleGenAI({ apiKey: key });
}

function resolvePhase2Model(): string {
  return process.env.USE_MAIN_MODEL_FOR_PHASE2 === "false"
    ? PHASE2_FALLBACK_MODEL
    : PHASE2_PRIMARY_MODEL;
}

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const record = err as { status?: unknown; statusCode?: unknown; message?: unknown };
  if (record.status === 429 || record.statusCode === 429) return true;
  if (typeof record.message === "string") {
    return /429|RESOURCE_EXHAUSTED/i.test(record.message);
  }
  return false;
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

async function createPhase2InteractionWithFallback(
  ai: GoogleGenAI,
  params: Omit<Interactions.CreateModelInteractionParamsNonStreaming, "model" | "stream">,
  preferredModel: string,
  traceSteps: TraceStep[],
): Promise<{ interaction: Interactions.Interaction; modelUsed: string }> {
  try {
    // Matikan retry panjang SDK saat akan fallback ke model cadangan agar respons tidak tertahan.
    const requestOptions =
      preferredModel !== PHASE2_FALLBACK_MODEL
        ? { retries: { strategy: "none" as const } }
        : undefined;
    const interaction = await ai.interactions.create(
      { ...params, model: preferredModel, stream: false },
      requestOptions,
    );
    return { interaction, modelUsed: preferredModel };
  } catch (err) {
    if (preferredModel !== PHASE2_FALLBACK_MODEL && isRateLimitError(err)) {
      traceSteps.push({
        phase: "phase2",
        turn: 1,
        type: "fallback",
        model: PHASE2_FALLBACK_MODEL,
        error: `429 RESOURCE_EXHAUSTED pada ${preferredModel}, fallback ke ${PHASE2_FALLBACK_MODEL}.`,
        timestamp: nowIso(),
      });
      const interaction = await ai.interactions.create({
        ...params,
        model: PHASE2_FALLBACK_MODEL,
        stream: false,
      });
      return { interaction, modelUsed: PHASE2_FALLBACK_MODEL };
    }
    throw err;
  }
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
  const preferredPhase2Model = resolvePhase2Model();

  const { interaction, modelUsed } = await createPhase2InteractionWithFallback(
    ai,
    {
      system_instruction: input.phase2SystemInstruction ?? DEFAULT_PHASE2_INSTRUCTION,
      input: phase2Input,
      ...(hitlDeclarations.length > 0 ? { tools: hitlDeclarations } : {}),
    },
    preferredPhase2Model,
    traceSteps,
  );

  const hitlToolNames = new Set(hitlTools.map((tool) => tool.declaration.name ?? ""));
  const hitlCall = extractFunctionCalls(interaction).find((call) =>
    hitlToolNames.has(call.name),
  );

  if (hitlCall) {
    const proposedArgs = (hitlCall.arguments ?? {}) as Record<string, unknown>;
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
  const interaction = await ai.interactions.create({
    model: input.modelUsed,
    previous_interaction_id: input.interactionId,
    system_instruction: input.phase2SystemInstruction ?? DEFAULT_PHASE2_INSTRUCTION,
    tools: hitlDeclarations,
    input: [resumeStep],
  });

  const followUpCall = extractFunctionCalls(interaction)[0];
  if (followUpCall) {
    const proposedArgs = (followUpCall.arguments ?? {}) as Record<string, unknown>;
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
    finalText,
    traceSteps,
  };
}
