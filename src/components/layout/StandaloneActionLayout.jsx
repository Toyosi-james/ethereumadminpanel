import { Sun, Moon, Hexagon } from "lucide-react";
import OperationalOverviewLink from "./OperationalOverviewLink";
import { useTheme } from "../../context/ThemeContext";

/**
 * Full-page shell for routes outside DashboardLayout (no sidebar / dashboard header).
 * Header is full-width; main content stays in a readable column. Optional `footer` is full-width.
 * Pass `mainMaxClass` to widen the column (e.g. `max-w-5xl`). Set `mainFill` so the main column stretches with `flex-1 min-h-0` (for full-height forms).
 * Set `denseMain` with `mainFill` for tighter vertical padding so forms sit higher on the viewport.
 * Set `denseFooter` to reduce footer padding when every vertical pixel counts.
 * Optional `headerBackTo` / `headerBackLabel` customize the header back link (defaults: dashboard + “Operational overview”).
 * Backend: reuse for any admin tool page that should feel separate from the main dashboard chrome.
 */
export default function StandaloneActionLayout({
  children,
  footer = null,
  mainMaxClass = "max-w-3xl",
  mainFill = false,
  denseMain = false,
  denseFooter = false,
  showHeader = true,
  headerBackTo = "/dashboard",
  headerBackLabel = "Operational overview",
}) {
  const { dark, toggleTheme } = useTheme();
  const headerBackAria = `Return to ${headerBackLabel.toLowerCase()}`;

  return (
    <div className="dash-text flex min-h-screen flex-col">
      {showHeader ? (
        <header className="w-full border-b border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_88%,transparent)] shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_12px_40px_-28px_rgba(0,0,0,0.18)] backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-[min(100%,90rem)] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:gap-5 sm:px-8 sm:py-5 md:px-12">
            <OperationalOverviewLink
              to={headerBackTo}
              label={headerBackLabel}
              ariaLabel={headerBackAria}
              compact
            />

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <div className="hidden h-8 w-px shrink-0 bg-[var(--dash-border)] sm:block" aria-hidden />

              <div className="flex items-center gap-2 sm:gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-md shadow-violet-500/25">
                  <Hexagon className="h-4 w-4" strokeWidth={2} aria-hidden />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] dash-text-subtle">
                    Console
                  </p>
                  <p className="truncate text-xs font-bold tracking-tight sm:text-sm">Ethereum Admin</p>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                className="border-dash flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-[var(--dash-surface)] shadow-sm transition hover:border-dash-strong hover:shadow-[0_0_20px_-4px_var(--dash-glow-cyan)]"
              >
                {dark ? (
                  <Sun size={16} className="text-amber-300" aria-hidden />
                ) : (
                  <Moon size={16} className="text-indigo-600" aria-hidden />
                )}
              </button>
            </div>
          </div>
        </header>
      ) : null}

      <div
        className={
          mainFill
            ? denseMain
              ? `flex min-h-0 flex-1 flex-col px-4 pb-2 ${showHeader ? "pt-2 sm:px-6 sm:pb-3 sm:pt-2 md:px-8 md:pt-2" : "pt-0 sm:px-6 sm:pb-3 sm:pt-0 md:px-8 md:pt-0"}`
              : `flex min-h-0 flex-1 flex-col px-4 pb-6 ${showHeader ? "pt-8 sm:px-6 sm:pt-10 md:px-10 md:pt-12" : "pt-0 sm:px-6 sm:pt-0 md:px-10 md:pt-0"}`
            : `flex-1 px-4 pb-10 ${showHeader ? "pt-8 sm:px-6 sm:pt-10 md:px-10 md:pt-12" : "pt-0 sm:px-6 sm:pt-0 md:px-10 md:pt-0"}`
        }
      >
        <main
          className={
            mainFill
              ? `mx-auto flex w-full min-h-0 flex-1 flex-col ${mainMaxClass}`
              : `mx-auto w-full ${mainMaxClass}`
          }
        >
          {children}
        </main>
      </div>

      {footer != null && footer !== false && (
        <footer
          className={
            denseFooter
              ? "mt-auto w-full border-t border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_92%,transparent)] px-4 py-3 backdrop-blur-md sm:px-8 md:px-10"
              : "mt-auto w-full border-t border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_92%,transparent)] px-4 py-7 backdrop-blur-md sm:px-8 md:px-12 lg:px-16"
          }
        >
          {footer}
        </footer>
      )}
    </div>
  );
}
