import type {
  AuditTrailEntry,
  EditableHitlParams,
  TraceStep,
} from "@/components/dashboard/mock-data";

export interface AgentRunApiResult {
  source: "api" | "local";
  interactionId?: string;
  modelUsed?: string;
  fallbackTriggered?: boolean;
  traceSteps?: TraceStep[];
}

export interface HitlDecisionApiPayload {
  actionId: string;
  decision: "APPROVED" | "REJECTED";
  userEditedParams: EditableHitlParams;
  interactionId?: string;
}

export interface HitlDecisionApiResult {
  source: "api" | "local";
  auditEntry?: AuditTrailEntry;
}

/**
 * Try calling backend Agent endpoint (`POST /api/agent/run`).
 * Returns `source: "local"` gracefully if backend/agent API routes are not yet mounted.
 */
export async function runAgentAuditRequest(storeId: string): Promise<AgentRunApiResult> {
  try {
    const res = await fetch("/api/agent/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storeId }),
    });
    if (!res.ok) {
      return { source: "local", fallbackTriggered: res.status === 429 };
    }
    const json = (await res.json()) as Partial<AgentRunApiResult>;
    return {
      source: "api",
      interactionId: json.interactionId,
      modelUsed: json.modelUsed,
      fallbackTriggered: json.fallbackTriggered,
      traceSteps: json.traceSteps,
    };
  } catch {
    return { source: "local" };
  }
}

/**
 * Try calling HITL decision endpoint (`POST /api/actions/[id]/decision`).
 * Falls back cleanly to deterministic client ledger state if backend route is unavailable.
 */
export async function submitHitlDecisionRequest(
  payload: HitlDecisionApiPayload
): Promise<HitlDecisionApiResult> {
  try {
    const res = await fetch(`/api/actions/${encodeURIComponent(payload.actionId)}/decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { source: "local" };
    }
    const json = (await res.json()) as Partial<HitlDecisionApiResult>;
    return {
      source: "api",
      auditEntry: json.auditEntry,
    };
  } catch {
    return { source: "local" };
  }
}

/**
 * Try calling demo reset endpoint (`POST /api/demo/reset`) if mounted.
 */
export async function resetDemoRequest(): Promise<void> {
  try {
    await fetch("/api/demo/reset", { method: "POST" });
  } catch {
    // Local deterministic demo state resets immediately even without API route
  }
}
