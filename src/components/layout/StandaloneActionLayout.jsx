import { Sun, Moon, Hexagon } from "lucide-react";
import OperationalOverviewLink from "./OperationalOverviewLink";
import OperationalMarquee from "./OperationalMarquee";
import { useOperationalMarquee } from "../../hooks/useOperationalMarquee";
import { useTheme } from "../../context/ThemeContext";
import { DuskGradientMeshBackdrop, OceanMotionBackdrop } from "./actionPageBackdrops";

/**
 * Full-page shell for routes outside `DashboardLayout` (no sidebar / dashboard header).
 * Header bar spans the viewport; inner row is **`w-full`** with edge padding (no max-width cap). Main content stays in a readable column unless **`mainBleed`**. Optional `footer` is full-width.
 * Pass **`mainMaxClass`** when `mainBleed` is false to cap width (default `max-w-3xl`).
 * Set `denseMain` with `mainFill` for tighter vertical padding so forms sit higher on the viewport.
 * Set `denseFooter` to reduce footer padding when every vertical pixel counts.
 * Optional `headerBackTo` / `headerBackLabel` customize the header back link (defaults: dashboard + “Operational overview”).
 * Set `denseHeaderSurface` for a slightly heavier bar (higher surface mix + shadow). Mesh backdrops enable this automatically unless you rely on the default ocean header.
 * `backdrop`: `'ocean'` (wave canvas, default) or `'mesh'` (radial dusk mesh)—assign per route so both styles appear across the app.
 * Optional `marqueeScope` (`OPERATIONAL_MARQUEE_SCOPES`) + `marqueeDurationSec` render an operational ticker under the header (data from `fetchOperationalMarqueeItems`).
 *
 * **Motion / Lottie:** visual backdrops come from `actionPageBackdrops.jsx`. When adding Lottie, insert between backdrop nodes and this header (`z-10`),
 * never above interactive controls.
 *
 * Backend: reuse for any admin tool page that should feel separate from the main dashboard chrome.
 */
export default function StandaloneActionLayout({
  children,
  footer = null,
  mainMaxClass = "max-w-3xl",
  mainFill = false,
  denseMain = false,
  denseFooter = false,
  denseHeaderSurface = false,
  backdrop = "ocean",
  showHeader = true,
  headerBackTo = "/dashboard",
  headerBackLabel = "Operational overview",
  marqueeScope = null,
  marqueeDurationSec = 52,
  mainBleed = false,
}) {
  const { dark, toggleTheme } = useTheme();
  const { items: marqueeItems } = useOperationalMarquee(marqueeScope);
  const headerBackAria = `Return to ${headerBackLabel.toLowerCase()}`;
  const effectiveDenseHeader =
    denseHeaderSurface === false ? false : Boolean(denseHeaderSurface) || backdrop === "mesh";

  const hPad = mainBleed
    ? "px-0 sm:px-0 md:px-0"
    : mainFill && denseMain
      ? "px-4 sm:px-6 md:px-8"
      : "px-4 sm:px-6 md:px-10";

  const mainClass = mainBleed
    ? mainFill
      ? "mx-auto flex w-full min-h-0 flex-1 flex-col max-w-none"
      : "mx-auto w-full max-w-none"
    : mainFill
      ? `mx-auto flex w-full min-h-0 flex-1 flex-col ${mainMaxClass}`
      : `mx-auto w-full ${mainMaxClass}`;

  const backdropNode =
    backdrop === "mesh" ? (
      <DuskGradientMeshBackdrop dark={dark} />
    ) : backdrop === "ocean" ? (
      <OceanMotionBackdrop dark={dark} />
    ) : null;

  return (
    <div className="dash-text relative flex min-h-screen flex-col">
      {backdropNode}
      {showHeader ? (
        <header
          className={
            effectiveDenseHeader
              ? "relative z-10 w-full border-b border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_93%,transparent)] shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_14px_44px_-28px_rgba(0,0,0,0.24)] backdrop-blur-xl"
              : "relative z-10 w-full border-b border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_88%,transparent)] shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_12px_40px_-28px_rgba(0,0,0,0.18)] backdrop-blur-xl"
          }
        >
          <div className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-4 sm:gap-5 sm:px-6 sm:py-5 md:px-8 lg:px-12 xl:px-14">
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

      {Array.isArray(marqueeItems) && marqueeItems.length > 0 ? (
        <OperationalMarquee items={marqueeItems} durationSec={marqueeDurationSec} />
      ) : null}

      <div
        className={
          mainFill
            ? denseMain
              ? `relative z-10 flex min-h-0 flex-1 flex-col ${hPad} pb-2 ${showHeader ? "pt-2 sm:pb-3 sm:pt-2" : "pt-0 sm:pb-3 sm:pt-0"}`
              : `relative z-10 flex min-h-0 flex-1 flex-col ${hPad} pb-6 ${showHeader ? "pt-8 sm:pt-10 md:pt-12" : "pt-0 sm:pt-0 md:pt-0"}`
            : `relative z-10 flex-1 ${hPad} pb-10 ${showHeader ? "pt-8 sm:pt-10 md:pt-12" : "pt-0 sm:pt-0 md:pt-0"}`
        }
      >
        <main className={mainClass}>{children}</main>
      </div>

      {footer != null && footer !== false && (
        <footer
          className={
            denseFooter
              ? "relative z-10 mt-auto w-full border-t border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_92%,transparent)] px-4 py-3 backdrop-blur-md sm:px-8 md:px-10"
              : "relative z-10 mt-auto w-full border-t border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_92%,transparent)] px-4 py-7 backdrop-blur-md sm:px-8 md:px-12 lg:px-16"
          }
        >
          {footer}
        </footer>
      )}
    </div>
  );
}
