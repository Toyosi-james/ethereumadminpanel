import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Shield,
  Wallet,
  Radio,
  Server,
  Link2,
  CheckCheck,
  RefreshCw,
  Smartphone,
  Globe,
  Coins,
  KeyRound,
  LockKeyhole,
  Sun,
  Moon,
} from "lucide-react";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import OperationalOverviewLink from "../../components/layout/OperationalOverviewLink";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import { useTheme } from "../../context/ThemeContext";
import {
  fetchAdminNotifications,
  HARDCODED_NOTIFICATIONS,
  markAdminNotificationsRead,
} from "../../api/adminNotifications";

/**
 * Standalone notifications hub (outside DashboardLayout).
 * Data: {@link fetchAdminNotifications} · read state: {@link markAdminNotificationsRead}.
 */

const FILTERS = [
  { id: "all", label: "All signals" },
  { id: "updates", label: "Updates" },
  { id: "transactions", label: "Transactions" },
  { id: "logins", label: "Logins" },
];

const CATEGORY_ICON = {
  security: Shield,
  treasury: Wallet,
  network: Radio,
  system: Server,
};

const VARIANT_STYLES = {
  success: {
    bar: "from-emerald-400/90 via-teal-400/50 to-cyan-500/30",
    iconWrap: "from-emerald-500/25 to-cyan-500/20 ring-emerald-400/25",
    icon: "text-emerald-300",
  },
  info: {
    bar: "from-violet-400/90 via-indigo-400/45 to-cyan-400/25",
    iconWrap: "from-violet-500/25 to-cyan-500/15 ring-violet-400/25",
    icon: "text-violet-300",
  },
  warning: {
    bar: "from-amber-400/90 via-orange-400/50 to-rose-500/25",
    iconWrap: "from-amber-500/25 to-orange-500/15 ring-amber-400/30",
    icon: "text-amber-200",
  },
  critical: {
    bar: "from-rose-500/90 via-fuchsia-500/40 to-violet-600/30",
    iconWrap: "from-rose-500/30 to-fuchsia-600/20 ring-rose-400/35",
    icon: "text-rose-200",
  },
};

function FeedSkeleton() {
  return (
    <ul className="flex flex-col gap-2.5" aria-busy="true" aria-label="Loading notifications">
      {[1, 2, 3, 4, 5].map((k) => (
        <li
          key={k}
          className="h-[4.75rem] animate-pulse rounded-xl border border-dash bg-[var(--dash-surface)]/50 sm:h-[5.25rem]"
        />
      ))}
    </ul>
  );
}

function MetaPill({ icon: Icon, label }) {
  if (!label) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-dash bg-[var(--dash-surface)] px-2 py-1 text-[10px] font-mono tracking-wide dash-text-muted">
      <Icon className="h-3 w-3 opacity-70" strokeWidth={2} aria-hidden />
      {label}
    </span>
  );
}

function mergeWithHardcoded(list) {
  const map = new Map();
  // API data overrides matching demo ids; newest items are shown first.
  [...HARDCODED_NOTIFICATIONS, ...(Array.isArray(list) ? list : [])].forEach((item) => {
    if (!item?.id) return;
    map.set(item.id, item);
  });
  return Array.from(map.values()).sort((a, b) => {
    const ta = Date.parse(String(a.createdAt ?? ""));
    const tb = Date.parse(String(b.createdAt ?? ""));
    if (Number.isFinite(tb) || Number.isFinite(ta)) {
      return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
    }
    return String(b.id).localeCompare(String(a.id));
  });
}

