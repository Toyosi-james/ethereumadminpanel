/**
 * Horizontal ticker for treasury / ops notices. Pauses on hover; respects reduced motion.
 * Duplicate items in the track produce a seamless loop at −50% translation.
 *
 * Data source: {@link fetchOperationalMarqueeItems} + {@link useOperationalMarquee}; see `src/api/operationalMarquee.js`.
 */
export default function OperationalMarquee({
  items,
  className = "",
  /** Full-viewport width inside padded parents (e.g. dashboard main). */
  fullBleed = false,
  durationSec = 52,
  /** `role="region"` label for screen readers */
  regionAriaLabel = "Operational notices",
}) {
  const list = (items ?? []).filter((s) => typeof s === "string" && s.trim());
  if (list.length === 0) return null;

  const track = [...list, ...list];

  const bleedCls = fullBleed
    ? "relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2"
    : "";

  return (
    <div
      className={`operational-marquee-wrap ${bleedCls} border-b border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_90%,transparent)] py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-md ${className}`}
      style={{ "--operational-marquee-duration": `${durationSec}s` }}
      role="region"
      aria-label={regionAriaLabel}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-10 bg-gradient-to-r from-[color-mix(in_srgb,var(--dash-surface-2)_95%,transparent)] to-transparent sm:w-14" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-10 bg-gradient-to-l from-[color-mix(in_srgb,var(--dash-surface-2)_95%,transparent)] to-transparent sm:w-14" />

      <div className="relative overflow-hidden">
        <div className="operational-marquee-track flex w-max gap-0">
          {track.map((text, i) => (
            <span
              key={`${i}-${text.slice(0, 24)}`}
              className="flex shrink-0 items-center gap-3 px-8 sm:px-10"
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 shadow-[0_0_10px_rgba(34,211,238,0.45)]"
                aria-hidden
              />
              <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.16em] text-[color-mix(in_srgb,var(--dash-text-muted)_92%,transparent)]">
                {text}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
