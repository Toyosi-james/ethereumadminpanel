import { useEffect, useMemo, useState } from "react";
import { Megaphone } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { fetchPlatformUpdates, HARDCODED_PLATFORM_UPDATES } from "../../api/platformUpdates";

const KIND_STYLES = {
  feature: {
    chip: "border-violet-500/35 bg-violet-500/[0.12] text-violet-800 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-200",
    bar: "from-violet-400/90 via-indigo-400/45 to-transparent",
  },
  fix: {
    chip: "border-cyan-500/35 bg-cyan-500/[0.12] text-cyan-900 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-200",
    bar: "from-cyan-400/90 via-teal-400/45 to-transparent",
  },
  security: {
    chip: "border-rose-500/40 bg-rose-500/[0.14] text-rose-900 dark:border-rose-400/35 dark:bg-rose-400/12 dark:text-rose-200",
    bar: "from-rose-500/90 via-orange-400/45 to-transparent",
  },
  notice: {
    chip: "border-dash bg-[var(--dash-surface)] dash-text-muted",
    bar: "from-slate-400/60 via-slate-500/25 to-transparent",
  },
};

function formatPublished(iso) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/**
 * Changelog-style feed — {@link fetchPlatformUpdates} + optional `VITE_PLATFORM_UPDATES_PATH`.
 */
export default function UpdatesPage() {
  const [items, setItems] = useState([...HARDCODED_PLATFORM_UPDATES]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchPlatformUpdates()
      .then((next) => {
        if (cancelled || !Array.isArray(next)) return;
        const sorted = [...next].sort((a, b) => {
          const ta = new Date(a.publishedAt).getTime();
          const tb = new Date(b.publishedAt).getTime();
          return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
        });
        setItems(sorted);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const kindLabels = useMemo(
    () => ({
      feature: "Feature",
      fix: "Fix",
      security: "Security",
      notice: "Notice",
    }),
    []
  );

  return (
    <DashboardLayout>
      <section
        className="dash-card dash-text overflow-hidden rounded-2xl border border-dash shadow-[0_12px_36px_-16px_rgba(0,0,0,0.18)]"
        aria-labelledby="updates-heading"
      >
        <div className="relative border-b border-dash bg-[var(--dash-surface-2)] px-5 py-5 sm:px-6 sm:py-6">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-violet-400/65 via-cyan-400/45 to-transparent" />
          <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-dash bg-[var(--dash-surface)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <Megaphone className="h-5 w-5 text-cyan-400" strokeWidth={2} aria-hidden />
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] dash-text-subtle">Release notes</p>
                <h1 id="updates-heading" className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                  Updates
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed dash-text-muted">
                  Product and ops announcements for this console. Backend: set{" "}
                  <code className="rounded bg-[var(--dash-surface)] px-1 font-mono text-[11px]">VITE_PLATFORM_UPDATES_PATH</code>.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 py-5 sm:px-6 sm:py-6">
          {loading ? (
            <ul className="flex flex-col gap-3" aria-busy="true" aria-label="Loading updates">
              {[1, 2, 3].map((k) => (
                <li key={k} className="h-24 animate-pulse rounded-xl border border-dash bg-[var(--dash-surface)]/50" />
              ))}
            </ul>
          ) : (
            <ul className="flex flex-col gap-4">
              {items.map((item) => {
                const styles = KIND_STYLES[item.kind] ?? KIND_STYLES.notice;
                return (
                  <li
                    key={item.id}
                    className="relative overflow-hidden rounded-xl border border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_88%,transparent)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  >
                    <span
                      className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${styles.bar}`}
                      aria-hidden
                    />
                    <div className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-5 sm:py-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-semibold tracking-tight sm:text-lg">{item.title}</h2>
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${styles.chip}`}
                          >
                            {kindLabels[item.kind] ?? item.kind}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed dash-text-muted">{item.summary}</p>
                      </div>
                      <time
                        dateTime={item.publishedAt}
                        className="shrink-0 whitespace-nowrap text-[11px] font-mono dash-text-subtle sm:text-right"
                      >
                        {formatPublished(item.publishedAt)}
                      </time>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </DashboardLayout>
  );
}
