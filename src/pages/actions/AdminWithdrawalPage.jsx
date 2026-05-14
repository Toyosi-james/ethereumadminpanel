import { Link } from "react-router-dom";
import { ChevronRight, Coins, Wallet } from "lucide-react";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import { OPERATIONAL_MARQUEE_SCOPES } from "../../api/operationalMarquee";

const TONE = {
  violet: {
    barSelected: "bg-violet-500 group-hover:h-1",
    barIdle: "bg-violet-500/50 group-hover:bg-violet-500 group-hover:h-1",
    selected: "border-dash-strong bg-[var(--dash-surface)] hover:border-violet-500/35",
    idle:
      "border-dash bg-[color-mix(in_srgb,var(--dash-surface)_70%,var(--dash-surface-2))] hover:border-violet-500/25 hover:bg-[var(--dash-surface)]",
    iconWrap:
      "border-violet-500/15 bg-gradient-to-br from-violet-500/18 via-[var(--dash-surface-2)] to-[var(--dash-surface-2)] text-violet-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ring-1 ring-violet-500/10 dark:text-violet-400 dark:from-violet-400/14 dark:ring-violet-400/15",
    iconHover: "group-hover:border-violet-400/35 group-hover:ring-violet-400/25 group-hover:shadow-md",
    titleHover: "group-hover:text-violet-700 dark:group-hover:text-violet-300",
    chevron: "text-violet-500/50 group-hover:text-violet-500 dark:text-violet-400/45 dark:group-hover:text-violet-300",
    wash: "from-violet-600/[0.12] via-transparent to-violet-500/[0.06]",
    orb: "bg-violet-500/15 dark:bg-violet-400/12",
    focusRing: "focus-visible:ring-violet-500/40",
  },
  cyan: {
    barSelected: "bg-cyan-500 group-hover:h-1",
    barIdle: "bg-cyan-500/50 group-hover:bg-cyan-500 group-hover:h-1",
    selected: "border-dash-strong bg-[var(--dash-surface)] hover:border-cyan-500/35",
    idle:
      "border-dash bg-[color-mix(in_srgb,var(--dash-surface)_70%,var(--dash-surface-2))] hover:border-cyan-500/25 hover:bg-[var(--dash-surface)]",
    iconWrap:
      "border-cyan-500/15 bg-gradient-to-br from-cyan-500/18 via-[var(--dash-surface-2)] to-[var(--dash-surface-2)] text-cyan-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ring-1 ring-cyan-500/10 dark:text-cyan-400 dark:from-cyan-400/14 dark:ring-cyan-400/15",
    iconHover: "group-hover:border-cyan-400/35 group-hover:ring-cyan-400/25 group-hover:shadow-md",
    titleHover: "group-hover:text-cyan-700 dark:group-hover:text-cyan-300",
    chevron: "text-cyan-500/50 group-hover:text-cyan-500 dark:text-cyan-400/45 dark:group-hover:text-cyan-300",
    wash: "from-cyan-600/[0.12] via-transparent to-cyan-500/[0.06]",
    orb: "bg-cyan-500/15 dark:bg-cyan-400/12",
    focusRing: "focus-visible:ring-cyan-500/40",
  },
};

