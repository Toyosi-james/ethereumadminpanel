import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Loader2, Moon, Sun } from "lucide-react";
import { FaEthereum } from "react-icons/fa";
import { useTheme } from "./context/ThemeContext";
import { DuskGradientMeshBackdrop } from "./components/layout/actionPageBackdrops";
import { submitPasswordReset } from "./api/forgotPassword";

const MIN_LEN = 8;

/**
 * Completes reset from emailed deep-link `/forgot/reset?token=…` → {@link submitPasswordReset} (`api/forgotPassword.js`, `VITE_RESET_PASSWORD_PATH`).
 * Background / **Lottie** layering matches other auth shells — see `actionPageBackdrops.jsx`.
 */
export default function ResetPasswordPage() {
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get("token")?.trim() ?? "", [searchParams]);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError("This link is invalid or expired. Request a new reset email from the login page.");
      return;
    }
    if (password.length < MIN_LEN) {
      setError(`Password must be at least ${MIN_LEN} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await submitPasswordReset({ token, newPassword: password });
      navigate("/login", { replace: true, state: { passwordResetComplete: true } });
    } catch (err) {
      setError(err?.response?.data?.message ?? err?.message ?? "Could not reset password. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const cardClass = `w-full max-w-[26rem] rounded-2xl border p-6 transition duration-500 sm:p-8 ${
    dark
      ? "border-white/10 bg-[#0b0b12]/78 text-white shadow-[0_22px_60px_-35px_rgba(0,0,0,0.85)]"
      : "border-black/10 bg-white/85 text-slate-800 shadow-[0_22px_60px_-35px_rgba(15,23,42,0.35)] backdrop-blur-md"
  }`;

  const inputClass = `w-full rounded-xl border py-3.5 pl-3.5 pr-11 outline-none transition ${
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
            <span className="text-xs font-semibold uppercase tracking-[0.2em] dash-text-subtle">New credentials</span>
          </div>
          <h1
            className={`text-4xl font-bold leading-tight bg-gradient-to-r bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(168,85,247,0.22)] ${
              dark ? "from-purple-300 via-white to-cyan-300" : "from-purple-500 via-gray-800 to-blue-500"
            }`}
          >
            Set a new password
          </h1>
          <p className={`mt-4 max-w-sm text-sm leading-relaxed ${dark ? "text-zinc-400" : "text-slate-600"}`}>
            Choose a strong password you haven&apos;t used elsewhere. You&apos;ll sign in with it on the next screen.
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
            <h2 className="text-3xl font-bold tracking-tight">Reset password</h2>
            <p className={`text-sm ${dark ? "text-zinc-400" : "text-slate-600"}`}>
              Enter your new password twice to confirm.
            </p>
          </div>

          {!token ? (
            <div
              role="alert"
              className={`mb-4 rounded-xl border px-3 py-2.5 text-sm ${
                dark ? "border-amber-400/35 bg-amber-500/10 text-amber-100" : "border-amber-300 bg-amber-50 text-amber-950"
              }`}
            >
              Missing reset token. Use the link from your email (it should look like{" "}
              <code className="rounded bg-black/10 px-1 py-0.5 text-[11px] dark:bg-white/10">/forgot/reset?token=…</code>
              ), or{" "}
              <Link to="/forgot" className="font-semibold underline underline-offset-2 hover:no-underline">
                request a new email
              </Link>
              .
            </div>
          ) : null}

          <div className="space-y-4">
            <div className="relative">
              <label htmlFor="reset-new-password" className="sr-only">
                Enter your new password
              </label>
              <input
                id="reset-new-password"
                name="newPassword"
                type={showPw ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your new password"
                disabled={submitting}
                className={inputClass}
              />
              <button
                type="button"
                tabIndex={-1}
                aria-label={showPw ? "Hide password" : "Show password"}
                className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 transition ${dark ? "text-zinc-500 hover:text-zinc-300" : "text-slate-500 hover:text-slate-700"}`}
                onClick={() => setShowPw((v) => !v)}
              >
                {showPw ? <EyeOff className="h-[1.125rem] w-[1.125rem]" /> : <Eye className="h-[1.125rem] w-[1.125rem]" />}
              </button>
            </div>

            <div className="relative">
              <label htmlFor="reset-confirm-password" className="sr-only">
                Confirm your new password
              </label>
              <input
                id="reset-confirm-password"
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Confirm your new password"
                disabled={submitting}
                className={inputClass}
              />
              <button
                type="button"
                tabIndex={-1}
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 transition ${dark ? "text-zinc-500 hover:text-zinc-300" : "text-slate-500 hover:text-slate-700"}`}
                onClick={() => setShowConfirm((v) => !v)}
              >
                {showConfirm ? (
                  <EyeOff className="h-[1.125rem] w-[1.125rem]" />
                ) : (
                  <Eye className="h-[1.125rem] w-[1.125rem]" />
                )}
              </button>
            </div>
          </div>

          <p className={`mt-2 text-xs ${dark ? "text-zinc-500" : "text-slate-500"}`}>At least {MIN_LEN} characters.</p>

          {error ? (
            <p className="mt-3 text-sm text-rose-400 dark:text-rose-300" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting || !token}
            className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 via-violet-600 to-cyan-500 py-3.5 font-semibold text-white shadow-[0_14px_28px_-18px_rgba(124,58,237,0.55)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                Updating…
              </>
            ) : (
              "Save new password"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
