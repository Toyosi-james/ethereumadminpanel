/**
 * Default admin console footer — same copy and layout everywhere (action pages, profile, etc.).
 * Use inside {@link StandaloneActionLayout}’s `footer` prop or wrap in a matching `<footer>` bar.
 */
export default function ConsoleFooter() {
  const year = new Date().getFullYear();

  return (
    <div className="flex w-full flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
      <div className="space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] dash-text-subtle">Ethereum Admin</p>
        <p className="text-sm font-medium tracking-tight dash-text-muted">
          Custody operations · Authorized personnel only
        </p>
      </div>
      <p className="text-xs tabular-nums dash-text-subtle">© {year}</p>
    </div>
  );
}
