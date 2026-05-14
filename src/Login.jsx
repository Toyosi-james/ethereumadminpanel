import { useState } from "react";
import { Sun, Moon } from "lucide-react";
import { extractAccessToken, loginAdmin } from "./api/auth";
import { FaEthereum } from "react-icons/fa";
import { useTheme } from "./context/ThemeContext";
import { DuskGradientMeshBackdrop } from "./components/layout/actionPageBackdrops";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * Public sign-in surface. Persists `localStorage.token` from {@link extractAccessToken} after {@link loginAdmin} succeeds.
 * Background stack: `.eth-bg` → mesh canvas (`DuskGradientMeshBackdrop`) → radial pigment (`z-[2]`) → form (`z-10`). Future Lottie loops belong between mesh and pigment (see `actionPageBackdrops.jsx`).
 */
export default function Login() {
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const resetDone = location.state?.passwordResetComplete === true;
  const [form, setForm] = useState({ adminUserName: "", adminPassword: "" });

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { raw } = await loginAdmin(form);
      const token = extractAccessToken(raw);
      if (token) localStorage.setItem("token", token);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      const msg =
        err?.response?.data?.message ??
        err?.response?.data?.error ??
        (typeof err?.message === "string" ? err.message : null);
      alert(msg ?? "Login failed");
    }
  };

  return (
    <div className={`eth-bg relative flex min-h-screen transition-colors duration-500 ${dark ? "dark" : "light"}`}>
      <DuskGradientMeshBackdrop dark={dark} variant="auth" position="absolute" />
      <div
        className={`pointer-events-none absolute inset-0 z-[2] ${
          dark
            ? "bg-[radial-gradient(circle_at_12%_10%,rgba(124,58,237,0.2),transparent_42%),radial-gradient(circle_at_90%_85%,rgba(34,211,238,0.12),transparent_45%)]"
            : "bg-[radial-gradient(circle_at_12%_10%,rgba(99,102,241,0.15),transparent_44%),radial-gradient(circle_at_90%_85%,rgba(14,165,233,0.12),transparent_46%)]"
        }`}
      />

      <div className="relative z-10 hidden w-1/2 items-center justify-center px-10 md:flex">
        <div className={`relative max-w-md text-left ${dark ? "text-white" : "text-gray-800"}`}>
          <div className="mb-4 inline-flex items-center gap-3 rounded-full border border-dash bg-[var(--dash-surface)] px-4 py-2 shadow-[0_0_22px_-12px_var(--dash-glow-purple)]">
            <FaEthereum className="text-lg text-violet-400" aria-hidden />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] dash-text-subtle">Secure Vault</span>
          </div>

          <h1
            className={`text-4xl font-bold leading-tight bg-gradient-to-r bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(168,85,247,0.22)] ${
              dark ? "from-purple-300 via-white to-cyan-300" : "from-purple-500 via-gray-800 to-blue-500"
            }`}
          >
            Ethereum Admin
          </h1>
        </div>
      </div>

      <div className="relative z-10 flex w-full items-center justify-center px-4 py-12 md:w-1/2 md:px-8">
        <button
          type="button"
          onClick={toggleTheme}
          className="absolute right-4 top-4 rounded-full border border-dash bg-[var(--dash-surface)] p-2.5 shadow-sm transition hover:shadow-[0_0_18px_-6px_var(--dash-glow-cyan)] sm:right-6 sm:top-6"
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        >
          {dark ? <Sun size={18} className="text-amber-300" /> : <Moon size={18} className="text-indigo-600" />}
        </button>

        <form
          onSubmit={handleLogin}
          className={`w-full max-w-[26rem] rounded-2xl border p-6 transition duration-500 sm:p-8 ${
            dark
              ? "border-white/10 bg-[#0b0b12]/78 text-white shadow-[0_22px_60px_-35px_rgba(0,0,0,0.85)]"
              : "border-black/10 bg-white/80 text-slate-800 shadow-[0_22px_60px_-35px_rgba(15,23,42,0.35)]"
          }`}
        >
          {/* Compact form hierarchy: title + brand tag, then inputs, then primary action. */}
          {resetDone ? (
            <div
              role="status"
              className={`mb-5 rounded-xl border px-3 py-2.5 text-sm ${
                dark ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-100" : "border-emerald-300 bg-emerald-50 text-emerald-950"
              }`}
            >
              Password updated. Sign in with your new password.
            </div>
          ) : null}

          <div className="mb-6 space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Welcome Back</h2>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-400">
              <FaEthereum aria-hidden />
              Ethereum Admin
            </div>
          </div>

          <input
            name="adminUserName"
            onChange={handleChange}
            placeholder="Username"
            className={`mb-3 w-full rounded-xl border p-3.5 outline-none transition ${
              dark
                ? "border-white/10 bg-[#0f0f1a]/70 text-white placeholder:text-zinc-500"
                : "border-black/10 bg-white text-slate-800 placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-300/30"
            }`}
          />
          <input
            name="adminPassword"
            type="password"
            onChange={handleChange}
            placeholder="Password"
            className={`mb-2.5 w-full rounded-xl border p-3.5 outline-none transition ${
              dark
                ? "border-white/10 bg-[#0f0f1a]/70 text-white placeholder:text-zinc-500"
                : "border-black/10 bg-white text-slate-800 placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-300/30"
            }`}
          />

          <p
            onClick={() => navigate("/forgot")}
            className="mb-5 cursor-pointer text-right text-sm text-zinc-400 transition hover:text-violet-400"
          >
            Forgot Password?
          </p>

          <button className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-violet-700 via-violet-600 to-cyan-500 p-3.5 font-semibold text-white shadow-[0_14px_28px_-18px_rgba(124,58,237,0.55)] transition hover:brightness-105">
            Login
          </button>

          <p
            onClick={() => navigate("/register")}
            className="mt-6 cursor-pointer text-center text-sm font-medium text-violet-400 transition hover:text-violet-300"
          >
            Create account
          </p>
        </form>
      </div>
    </div>
  );
}