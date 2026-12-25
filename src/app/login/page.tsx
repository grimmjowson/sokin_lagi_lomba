"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/ThemeToggle";
import { loginWithEmail, registerWithEmail } from "@/lib/firebase/client";

type AuthMode = "login" | "register";

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  const msg = err instanceof Error ? err.message : "";

  if (msg.includes("Missing NEXT_PUBLIC_FIREBASE")) {
    return "Konfigurasi Firebase belum terpasang di environment (.env). Hubungi Backend Lead.";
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
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.";
    default:
      return "Gagal memproses autentikasi. Pastikan koneksi dan konfigurasi Firebase aktif.";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg("Lengkapi email dan kata sandi terlebih dahulu.");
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
      } else {
        await registerWithEmail(trimmedEmail, password);
        toast.success("Akun berhasil dibuat", {
          description: "Anda akan diarahkan ke dashboard Netto.",
        });
      }
      router.push("/");
    } catch (err) {
      const friendly = mapFirebaseAuthError(err);
      setErrorMsg(friendly);
      toast.error(friendly);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-canvas text-text-primary flex flex-col anim-view-enter">
      {/* Clean Top Bar */}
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
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      {/* Main Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-[420px] space-y-5">
          <div className="bg-bg-surface rounded-[16px] border border-border-subtle p-6 sm:p-7 shadow-[0_16px_44px_-20px_rgba(17,24,20,0.12)] space-y-5">
            <div className="space-y-1.5">
              <h1 className="text-xl font-semibold tracking-[-0.025em] text-text-primary">
                {mode === "login" ? "Masuk ke akun Netto" : "Buat akun toko baru"}
              </h1>
              <p className="text-xs text-text-secondary leading-relaxed">
                {mode === "login"
                  ? "Simpan profil toko, riwayat audit, dan daftar produk Anda lintas perangkat."
                  : "Daftar dengan email untuk menyimpan data audit margin dan riwayat perubahan."}
              </p>
            </div>

            {/* Mode Switcher Tabs */}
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

            {errorMsg && (
              <div
                role="alert"
                className="rounded-[10px] bg-status-pink-bg border border-status-pink-text/20 px-3.5 py-2.5 text-xs font-medium text-status-pink-text leading-snug"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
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

              <div className="space-y-1.5">
                <label htmlFor="auth-password" className="text-xs font-medium text-text-primary">
                  Kata Sandi
                </label>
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
                disabled={submitting}
                className="w-full h-10 rounded-[10px] bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-65 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {submitting
                    ? "Memproses..."
                    : mode === "login"
                      ? "Masuk ke Dashboard"
                      : "Daftar & Mulai Audit"}
                </span>
              </button>
            </form>

            <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-xs">
              <span className="text-text-muted">Ingin coba dulu?</span>
              <Link
                href="/"
                className="font-semibold text-accent-primary-text hover:underline"
              >
                Pakai Mode Demo tanpa login
              </Link>
            </div>
          </div>

          <p className="text-[11px] text-text-muted flex items-center justify-center gap-1.5 text-center">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Autentikasi dilindungi Firebase Auth. File CSV tetap diproses lokal.</span>
          </p>
        </div>
      </main>
    </div>
  );
}
