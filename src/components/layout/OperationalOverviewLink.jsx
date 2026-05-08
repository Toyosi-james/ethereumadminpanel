import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

const LINK_CLASS =
  "group relative inline-flex items-center gap-2 overflow-hidden rounded-xl border border-dash bg-[var(--dash-surface)] px-3.5 py-2.5 text-sm font-semibold tracking-tight shadow-[0_0_24px_-14px_var(--dash-glow-purple)] transition hover:border-[var(--dash-border-strong)] hover:bg-[var(--dash-surface-2)] hover:shadow-[0_0_28px_-12px_var(--dash-glow-cyan)] sm:gap-2.5 sm:px-4";

const LINK_CLASS_COMPACT =
  "group relative inline-flex items-center gap-1.5 overflow-hidden rounded-lg border border-dash bg-[var(--dash-surface)] px-2.5 py-1.5 text-xs font-semibold tracking-tight shadow-[0_0_20px_-14px_var(--dash-glow-purple)] transition hover:border-[var(--dash-border-strong)] hover:bg-[var(--dash-surface-2)] hover:shadow-[0_0_24px_-12px_var(--dash-glow-cyan)] sm:gap-2 sm:px-3 sm:py-2";

/**
 * Shared “back to overview” control (default copy + `/dashboard`).
 * Used in profile shell, portal page, quick-action fallbacks, and {@link StandaloneActionLayout}.
 */
export default function OperationalOverviewLink({
  to = "/dashboard",
  label = "Operational overview",
  className = "",
  /** Smaller control for compact headers (e.g. StandaloneActionLayout). */
  compact = false,
  ariaLabel,
}) {
  const base = compact ? LINK_CLASS_COMPACT : LINK_CLASS;
  const merged = [base, className].filter(Boolean).join(" ");
  const aria = ariaLabel ?? `Return to ${label.toLowerCase()}`;

  return (
    <Link to={to} aria-label={aria} className={merged}>
      <span
        className="absolute inset-y-0 left-0 w-1 rounded-l-xl bg-gradient-to-b from-violet-500 via-violet-600 to-cyan-500 opacity-90"
        aria-hidden
      />
      <span
        className={`relative flex shrink-0 items-center justify-center rounded-lg border border-dash bg-[var(--dash-surface-2)] text-[var(--dash-text-muted)] transition group-hover:border-[var(--dash-border-strong)] group-hover:dash-text ${compact ? "h-7 w-7" : "h-8 w-8"}`}
      >
        <ChevronLeft
          className={`transition group-hover:-translate-x-0.5 ${compact ? "h-3.5 w-3.5" : "h-4 w-4"}`}
          strokeWidth={2.25}
          aria-hidden
        />
      </span>
      <span className="relative dash-text">{label}</span>
    </Link>
  );
}
