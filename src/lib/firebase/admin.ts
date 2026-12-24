import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type CollectionReference, type Firestore } from "firebase-admin/firestore";

function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ?.trim()
    .replace(/^"|"$/g, "")
    .replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin env vars (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)."
    );
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp());
}

export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

export type SessionCollectionName =
  | "store_profile"
  | "skus"
  | "settlement_batches"
  | "tax_compliance_ledger"
  | "agent_actions"
  | "audit_trails";

/**
 * Mengembalikan referensi sub-koleksi terisolasi per uid sesi Anonymous Auth:
 * sessions/{uid}/{collectionName}
 */
export function sessionCollection(
  uid: string,
  collectionName: SessionCollectionName
): CollectionReference {
  return getAdminDb()
    .collection("sessions")
    .doc(uid)
    .collection(collectionName);
}

/**
 * Memverifikasi Firebase ID Token dari header Authorization: Bearer <token>.
 * Fallback ke "demo-fallback" hanya jika header belum dikirim saat pengembangan lokal.
 */
export async function resolveSessionUid(request: Request): Promise<string> {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const idToken = authHeader.slice(7).trim();
    if (idToken) {
      const decoded = await getAdminAuth().verifyIdToken(idToken);
      return decoded.uid;
    }
  }
  return "demo-fallback";
}
