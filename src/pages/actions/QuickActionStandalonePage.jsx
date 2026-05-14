import { useParams } from "react-router-dom";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import OperationalOverviewLink from "../../components/layout/OperationalOverviewLink";
import { getActionById } from "../../config/quickActions";

/**
 * Fallback quick-action screen (`/action/:actionId`) when `quickActions.js` lists an id **without** a dedicated `<Route>` in `App.jsx`.
 *
 * Prefer adding explicit routes + forms (mirroring withdrawal/balance pages). When CMS-driven, hydrate `action` metadata from the server but keep routing deterministic.
 * Protect with the same auth boundary as `DashboardLayout`.
 */
export default function QuickActionStandalonePage() {
  const { actionId } = useParams();
  const action = actionId ? getActionById(actionId) : null;

  if (!action) {
    return (
      <StandaloneActionLayout backdrop="mesh">
        <div className="dash-card rounded-2xl p-8">
          <h1 className="text-xl font-semibold">Action not found</h1>
          <p className="mt-2 text-sm dash-text-muted">
            No quick action is registered for <code className="font-mono text-xs">{actionId}</code>.
          </p>
          <OperationalOverviewLink className="mt-6" />
        </div>
      </StandaloneActionLayout>
    );
  }

  return (
    <StandaloneActionLayout backdrop="ocean">
      <div className="dash-card rounded-2xl p-6 sm:p-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] dash-text-subtle">Quick action</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">{action.title}</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed dash-text-muted">
          Placeholder for <code className="font-mono text-xs">{action.id}</code>. Add UI and connect to your
          admin API.
        </p>
      </div>
    </StandaloneActionLayout>
  );
}
