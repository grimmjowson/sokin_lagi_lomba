import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import type {
  SettlementBatch,
  SkuItem,
  StoreProfile,
  TaxComplianceLedger,
} from "@/lib/firebase/types";
import {
  CANONICAL_SETTLEMENT_BATCHES,
  CANONICAL_SKUS,
  CANONICAL_STORE_ID,
  CANONICAL_STORE_PROFILE,
  CANONICAL_TAX_LEDGER,
  DEMO_FALLBACK_UID,
  PMK37_EXEMPT_THRESHOLD_IDR,
  checkTaxAndSapa,
  computeStoreAudit,
  getNextFridayCutoffIso,
  simulateRescue,
  type SkuAuditStatus as EngineSkuAuditStatus,
} from "@/lib/engine";
import type {
  ActionStatus,
  AgentPorts,
  AppendAuditTrailInput,
  AuditTrailRecord,
  MarginAndEscrowAuditResult,
  MarginRescueSimulationResult,
  PendingActionRecord,
  SapaRegistrationStatus,
  SavePendingActionInput,
  SettlementBatchRecord,
  SkuAuditEntry,
  SkuAuditStatus,
  SkuRecord,
  SkuRescueScenario,
  SkuUpdateInput,
  TaxAndSapaComplianceResult,
} from "@/lib/agent/ports";
import {
  DEFAULT_AUDIT_PERIOD,
  runKawalMarginAudit,
} from "@/lib/agent/workflow";

export const maxDuration = 60;

const DEFAULT_AUDIT_PERIOD_LABEL = "Desember 2026";
const DEFAULT_YTD_PERIOD_LABEL = "Jan–Nov 2026";
const DEFAULT_MARGIN_THRESHOLD_PCT = 10;
const DEFAULT_ACC_BUNDLE_PRICE = 49_000;
const DEFAULT_FSH_REPRICE = 115_000;
const SAFE_IDENTIFIER_REGEX = /^[A-Za-z0-9_-]{1,64}$/;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;

// shortcut: in-memory per-instance rate limit for Rp0 Spark/Hobby tier, upgrade to Redis/Firestore counter if scaling multi-instance.
const rateLimitBuckets = new Map<string, number[]>();

const RunAgentRequestSchema = z.object({
  storeId: z
    .string()
    .trim()
    .regex(SAFE_IDENTIFIER_REGEX, "storeId hanya boleh berisi huruf, angka, '-', atau '_'.")
    .optional(),
  period: z
    .string()
    .trim()
    .regex(SAFE_IDENTIFIER_REGEX, "period hanya boleh berisi huruf, angka, '-', atau '_'.")
    .optional(),
  simulateRateLimit: z.boolean().optional(),
});

function checkRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (rateLimitBuckets.get(key) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000),
    );
    rateLimitBuckets.set(key, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  rateLimitBuckets.set(key, recent);
  if (rateLimitBuckets.size > 500) {
    for (const [bucketKey, timestamps] of rateLimitBuckets.entries()) {
      if (timestamps.every((ts) => ts <= windowStart)) {
        rateLimitBuckets.delete(bucketKey);
      }
    }
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

interface LoadedSessionState {
  storeId: string;
  profile: StoreProfile;
  skus: SkuItem[];
  settlementBatches: SettlementBatch[];
  taxLedger: TaxComplianceLedger;
}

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
    return DEMO_FALLBACK_UID;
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

function mapEngineSkuStatus(status: EngineSkuAuditStatus): SkuAuditStatus {
  if (status === "RUGI") return "BLEEDING";
  if (status === "KRITIS") return "CRITICAL";
  return "HEALTHY";
}

function normalizeSapaStatus(status: string | undefined): SapaRegistrationStatus {
  if (status === "ACTIVE" || status === "PENDING" || status === "NOT_REGISTERED") {
    return status;
  }
  return "NOT_REGISTERED";
}

function resolveStoreId(storeId?: string): string {
  return typeof storeId === "string" && storeId.trim().length > 0
    ? storeId.trim()
    : CANONICAL_STORE_ID;
}

function resolvePeriod(period?: string): string {
  return typeof period === "string" && period.trim().length > 0
    ? period.trim()
    : DEFAULT_AUDIT_PERIOD;
}

/**
 * Membangun Real Ports yang membaca data dari Firestore (`sessions/{uid}/...`)
 * dan menjalankan seluruh kalkulasi deterministik melalui `@/lib/engine`.
 * Tetap fallback aman ke dataset kanonis (`CANONICAL_*`) jika sesi kosong atau
 * kredensial Firebase Admin belum diset di lokal, sambil menjaga `src/lib/agent/**`
 * 100% bebas impor Firebase.
 */
function buildRealRoutePorts(uid: string, requestedStoreId: string): AgentPorts {
  const firestoreEnabled = hasFirebaseAdminConfig();
  const actionsCache = new Map<string, PendingActionRecord>();
  const auditTrailsCache: AuditTrailRecord[] = [];
  const stateCache = new Map<string, Promise<LoadedSessionState>>();

  const loadSessionState = async (storeId?: string): Promise<LoadedSessionState> => {
    const targetStoreId = resolveStoreId(storeId ?? requestedStoreId);
    let cachedStatePromise = stateCache.get(targetStoreId);

    if (!cachedStatePromise) {
      cachedStatePromise = (async () => {
        if (!firestoreEnabled) {
          return {
            storeId: targetStoreId,
            profile: structuredClone(CANONICAL_STORE_PROFILE),
            skus: structuredClone(CANONICAL_SKUS),
            settlementBatches: structuredClone(CANONICAL_SETTLEMENT_BATCHES),
            taxLedger: structuredClone(CANONICAL_TAX_LEDGER),
          };
        }

        try {
          const db = getAdminDb();
          const sessionRef = db.collection("sessions").doc(uid);

          const [profileSnap, skusSnap, batchesSnap, taxSnap] = await Promise.all([
            sessionRef.collection("store_profile").doc(targetStoreId).get(),
            sessionRef.collection("skus").get(),
            sessionRef.collection("settlement_batches").get(),
            sessionRef.collection("tax_compliance_ledger").doc("DEC-2026-TAX").get(),
          ]);

          const profile: StoreProfile = profileSnap.exists
            ? (profileSnap.data() as StoreProfile)
            : structuredClone(CANONICAL_STORE_PROFILE);

          const skus: SkuItem[] = skusSnap.empty
            ? structuredClone(CANONICAL_SKUS)
            : skusSnap.docs.map((doc) => doc.data() as SkuItem);

          const settlementBatches: SettlementBatch[] = batchesSnap.empty
            ? structuredClone(CANONICAL_SETTLEMENT_BATCHES)
            : batchesSnap.docs.map((doc) => doc.data() as SettlementBatch);

          const taxLedger: TaxComplianceLedger = taxSnap.exists
            ? (taxSnap.data() as TaxComplianceLedger)
            : structuredClone(CANONICAL_TAX_LEDGER);

          return {
            storeId: targetStoreId,
            profile,
            skus,
            settlementBatches,
            taxLedger,
          };
        } catch (readErr) {
          console.warn(
            "[api/agent/run] Gagal membaca sesi Firestore, fallback ke dataset kanonis:",
            readErr instanceof Error ? readErr.message : String(readErr),
          );
          return {
            storeId: targetStoreId,
            profile: structuredClone(CANONICAL_STORE_PROFILE),
            skus: structuredClone(CANONICAL_SKUS),
            settlementBatches: structuredClone(CANONICAL_SETTLEMENT_BATCHES),
            taxLedger: structuredClone(CANONICAL_TAX_LEDGER),
          };
        }
      })();
      stateCache.set(targetStoreId, cachedStatePromise);
    }

    return cachedStatePromise;
  };

  return {
    data: {
      async getStoreAndSettlementData(params) {
        const storeId = resolveStoreId(params?.storeId ?? requestedStoreId);
        const period = resolvePeriod(params?.period);
        const state = await loadSessionState(storeId);
        const audit = computeStoreAudit(state.skus, state.settlementBatches);
        const compliance = checkTaxAndSapa(state.profile, audit);

        return {
          storeId,
          period,
          periodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
          ytdPeriodLabel: DEFAULT_YTD_PERIOD_LABEL,
          profile: {
            storeId,
            storeName: state.profile.storeName,
            ownerName: state.profile.ownerName,
            nikNpwp16: state.profile.nikNpwp16,
            address: state.profile.address,
            city: state.profile.city,
            taxpayerType: state.profile.taxpayerType,
            hasNib: state.profile.hasNib,
            businessScale: state.profile.businessScale,
            allProductsLocal: state.profile.allProductsLocal,
            hasExcludedCategory: state.profile.hasExcludedCategory,
            sapaUmkmStatus: normalizeSapaStatus(state.profile.sapaUmkmStatus),
            pph22ExemptSubmitted: state.profile.pph22ExemptSubmitted,
            suratPernyataanStatus: state.taxLedger.suratPernyataanStatus,
            ytdRevenueJanNov: state.profile.ytdRevenueJanNov,
            ytdPeriodLabel: DEFAULT_YTD_PERIOD_LABEL,
            decemberRevenue: audit.totalSuccessGmv,
            auditPeriodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
            ytdTotalRevenue: compliance.pmk37.ytdTotalRevenue,
            remainingThreshold500M: compliance.pmk37.remainingThreshold500M,
          },
          skus: structuredClone(state.skus) as SkuRecord[],
          settlementBatches: structuredClone(
            state.settlementBatches,
          ) as SettlementBatchRecord[],
        };
      },

      async updateSkus(updates: SkuUpdateInput[], storeId?: string) {
        const state = await loadSessionState(storeId);
        for (const update of updates ?? []) {
          const target = state.skus.find((item) => item.sku === update.sku);
          if (!target) continue;
          if (
            typeof update.newPrice === "number" &&
            Number.isFinite(update.newPrice) &&
            update.newPrice > 0
          ) {
            target.price = update.newPrice;
          }
          if (typeof update.isBundled === "boolean") {
            target.isBundled = update.isBundled;
          }
          if (typeof update.promoActive === "boolean") {
            target.promoActive = update.promoActive;
          }
        }
        return structuredClone(state.skus) as SkuRecord[];
      },

      async markEscrowClaimsDrafted(batchIds: string[], storeId?: string) {
        const state = await loadSessionState(storeId);
        const idSet = new Set((batchIds ?? []).map((id) => id.trim()).filter(Boolean));
        for (const batch of state.settlementBatches) {
          if (idSet.has(batch.batchId)) {
            batch.claimStatus = "DRAFTED";
          }
        }
        return structuredClone(state.settlementBatches) as SettlementBatchRecord[];
      },

      async markSuratPernyataanReady(storeId?: string) {
        const targetStoreId = resolveStoreId(storeId ?? requestedStoreId);
        const state = await loadSessionState(targetStoreId);
        state.taxLedger.suratPernyataanStatus = "READY_TO_DOWNLOAD";
        return {
          storeId: targetStoreId,
          suratPernyataanStatus: "READY_TO_DOWNLOAD" as const,
        };
      },
    },

    engine: {
      async runMarginAndEscrowAudit(params): Promise<MarginAndEscrowAuditResult> {
        const storeId = resolveStoreId(params?.storeId ?? requestedStoreId);
        const marginThresholdPct =
          typeof params?.marginThresholdPct === "number" &&
          Number.isFinite(params.marginThresholdPct)
            ? params.marginThresholdPct
            : DEFAULT_MARGIN_THRESHOLD_PCT;

        const state = await loadSessionState(storeId);
        const audit = computeStoreAudit(state.skus, state.settlementBatches);
        const priceBySku = new Map(state.skus.map((item) => [item.sku, item.price]));

        const skuAudits: SkuAuditEntry[] = audit.skuResults.map((row) => {
          let status = mapEngineSkuStatus(row.status);
          if (row.monthlyNetProfit >= 0) {
            status =
              row.marginPct < marginThresholdPct || row.effectiveTakeRatePct >= 28
                ? "CRITICAL"
                : "HEALTHY";
          }
          return {
            sku: row.sku,
            name: row.name,
            channel: row.channel,
            price: priceBySku.get(row.sku) ?? 0,
            monthlyOrders: row.monthlyOrders,
            effectiveTakeRatePct: row.effectiveTakeRatePct,
            netMarginPct: row.marginPct,
            netProfitMonthly: row.monthlyNetProfit,
            status,
            escrowDiscrepancy: row.escrowDiscrepancy,
          };
        });

        return {
          storeId,
          period: DEFAULT_AUDIT_PERIOD,
          periodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
          marginThresholdPct,
          totalNetProfitMonthly: audit.baselineMonthlyProfit,
          totalEscrowDiscrepancy: audit.totalEscrowDiscrepancy,
          bleedingSkus: skuAudits.filter((row) => row.status === "BLEEDING"),
          criticalSkus: skuAudits.filter((row) => row.status === "CRITICAL"),
          skuAudits,
          discrepancyBatchIds: state.settlementBatches
            .filter((batch) => batch.totalDiscrepancy > 0)
            .map((batch) => batch.batchId),
        };
      },

      async evaluateTaxAndSapaCompliance(params): Promise<TaxAndSapaComplianceResult> {
        const storeId = resolveStoreId(params?.storeId ?? requestedStoreId);
        const state = await loadSessionState(storeId);
        const audit = computeStoreAudit(state.skus, state.settlementBatches);
        const compliance = checkTaxAndSapa(state.profile, audit);
        const fullSim = simulateRescue(state.skus, state.profile, {
          accBundlePrice: DEFAULT_ACC_BUNDLE_PRICE,
          fshReprice: DEFAULT_FSH_REPRICE,
          generatePmk37Pdf: compliance.pmk37.isExemptEligible,
          prepareSapaChecklist: compliance.sapaUmkm.eligible,
        });

        const returnedCount = compliance.pmk37.returnedOrdersCount;
        const negCredit = compliance.pmk37.negativeCreditNoteTotal;

        return {
          storeId,
          period: DEFAULT_AUDIT_PERIOD,
          periodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
          ytdPeriodLabel: DEFAULT_YTD_PERIOD_LABEL,
          revenuePeriodBreakdown: `Omzet ${DEFAULT_YTD_PERIOD_LABEL} Rp${state.profile.ytdRevenueJanNov.toLocaleString("id-ID")} + omzet sukses ${DEFAULT_AUDIT_PERIOD_LABEL} Rp${compliance.pmk37.gmvSuccessMonthly.toLocaleString("id-ID")} = total YTD Rp${compliance.pmk37.ytdTotalRevenue.toLocaleString("id-ID")}.`,
          taxpayerType: compliance.pmk37.taxpayerType,
          businessScale: state.profile.businessScale,
          hasNib: state.profile.hasNib,
          allProductsLocal: state.profile.allProductsLocal,
          hasExcludedCategory: state.profile.hasExcludedCategory,
          ytdRevenueJanNov: compliance.pmk37.ytdRevenueJanNov,
          decemberRevenue: compliance.pmk37.gmvSuccessMonthly,
          ytdTotalRevenue: compliance.pmk37.ytdTotalRevenue,
          pmk37Threshold: PMK37_EXEMPT_THRESHOLD_IDR,
          remainingThreshold500M: compliance.pmk37.remainingThreshold500M,
          pmk37ExemptEligible: compliance.pmk37.isExemptEligible,
          pph22MonthlySaving: compliance.pmk37.pph22MonthlySaving,
          negativeCreditNoteTotal: negCredit,
          returnedPackagesCount: returnedCount,
          negativeCreditNoteExplanation: `Koreksi retur PPh 22 ${DEFAULT_AUDIT_PERIOD_LABEL} berupa bukti pungut tambahan bersaldo negatif sebesar -Rp${Math.abs(negCredit).toLocaleString("id-ID")} atas ${returnedCount} paket retur (kredit pajak/pengurang, bukan restitusi tunai).`,
          suratPernyataanStatus: state.taxLedger.suratPernyataanStatus,
          sapaEligible: compliance.sapaUmkm.eligible,
          sapaDiscountLayer1Pct: 50,
          layer1Only: true,
          sapaDiscountScope: {
            layer1Only: true,
            regulation: "Permen UMKM No. 3/2026",
            discountedFees: [
              "biaya admin",
              "komisi dasar",
              "biaya aplikasi dasar toko",
            ],
            excludedFeesAt100Pct: [
              "biaya logistik/ongkir",
              "iklan",
              "promo/Growth Xtra",
              "afiliasi",
              "biaya pemrosesan pesanan",
            ],
          },
          sapaMonthlySavingBaseline: compliance.sapaUmkm.estimatedMonthlySaving,
          sapaMonthlySavingPostSku: fullSim.sapaPostRescueGain,
          nextFridayCutoff: (() => {
            const stored = state.taxLedger.sapaEligibility?.nextFridayCutoff;
            const todayIso = new Intl.DateTimeFormat("en-CA", {
              timeZone: "Asia/Jakarta",
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            }).format(new Date());
            return stored && stored >= todayIso
              ? stored
              : getNextFridayCutoffIso();
          })(),
        };
      },

      async simulateMarginRescueScenarios(params): Promise<MarginRescueSimulationResult> {
        const storeId = resolveStoreId(params?.storeId ?? requestedStoreId);
        const includeTaxExempt =
          typeof params?.includeTaxExempt === "boolean"
            ? params.includeTaxExempt
            : true;
        const includeSapaDiscount =
          typeof params?.includeSapaDiscount === "boolean"
            ? params.includeSapaDiscount
            : true;

        const state = await loadSessionState(storeId);
        const baselineAudit = computeStoreAudit(state.skus, state.settlementBatches);
        const compliance = checkTaxAndSapa(state.profile, baselineAudit);
        const simulation = simulateRescue(state.skus, state.profile, {
          accBundlePrice: DEFAULT_ACC_BUNDLE_PRICE,
          fshReprice: DEFAULT_FSH_REPRICE,
          generatePmk37Pdf: includeTaxExempt,
          prepareSapaChecklist: includeSapaDiscount,
        });

        const requestedIds =
          Array.isArray(params?.skuIds) && params.skuIds.length > 0
            ? params.skuIds
            : ["ACC-JPT-01", "FSH-BLS-02"];

        const baselineBySku = new Map(
          baselineAudit.skuResults.map((row) => [row.sku, row]),
        );
        const projectedBySku = new Map(
          simulation.projectedSkus.map((row) => [row.sku, row]),
        );

        const skuScenarios: SkuRescueScenario[] = [];
        const rawSkuByCode = new Map(state.skus.map((item) => [item.sku, item]));
        for (const skuCode of requestedIds) {
          const before = baselineBySku.get(skuCode);
          const after = projectedBySku.get(skuCode);
          if (!before || !after) continue;

          if (skuCode === "ACC-JPT-01") {
            skuScenarios.push({
              sku: skuCode,
              actionType: "Bundle 2-Pack tanpa Growth Xtra",
              newPrice: DEFAULT_ACC_BUNDLE_PRICE,
              isBundled: true,
              promoActive: false,
              volumeAssumption: `${after.monthlyOrders} paket bundle 2-pack/bulan`,
              baselineMonthlyProfit: before.monthlyNetProfit,
              projectedMonthlyProfit: after.monthlyNetProfit,
              profitDeltaMonthly: after.monthlyNetProfit - before.monthlyNetProfit,
            });
          } else if (skuCode === "FSH-BLS-02") {
            skuScenarios.push({
              sku: skuCode,
              actionType: `Repricing ke Rp${DEFAULT_FSH_REPRICE.toLocaleString("id-ID")}`,
              newPrice: DEFAULT_FSH_REPRICE,
              isBundled: false,
              promoActive: true,
              volumeAssumption: `Asumsi volume -10% (${after.monthlyOrders} order/bulan)`,
              baselineMonthlyProfit: before.monthlyNetProfit,
              projectedMonthlyProfit: after.monthlyNetProfit,
              profitDeltaMonthly: after.monthlyNetProfit - before.monthlyNetProfit,
            });
          } else {
            const rawSku = rawSkuByCode.get(skuCode);
            skuScenarios.push({
              sku: skuCode,
              actionType: "Pertahankan harga & optimasi pajak/SAPA",
              newPrice: rawSku?.price ?? 0,
              isBundled: Boolean(rawSku?.isBundled),
              promoActive: Boolean(rawSku?.promoActive),
              volumeAssumption: `${after.monthlyOrders} order/bulan`,
              baselineMonthlyProfit: before.monthlyNetProfit,
              projectedMonthlyProfit: after.monthlyNetProfit,
              profitDeltaMonthly: after.monthlyNetProfit - before.monthlyNetProfit,
            });
          }
        }

        const baseDenom = Math.max(1, Math.abs(simulation.baselineMonthlyProfit));
        const stage1GrowthPct = Number(
          ((simulation.stage1Gain / baseDenom) * 100).toFixed(1),
        );

        return {
          storeId,
          period: DEFAULT_AUDIT_PERIOD,
          periodLabel: DEFAULT_AUDIT_PERIOD_LABEL,
          simulatedSkuIds: skuScenarios.map((item) => item.sku),
          includeTaxExempt,
          includeSapaDiscount,
          baselineMonthlyProfit: simulation.baselineMonthlyProfit,
          skuScenarios,
          pph22MonthlySaving:
            includeTaxExempt && compliance.pmk37.isExemptEligible
              ? compliance.pmk37.pph22MonthlySaving
              : 0,
          sapaMonthlySavingPostSku: simulation.sapaPostRescueGain,
          stage1MonthlyProfit: simulation.stage1Profit,
          stage1GrowthPct,
          stage2MonthlyProfit: simulation.stage2OptimalProfit,
          stage2GrowthPct: simulation.totalProfitLiftPct,
          totalMonthlyProfitDelta: simulation.totalProfitLift,
        };
      },
    },

    actionStore: {
      async savePendingAction(input: SavePendingActionInput): Promise<PendingActionRecord> {
        const actionId = input.actionId ?? `ACT-${randomUUID()}`;
        const record: PendingActionRecord = {
          actionId,
          interactionId: input.interactionId,
          callId: input.callId,
          modelUsed: input.modelUsed ?? "gemini-3.5-flash-lite",
          toolName: input.toolName,
          proposedChanges: structuredClone(input.proposedChanges),
          status: "pending",
          createdAt: new Date().toISOString(),
          decidedAt: null,
        };
        actionsCache.set(actionId, record);

        if (firestoreEnabled) {
          try {
            const db = getAdminDb();
            await db
              .collection("sessions")
              .doc(uid)
              .collection("agent_actions")
              .doc(record.actionId)
              .set(
                {
                  actionId: record.actionId,
                  interactionId: record.interactionId,
                  callId: record.callId,
                  modelUsed: record.modelUsed,
                  toolName: record.toolName,
                  status: "pending",
                  proposedChanges: record.proposedChanges,
                  userEditedParams: null,
                  createdAt: record.createdAt,
                  decidedAt: null,
                },
                { merge: true },
              );
          } catch (persistErr) {
            console.error(
              "[api/agent/run] Gagal menulis pending action ke Firestore:",
              persistErr instanceof Error ? persistErr.message : String(persistErr),
            );
            throw new Error("FAILED_TO_PERSIST_PENDING_ACTION");
          }
        }

        return structuredClone(record);
      },

      async getAction(actionId: string): Promise<PendingActionRecord | null> {
        const cached = actionsCache.get(actionId);
        if (cached) return structuredClone(cached);
        if (!firestoreEnabled) return null;

        try {
          const snap = await getAdminDb()
            .collection("sessions")
            .doc(uid)
            .collection("agent_actions")
            .doc(actionId)
            .get();
          if (!snap.exists) return null;
          return snap.data() as PendingActionRecord;
        } catch {
          return null;
        }
      },

      async updateActionStatus(
        actionId: string,
        status: ActionStatus,
      ): Promise<PendingActionRecord> {
        const existing = actionsCache.get(actionId);
        const nowIso = new Date().toISOString();
        const updated: PendingActionRecord = existing
          ? {
              ...existing,
              status,
              decidedAt: status === "pending" ? existing.decidedAt : nowIso,
            }
          : {
              actionId,
              interactionId: "",
              callId: "",
              modelUsed: "gemini-3.5-flash-lite",
              toolName: "propose_and_apply_rescue_bundle",
              proposedChanges: {},
              status,
              createdAt: nowIso,
              decidedAt: status === "pending" ? null : nowIso,
            };
        actionsCache.set(actionId, updated);

        if (firestoreEnabled) {
          await getAdminDb()
            .collection("sessions")
            .doc(uid)
            .collection("agent_actions")
            .doc(actionId)
            .set(
              { status, decidedAt: updated.decidedAt },
              { merge: true },
            );
        }

        return structuredClone(updated);
      },

      async appendAuditTrail(entry: AppendAuditTrailInput): Promise<AuditTrailRecord> {
        const record: AuditTrailRecord = {
          logId: `LOG-${randomUUID()}`,
          actionId: entry.actionId,
          actor: entry.actor,
          decision: entry.decision,
          summary: entry.summary,
          profitDeltaProjected: entry.profitDeltaProjected,
          timestamp: new Date().toISOString(),
        };
        auditTrailsCache.push(record);

        if (firestoreEnabled) {
          await getAdminDb()
            .collection("sessions")
            .doc(uid)
            .collection("audit_trails")
            .doc(record.logId)
            .set(record);
        }

        return structuredClone(record);
      },

      async listAuditTrails(): Promise<AuditTrailRecord[]> {
        return structuredClone(auditTrailsCache);
      },
    },
  };
}

export async function POST(req: NextRequest) {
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

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        error: "Layanan AI Agent belum dikonfigurasi pada server.",
        code: "MISSING_API_KEY",
      },
      { status: 503 },
    );
  }

  const rateLimitKey =
    uid !== DEMO_FALLBACK_UID ? `uid:${uid}` : `ip:${getClientIp(req)}`;
  const rateLimit = checkRateLimit(rateLimitKey);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Terlalu banyak permintaan audit dalam 1 menit. Silakan coba lagi sebentar.",
        code: "RATE_LIMITED",
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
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
    const storeId = parsed.data.storeId ?? CANONICAL_STORE_ID;
    const period = parsed.data.period ?? DEFAULT_AUDIT_PERIOD;
    const allowSimulateRateLimit =
      process.env.NODE_ENV !== "production" ||
      process.env.ALLOW_SIMULATE_RATE_LIMIT === "true";
    const ports = buildRealRoutePorts(uid, storeId);

    const result = await runKawalMarginAudit({
      ports,
      storeId,
      period,
      simulateRateLimit: allowSimulateRateLimit
        ? parsed.data.simulateRateLimit
        : false,
    });

    return NextResponse.json({
      source: "api",
      uid,
      ...result,
    });
  } catch (err) {
    console.error("[api/agent/run] Gagal menjalankan audit AI Agent:", err);
    return NextResponse.json(
      {
        error: "Terjadi kesalahan internal saat menjalankan audit AI Agent.",
        code: "AGENT_RUN_FAILED",
      },
      { status: 500 },
    );
  }
}
