import DashboardLayout from "../../components/layout/DashboardLayout";
import EthereumPortal from "../../components/layout/EthereumPortal";
import ActionGrid from "../../components/layout/ActionGrid";
import TransactionTable from "../../components/layout/TransactionTable";
import OperationalMarquee from "../../components/layout/OperationalMarquee";
import { useOperationalMarquee } from "../../hooks/useOperationalMarquee";
import { OPERATIONAL_MARQUEE_SCOPES } from "../../api/operationalMarquee";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Shield, CalendarDays, Clock3 } from "lucide-react";
import { HARDCODED_ADMIN_PROFILE, fetchAdminProfile } from "../../api/adminProfile";
import { fetchDashboardLedgerPage, HARDCODED_LEDGER_ROWS } from "../../api/dashboardLedger";

/**
 * Default authenticated landing view after login.
 *
 * Data plumbing:
 * - **Profile** — `/profile` deep-link; banner uses {@link fetchAdminProfile} with {@link HARDCODED_ADMIN_PROFILE} fallback.
 * - **Ledger table** — loads via {@link fetchDashboardLedgerPage} (env-driven); falls back to hardcoded rows automatically.
 * - **Admin ID chip** — placeholder literal until API exposes a short operator reference (keep in sync with CRM/backend).
 */
export default function DashboardHome() {
  const { items: dashboardMarqueeItems } = useOperationalMarquee(OPERATIONAL_MARQUEE_SCOPES.dashboard);
  const [ledgerRows, setLedgerRows] = useState(HARDCODED_LEDGER_ROWS);
  const [ledgerTotal, setLedgerTotal] = useState(HARDCODED_LEDGER_ROWS.length);
  const [liveProfile, setLiveProfile] = useState(null);
  const profile = liveProfile ?? HARDCODED_ADMIN_PROFILE;
  /** Backend-ready: replace with `profile.operatorRef` or similar once `/admin/me` returns it */
  const adminId = "AA12345";

  const loadProfile = useCallback(async () => {
    try {
      const data = await fetchAdminProfile();
      setLiveProfile(data);
    } catch {
      // Keep fallback profile if API is unavailable.
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    let cancelled = false;
    fetchDashboardLedgerPage({ page: 1, pageSize: 64 }).then(({ rows, total }) => {
      if (cancelled) return;
      if (Array.isArray(rows) && rows.length) setLedgerRows(rows);
      if (typeof total === "number" && Number.isFinite(total)) setLedgerTotal(total);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const displayDate = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
    []
  );

  // Backend-ready: swap this with `profile.lastLoginAt` once exposed by `/admin/me`.
  const lastLoginDisplay = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date()),
    []
  );

  return (
    <DashboardLayout>
      {/* Stack ticker + admin strip so `main` space-y doesn’t insert a large gap between them */}
      <div className="flex flex-col gap-1 sm:gap-1.5">
        <OperationalMarquee
          items={dashboardMarqueeItems}
          fullBleed
          className="py-1.5 sm:py-1.5"
        />
        <section
          className="dash-card dash-text w-full overflow-hidden rounded-2xl border border-dash p-3 shadow-[0_12px_36px_-16px_rgba(0,0,0,0.18)] sm:p-3"
          aria-label="Admin overview"
        >
          <div className="relative h-full w-full overflow-hidden rounded-xl border border-dash bg-[var(--dash-surface-2)] px-3.5 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_12px_28px_-22px_rgba(0,0,0,0.45)] sm:px-4">
            <span
              className="pointer-events-none absolute bottom-2 left-0 top-2 w-[3px] rounded-r-sm bg-gradient-to-b from-violet-400/60 via-cyan-400/45 to-transparent"
              aria-hidden
            />
            <div className="grid grid-cols-1 gap-4 pl-1 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-6">
              <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-dash bg-[var(--dash-surface)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                  <Shield className="h-4.5 w-4.5 text-violet-300/90" strokeWidth={2} aria-hidden />
                </div>
                <div className="flex min-w-0 flex-col leading-tight">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--dash-text-muted)_88%,transparent)]">Admin ID</p>
                  <p className="mt-1 inline-flex rounded-md border border-dash bg-[var(--dash-surface)] px-2.5 py-1 font-mono text-sm font-bold tracking-[0.14em] dash-text">
                    {adminId}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-sm border border-dash bg-[var(--dash-surface)] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[color-mix(in_srgb,var(--dash-text-muted)_82%,transparent)]">
                      Signer
                    </span>
                    <span className="rounded-sm border border-dash bg-[var(--dash-surface)] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[color-mix(in_srgb,var(--dash-text-muted)_82%,transparent)]">
                      Attest
                    </span>
                    <span className="rounded-sm border border-dash bg-[var(--dash-surface)] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[color-mix(in_srgb,var(--dash-text-muted)_82%,transparent)]">
                      Mainnet
                    </span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-dash bg-[var(--dash-surface)]/60 px-3 py-3 sm:flex sm:shrink-0 sm:items-center sm:gap-3.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
                <div className="hidden h-[3.9rem] w-px bg-[var(--dash-border)] sm:block" aria-hidden />
                <div className="flex flex-col gap-2 text-left leading-tight sm:items-end sm:text-right sm:gap-2.5">
                  <div className="flex items-center justify-between gap-3 sm:block">
                    <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--dash-text-muted)_82%,transparent)]">
                      <CalendarDays className="h-3.5 w-3.5 text-[color-mix(in_srgb,var(--dash-text-muted)_85%,transparent)]" strokeWidth={2} aria-hidden />
                      Date
                    </p>
                    <p className="font-mono text-sm dash-text">{displayDate}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:block">
                    <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--dash-text-muted)_82%,transparent)]">
                      <Clock3 className="h-3.5 w-3.5 text-[color-mix(in_srgb,var(--dash-text-muted)_85%,transparent)]" strokeWidth={2} aria-hidden />
                      Last Login
                    </p>
                    <p className="font-mono text-sm dash-text">{lastLoginDisplay}</p>
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-dash bg-[var(--dash-surface)] px-3 py-1.5 text-xs font-medium dash-text-subtle sm:ml-auto">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
                    {profile.isActive ? "Online" : "Offline"}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-3 overflow-hidden rounded-none border border-dash">
            <EthereumPortal square className="min-h-[4.2rem] w-full sm:min-h-[4.2rem]" />
          </div>
        </section>
      </div>
      <ActionGrid />
      <TransactionTable rows={ledgerRows} totalCount={ledgerTotal} />
    </DashboardLayout>
  );
}
