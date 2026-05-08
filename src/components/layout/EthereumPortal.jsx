/**
 * Branded “Ethereum Portal” banner — visual only (no navigation).
 * Styling: `index.css` (`.ethereum-portal`, `.ethereum-portal--static`).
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
