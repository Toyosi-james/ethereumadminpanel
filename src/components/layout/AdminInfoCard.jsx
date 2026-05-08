import { ShieldCheck, Calendar, KeyRound } from "lucide-react";
import EthereumPortal from "./EthereumPortal";

/**
 * Outer frame holds admin summary + portal. Admin row: credentials left, session right.
 * Backend: map from GET /admin/me — adminId, date, lastLogin, systemStatus, verified.
 */
export default function AdminInfoCard({
  adminId = "#A12345",
  lastLogin = "Today, 10:45 AM",
  systemStatus = "online",
  date = new Date().toLocaleDateString(),
  /** Set from API when credential is validated (e.g. response.verified) */
  verified = true,
}) {
  const isOnline = systemStatus === "online";

  return (
    <section className="mb-3" aria-labelledby="admin-card-heading">
      <h2 id="admin-card-heading" className="sr-only">
        Administrator session
      </h2>

      <div className="dash-text relative rounded-2xl border-2 border-dash-strong bg-[var(--dash-surface-2)] p-2.5 shadow-[0_12px_36px_-16px_rgba(0,0,0,0.2)] transition-all duration-300 hover:shadow-[0_16px_40px_-14px_var(--dash-glow-purple)] sm:p-3.5">
        <div className="pointer-events-none absolute -left-16 top-1/2 h-28 w-28 -translate-y-1/2 rounded-full bg-violet-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -right-12 -top-8 h-24 w-24 rounded-full bg-cyan-500/10 blur-2xl" />

        <div className="relative overflow-hidden rounded-xl border border-dash bg-[var(--dash-surface)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <div className="pointer-events-none absolute -right-6 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-violet-600/15 to-transparent blur-xl" />

          <div className="relative flex flex-col gap-5 px-5 py-6 sm:px-6 sm:py-7 md:flex-row md:items-center md:justify-between md:gap-8">
            {/* Left — identity + signer attest */}
            <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-dash bg-gradient-to-br from-violet-600/45 via-violet-600/20 to-cyan-500/25 shadow-[0_6px_16px_-6px_var(--dash-glow-purple)] sm:h-14 sm:w-14">
                <ShieldCheck className="h-6 w-6 text-white drop-shadow-sm" strokeWidth={2} aria-hidden />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] dash-text-subtle">
                  Admin ID
                </p>
                <p
                  className="mt-0.5 break-all font-mono text-sm font-bold tracking-[0.1em] sm:text-base"
                  style={{
                    background: "linear-gradient(90deg, var(--dash-text) 0%, #a78bfa 42%, #22d3ee 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {adminId}
                </p>
                {verified ? (
                  <div
                    className="relative mt-2 inline-flex max-w-full items-center gap-1.5 overflow-hidden rounded-md border border-indigo-300/40 bg-gradient-to-r from-indigo-50/90 via-white to-cyan-50/90 px-2 py-1 pr-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_0_14px_-6px_rgba(99,102,241,0.35)] dark:border-cyan-500/25 dark:from-violet-950/55 dark:via-slate-950/50 dark:to-cyan-950/45 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_0_14px_-6px_rgba(34,211,238,0.22)]"
                    title="Signing key attested for this admin session"
                  >
                    <span
                      className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-violet-500 via-cyan-400 to-violet-600 opacity-90 dark:from-violet-400 dark:via-cyan-300 dark:to-violet-500"
                      aria-hidden
                    />
                    <KeyRound
                      className="relative ml-1 h-3 w-3 shrink-0 text-indigo-600 dark:text-cyan-200"
                      strokeWidth={2.25}
                      aria-hidden
                    />
                    <span className="relative font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-indigo-900 dark:text-cyan-100">
                      Signer attest
                    </span>
                    <span className="relative text-[8px] font-medium uppercase tracking-wider text-teal-700/90 dark:text-violet-200/75">
                      · mainnet
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Right — tighter session stack */}
            <div className="flex w-full shrink-0 flex-col gap-3 border-t border-dash pt-5 sm:gap-3 md:w-auto md:border-l md:border-t-0 md:pl-8 md:pt-0 md:text-right md:items-end">
              <div>
                <div className="flex items-center gap-1.5 md:justify-end dash-text-subtle">
                  <Calendar className="h-3 w-3 shrink-0 opacity-80" strokeWidth={2} aria-hidden />
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em]">Date</span>
                </div>
                <p className="mt-0.5 text-sm font-semibold leading-tight tracking-tight">{date}</p>
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] dash-text-subtle md:text-right">
                  Last login
                </p>
                <p className="mt-0.5 text-xs font-semibold leading-tight dash-text">{lastLogin}</p>
              </div>
              <div className="flex md:justify-end">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-dash bg-[var(--dash-surface-2)] px-2.5 py-1">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isOnline ? "animate-pulse bg-emerald-400 dash-live-dot" : "bg-rose-500"
                    }`}
                    aria-hidden
                  />
                  <span className="text-[10px] font-bold capitalize tracking-wide dash-text-muted">
                    {systemStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Portal sits in the outer shell only — not inside the admin surface card */}
        <EthereumPortal
          square
          className="mt-3 min-h-[4.75rem] w-full sm:min-h-[5rem]"
        />
      </div>
    </section>
  );
}
