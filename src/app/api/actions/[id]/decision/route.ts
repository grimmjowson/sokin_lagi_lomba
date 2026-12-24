import { NextResponse, type NextRequest } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import type {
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
import { simulateRescue } from "@/lib/engine";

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
  return "demo-public";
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
        { error: "Parameter decision wajib 'APPROVED' atau 'REJECTED'." },
        { status: 400 }
      );
    }

    const uid = await resolveUid(req);
    const db = getAdminDb();
    const sessionRef = db.collection("sessions").doc(uid);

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

    const [skusSnap, profileSnap] = await Promise.all([
      sessionRef.collection("skus").get(),
      sessionRef.collection("store_profile").doc("demo-cantika").get(),
    ]);

    const skus: SkuItem[] = skusSnap.empty
      ? DEMO_DASHBOARD_DATA.skus
      : skusSnap.docs.map((d) => d.data() as SkuItem);

    const profile = profileSnap.exists
      ? (profileSnap.data() as StoreProfile)
      : DEMO_DASHBOARD_DATA.storeProfile;

    const simulation = simulateRescue(skus, profile, params);
    const now = new Date();
    const nowIso = now.toISOString();
    const logId = `LOG-${Date.now()}`;
    const actionId = body.actionId || id;
    const actor = `${profile.ownerName} (${uid === "demo-public" ? "Demo" : "Verified"})`;

    const batch = db.batch();

    if (decision === "APPROVED") {
      batch.set(
        sessionRef.collection("skus").doc("ACC-JPT-01"),
        {
          price: params.accBundlePrice,
          isBundled: true,
          promoXtraPct: 0,
          promoActive: false,
        },
        { merge: true }
      );

      batch.set(
        sessionRef.collection("skus").doc("FSH-BLS-02"),
        { price: params.fshReprice },
        { merge: true }
      );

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

      if (params.generatePmk37Pdf) {
        batch.set(
          sessionRef.collection("tax_compliance_ledger").doc("DEC-2026-TAX"),
          { suratPernyataanStatus: "READY_TO_DOWNLOAD" },
          { merge: true }
        );
        batch.set(
          sessionRef.collection("store_profile").doc("demo-cantika"),
          { pph22ExemptSubmitted: true },
          { merge: true }
        );
      }

      batch.set(
        sessionRef.collection("agent_actions").doc(actionId),
        {
          actionId,
          interactionId: body.interactionId ?? "",
          status: "executed",
          userEditedParams: params,
          decidedAt: nowIso,
        },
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

      return NextResponse.json({ source: "api", auditEntry });
    }

    // REJECTED: 0 mutasi pada data toko/SKU/escrow/pajak
    batch.set(
      sessionRef.collection("agent_actions").doc(actionId),
      {
        actionId,
        interactionId: body.interactionId ?? "",
        status: "rejected",
        userEditedParams: params,
        decidedAt: nowIso,
      },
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

    return NextResponse.json({ source: "api", auditEntry });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memproses keputusan HITL.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}