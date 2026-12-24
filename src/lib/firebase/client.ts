"use client";

import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";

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

export interface AuthSession {
  uid: string;
  idToken: string;
  email: string | null;
  isAnonymous: boolean;
}

async function formatSession(user: User): Promise<AuthSession> {
  const idToken = await user.getIdToken();
  return {
    uid: user.uid,
    idToken,
    email: user.email,
    isAnonymous: user.isAnonymous,
  };
}

/**
 * Login diam-diam di background untuk Mode Demo 1-Klik (tanpa form login).
 */
export async function ensureAnonymousSession(): Promise<AuthSession> {
  const auth = getClientAuth();
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  return formatSession(user);
}

/**
 * Daftar akun baru menggunakan Email & Password.
 */
export async function registerWithEmail(
  email: string,
  password: string
): Promise<AuthSession> {
  const auth = getClientAuth();
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  return formatSession(credential.user);
}

/**
 * Login akun menggunakan Email & Password.
 */
export async function loginWithEmail(
  email: string,
  password: string
): Promise<AuthSession> {
  const auth = getClientAuth();
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return formatSession(credential.user);
}

/**
 * Logout dari sesi aktif.
 */
export async function logoutSession(): Promise<void> {
  await signOut(getClientAuth());
}

/**
 * Ambil ID Token user yang sedang login (atau null jika belum login).
 */
export async function getCurrentIdToken(): Promise<string | null> {
  const user = getClientAuth().currentUser;
  if (!user) return null;
  return user.getIdToken();
}