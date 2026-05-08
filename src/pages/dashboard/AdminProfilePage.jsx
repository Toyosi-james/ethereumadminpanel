import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AtSign,
  Fingerprint,
  Hexagon,
  Mail,
  Moon,
  Shield,
  Sun,
  TextCursor,
  TextInitial,
  VenetianMask,
} from "lucide-react";
import OperationalOverviewLink from "../../components/layout/OperationalOverviewLink";
import ProfilePageShell from "../../components/layout/ProfilePageShell";
import { useTheme } from "../../context/ThemeContext";
import { HARDCODED_ADMIN_PROFILE, fetchAdminProfile } from "../../api/adminProfile";

function profileInitial(p) {
  const first = p.firstName?.trim()?.charAt(0);
  if (first) return first.toUpperCase();
  const u = p.username?.trim()?.charAt(0);
  if (u) return u.toUpperCase();
  const local = p.email?.split("@")[0]?.trim()?.charAt(0);
  if (local) return local.toUpperCase();
  return "?";
}

function displayName(p) {
  const full = `${p.firstName || ""} ${p.lastName || ""}`.trim();
  if (full) return full;
  if (p.username?.trim()) return p.username.trim();
  if (p.email?.trim()) return p.email.trim();
  return "Administrator";
}

/** Institutional crypto-style data cell — light + dark surfaces */
function RegistryCell({ icon: Icon, label, value, mono, accent }) {
  const v = value != null && String(value).trim() !== "" ? String(value) : "—";
  return (
    <div
      className={`group relative overflow-hidden rounded-xl border transition-all duration-300 ease-out ${
        accent === "mint"
          ? "border-emerald-200/80 bg-gradient-to-br from-emerald-50/95 via-white to-cyan-50/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_2px_rgba(16,185,129,0.06)] dark:border-emerald-400/20 dark:from-emerald-500/[0.07] dark:via-transparent dark:to-cyan-500/[0.05] dark:shadow-[inset_0_1px_0_rgba(52,211,153,0.12)]"
          : "border-zinc-200/95 bg-white shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_4px_24px_-16px_rgba(15,23,42,0.07)] dark:border-white/[0.07] dark:bg-[#0a0a12]/60 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
      } hover:border-cyan-400/40 hover:shadow-[0_0_28px_-10px_rgba(34,211,238,0.2)] dark:hover:border-cyan-400/25`}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_40%,rgba(124,58,237,0.05)_50%,transparent_60%)] opacity-0 transition duration-500 group-hover:opacity-100 dark:bg-[linear-gradient(105deg,transparent_40%,rgba(34,211,238,0.06)_50%,transparent_60%)]"
        aria-hidden
      />
      <div className="relative flex gap-3.5 px-4 py-4 sm:gap-4 sm:px-5 sm:py-[1.15rem]">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-violet-200/90 bg-gradient-to-br from-violet-100 to-cyan-50 text-violet-700 shadow-[0_0_20px_-10px_rgba(124,58,237,0.35)] dark:border-violet-400/25 dark:from-violet-500/25 dark:to-cyan-500/15 dark:text-cyan-300 dark:shadow-[0_0_20px_-8px_rgba(139,92,246,0.5)]">
          <Icon className="h-[17px] w-[17px]" strokeWidth={1.75} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.28em] text-zinc-500 dark:text-zinc-500">
            {label}
          </p>
          <p
            className={`mt-2 break-words text-[15px] font-medium leading-snug tracking-tight text-zinc-900 dark:text-zinc-100 ${mono ? "font-mono text-[13px] tracking-[0.06em]" : ""}`}
          >
            {v}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminProfilePage() {
  const { dark, toggleTheme } = useTheme();
  const [liveProfile, setLiveProfile] = useState(null);

  const displayProfile = liveProfile ?? HARDCODED_ADMIN_PROFILE;
  const letter = profileInitial(displayProfile);

  const load = useCallback(async () => {
    try {
      const data = await fetchAdminProfile();
      setLiveProfile(data);
    } catch {
      /* fallback stays {@link HARDCODED_ADMIN_PROFILE} */
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const isActiveDisplay = displayProfile.isActive ? "true" : "false";

  return (
    <ProfilePageShell>
      <div className="relative flex min-h-0 w-full flex-1 flex-col">
        <div className="relative flex min-h-0 flex-1 flex-col rounded-none bg-gradient-to-br from-violet-500/85 via-indigo-600/75 to-cyan-500/65 p-[1px] shadow-none">
          <article className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-none border border-white/60 bg-white/98 shadow-[0_1px_0_rgba(255,255,255,1)_inset] backdrop-blur-xl dark:border-transparent dark:bg-[#030308]/95 dark:shadow-none">
            {/* Session strip — overview, status, theme */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-violet-100/80 bg-gradient-to-r from-violet-50/90 via-white to-cyan-50/70 px-4 py-3.5 dark:border-white/[0.06] dark:from-[#06060f] dark:via-[#080816] dark:to-[#06060f] sm:px-7">
              <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
                <OperationalOverviewLink
                  ariaLabel="Go to operational overview"
                  className="!shrink-0 !rounded-xl !border-violet-200/90 !bg-white/95 !py-2 !text-[13px] !shadow-[0_4px_24px_-8px_rgba(79,70,229,0.2),0_0_0_1px_rgba(255,255,255,0.8)_inset] !backdrop-blur-xl dark:!border-cyan-500/25 dark:!bg-[#0a0a12]/90 dark:!shadow-[0_0_40px_-15px_rgba(34,211,238,0.2)] dark:!ring-0 sm:!py-2.5 sm:!text-sm"
                />
                <span className="hidden h-3 w-px shrink-0 bg-violet-200 dark:bg-white/10 sm:block" aria-hidden />
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40 dark:opacity-40" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#34d399]" />
                    </span>
                    Live session
                  </span>
                  <span className="hidden h-3 w-px bg-violet-200 dark:bg-white/10 sm:block" aria-hidden />
                  <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-violet-700 dark:text-violet-300">
                    <Hexagon className="h-3 w-3" strokeWidth={2} aria-hidden />
                    Ethereum admin
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3 sm:gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-700 dark:text-cyan-400/90">
                  Secured · Authenticated
                </span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200/90 bg-white text-indigo-700 shadow-[0_8px_28px_-10px_rgba(79,70,229,0.22),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition duration-300 hover:border-violet-400 hover:bg-violet-50 hover:text-violet-800 hover:shadow-[0_12px_36px_-12px_rgba(139,92,246,0.25)] dark:border-white/10 dark:bg-[#0a0a12]/90 dark:text-zinc-400 dark:shadow-none dark:hover:border-cyan-400/35 dark:hover:bg-transparent dark:hover:text-cyan-300 sm:h-11 sm:w-11"
                >
                  {dark ? (
                    <Sun size={18} className="text-amber-400" strokeWidth={1.75} aria-hidden />
                  ) : (
                    <Moon size={18} className="text-indigo-600" strokeWidth={1.75} aria-hidden />
                  )}
                </button>
              </div>
            </div>

            {/* Hero */}
            <div className="relative bg-gradient-to-b from-white via-violet-50/30 to-white px-6 py-12 dark:from-transparent dark:via-transparent dark:to-transparent sm:px-10 sm:py-14 lg:px-12 lg:py-16">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.5] dark:opacity-[0.5]"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(124,58,237,0.045) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(124,58,237,0.045) 1px, transparent 1px)
                  `,
                  backgroundSize: "48px 48px",
                }}
                aria-hidden
              />

              <div className="relative flex flex-col items-center gap-12 lg:flex-row lg:items-center lg:gap-14 xl:gap-20">
                <div className="relative shrink-0">
                  <div className="absolute -inset-6 rounded-full bg-gradient-to-br from-violet-400/25 via-transparent to-cyan-400/20 blur-3xl dark:from-violet-600/30 dark:to-cyan-500/25" aria-hidden />
                  <div className="relative rounded-[2rem] bg-gradient-to-br from-violet-500 via-purple-600 to-cyan-500 p-[3px] shadow-[0_20px_50px_-24px_rgba(124,58,237,0.45)] ring-4 ring-white/90 dark:ring-0">
                    <div className="flex h-[9.5rem] w-[9.5rem] items-center justify-center rounded-[1.85rem] bg-gradient-to-b from-slate-100 to-white shadow-[inset_0_2px_12px_rgba(255,255,255,0.95)] dark:from-[#0c0c14] dark:to-[#050508] dark:shadow-none sm:h-[10.5rem] sm:w-[10.5rem]">
                      <div className="flex h-[7.75rem] w-[7.75rem] items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-indigo-600 to-teal-500 text-[2.75rem] font-bold uppercase tracking-[0.12em] text-white shadow-[inset_0_2px_12px_rgba(255,255,255,0.15),0_16px_48px_-24px_rgba(91,33,182,0.45)] sm:h-[8.5rem] sm:w-[8.5rem] sm:text-5xl dark:shadow-[inset_0_2px_12px_rgba(255,255,255,0.15),0_16px_48px_-24px_rgba(91,33,182,0.8)]">
                        {letter}
                      </div>
                    </div>
                  </div>
                  <div className="absolute -bottom-2 -right-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-100 bg-white shadow-[0_12px_40px_-12px_rgba(124,58,237,0.35)] dark:border-white/20 dark:bg-[#0a0a12] dark:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.6)]">
                    <Shield className="h-5 w-5 text-cyan-600 dark:text-cyan-400" strokeWidth={1.5} aria-hidden />
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-8 text-center lg:text-left">
                  <div className="space-y-3">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.45em] text-zinc-500 dark:text-zinc-500">
                      Administrator credentials
                    </p>
                    <h1 className="bg-gradient-to-r from-zinc-900 via-violet-700 to-cyan-700 bg-clip-text text-[clamp(1.75rem,4vw,2.65rem)] font-bold leading-[1.08] tracking-[-0.04em] text-transparent dark:from-white dark:via-violet-200 dark:to-cyan-300">
                      {displayName(displayProfile)}
                    </h1>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-emerald-50/95 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-800 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset] dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400 dark:shadow-none">
                      <Activity className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                      isActive · {isActiveDisplay}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-violet-200/90 bg-violet-50/95 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-violet-800 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset] dark:border-violet-500/25 dark:bg-violet-500/10 dark:text-violet-300 dark:shadow-none">
                      @{displayProfile.username}
                    </span>
                  </div>

                  <div className="grid w-full max-w-none grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-violet-100/90 bg-white px-4 py-3.5 text-left shadow-[0_4px_20px_-12px_rgba(124,58,237,0.12)] ring-1 ring-violet-500/[0.04] dark:border-white/[0.06] dark:bg-white/[0.03] dark:shadow-none dark:ring-0">
                      <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-zinc-500">firstname</span>
                      <p className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
                        {displayProfile.firstName || "—"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-violet-100/90 bg-white px-4 py-3.5 text-left shadow-[0_4px_20px_-12px_rgba(124,58,237,0.12)] ring-1 ring-violet-500/[0.04] dark:border-white/[0.06] dark:bg-white/[0.03] dark:shadow-none dark:ring-0">
                      <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-zinc-500">lastname</span>
                      <p className="mt-1.5 text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
                        {displayProfile.lastName || "—"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Registry */}
            <div className="border-t border-violet-100/90 bg-gradient-to-b from-slate-50/95 via-white to-white px-5 py-10 dark:border-white/[0.06] dark:from-[#050508] dark:via-[#030305] dark:to-[#030305] sm:px-9 sm:py-11 lg:px-11">
              <div className="mb-8 flex items-center justify-center gap-3 sm:justify-start">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-400 dark:text-zinc-500">
                  On-chain registry
                </span>
                <span className="h-px flex-1 max-w-[8rem] bg-gradient-to-r from-cyan-500/45 to-transparent dark:from-cyan-500/50 sm:max-w-xs" aria-hidden />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-4">
                <RegistryCell icon={Fingerprint} label="administratorId" value={displayProfile.administratorId} mono accent="mint" />
                <RegistryCell icon={TextInitial} label="firstname" value={displayProfile.firstName} />
                <RegistryCell icon={TextCursor} label="lastname" value={displayProfile.lastName} />
                <RegistryCell icon={Mail} label="email" value={displayProfile.email} />
                <RegistryCell icon={AtSign} label="username" value={displayProfile.username} />
                <RegistryCell icon={VenetianMask} label="gender" value={displayProfile.gender} />
                <div className="sm:col-span-2">
                  <RegistryCell icon={Activity} label="isActive" value={isActiveDisplay} mono accent="mint" />
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </ProfilePageShell>
  );
}
