import { NextResponse, type NextRequest } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import {
  CANONICAL_SETTLEMENT_BATCHES,
  CANONICAL_SKUS,
  CANONICAL_STORE_ID,
  CANONICAL_STORE_PROFILE,
  CANONICAL_TAX_LEDGER,
  DEMO_FALLBACK_UID,
} from "@/lib/engine";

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

export async function POST(req: NextRequest) {
  try {
    const uid = await resolveUid(req);
    const db = getAdminDb();
    const sessionRef = db.collection("sessions").doc(uid);

    const [oldActions, oldTrails] = await Promise.all([
      sessionRef.collection("agent_actions").get(),
      sessionRef.collection("audit_trails").get(),
    ]);

    const batch = db.batch();

    for (const doc of oldActions.docs) {
      batch.delete(doc.ref);
    }
    for (const doc of oldTrails.docs) {
      batch.delete(doc.ref);
    }

    batch.set(
      sessionRef.collection("store_profile").doc(CANONICAL_STORE_ID),
      CANONICAL_STORE_PROFILE
    );

    for (const skuDoc of CANONICAL_SKUS) {
      batch.set(sessionRef.collection("skus").doc(skuDoc.sku), skuDoc);
    }

    for (const sb of CANONICAL_SETTLEMENT_BATCHES) {
      batch.set(sessionRef.collection("settlement_batches").doc(sb.batchId), sb);
    }

    batch.set(
      sessionRef.collection("tax_compliance_ledger").doc("DEC-2026-TAX"),
      CANONICAL_TAX_LEDGER
    );

    await batch.commit();

    return NextResponse.json({
      ok: true,
      uid,
      seededStore: CANONICAL_STORE_ID,
      resetAt: new Date().toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal reset data demo.";
    return NextResponse.json(
      { ok: false, error: message, code: "DEMO_RESET_FAILED" },
      { status: 500 }
    );
  }
}