/**
 * Branded “Ethereum Portal” strip inside the dashboard admin card — visual only (no navigation).
 * CSS mesh glow lives in `index.css` (`.ethereum-portal`, `.ethereum-portal--static`).
 *
 * **Lottie:** Global looping backgrounds belong in `actionPageBackdrops.jsx` (full viewport under chrome).
 * Here you may optionally mount a **small** muted glyph inside `.ethereum-portal__mesh` — keep payloads tiny,
 * `pointer-events-none`, and pause/hide when `prefers-reduced-motion`.
 */
export default function EthereumPortal({
  label = "Ethereum Portal",
  className = "",
  /** When true, no border-radius (e.g. flush inside admin card) */
  square = false,
}) {
  return (
    <div
      className={`ethereum-portal ethereum-portal--static ${square ? "ethereum-portal--square" : ""} ${className}`.trim()}
      role="img"
      aria-label={label}
    >
      <div className="ethereum-portal__mesh" aria-hidden />
      <div className="ethereum-portal__glow ethereum-portal__glow--left" aria-hidden />
      <div className="ethereum-portal__glow ethereum-portal__glow--right" aria-hidden />
      <h3 className="ethereum-portal__title">{label}</h3>
    </div>
  );
}
