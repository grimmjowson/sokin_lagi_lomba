import type {
  AuditTrailEntry,
  EditableHitlParams,
  TraceStep,
} from "@/components/dashboard/mock-data";
import { ensureAnonymousSession, getCurrentIdToken } from "@/lib/firebase/client";

export interface AgentRunProposalSkuUpdate {
  sku: string;
  newPrice: number;
  isBundled: boolean;
  promoActive: boolean;
  rationale?: string;
}

export interface AgentRunProposal {
  skuUpdates: AgentRunProposalSkuUpdate[];
  escrowClaimBatchIds: string[];
  generatePmk37Pdf: boolean;
  prepareSapaChecklist: boolean;
  executiveSummary: string;
}

export interface AgentRunApiResult {
  source: "api" | "local";
  status?: "awaiting_approval" | "completed";
  actionId?: string;
  interactionId?: string;
  callId?: string;
  modelUsed?: string;
  fallbackTriggered?: boolean;
  traceSteps?: TraceStep[];
  proposal?: AgentRunProposal;
  finalText?: string;
  error?: string;
  code?: string;
}

export interface HitlDecisionApiPayload {
  actionId: string;
  decision: "APPROVED" | "REJECTED";
  userEditedParams: EditableHitlParams;
  interactionId?: string;
}

export interface HitlDecisionApiResult {
  source: "api" | "local";
  status?: "completed" | "awaiting_approval";
  auditEntry?: AuditTrailEntry;
  finalText?: string;
  modelUsed?: string;
  fallbackTriggered?: boolean;
  error?: string;
  code?: string;
}

interface RawAgentRunResponse extends Partial<AgentRunApiResult> {
  fallbackUsed?: boolean;
}

interface RawHitlDecisionResponse extends Partial<HitlDecisionApiResult> {
  fallbackUsed?: boolean;
}

/**
 * Build request headers with Firebase Anonymous Auth Bearer token when configured.
 * Falls back cleanly without throwing if Firebase client env vars are absent.
 */
async function buildAuthHeaders(withJsonContentType = true): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  if (withJsonContentType) {
    headers["Content-Type"] = "application/json";
  }
  if (typeof window === "undefined") {
    return headers;
  }
  try {
    let token = await getCurrentIdToken();
    if (!token) {
      const session = await ensureAnonymousSession();
      token = session.idToken;
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Graceful fallback when NEXT_PUBLIC_FIREBASE_* or Anonymous Auth is unavailable
  }
  return headers;
}

/**
 * Call backend Agent endpoint (`POST /api/agent/run`).
 * Returns `source: "local"` gracefully if backend/agent API routes are not yet mounted or fail.
 */
export async function runAgentAuditRequest(
  storeId: string,
  period = "DEC-2026"
): Promise<AgentRunApiResult> {
  try {
    const headers = await buildAuthHeaders(true);
    const res = await fetch("/api/agent/run", {
      method: "POST",
      headers,
      body: JSON.stringify({ storeId, period }),
    });
    if (!res.ok) {
      let errJson: { error?: string; code?: string } = {};
      try {
        errJson = (await res.json()) as { error?: string; code?: string };
      } catch {
        // Ignore non-JSON error body
      }
      return {
        source: "local",
        fallbackTriggered: res.status === 429,
        error: errJson.error,
        code: errJson.code,
      };
    }
    const json = (await res.json()) as RawAgentRunResponse;
    return {
      source: "api",
      status: json.status,
      actionId: json.actionId,
      interactionId: json.interactionId,
      callId: json.callId,
      modelUsed: json.modelUsed,
      fallbackTriggered: Boolean(json.fallbackTriggered ?? json.fallbackUsed),
      traceSteps: Array.isArray(json.traceSteps) ? json.traceSteps : undefined,
      proposal: json.proposal,
      finalText: json.finalText,
    };
  } catch {
    return { source: "local" };
  }
}

/**
 * Call HITL decision endpoint (`POST /api/actions/[id]/decision`).
 * Falls back cleanly to deterministic client ledger state if backend route is unavailable.
 */
export async function submitHitlDecisionRequest(
  payload: HitlDecisionApiPayload
): Promise<HitlDecisionApiResult> {
  try {
    const headers = await buildAuthHeaders(true);
    const res = await fetch(
      `/api/actions/${encodeURIComponent(payload.actionId)}/decision`,
      {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) {
      let errJson: { error?: string; code?: string } = {};
      try {
        errJson = (await res.json()) as { error?: string; code?: string };
      } catch {
        // Ignore non-JSON error body
      }
      return {
        source: "local",
        error: errJson.error,
        code: errJson.code,
      };
    }
    const json = (await res.json()) as RawHitlDecisionResponse;
    return {
      source: "api",
      status: json.status,
      auditEntry: json.auditEntry,
      finalText: json.finalText,
      modelUsed: json.modelUsed,
      fallbackTriggered: Boolean(json.fallbackTriggered ?? json.fallbackUsed),
    };
  } catch {
    return { source: "local" };
  }
}

/**
 * Call demo reset endpoint (`POST /api/demo/reset`) if mounted.
 */
export async function resetDemoRequest(): Promise<void> {
  try {
    const headers = await buildAuthHeaders(false);
    await fetch("/api/demo/reset", { method: "POST", headers });
  } catch {
    // Local deterministic demo state resets immediately even without API route
  }
}