export default function NotificationsPage() {
  const { dark, toggleTheme } = useTheme();
  const [filter, setFilter] = useState("all");
  const [items, setItems] = useState(() => []);
  const [loadState, setLoadState] = useState(/** @type {'idle' | 'loading' | 'ok' | 'error'} */ ("loading"));
  const [feedSource, setFeedSource] = useState(/** @type {'api' | 'demo'} */ ("api"));
  const [loadError, setLoadError] = useState(/** @type {string | null} */ (null));

  const loadNotifications = useCallback(async () => {
    setLoadState("loading");
    setLoadError(null);
    try {
      // Backend-ready path with local hardcoded merge for richer seeded UX.
      const list = await fetchAdminNotifications();
      setItems(mergeWithHardcoded(list).map((n) => ({ ...n })));
      setFeedSource("api");
      setLoadState("ok");
    } catch {
      setItems(HARDCODED_NOTIFICATIONS.map((n) => ({ ...n })));
      setFeedSource("demo");
      setLoadState("error");
      setLoadError("Could not reach the notifications API. Showing offline preview data.");
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((n) => n.channel === filter)),
    [items, filter]
  );

  const unreadCount = useMemo(() => items.filter((n) => !n.read).length, [items]);

  const markAllRead = useCallback(async () => {
    if (unreadCount === 0) return;
    // Optimistic update: rollback only if server mark-read fails.
    const snapshot = items.map((n) => ({ ...n }));
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    if (feedSource !== "api") return;
    try {
      await markAdminNotificationsRead({ all: true });
    } catch {
      setItems(snapshot);
    }
  }, [unreadCount, feedSource, items]);

  const markRead = useCallback(
    async (id) => {
      // Per-item optimistic read state to keep interactions instant.
      const snapshot = items.map((n) => ({ ...n }));
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      if (feedSource !== "api") return;
      try {
        await markAdminNotificationsRead({ ids: [id] });
      } catch {
        setItems(snapshot);
      }
    },
    [feedSource, items]
  );

  return (
    <StandaloneActionLayout
      footer={<ConsoleFooter />}
      mainMaxClass="w-full max-w-none"
      showHeader={false}
      backdrop="ocean"
    >
      <section className="relative -mx-4 flex min-h-0 w-auto flex-1 flex-col pb-0 pt-2 sm:-mx-6 sm:pb-0 sm:pt-2 md:-mx-10">
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[min(22rem,50vh)] w-[min(36rem,92vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.18),transparent_68%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.1),transparent_65%)]"
          aria-hidden
        />

        <div className="relative w-full rounded-2xl bg-gradient-to-br from-violet-400/30 via-violet-500/12 to-cyan-400/25 p-px shadow-[0_24px_56px_-28px_rgba(0,0,0,0.5)] dark:from-violet-500/22 dark:via-transparent dark:to-cyan-500/18">
          <article className="overflow-hidden rounded-[calc(1rem-1px)] bg-[color-mix(in_srgb,var(--dash-surface-2)_94%,transparent)] shadow-[inset_0_1px_0_rgba(167,139,250,0.08)] backdrop-blur-sm">
            <header className="relative border-b border-violet-400/[0.12] px-5 py-5 dark:border-violet-400/[0.1] sm:px-8 sm:py-7 lg:px-10">
              <span
                className="pointer-events-none absolute bottom-3 left-0 top-3 w-px bg-gradient-to-b from-violet-400/55 via-cyan-400/35 to-transparent sm:left-2"
                aria-hidden
              />
              <div className="flex flex-col gap-5 pl-3 sm:flex-row sm:items-start sm:justify-between lg:pl-4">
                <div className="flex min-w-0 flex-1 gap-4 lg:gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/35 via-violet-500/20 to-cyan-500/25 shadow-[0_8px_28px_-8px_rgba(124,58,237,0.45)] ring-1 ring-white/10 dark:from-violet-500/40 dark:ring-violet-400/15">
                    <Bell className="h-6 w-6 text-violet-100 dark:text-cyan-100" strokeWidth={2} aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[color-mix(in_srgb,var(--dash-text-muted)_88%,transparent)]">
                      Signal center
                    </p>
                    <h1 className="mt-1.5 text-2xl font-bold tracking-[-0.02em] dash-text sm:text-[1.65rem] lg:text-3xl">
                      Notifications
                    </h1>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                  <div className="mb-1 flex items-center gap-2 self-start sm:self-auto">
                    <OperationalOverviewLink compact />
                    <button
                      type="button"
                      onClick={toggleTheme}
                      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                      className="border-dash flex h-8 w-8 items-center justify-center rounded-lg border bg-[var(--dash-surface)] shadow-sm transition hover:border-dash-strong hover:shadow-[0_0_20px_-4px_var(--dash-glow-cyan)]"
                    >
                      {dark ? (
                        <Sun size={15} className="text-amber-300" aria-hidden />
                      ) : (
                        <Moon size={15} className="text-indigo-600" aria-hidden />
                      )}
                    </button>
                  </div>
                  {unreadCount > 0 ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 shadow-[0_0_24px_-8px_rgba(52,211,153,0.45)] dark:text-emerald-100">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                      </span>
                      {unreadCount} unread
                    </span>
                  ) : (
                    <span className="rounded-full border border-dash bg-[var(--dash-surface)] px-3 py-1.5 text-xs font-medium dash-text-muted">
                      All caught up
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={markAllRead}
                    disabled={unreadCount === 0 || loadState === "loading"}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-dash bg-[var(--dash-surface)] px-3 py-2 text-xs font-semibold tracking-tight dash-text transition hover:border-violet-400/35 hover:shadow-[0_0_20px_-6px_var(--dash-glow-purple)] disabled:pointer-events-none disabled:opacity-40"
                  >
                    <CheckCheck className="h-4 w-4 opacity-80" strokeWidth={2} aria-hidden />
                    Mark all read
                  </button>
                </div>
              </div>

              {loadState === "error" && loadError ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 pl-4 sm:ml-3 lg:ml-4">
                  <p className="text-xs font-medium text-amber-100/95 dark:text-amber-50/95">{loadError}</p>
                  <button
                    type="button"
                    onClick={() => loadNotifications()}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-amber-400/35 bg-[var(--dash-surface)] px-3 py-1.5 text-xs font-semibold dash-text transition hover:border-amber-400/55"
                  >
                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                    Retry
                  </button>
                </div>
              ) : null}

              <div
                className="mt-6 flex flex-wrap gap-2 pl-3 sm:pl-0 lg:pl-1"
                role="tablist"
                aria-label="Filter notifications"
              >
                {FILTERS.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={filter === id}
                    disabled={loadState === "loading"}
                    onClick={() => setFilter(id)}
                    className={[
                      "rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-tight transition disabled:opacity-50",
                      filter === id
                        ? "border-violet-400/45 bg-gradient-to-r from-violet-600/25 to-cyan-600/15 dash-text shadow-[0_0_20px_-8px_var(--dash-glow-purple)]"
                        : "border-dash dash-text-muted hover:dash-text hover:border-[color-mix(in_srgb,var(--dash-border)_70%,var(--dash-border-strong))] bg-[var(--dash-surface)]",
                    ].join(" ")}
                  >
                    {label}
                  </button>
                ))}
              </div>

            </header>

            <div
              className="px-3 py-4 sm:px-8 sm:py-6 lg:px-10"
            >
              {loadState === "loading" ? (
                <FeedSkeleton />
              ) : (
                <ul className="flex flex-col gap-3" role="list">
                  {filtered.map((n) => {
                    const CatIcon = CATEGORY_ICON[n.category] || Bell;
                    const vs = VARIANT_STYLES[n.variant];
                    return (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => markRead(n.id)}
                          className={[
                            "group relative flex w-full gap-3 rounded-2xl border p-3.5 text-left transition duration-200 sm:gap-4 sm:p-4 lg:p-5",
                            n.read
                              ? "border-dash bg-[var(--dash-surface)]/72 hover:-translate-y-[1px] hover:border-[color-mix(in_srgb,var(--dash-border)_80%,var(--dash-border-strong))] hover:shadow-[0_10px_24px_-18px_rgba(0,0,0,0.35)]"
                              : "border-violet-400/22 bg-[color-mix(in_srgb,var(--dash-surface)_90%,transparent)] shadow-[0_0_32px_-14px_rgba(124,58,237,0.35)] hover:-translate-y-[1px] hover:border-violet-400/45 hover:shadow-[0_16px_34px_-20px_rgba(124,58,237,0.5)]",
                          ].join(" ")}
                        >
                          <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-r from-violet-500/[0.05] via-transparent to-cyan-500/[0.04] opacity-0 transition duration-200 group-hover:opacity-100" aria-hidden />
                          <div
                            className={`pointer-events-none absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-gradient-to-b ${vs.bar}`}
                            aria-hidden
                          />
                          {!n.read ? (
                            <span
                              className="absolute right-3 top-3 h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.85)] sm:right-4 sm:top-4 lg:right-5 lg:top-5"
                              aria-hidden
                            />
                          ) : null}

                          <div
                            className={`relative ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${vs.iconWrap} ring-1 lg:h-11 lg:w-11`}
                          >
                            <CatIcon className={`h-4 w-4 ${vs.icon} opacity-90 lg:h-[1.125rem] lg:w-[1.125rem]`} strokeWidth={2} aria-hidden />
                          </div>

                          <div className="min-w-0 flex-1 pr-5 sm:pr-6">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                            <h2 className="text-sm font-semibold tracking-tight dash-text sm:text-[0.95rem]">
                                {n.title}
                              </h2>
                              <span className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-wider dash-text-subtle">
                                {n.time}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-[color-mix(in_srgb,var(--dash-text-muted)_94%,var(--dash-text))] sm:text-[13px]">
                              {n.detail}
                            </p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            {n.kind === "pin_update" ? <MetaPill icon={KeyRound} label="PIN update" /> : null}
                            {n.kind === "password_update" ? (
                              <MetaPill icon={LockKeyhole} label="Password update" />
                            ) : null}
                            {n.device ? <MetaPill icon={Smartphone} label={n.device} /> : null}
                            {n.ipAddress || n.location ? (
                              <MetaPill
                                icon={Globe}
                                label={[n.ipAddress, n.location].filter(Boolean).join(" · ")}
                              />
                            ) : null}
                            {n.asset || n.amount || n.status ? (
                              <MetaPill
                                icon={Coins}
                                label={[n.amount, n.asset, n.status].filter(Boolean).join(" · ")}
                              />
                            ) : null}
                          </div>
                            {n.ref ? (
                              <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-wide text-cyan-600/90 dark:text-cyan-300/90">
                                <Link2 className="h-3 w-3 opacity-70" strokeWidth={2} aria-hidden />
                                {n.ref}
                              </p>
                            ) : null}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {loadState !== "loading" && filtered.length === 0 ? (
                <p className="py-16 text-center text-sm dash-text-muted">No signals in this channel yet.</p>
              ) : null}
            </div>

          </article>
        </div>
      </section>
    </StandaloneActionLayout>
  );
}
