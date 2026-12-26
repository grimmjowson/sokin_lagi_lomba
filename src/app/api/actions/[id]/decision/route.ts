import { NextResponse, type NextRequest } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import type {
  AgentActionRecord,
  AuditTrailRecord,
  SkuItem,
  StoreProfile,
} from "@/lib/firebase/types";
import {
  DEMO_DASHBOARD_DATA,
  formatCompactJuta,
  type AuditTrailEntry,
  type EditableHitlParams,
} from "@/components/dashboard/mock-data";
import {
  CANONICAL_SKUS,
  CANONICAL_STORE_ID,
  CANONICAL_STORE_PROFILE,
  DEMO_FALLBACK_UID,
  simulateRescue,
} from "@/lib/engine";
import { resumeKawalMarginAudit } from "@/lib/agent/workflow";

export const maxDuration = 60;

interface DecisionRequestBody {
  actionId?: string;
  decision?: "APPROVED" | "REJECTED";
  userEditedParams?: Partial<EditableHitlParams>;
  interactionId?: string;
}

async function resolveUid(req: NextRequest): Promise<string> {
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const decoded = await getAdminAuth().verifyIdToken(token);
      return decoded.uid;
    }
  }
  return DEMO_FALLBACK_UID;
}

function formatWibTime(date: Date): string {
  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  })
    .format(date)
    .replace(".", ":");
  return `${datePart} · ${timePart} WIB`;
}

