import { NextResponse, type NextRequest } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import type {
  SettlementBatch,
  SkuItem,
  StoreProfile,
  TaxComplianceLedger,
} from "@/lib/firebase/types";
import { DEMO_DASHBOARD_DATA } from "@/components/dashboard/mock-data";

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

    const rawProfile = DEMO_DASHBOARD_DATA.storeProfile;
    const storeProfile: StoreProfile = {
      storeName: rawProfile.storeName,
      ownerName: rawProfile.ownerName,
      nikNpwp16: rawProfile.nikNpwp16,
      address: rawProfile.address,
      city: rawProfile.city,
      taxpayerType: rawProfile.taxpayerType,
      hasNib: rawProfile.hasNib,
      businessScale: rawProfile.businessScale,
      allProductsLocal: rawProfile.allProductsLocal,
      hasExcludedCategory: rawProfile.hasExcludedCategory,
      sapaUmkmStatus: "NOT_REGISTERED",
      pph22ExemptSubmitted: false,
      ytdRevenueJanNov: rawProfile.ytdRevenueJanNov,
    };
    batch.set(
      sessionRef.collection("store_profile").doc("demo-cantika"),
      storeProfile
    );

    for (const row of DEMO_DASHBOARD_DATA.skus) {
      const skuDoc: SkuItem = {
        sku: row.sku,
        name: row.name,
        category: row.category,
        origin: row.origin,
        channel: row.channel,
        price: row.price,
        hpp: row.hpp,
        packaging: row.packaging,
        monthlyOrders: row.monthlyOrders,
        returnRate: row.returnRate,
        platformCommPct: row.platformCommPct,
        dynamicCommPct: row.dynamicCommPct,
        orderProcFee: row.orderProcFee,
        logisticsFee: row.logisticsFee,
        promoXtraPct: row.promoXtraPct,
        affiliatePct: row.affiliatePct,
        pph22Pct: row.pph22Pct,
        returnShipPenalty: row.returnShipPenalty,
        damagedReturnRatio: row.damagedReturnRatio,
        isBundled: row.isBundled,
        promoActive: row.promoActive,
      };
      batch.set(sessionRef.collection("skus").doc(skuDoc.sku), skuDoc);
    }

    const batches: SettlementBatch[] = [
      {
        batchId: "BATCH-DEC-2026-TT",
        channel: "TikTok Shop",
        period: "2026-12",
        skuBreakdowns: [
          {
            sku: "ACC-JPT-01",
            expectedPayout: 4_820_000,
            actualPayout: 4_535_000,
            discrepancyAmount: 285_000,
            discrepancyReason:
              "Potongan ganda biaya ongkir retur COD & selisih escrow",
          },
        ],
        totalDiscrepancy: 285_000,
        claimStatus: "OPEN",
      },
      {
        batchId: "BATCH-DEC-2026-SP",
        channel: "Shopee",
        period: "2026-12",
        skuBreakdowns: [
          {
            sku: "FSH-BTK-03",
            expectedPayout: 11_750_000,
            actualPayout: 11_435_000,
            discrepancyAmount: 315_000,
            discrepancyReason:
              "Selisih penyesuaian subsidi ongkir & pencairan tertahan",
          },
        ],
        totalDiscrepancy: 315_000,
        claimStatus: "OPEN",
      },
    ];
    for (const sb of batches) {
      batch.set(sessionRef.collection("settlement_batches").doc(sb.batchId), sb);
    }

    const taxLedger: TaxComplianceLedger = {
      period: "2026-12",
      gmvSuccessMonthly: 56_459_000,
      ytdTotalRevenue: 398_959_000,
      remainingThreshold500M: 101_041_000,
      pph22DeductedMonthly: 282_295,
      negativeCreditNoteTotal: -28_405,
      returnCreditItems: [
        { sku: "ACC-JPT-01", returnedOrders: 39, creditAmount: -4_875 },
        { sku: "FSH-BLS-02", returnedOrders: 11, creditAmount: -5_445 },
        { sku: "ACC-TTB-04", returnedOrders: 15, creditAmount: -5_625 },
        { sku: "FSH-BTK-03", returnedOrders: 12, creditAmount: -8_940 },
        { sku: "FSH-RYN-05", returnedOrders: 8, creditAmount: -3_520 },
      ],
      suratPernyataanStatus: "NOT_SUBMITTED",
      sapaEligibility: {
        eligible: true,
        estimatedMonthlySaving: 2_446_257,
        nextFridayCutoff: "2026-12-25",
      },
    };
    batch.set(
      sessionRef.collection("tax_compliance_ledger").doc("DEC-2026-TAX"),
      taxLedger
    );

    await batch.commit();

    return NextResponse.json({
      ok: true,
      uid,
      seededStore: "demo-cantika",
      resetAt: new Date().toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal reset data demo.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}