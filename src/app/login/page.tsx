"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithPopup,
} from "firebase/auth";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  getClientAuth,
  loginWithEmail,
  registerWithEmail,
} from "@/lib/firebase/client";

type AuthMode = "login" | "register" | "reset";

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  const msg = err instanceof Error ? err.message : "";

  if (msg.includes("Missing NEXT_PUBLIC_FIREBASE")) {
    return "Konfigurasi Firebase (.env) belum aktif di server ini. Sementara Anda bisa langsung pakai Mode Demo.";
  }
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email atau kata sandi tidak cocok. Periksa kembali data Anda.";
    case "auth/email-already-in-use":
      return "Email ini sudah terdaftar. Silakan pindah ke tab Masuk.";
    case "auth/invalid-email":
      return "Format email tidak valid.";
    case "auth/weak-password":
      return "Kata sandi minimal 6 karakter.";
    case "auth/popup-closed-by-user":
      return "Jendela login Google ditutup sebelum selesai.";
    case "auth/operation-not-allowed":
      return "Metode login ini belum diaktifkan di Firebase Console oleh Backend.";
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.";
    default:
      return "Gagal memproses autentikasi. Pastikan koneksi dan konfigurasi Firebase aktif.";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [storeName, setStoreName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetSent(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg("Masukkan alamat email Anda terlebih dahulu.");
      return;
    }

    if (mode === "reset") {
      setSubmitting(true);
      try {
        await sendPasswordResetEmail(getClientAuth(), trimmedEmail);
        setResetSent(true);
        toast.success("Tautan reset kata sandi terkirim", {
          description: `Periksa kotak masuk ${trimmedEmail}.`,
        });
      } catch (err) {
        const friendly = mapFirebaseAuthError(err);
        setErrorMsg(friendly);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setErrorMsg("Masukkan kata sandi terlebih dahulu.");
      return;
    }

    if (mode === "register") {
      if (password.length < 6) {
        setErrorMsg("Kata sandi minimal 6 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Konfirmasi kata sandi tidak sama.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await loginWithEmail(trimmedEmail, password);
        toast.success("Berhasil masuk", {
          description: `Selamat datang kembali, ${trimmedEmail}.`,
        });
        router.push("/?demo=1");
      } else {
        await registerWithEmail(trimmedEmail, password);
        const trimmedStore = storeName.trim();
        if (trimmedStore && typeof window !== "undefined") {
          window.sessionStorage.setItem("netto_onboarding_store", trimmedStore);
        }
        toast.success("Akun berhasil dibuat", {
          description: trimmedStore
            ? `Lanjutkan lengkapi profil ${trimmedStore} untuk mulai audit.`
            : "Lanjutkan lengkapi profil toko Anda untuk mulai audit.",
        });
        router.push("/?onboarding=1");
      }
    } catch (err) {
      const friendly = mapFirebaseAuthError(err);
      setErrorMsg(friendly);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(getClientAuth(), provider);
      toast.success("Berhasil masuk dengan Google", {
        description: result.user.email || "Sesi akun aktif.",
      });
      router.push("/?demo=1");
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-canvas text-text-primary flex flex-col anim-view-enter">
      {/* Top Bar */}
      <header className="h-16 px-5 sm:px-8 border-b border-border-subtle bg-bg-surface flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-[8px] bg-accent-primary text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <span className="font-semibold text-[17px] tracking-[-0.03em] text-text-primary">
            Netto<span className="text-accent-primary-text">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle variant="icon" />
          <Link
            href="/"
            className="h-9 px-3.5 rounded-[9px] border border-border-strong bg-bg-surface hover:bg-bg-subtle text-xs font-semibold text-text-primary inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
        </div>
      </header>

      {/* Main 2-Column Editorial Auth Layout */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-[940px] grid grid-cols-1 lg:grid-cols-12 rounded-[20px] border border-border-subtle bg-bg-surface shadow-[0_24px_60px_-24px_rgba(17,24,20,0.14)] overflow-hidden">
          {/* Left Column: Deep Forest Emerald Brand Panel (lg+) */}
          <div
            className="hidden lg:flex lg:col-span-5 bg-[#08150F] text-[#F4F5F2] p-8 flex-col justify-between gap-8 border-r border-[#1E3F2E]"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 80% 55% at 30% 0%, rgba(21, 128, 61, 0.36) 0%, rgba(14, 83, 56, 0.14) 52%, rgba(8, 21, 15, 0) 78%), radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
              backgroundSize: "100% 100%, 18px 18px",
            }}
          >
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-[#C2D6CB]">
                Untuk Seller UMKM Indonesia
              </span>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-white leading-snug">
                Simpan riwayat audit margin dan pajak toko Anda di satu tempat.
              </h2>
              <p className="text-xs text-[#A7BDB1] leading-relaxed">
                Akses profil toko, daftar produk Shopee, Tokopedia, dan TikTok Shop, serta arsip
                persetujuan audit kapan saja.
              </p>
            </div>

            <ul className="space-y-3 text-xs text-[#D7E6DE]">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-white/10 text-[#4ADE80] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3" />
                </span>
                <span>Deteksi produk rugi dan selisih escrow secara otomatis.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-white/10 text-[#4ADE80] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3" />
                </span>
                <span>Cetak Surat Bebas Pajak 0,5% (PMK 37/2025) format resmi A4.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-white/10 text-[#4ADE80] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3 h-3" />
                </span>
                <span>File CSV tetap diproses lokal di browser tanpa unggah cloud.</span>
              </li>
            </ul>

            <div className="pt-4 border-t border-white/10 text-[11px] text-[#9DC7B2] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Dilindungi Firebase Authentication</span>
            </div>
          </div>

          {/* Right Column: Clean Auth Form */}
          <div className="lg:col-span-7 p-6 sm:p-9 space-y-5">
            <div className="space-y-1">
              <h1 className="text-xl font-semibold tracking-[-0.025em] text-text-primary">
                {mode === "login"
                  ? "Masuk ke akun Netto"
                  : mode === "register"
                    ? "Buat akun toko baru"
                    : "Reset kata sandi"}
              </h1>
              <p className="text-xs text-text-secondary leading-relaxed">
                {mode === "login"
                  ? "Masukkan email dan kata sandi untuk melanjutkan ke dashboard toko Anda."
                  : mode === "register"
                    ? "Daftar gratis dalam 30 detik untuk menyimpan data toko Anda."
                    : "Masukkan email akun Anda. Kami akan mengirimkan tautan pemulihan kata sandi."}
              </p>
            </div>

            {/* Mode Switcher Tabs (Masuk / Daftar) */}
            {mode !== "reset" && (
              <div
                role="tablist"
                aria-label="Pilih masuk atau daftar"
                className="grid grid-cols-2 p-1 rounded-[10px] bg-bg-subtle border border-border-subtle"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  onClick={() => {
                    setMode("login");
                    setErrorMsg(null);
                  }}
                  className={`h-8 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                    mode === "login"
                      ? "bg-bg-surface text-text-primary shadow-xs"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Masuk
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "register"}
                  onClick={() => {
                    setMode("register");
                    setErrorMsg(null);
                  }}
                  className={`h-8 rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                    mode === "register"
                      ? "bg-bg-surface text-text-primary shadow-xs"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  Daftar Akun
                </button>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-[10px] bg-status-pink-bg border border-status-pink-text/20 px-3.5 py-2.5 text-xs font-medium text-status-pink-text leading-snug"
              >
                {errorMsg}
              </div>
            )}

            {resetSent && (
              <div className="rounded-[10px] bg-status-mint-bg border border-status-mint-text/20 px-3.5 py-2.5 text-xs font-medium text-status-mint-text leading-snug">
                Tautan reset kata sandi telah dikirim ke <strong>{email}</strong>. Periksa inbox
                atau folder spam Anda.
              </div>
            )}

            {/* Google Sign-In Button (Login & Register) */}
            {mode !== "reset" && (
              <>
                <button
                  type="button"
                  disabled={googleLoading || submitting}
                  onClick={handleGoogleLogin}
                  className="w-full h-10 rounded-[10px] bg-bg-surface hover:bg-bg-subtle border border-border-strong text-text-primary text-xs font-semibold inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {googleLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                  )}
                  <span>
                    {mode === "login" ? "Masuk dengan Google" : "Daftar dengan Google"}
                  </span>
                </button>

                <div className="relative flex items-center py-0.5">
                  <div className="flex-1 border-t border-border-subtle" />
                  <span className="px-3 text-[11px] text-text-muted">atau pakai email</span>
                  <div className="flex-1 border-t border-border-subtle" />
                </div>
              </>
            )}

            <form key={mode} onSubmit={handleSubmit} className="space-y-3.5 anim-panel-switch">
              {mode === "register" && (
                <div className="space-y-1.5">
                  <label htmlFor="auth-store" className="text-xs font-medium text-text-primary">
                    Nama Toko (Opsional)
                  </label>
                  <input
                    id="auth-store"
                    type="text"
                    placeholder="Mis. Toko Cantika Lokal"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none transition-colors"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="auth-email" className="text-xs font-medium text-text-primary">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="nama@tokoanda.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none transition-colors"
                />
              </div>

              {mode !== "reset" && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="auth-password"
                      className="text-xs font-medium text-text-primary"
                    >
                      Kata Sandi
                    </label>
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("reset");
                          setErrorMsg(null);
                          setResetSent(false);
                        }}
                        className="text-[11px] font-medium text-accent-primary-text hover:underline cursor-pointer"
                      >
                        Lupa kata sandi?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      required
                      minLength={6}
                      placeholder="Minimal 6 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-10 pl-3.5 pr-10 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === "register" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-confirm-password"
                    className="text-xs font-medium text-text-primary"
                  >
                    Ulangi Kata Sandi
                  </label>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    placeholder="Ketik ulang kata sandi"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-[9px] bg-bg-canvas border border-border-strong text-xs text-text-primary placeholder:text-text-muted focus:border-accent-primary focus:outline-none transition-colors"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || googleLoading}
                className="w-full h-10 rounded-[10px] bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-65 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {submitting
                    ? "Memproses..."
                    : mode === "login"
                      ? "Masuk ke Dashboard"
                      : mode === "register"
                        ? "Daftar & Mulai Audit"
                        : "Kirim Tautan Reset"}
                </span>
              </button>

              {mode === "reset" && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg(null);
                    setResetSent(false);
                  }}
                  className="w-full h-9 rounded-[9px] text-xs font-medium text-text-secondary hover:text-text-primary cursor-pointer"
                >
                  Kembali ke halaman Masuk
                </button>
              )}
            </form>

            <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-text-muted">Mau coba dulu tanpa akun?</span>
              <Link
                href="/?demo=1"
                className="font-semibold text-accent-primary-text hover:underline inline-flex items-center gap-1"
              >
                <span>Masuk Mode Demo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