async function tryResumeAgent(input: {
  interactionId: string;
  callId: string;
  modelUsed: string;
  toolName: string;
  approved: boolean;
  resultData: Record<string, unknown>;
  fallbackText: string;
}): Promise<{
  status: "completed" | "awaiting_approval";
  finalText: string;
  modelUsed: string;
  fallbackTriggered: boolean;
}> {
  if (!process.env.GEMINI_API_KEY || !input.interactionId || !input.callId) {
    return {
      status: "completed",
      finalText: input.fallbackText,
      modelUsed: input.modelUsed,
      fallbackTriggered: false,
    };
  }

  try {
    const resumed = await resumeKawalMarginAudit({
      interactionId: input.interactionId,
      callId: input.callId,
      modelUsed: input.modelUsed,
      toolName: input.toolName,
      decision: {
        approved: input.approved,
        resultData: input.resultData,
      },
    });

    return {
      status: resumed.status,
      finalText: resumed.finalText || input.fallbackText,
      modelUsed: resumed.modelUsed || input.modelUsed,
      fallbackTriggered: Boolean(resumed.fallbackUsed),
    };
  } catch (resumeErr) {
    console.warn(
      "[api/actions/decision] Gagal memanggil resumeKawalMarginAudit, pakai narasi deterministik:",
      resumeErr instanceof Error ? resumeErr.message : String(resumeErr)
    );
    return {
      status: "completed",
      finalText: input.fallbackText,
      modelUsed: input.modelUsed,
      fallbackTriggered: true,
    };
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as DecisionRequestBody;

    const decision = body.decision;
    if (decision !== "APPROVED" && decision !== "REJECTED") {
      return NextResponse.json(
        {
          error: "Parameter decision wajib 'APPROVED' atau 'REJECTED'.",
          code: "INVALID_DECISION",
        },
        { status: 400 }
      );
    }

    const uid = await resolveUid(req);
    const db = getAdminDb();
    const sessionRef = db.collection("sessions").doc(uid);
    const actionId = body.actionId || id;

    const params: EditableHitlParams = {
      accBundlePrice:
        body.userEditedParams?.accBundlePrice ??
        DEMO_DASHBOARD_DATA.defaultHitlParams.accBundlePrice,
      fshReprice:
        body.userEditedParams?.fshReprice ??
        DEMO_DASHBOARD_DATA.defaultHitlParams.fshReprice,
      generatePmk37Pdf:
        body.userEditedParams?.generatePmk37Pdf ??
        DEMO_DASHBOARD_DATA.defaultHitlParams.generatePmk37Pdf,
      prepareSapaChecklist:
        body.userEditedParams?.prepareSapaChecklist ??
        DEMO_DASHBOARD_DATA.defaultHitlParams.prepareSapaChecklist,
    };

    const [skusSnap, profileSnap, existingActionSnap] = await Promise.all([
      sessionRef.collection("skus").get(),
      sessionRef.collection("store_profile").doc(CANONICAL_STORE_ID).get(),
      sessionRef.collection("agent_actions").doc(actionId).get(),
    ]);

    const skus: SkuItem[] = skusSnap.empty
      ? CANONICAL_SKUS
      : skusSnap.docs.map((d) => d.data() as SkuItem);

    const profile: StoreProfile = profileSnap.exists
      ? (profileSnap.data() as StoreProfile)
      : CANONICAL_STORE_PROFILE;

    let existingAction = existingActionSnap.exists
      ? (existingActionSnap.data() as Partial<AgentActionRecord>)
      : undefined;

    if (!existingAction && uid === DEMO_FALLBACK_UID) {
      const legacySnap = await db
        .collection("sessions")
        .doc("demo-public")
        .collection("agent_actions")
        .doc(actionId)
        .get();
      if (legacySnap.exists) {
        existingAction = legacySnap.data() as Partial<AgentActionRecord>;
      }
    }

    if (
      existingAction?.status === "executed" ||
      existingAction?.status === "rejected"
    ) {
      return NextResponse.json(
        {
          error: `Aksi ${actionId} sudah diproses sebelumnya (status: ${existingAction.status}).`,
          code: "ACTION_ALREADY_DECIDED",
        },
        { status: 409 }
      );
    }

    const simulation = simulateRescue(skus, profile, params);
    const now = new Date();
    const nowIso = now.toISOString();
    const logId = `LOG-${Date.now()}`;
    const actor = `${profile.ownerName} (${uid === DEMO_FALLBACK_UID ? "Demo" : "Verified"})`;

    const interactionId = body.interactionId || existingAction?.interactionId || "";
    const callId = existingAction?.callId ?? "";
    const modelUsed = existingAction?.modelUsed ?? "gemini-3.5-flash-lite";
    const toolName =
      existingAction?.toolName ?? "propose_and_apply_rescue_bundle";

    const actionPayload: Partial<AgentActionRecord> = {
      actionId,
      interactionId,
      callId,
      modelUsed,
      toolName,
      proposedChanges: existingAction?.proposedChanges ?? {},
      userEditedParams: { ...params },
      createdAt: existingAction?.createdAt ?? nowIso,
      decidedAt: nowIso,
    };

    const batch = db.batch();

    if (decision === "APPROVED") {
      const accSku = skus.find((s) => s.sku === "ACC-JPT-01");
      const fshSku = skus.find((s) => s.sku === "FSH-BLS-02");

      // G-07: Mutasi sinkron 100% dengan transformasi simulator.ts
      if (accSku) {
        batch.set(
          sessionRef.collection("skus").doc("ACC-JPT-01"),
          {
            price: params.accBundlePrice,
            hpp: accSku.isBundled ? accSku.hpp : accSku.hpp * 2,
            monthlyOrders: accSku.isBundled
              ? accSku.monthlyOrders
              : Math.max(1, Math.round(accSku.monthlyOrders / 2)),
            returnRate: Math.min(accSku.returnRate, 0.06),
            promoXtraPct: 0,
            promoActive: false,
            isBundled: true,
          },
          { merge: true }
        );
      }

      if (fshSku) {
        batch.set(
          sessionRef.collection("skus").doc("FSH-BLS-02"),
          {
            price: params.fshReprice,
            monthlyOrders: Math.max(1, Math.round(fshSku.monthlyOrders * 0.9)),
          },
          { merge: true }
        );
      }

      batch.set(
        sessionRef.collection("settlement_batches").doc("BATCH-DEC-2026-TT"),
        { claimStatus: "DRAFTED" },
        { merge: true }
      );
      batch.set(
        sessionRef.collection("settlement_batches").doc("BATCH-DEC-2026-SP"),
        { claimStatus: "DRAFTED" },
        { merge: true }
      );

      const profileUpdates: Partial<StoreProfile> = {};
      if (params.generatePmk37Pdf) {
        batch.set(
          sessionRef.collection("tax_compliance_ledger").doc("DEC-2026-TAX"),
          { suratPernyataanStatus: "READY_TO_DOWNLOAD" },
          { merge: true }
        );
        profileUpdates.pph22ExemptSubmitted = true;
      }
      if (params.prepareSapaChecklist) {
        profileUpdates.sapaUmkmStatus = "PENDING";
      }
      if (Object.keys(profileUpdates).length > 0) {
        batch.set(
          sessionRef.collection("store_profile").doc(CANONICAL_STORE_ID),
          profileUpdates,
          { merge: true }
        );
      }

      batch.set(
        sessionRef.collection("agent_actions").doc(actionId),
        { ...actionPayload, status: "executed" },
        { merge: true }
      );

      const summary = `Disetujui: Bundle ACC-JPT-01 Rp${params.accBundlePrice.toLocaleString("id-ID")}, Repricing FSH-BLS-02 Rp${params.fshReprice.toLocaleString("id-ID")}, klaim escrow Rp600.000.`;

      const auditRecord: AuditTrailRecord = {
        logId,
        actionId,
        decision: "APPROVED",
        actor,
        summary,
        profitDeltaProjected: simulation.totalProfitLift,
        timestamp: nowIso,
      };
      batch.set(sessionRef.collection("audit_trails").doc(logId), auditRecord);

      await batch.commit();

      const fallbackText =
        `Keputusan **APPROVED** berhasil diterapkan untuk **${profile.storeName}**.\n\n` +
        `- **Bundle ACC-JPT-01:** Rp${params.accBundlePrice.toLocaleString("id-ID")} (Promo Xtra dinonaktifkan)\n` +
        `- **Repricing FSH-BLS-02:** Rp${params.fshReprice.toLocaleString("id-ID")}\n` +
        `- **Klaim Escrow:** Rp600.000 berstatus \`DRAFTED\`\n` +
        `- **Proyeksi Laba Bulanan:** Rp${simulation.baselineMonthlyProfit.toLocaleString("id-ID")} -> **Rp${simulation.stage2OptimalProfit.toLocaleString("id-ID")}** (+${simulation.totalProfitLiftPct}%)`;

      const resumeResult = await tryResumeAgent({
        interactionId,
        callId,
        modelUsed,
        toolName,
        approved: true,
        resultData: {
          actionId,
          decision: "APPROVED",
          appliedParams: params,
          baselineMonthlyProfit: simulation.baselineMonthlyProfit,
          stage2OptimalProfit: simulation.stage2OptimalProfit,
          totalProfitLift: simulation.totalProfitLift,
          totalProfitLiftPct: simulation.totalProfitLiftPct,
          escrowClaimTotal: 600000,
          summary,
        },
        fallbackText,
      });

      const changesList: string[] = [
        `Paket hemat ACC-JPT-01 diatur ke Rp${params.accBundlePrice.toLocaleString("id-ID")} (Promo Xtra dinonaktifkan)`,
        `Harga FSH-BLS-02 disesuaikan ke Rp${params.fshReprice.toLocaleString("id-ID")}`,
        "Draf klaim selisih escrow Rp600.000 disiapkan",
      ];
      if (params.generatePmk37Pdf) {
        changesList.push("Surat Bebas Pajak 0,5% (PMK 37/2025) siap diunduh");
      }

      const auditEntry: AuditTrailEntry = {
        logId,
        actionId,
        decision: "APPROVED",
        actor,
        summary,
        changes: changesList,
        profitDeltaProjected: simulation.totalProfitLift,
        beforeTotal: formatCompactJuta(simulation.baselineMonthlyProfit),
        afterTotal: formatCompactJuta(simulation.stage2OptimalProfit),
        timestampLabel: formatWibTime(now),
        timestampIso: nowIso,
      };

      return NextResponse.json({
        source: "api",
        status: resumeResult.status,
        auditEntry,
        finalText: resumeResult.finalText,
        modelUsed: resumeResult.modelUsed,
        fallbackTriggered: resumeResult.fallbackTriggered,
      });
    }

    // REJECTED: 0 mutasi pada data toko/SKU/escrow/pajak
    batch.set(
      sessionRef.collection("agent_actions").doc(actionId),
      { ...actionPayload, status: "rejected" },
      { merge: true }
    );

    const rejectSummary =
      "Ditolak oleh pemilik toko - tidak ada perubahan harga, promo, atau status pajak yang diterapkan.";

    const rejectRecord: AuditTrailRecord = {
      logId,
      actionId,
      decision: "REJECTED",
      actor,
      summary: rejectSummary,
      profitDeltaProjected: 0,
      timestamp: nowIso,
    };
    batch.set(sessionRef.collection("audit_trails").doc(logId), rejectRecord);

    await batch.commit();

    const rejectFallbackText =
      `Keputusan **REJECTED** tercatat untuk **${profile.storeName}**. ` +
      "Tidak ada perubahan harga SKU, status promo, klaim escrow, maupun status pajak yang diterapkan (0 mutasi database).";

    const resumeResult = await tryResumeAgent({
      interactionId,
      callId,
      modelUsed,
      toolName,
      approved: false,
      resultData: {
        actionId,
        decision: "REJECTED",
        mutationsApplied: 0,
        summary: rejectSummary,
      },
      fallbackText: rejectFallbackText,
    });

    const auditEntry: AuditTrailEntry = {
      logId,
      actionId,
      decision: "REJECTED",
      actor,
      summary: rejectSummary,
      changes: [
        "Tidak ada perubahan pada harga SKU, status promo, escrow, maupun pajak",
      ],
      profitDeltaProjected: 0,
      timestampLabel: formatWibTime(now),
      timestampIso: nowIso,
    };

    return NextResponse.json({
      source: "api",
      status: resumeResult.status,
      auditEntry,
      finalText: resumeResult.finalText,
      modelUsed: resumeResult.modelUsed,
      fallbackTriggered: resumeResult.fallbackTriggered,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memproses keputusan HITL.";
    return NextResponse.json(
      { error: message, code: "HITL_DECISION_FAILED" },
      { status: 500 }
    );
  }
}
