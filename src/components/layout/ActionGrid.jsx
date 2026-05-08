import ActionCard from "./ActionCard";
import { QUICK_ACTIONS, actionPath } from "../../config/quickActions";

/**
 * Quick action cards on the main dashboard — each card links to `/action/:id` (not under /dashboard).
 * Backend: replace `QUICK_ACTIONS` import with API-driven list when ready.
 */
export default function ActionGrid() {
  return (
    <section className="mt-5" aria-labelledby="quick-actions-heading">
      <div className="dash-card dash-text relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10" />
        <div className="relative border-b border-dash bg-[var(--dash-surface-2)] px-6 py-5 sm:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="quick-actions-heading"
                className="text-lg font-semibold tracking-tight sm:text-xl"
              >
                Quick actions
              </h2>
            </div>
            <span className="border-dash mt-1 inline-flex items-center gap-2 self-start rounded-full border bg-[var(--dash-surface)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider dash-text-muted sm:mt-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 dash-live-dot" />
              Live
            </span>
          </div>
        </div>

        <div className="relative p-5 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_ACTIONS.map(({ id, title, toneIndex }) => (
              <ActionCard key={id} title={title} toneIndex={toneIndex} to={actionPath(id)} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
