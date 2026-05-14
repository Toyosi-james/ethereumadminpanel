import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2, Mail, Moon, Sun } from "lucide-react";
import { FaEthereum } from "react-icons/fa";
import { useTheme } from "./context/ThemeContext";
import { DuskGradientMeshBackdrop } from "./components/layout/actionPageBackdrops";
import { requestPasswordResetEmail } from "./api/forgotPassword";

function isValidEmail(value) {
  const v = String(value ?? "").trim();
  if (!v) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

/**
 * Password recovery entry (`/forgot`). Calls {@link requestPasswordResetEmail}; paths/env documented in `api/forgotPassword.js`.
 * Background stack matches Login (`.eth-bg` + dusk mesh `variant="auth"`); full-viewport **Lottie** belongs in `actionPageBackdrops.jsx`, under overlays at `z-[2]`.
 */
export default function ForgotPassword() {
  const { dark, toggleTheme } = useTheme();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setSubmitting(true);
    try {
      await requestPasswordResetEmail(email);
      setSent(true);
    } catch (err) {
      setError(err?.response?.data?.message ?? err?.message ?? "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const cardClass = `w-full max-w-[26rem] rounded-2xl border p-6 transition duration-500 sm:p-8 ${
    dark
      ? "border-white/10 bg-[#0b0b12]/78 text-white shadow-[0_22px_60px_-35px_rgba(0,0,0,0.85)]"
      : "border-black/10 bg-white/85 text-slate-800 shadow-[0_22px_60px_-35px_rgba(15,23,42,0.35)] backdrop-blur-md"
  }`;

  const inputClass = `w-full rounded-xl border p-3.5 outline-none transition ${
    dark
      ? "border-white/10 bg-[#0f0f1a]/70 text-white placeholder:text-zinc-500"
      : "border-black/10 bg-white text-slate-800 placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-300/30"
  }`;

  return (
    <div className={`eth-bg relative flex min-h-screen transition-colors duration-500 ${dark ? "dark" : "light"} dash-text`}>
      <DuskGradientMeshBackdrop dark={dark} variant="auth" position="absolute" />

      <div
        className={`pointer-events-none absolute inset-0 z-[2] ${
          dark
            ? "bg-[radial-gradient(circle_at_10%_8%,rgba(124,58,237,0.18),transparent_42%),radial-gradient(circle_at_88%_88%,rgba(34,211,238,0.11),transparent_44%)]"
            : "bg-[radial-gradient(circle_at_10%_8%,rgba(99,102,241,0.13),transparent_42%),radial-gradient(circle_at_88%_88%,rgba(14,165,233,0.09),transparent_44%)]"
        }`}
      />

      <div className="relative z-10 hidden w-1/2 items-center justify-center px-10 md:flex">
        <div className={`max-w-md text-left ${dark ? "text-white" : "text-gray-800"}`}>
          <div className="mb-4 inline-flex items-center gap-3 rounded-full border border-dash bg-[var(--dash-surface)] px-4 py-2 shadow-[0_0_22px_-12px_var(--dash-glow-purple)]">
            <FaEthereum className="text-lg text-violet-400" aria-hidden />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] dash-text-subtle">Account recovery</span>
          </div>
          <h1
            className={`text-4xl font-bold leading-tight bg-gradient-to-r bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(168,85,247,0.22)] ${
              dark ? "from-purple-300 via-white to-cyan-300" : "from-purple-500 via-gray-800 to-blue-500"
            }`}
          >
            Ethereum Admin
          </h1>
          <p className={`mt-4 max-w-sm text-sm leading-relaxed ${dark ? "text-zinc-400" : "text-slate-600"}`}>
            We&apos;ll send a secure link to your email so you can choose a new password.
          </p>
        </div>
      </div>

      <div className="relative z-10 flex w-full flex-1 items-center justify-center px-4 py-12 md:w-1/2 md:px-8">
        <button
          type="button"
          onClick={toggleTheme}
          className="absolute right-4 top-4 rounded-full border border-dash bg-[var(--dash-surface)] p-2.5 shadow-sm transition hover:shadow-[0_0_18px_-6px_var(--dash-glow-cyan)] sm:right-6 sm:top-6"
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        >
          {dark ? <Sun size={18} className="text-amber-300" /> : <Moon size={18} className="text-indigo-600" />}
        </button>

        {sent ? (
          <div className={cardClass} role="status" aria-live="polite">
            <div className="mb-6 flex justify-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 className="h-8 w-8" strokeWidth={2} aria-hidden />
              </span>
            </div>
            <h2 className="text-center text-2xl font-bold tracking-tight">Check your email</h2>
            <p className={`mt-3 text-center text-sm leading-relaxed ${dark ? "text-zinc-400" : "text-slate-600"}`}>
              We sent a verification link to{" "}
              <span className="font-semibold text-violet-400 dark:text-violet-300">{email.trim()}</span>. Open it to
              confirm it&apos;s you—then you&apos;ll be taken to a page to enter your new password.
            </p>
            <p className={`mt-4 text-center text-xs leading-relaxed ${dark ? "text-zinc-500" : "text-slate-500"}`}>
              Didn&apos;t get it? Check spam or request another link from the forgot password screen after a few minutes.
            </p>
            {import.meta.env.DEV ? (
              <p className={`mt-4 text-center text-[11px] ${dark ? "text-zinc-500" : "text-slate-500"}`}>
                Dev shortcut:{" "}
                <Link to="/forgot/reset?token=demo-token" className="font-semibold text-violet-500 underline-offset-2 hover:underline dark:text-violet-400">
                  open reset password page
                </Link>
              </p>
            ) : null}
            <Link
              to="/login"
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 via-violet-600 to-cyan-500 py-3.5 text-center text-sm font-semibold text-white shadow-[0_14px_28px_-18px_rgba(124,58,237,0.55)] transition hover:brightness-105"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={cardClass} noValidate>
            <Link
              to="/login"
              className={`mb-6 inline-flex items-center gap-2 text-sm font-medium transition ${
                dark ? "text-zinc-400 hover:text-violet-300" : "text-slate-600 hover:text-violet-700"
              }`}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to login
            </Link>

            <div className="mb-6 space-y-2">
              <h2 className="text-3xl font-bold tracking-tight">Forgot password</h2>
              <p className={`text-sm ${dark ? "text-zinc-400" : "text-slate-600"}`}>
                Enter the email associated with your admin account.
              </p>
            </div>

            <label htmlFor="forgot-email" className="sr-only">
              Email
            </label>
            <div className="relative">
              <Mail
                className={`pointer-events-none absolute left-3.5 top-1/2 h-[1.125rem] w-[1.125rem] -translate-y-1/2 ${dark ? "text-zinc-500" : "text-slate-400"}`}
                aria-hidden
              />
              <input
                id="forgot-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={submitting}
                className={`${inputClass} pl-11`}
              />
            </div>

            {error ? (
              <p className="mt-3 text-sm text-rose-400 dark:text-rose-300" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 via-violet-600 to-cyan-500 py-3.5 font-semibold text-white shadow-[0_14px_28px_-18px_rgba(124,58,237,0.55)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                  Sending…
                </>
              ) : (
                "Send reset link"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
