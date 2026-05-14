import { useState } from "react";
import { registerAdmin } from "./api/auth";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "./context/ThemeContext";
import { FaEthereum } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { DuskGradientMeshBackdrop } from "./components/layout/actionPageBackdrops";

/**
 * Public onboarding form — POST body from `handleRegister` matches `registerAdmin` (`src/api/auth.js`).
 * Background stacking matches Login: mesh → optional future Lottie (see `actionPageBackdrops.jsx`) → radial overlays → form.
 */
export default function Register() {
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    adminID: "",
    adminUserName: "",
    firstName: "",
    lastName: "",
    adminEmail: "",
    adminPassword: "",
    confirmPassword: "",
    gender: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    // Keep API payload explicit — extend when backend expects `gender`, invite tokens, etc.
    const payload = {
      adminID: form.adminID,
      adminUserName: form.adminUserName,
      firstName: form.firstName,
      lastName: form.lastName,
      adminEmail: form.adminEmail,
      adminPassword: form.adminPassword,
    };

    try {
      await registerAdmin(payload);
      alert("Account created");
      navigate("/login");
    } catch (err) {
      console.error(err);
      const msg =
        err?.response?.data?.message ??
        err?.response?.data?.error ??
        (typeof err?.message === "string" ? err.message : null);
      alert(msg ?? "Error creating account");
    }
  };

  return (
    <div className={`eth-bg relative flex min-h-screen transition-colors duration-500 ${dark ? "dark" : "light"}`}>
      <DuskGradientMeshBackdrop dark={dark} variant="auth" position="absolute" />
      <div
        className={`pointer-events-none absolute inset-0 z-[2] ${
          dark
            ? "bg-[radial-gradient(circle_at_10%_8%,rgba(124,58,237,0.2),transparent_42%),radial-gradient(circle_at_86%_90%,rgba(34,211,238,0.12),transparent_45%)]"
            : "bg-[radial-gradient(circle_at_10%_8%,rgba(99,102,241,0.14),transparent_44%),radial-gradient(circle_at_86%_90%,rgba(14,165,233,0.11),transparent_46%)]"
        }`}
      />

      <div className="relative z-10 hidden w-1/2 items-center justify-center px-10 md:flex">
        <div className={`relative max-w-md text-left ${dark ? "text-white" : "text-gray-800"}`}>
          <div className="mb-4 inline-flex items-center gap-3 rounded-full border border-dash bg-[var(--dash-surface)] px-4 py-2 shadow-[0_0_22px_-12px_var(--dash-glow-purple)]">
            <FaEthereum className="text-lg text-violet-400" aria-hidden />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] dash-text-subtle">Onboarding</span>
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

      <div className="relative z-10 flex w-full items-center justify-center px-4 py-10 md:w-1/2 md:px-8">
        <button
          type="button"
          onClick={toggleTheme}
          className="absolute right-4 top-4 rounded-full border border-dash bg-[var(--dash-surface)] p-2.5 shadow-sm transition hover:shadow-[0_0_18px_-6px_var(--dash-glow-cyan)] sm:right-6 sm:top-6"
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        >
          {dark ? <Sun size={18} className="text-amber-300" /> : <Moon size={18} className="text-indigo-600" />}
        </button>

        <form
          onSubmit={handleRegister}
          className={`w-full max-w-[30rem] rounded-2xl border p-6 transition duration-500 sm:p-8 ${
            dark
              ? "border-white/10 bg-[#0b0b12]/78 text-white shadow-[0_22px_60px_-35px_rgba(0,0,0,0.85)]"
              : "border-black/10 bg-white/80 text-slate-800 shadow-[0_22px_60px_-35px_rgba(15,23,42,0.35)]"
          }`}
        >
          {/* Keep onboarding minimal: identity first, then security credentials. */}
          <div className="mb-5 space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Create Account</h2>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-400">
              <FaEthereum aria-hidden />
              Ethereum Admin
            </div>
          </div>

          <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              name="firstName"
              placeholder="First Name"
              onChange={handleChange}
              className={`w-full rounded-xl border p-3.5 outline-none transition ${
                dark
                  ? "border-white/10 bg-[#0f0f1a]/70 text-white placeholder:text-zinc-500"
                  : "border-black/10 bg-white text-slate-800 placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-300/30"
              }`}
            />
            <input
              name="lastName"
              placeholder="Last Name"
              onChange={handleChange}
              className={`w-full rounded-xl border p-3.5 outline-none transition ${
                dark
                  ? "border-white/10 bg-[#0f0f1a]/70 text-white placeholder:text-zinc-500"
                  : "border-black/10 bg-white text-slate-800 placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-300/30"
              }`}
            />
          </div>

          {[
            ["adminUserName", "Username"],
            ["adminID", "Admin ID"],
            ["adminEmail", "Email"],
          ].map(([name, placeholder]) => (
            <input
              key={name}
              name={name}
              placeholder={placeholder}
              onChange={handleChange}
              className={`mb-2 w-full rounded-xl border p-3.5 outline-none transition ${
                dark
                  ? "border-white/10 bg-[#0f0f1a]/70 text-white placeholder:text-zinc-500"
                  : "border-black/10 bg-white text-slate-800 placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-300/30"
              }`}
            />
          ))}

          <select
            name="gender"
            onChange={handleChange}
            className={`mb-2 w-full rounded-xl border p-3.5 outline-none transition ${
              dark
                ? "border-white/10 bg-[#0f0f1a]/70 text-white"
                : "border-black/10 bg-white text-slate-800 focus:border-violet-400 focus:ring-2 focus:ring-violet-300/30"
            }`}
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>

          {[
            ["adminPassword", "Password"],
            ["confirmPassword", "Confirm Password"],
          ].map(([name, placeholder]) => (
            <input
              key={name}
              name={name}
              type="password"
              placeholder={placeholder}
              onChange={handleChange}
              className={`mb-2 w-full rounded-xl border p-3.5 outline-none transition ${
                dark
                  ? "border-white/10 bg-[#0f0f1a]/70 text-white placeholder:text-zinc-500"
                  : "border-black/10 bg-white text-slate-800 placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-300/30"
              }`}
            />
          ))}

          <button className="mt-3 w-full cursor-pointer rounded-xl bg-gradient-to-r from-violet-700 via-violet-600 to-cyan-500 p-3.5 font-semibold text-white shadow-[0_14px_28px_-18px_rgba(124,58,237,0.55)] transition hover:brightness-105">
            Register
          </button>

          <p
            onClick={() => navigate("/login")}
            className="mt-5 cursor-pointer text-center text-sm font-medium text-violet-400 transition hover:text-violet-300"
          >
            Back to login
          </p>
        </form>
      </div>
    </div>
  );
}