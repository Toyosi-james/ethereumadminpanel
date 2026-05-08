import { Link } from "react-router-dom";

/**
 * Quick-action tile on the dashboard. Pass `to` for navigation; otherwise `onClick` for local handlers.
 * Backend: map `to` from permissioned menu items, or use `onClick` with mutations.
 */
const TONE_COUNT = 5;

export default function ActionCard({
  title,
  onClick,
  disabled = false,
  toneIndex = 0,
  /** When set, renders as a link to this path (e.g. `/action/check-balance`) */
  to,
}) {
  const tone = ((toneIndex % TONE_COUNT) + TONE_COUNT) % TONE_COUNT;
  const toneClass = `action-card-tone-${tone}`;
  const surfaceClass = `${toneClass} dash-text group relative w-full cursor-pointer overflow-hidden rounded-xl border-2 border-transparent bg-[var(--dash-surface)] p-5 text-left shadow-[var(--ac-shadow)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--ac-border)]`;

  const layers = (
    <>
      <div
        className="pointer-events-none absolute inset-0 opacity-90 transition duration-300 group-hover:opacity-100"
        style={{
          background: `linear-gradient(145deg, var(--ac-tint-from), transparent 42%, var(--ac-tint-to))`,
        }}
      />
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-2xl transition group-hover:bg-white/15" />
      <div className="pointer-events-none absolute -bottom-8 -left-4 h-20 w-20 rounded-full bg-black/10 blur-xl" />
      <div className="relative flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-gradient-to-r from-violet-400 to-cyan-300 shadow-[0_0_14px_var(--dash-glow-cyan)]"
            aria-hidden
          />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] dash-text-subtle">
            Action
          </span>
        </div>
        <h3 className="text-sm font-semibold leading-snug tracking-tight">{title}</h3>
      </div>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className={`quick-action-route-card ${surfaceClass} text-inherit no-underline`}
        aria-label={title}
      >
        {layers}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`action-card-interactive ${surfaceClass} disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {layers}
    </button>
  );
}
