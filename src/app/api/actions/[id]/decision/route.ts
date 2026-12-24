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
  const formatted = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);
  return `${formatted} WIB`;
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

    const existingAction = existingActionSnap.exists
      ? (existingActionSnap.data() as Partial<AgentActionRecord>)
      : undefined;

    const simulation = simulateRescue(skus, profile, params);
    const now = new Date();
    const nowIso = now.toISOString();
    const logId = `LOG-${Date.now()}`;
    const actor = `${profile.ownerName} (${uid === DEMO_FALLBACK_UID ? "Demo" : "Verified"})`;

    const actionPayload: Partial<AgentActionRecord> = {
      actionId,
      interactionId: body.interactionId || existingAction?.interactionId || "",
      callId: existingAction?.callId ?? "",
      modelUsed: existingAction?.modelUsed ?? "deterministic-engine",
      toolName: existingAction?.toolName ?? "propose_and_apply_rescue_bundle",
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

      const auditEntry: AuditTrailEntry = {
        logId,
        actionId,
        decision: "APPROVED",
        actor,
        summary,
        profitDeltaProjected: simulation.totalProfitLift,
        beforeTotal: formatCompactJuta(simulation.baselineMonthlyProfit),
        afterTotal: formatCompactJuta(simulation.stage2OptimalProfit),
        timestampLabel: formatWibTime(now),
      };

      return NextResponse.json({
        source: "api",
        status: "completed",
        auditEntry,
        modelUsed: actionPayload.modelUsed,
        fallbackTriggered: false,
      });
    }

    // REJECTED: 0 mutasi pada data toko/SKU/escrow/pajak
    batch.set(
      sessionRef.collection("agent_actions").doc(actionId),
      { ...actionPayload, status: "rejected" },
      { merge: true }
    );

    const rejectSummary =
      "Ditolak oleh pemilik toko — tidak ada perubahan harga, promo, atau status pajak yang diterapkan.";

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

    const auditEntry: AuditTrailEntry = {
      logId,
      actionId,
      decision: "REJECTED",
      actor,
      summary: rejectSummary,
      profitDeltaProjected: 0,
      timestampLabel: formatWibTime(now),
    };

    return NextResponse.json({
      source: "api",
      status: "completed",
      auditEntry,
      modelUsed: actionPayload.modelUsed,
      fallbackTriggered: false,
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