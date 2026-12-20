"use client";

import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, signInAnonymously, type Auth } from "firebase/auth";

function getClientApp(): FirebaseApp {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };

  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    throw new Error("Missing NEXT_PUBLIC_FIREBASE_* environment variables.");
  }

  return initializeApp(firebaseConfig);
}

export function getClientAuth(): Auth {
  return getAuth(getClientApp());
}

/**
 * Login diam-diam di background via Firebase Anonymous Auth (tanpa form login).
 * Mengembalikan uid & idToken untuk dikirim Frontend pada header Authorization: Bearer <idToken>.
 */
export async function ensureAnonymousSession(): Promise<{
  uid: string;
  idToken: string;
}> {
  const auth = getClientAuth();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  const idToken = await user.getIdToken();
  return { uid: user.uid, idToken };
}