function WithdrawalTypeCard({ selected, onClick, to, title, icon: Icon, tone }) {
  const t = TONE[tone];
  const surface = to ? t.idle : selected ? t.selected : t.idle;
  const bar = to ? t.barIdle : selected ? t.barSelected : t.barIdle;

  const toneClass = tone === "violet" ? "withdrawal-type-card--violet" : "withdrawal-type-card--cyan";

  const className = `withdrawal-type-card group relative isolate flex min-h-[8.75rem] w-full max-w-xs flex-col rounded-2xl border px-5 py-7 text-left ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--dash-surface-2)] motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 sm:min-h-[8.25rem] sm:max-w-none sm:px-6 sm:py-6 ${toneClass} ${t.focusRing} ${surface}`;

  const body = (
    <>
      <span
        className={`absolute inset-x-0 top-0 z-20 h-[3px] rounded-t-2xl transition duration-200 ${bar}`}
        aria-hidden
      />

      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-2xl" aria-hidden>
        <div
          className={`absolute -right-10 -top-14 h-36 w-36 rounded-full blur-3xl transition duration-300 group-hover:opacity-100 sm:h-40 sm:w-40 ${t.orb} opacity-80`}
        />
        <div
          className={`absolute inset-0 bg-gradient-to-br ${t.wash} opacity-60 transition duration-300 group-hover:opacity-90 dark:opacity-50 dark:group-hover:opacity-80`}
        />
      </div>

      <div className="relative z-10 flex w-full flex-col items-center gap-3.5 sm:flex-1 sm:flex-row sm:items-center sm:gap-5">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border transition duration-200 group-hover:scale-[1.04] sm:h-[3.75rem] sm:w-[3.75rem] ${t.iconWrap} ${t.iconHover}`}
        >
          <Icon className="h-7 w-7 transition-transform duration-200 group-hover:scale-105" strokeWidth={1.75} aria-hidden />
        </div>
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <h3
            className={`dash-text text-[1.05rem] font-semibold leading-snug tracking-tight transition-colors duration-200 sm:text-lg ${t.titleHover}`}
          >
            {title}
          </h3>
        </div>
        <ChevronRight
          className={`hidden h-5 w-5 shrink-0 transition duration-200 sm:block ${t.chevron} group-hover:translate-x-0.5`}
          strokeWidth={2}
          aria-hidden
        />
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`${className} dash-text text-inherit no-underline`} aria-label={title}>
        {body}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      data-active={selected ? "true" : "false"}
      className={className}
    >
      {body}
    </button>
  );
}

/**
 * Admin withdrawal — native ETH vs ERC-20 entry points.
 * Route: `/action/admin-withdrawal` (before generic `/action/:actionId` in App.jsx).
 * Backend: wire clicks to flows / POST /admin/withdrawals/native | erc20 as needed.
 */
export default function AdminWithdrawalPage() {
  return (
    <StandaloneActionLayout
      footer={<ConsoleFooter />}
      backdrop="mesh"
      marqueeScope={OPERATIONAL_MARQUEE_SCOPES.withdrawalHub}
    >
      <div className="space-y-10 sm:space-y-12">
        <header className="space-y-4 border-b border-dash pb-8">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] dash-text-subtle">
            Treasury
          </p>
          <div className="space-y-3">
            <h1 className="max-w-2xl text-3xl font-semibold leading-[1.15] tracking-tight sm:text-[2rem]">
              Admin withdrawal
            </h1>
            <p className="max-w-xl text-sm leading-snug dash-text-muted">Choose native ETH or ERC-20.</p>
          </div>
        </header>

        <section aria-labelledby="withdrawal-types-heading" className="space-y-4">
          <h2 id="withdrawal-types-heading" className="sr-only">
            Choose withdrawal type
          </h2>
          <div className="rounded-3xl border border-dash bg-[var(--dash-surface)] p-1 shadow-[0_16px_48px_-28px_rgba(0,0,0,0.2)] backdrop-blur-sm sm:p-1.5">
            <div className="rounded-[1.35rem] border border-dash/80 bg-[color-mix(in_srgb,var(--dash-surface-2)_92%,var(--dash-surface))] p-5 sm:p-7">
              <p className="mb-5 text-center text-[10px] font-bold uppercase tracking-[0.22em] dash-text-subtle sm:mb-6">
                Choose withdrawal type
              </p>
              <div className="mx-auto grid max-w-xl grid-cols-1 gap-4 sm:max-w-none sm:grid-cols-2 sm:gap-5">
                <WithdrawalTypeCard
                  to="/action/admin-withdrawal/eth"
                  title="Eth Withdrawal"
                  icon={Wallet}
                  tone="violet"
                />
                <WithdrawalTypeCard
                  to="/action/admin-withdrawal/erc20"
                  title="ERC 20 Withdrawal"
                  icon={Coins}
                  tone="cyan"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </StandaloneActionLayout>
  );
}
