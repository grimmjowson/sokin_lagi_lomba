import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { createMockPorts } from "@/lib/agent/mockAdapter";
import type { AgentPorts, PendingActionRecord } from "@/lib/agent/ports";
import {
  DEFAULT_AUDIT_PERIOD,
  DEFAULT_AUDIT_STORE_ID,
  runKawalMarginAudit,
} from "@/lib/agent/workflow";

export const maxDuration = 60;

const RunAgentRequestSchema = z.object({
  storeId: z.string().trim().min(1).optional(),
  period: z.string().trim().min(1).optional(),
  userPrompt: z.string().trim().min(1).max(2000).optional(),
  simulateRateLimit: z.boolean().optional(),
});

function hasFirebaseAdminConfig(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY,
  );
}

async function resolveUid(req: NextRequest): Promise<string> {
  const authHeader = req.headers.get("authorization");
  if (authHeader === null) {
    return "demo-public";
  }

  const match = /^Bearer\s+(\S+)$/i.exec(authHeader.trim());
  if (!match) {
    throw new Error("INVALID_AUTH_TOKEN");
  }

  try {
    const decoded = await getAdminAuth().verifyIdToken(match[1]);
    return decoded.uid;
  } catch {
    throw new Error("INVALID_AUTH_TOKEN");
  }
}

/**
 * Menyambungkan actionStore ke Firestore (`sessions/{uid}/agent_actions/{actionId}`)
 * ketika kredensial Firebase Admin tersedia, sambil menjaga `src/lib/agent/**` 100% bebas
 * impor Firebase.
 */
function buildRoutePorts(uid: string): AgentPorts {
  // shortcut: uses mock data/engine ports until Backend ships createFirestoreAgentPorts(uid) & G-01 seed calibration
  const basePorts = createMockPorts();

  if (!hasFirebaseAdminConfig()) {
    return basePorts;
  }

  return {
    data: basePorts.data,
    engine: basePorts.engine,
    actionStore: {
      ...basePorts.actionStore,
      async savePendingAction(input): Promise<PendingActionRecord> {
        const actionId = input.actionId ?? `ACT-${Date.now()}`;
        const saved = await basePorts.actionStore.savePendingAction({
          ...input,
          actionId,
        });

        try {
          const db = getAdminDb();
          await db
            .collection("sessions")
            .doc(uid)
            .collection("agent_actions")
            .doc(saved.actionId)
            .set(
              {
                actionId: saved.actionId,
                interactionId: saved.interactionId,
                callId: saved.callId,
                modelUsed: saved.modelUsed ?? "gemini-3.5-flash-lite",
                toolName: saved.toolName,
                status: "pending",
                proposedChanges: saved.proposedChanges,
                userEditedParams: null,
                createdAt: saved.createdAt,
                decidedAt: null,
              },
              { merge: true },
            );
        } catch (persistErr) {
          // Non-fatal: tetap kembalikan metadata HITL ke klien agar alur demo tidak putus.
          console.warn(
            "[api/agent/run] Gagal menulis pending action ke Firestore:",
            persistErr instanceof Error ? persistErr.message : String(persistErr),
          );
        }

        return saved;
      },
    },
  };
}

export async function POST(req: NextRequest) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        error: "GEMINI_API_KEY belum dikonfigurasi di environment server.",
        code: "MISSING_API_KEY",
      },
      { status: 503 },
    );
  }

  let uid: string;
  try {
    uid = await resolveUid(req);
  } catch (authErr) {
    if (authErr instanceof Error && authErr.message === "INVALID_AUTH_TOKEN") {
      return NextResponse.json(
        {
          error: "Token autentikasi Bearer tidak valid atau kedaluwarsa.",
          code: "INVALID_AUTH_TOKEN",
        },
        { status: 401 },
      );
    }
    return NextResponse.json(
      { error: "Gagal memverifikasi sesi pengguna.", code: "INVALID_AUTH_TOKEN" },
      { status: 401 },
    );
  }

  let rawBody: unknown = {};
  try {
    const text = await req.text();
    if (text.trim().length > 0) {
      rawBody = JSON.parse(text);
    }
  } catch {
    return NextResponse.json(
      { error: "Body request harus berupa JSON yang valid.", code: "INVALID_JSON" },
      { status: 400 },
    );
  }

  const parsed = RunAgentRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Parameter request tidak valid.",
        code: "INVALID_REQUEST",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const storeId = parsed.data.storeId ?? DEFAULT_AUDIT_STORE_ID;
    const period = parsed.data.period ?? DEFAULT_AUDIT_PERIOD;
    const ports = buildRoutePorts(uid);

    const result = await runKawalMarginAudit({
      ports,
      storeId,
      period,
      userPrompt: parsed.data.userPrompt,
      simulateRateLimit: parsed.data.simulateRateLimit,
    });

    return NextResponse.json({
      source: "api",
      uid,
      ...result,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menjalankan audit AI Agent.";
    return NextResponse.json(
      { error: message, code: "AGENT_RUN_FAILED" },
      { status: 500 },
    );
  }
}
