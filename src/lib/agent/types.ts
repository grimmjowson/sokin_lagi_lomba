import type { Interactions } from "@google/genai";

/** Mode eksekusi tool: otomatis di server atau ditahan di gerbang persetujuan manusia (HITL). */
export type ToolMode = "auto" | "hitl_gate";

/** Definisi tool generik yang terlepas dari logika bisnis dan orkestrasi engine. */
export interface AgentTool<
  TArgs extends Record<string, unknown> = Record<string, unknown>,
  TResult = unknown,
> {
  mode: ToolMode;
  declaration: Interactions.Function;
  handler?(args: TArgs): Promise<TResult> | TResult;
  /** Hook opsional untuk menormalisasi argumen mentah LLM (mis. typo nama key) sebelum diproses. */
  normalizeArgs?(
    rawArgs: Record<string, unknown>,
    gatheredResults: GatheredToolResult[],
  ): Record<string, unknown>;
}

/** Catatan langkah eksekusi agen untuk visibilitas trace dan audit. */
export interface TraceStep {
  phase: "phase1" | "phase2" | "resume";
  turn: number;
  type: "tool_call" | "tool_result" | "hitl_intercept" | "model_output" | "fallback";
  model: string;
  toolName?: string;
  callId?: string;
  args?: Record<string, unknown>;
  result?: unknown;
  text?: string;
  error?: string;
  timestamp: string;
}

/** Hasil eksekusi tool fase 1 yang diteruskan sebagai fakta ke fase 2. */
export interface GatheredToolResult {
  callId: string;
  toolName: string;
  args: Record<string, unknown>;
  result: unknown;
  isError?: boolean;
}

/** Parameter input untuk menjalankan orkestrasi 2-tier (Fase 1 -> Fase 2). */
export interface RunAgentInput {
  userPrompt: string;
  tools: AgentTool[];
  phase1SystemInstruction?: string;
  phase2SystemInstruction?: string;
  maxPhase1Turns?: number;
  apiKey?: string;
  /** Simulasi error 429 RESOURCE_EXHAUSTED pada model utama Fase 2 untuk uji jalur fallback tanpa menghabiskan kuota. */
  simulateRateLimit?: boolean;
}

/** Hasil saat agen berhenti pada gerbang HITL menunggu keputusan manusia. */
export interface AgentAwaitingApprovalResult {
  status: "awaiting_approval";
  interactionId: string;
  callId: string;
  modelUsed: string;
  fallbackUsed?: boolean;
  toolName: string;
  proposedArgs: Record<string, unknown>;
  traceSteps: TraceStep[];
  gatheredResults: GatheredToolResult[];
}

/** Hasil saat agen selesai tanpa memanggil tool HITL atau setelah selesai normal. */
export interface AgentCompletedResult {
  status: "completed";
  interactionId: string;
  modelUsed: string;
  fallbackUsed?: boolean;
  finalText: string;
  traceSteps: TraceStep[];
  gatheredResults: GatheredToolResult[];
}

/** Kontrak hasil eksekusi runAgent. */
export type AgentRunResult = AgentAwaitingApprovalResult | AgentCompletedResult;

/** Keputusan manusia untuk melanjutkan interaksi yang terjeda di gerbang HITL. */
export interface HitlDecision {
  approved: boolean;
  resultData?: unknown;
}

/** Parameter input untuk melanjutkan interaksi HITL lewat resumeAgent. */
export interface ResumeAgentInput {
  interactionId: string;
  callId: string;
  modelUsed: string;
  toolName: string;
  hitlTools: AgentTool[];
  decision: HitlDecision;
  phase2SystemInstruction?: string;
  traceSteps?: TraceStep[];
  apiKey?: string;
  /** Simulasi error 429 RESOURCE_EXHAUSTED pada tahap resume untuk uji fallback deterministik. */
  simulateRateLimit?: boolean;
}

/** Kontrak hasil eksekusi resumeAgent. */
export interface ResumeAgentResult {
  status: "completed" | "awaiting_approval";
  interactionId: string;
  modelUsed: string;
  fallbackUsed?: boolean;
  finalText: string;
  traceSteps: TraceStep[];
  callId?: string;
  toolName?: string;
  proposedArgs?: Record<string, unknown>;
}
