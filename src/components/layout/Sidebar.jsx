import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, LineChart, User, Bell, Settings, Hexagon, X } from "lucide-react";
import { fetchAdminNotifications, HARDCODED_NOTIFICATIONS } from "../../api/adminNotifications";

/**
 * Primary navigation for the admin dashboard.
 * Backend: replace static `NAV_ITEMS` with routes from your API or role-based config;
 * keep `path` values in sync with React Router definitions in App.jsx.
 */
const NAV_ITEMS = [
  { id: "overview", label: "Overview", path: "/dashboard", end: true },
  { id: "markets", label: "Crypto markets and updates", path: "/markets", end: true },
  { id: "profile", label: "Profile", path: "/profile", end: true },
  { id: "notifications", label: "Notifications", path: "/notifications", end: true },
  { id: "settings", label: "Settings", path: "/settings" },
];

const ICONS = {
  overview: LayoutDashboard,
  markets: LineChart,
  profile: User,
  notifications: Bell,
  settings: Settings,
};

export default function Sidebar({ mobileOpen = false, onClose }) {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Sidebar badge is intentionally resilient: merge API + hardcoded fallback to avoid empty UI.
    let live = true;
    (async () => {
      try {
        const list = await fetchAdminNotifications();
        if (!live) return;
        const byId = new Map();
        [...HARDCODED_NOTIFICATIONS, ...list].forEach((n) => {
          if (n?.id) byId.set(n.id, n);
        });
        setUnreadCount(Array.from(byId.values()).filter((n) => !n.read).length);
      } catch {
        if (!live) return;
        setUnreadCount(HARDCODED_NOTIFICATIONS.filter((n) => !n.read).length);
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const unreadLabel = useMemo(() => (unreadCount > 99 ? "99+" : String(unreadCount)), [unreadCount]);

  return (
    <aside
      className={`dash-sidebar-shell fixed inset-x-0 top-0 z-40 flex h-auto max-h-[78vh] w-auto flex-col overflow-hidden rounded-b-2xl border-b border-dash bg-[color-mix(in_srgb,var(--dash-sidebar-bg)_96%,transparent)] shadow-[0_20px_60px_-32px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-out lg:inset-y-0 lg:left-0 lg:right-auto lg:z-30 lg:max-h-none lg:w-64 lg:rounded-none lg:border-b-0 lg:shadow-none ${
        mobileOpen ? "translate-y-0" : "-translate-y-full lg:translate-y-0 lg:translate-x-0"
      }`}
      aria-label="Dashboard navigation"
    >
      {/* On mobile this is a compact top sheet; on desktop it becomes the full-height left rail. */}
      {/* Brand — Backend: inject product name / chain from config API */}
      <div className="border-dash flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5 lg:px-6 lg:py-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/30">
            <Hexagon className="h-5 w-5" strokeWidth={2} aria-hidden />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold uppercase tracking-[0.2em] dash-text-subtle">
              Control
            </p>
            <p className="truncate text-sm font-bold tracking-tight dash-text">Ethereum Admin</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <NavLink
            to="/notifications"
            onClick={() => onClose?.()}
            aria-label={`Open notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            className="border-dash relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-[var(--dash-surface)] transition hover:border-rose-400/45 hover:shadow-[0_0_18px_-6px_var(--dash-glow-purple)]"
          >
            <Bell className="h-4 w-4" strokeWidth={2} aria-hidden />
            {unreadCount > 0 ? (
              <span className="absolute -right-1 -top-1 min-w-[1rem] rounded-full bg-rose-500 px-1 py-0.5 text-center text-[9px] font-bold leading-none text-white shadow-[0_0_0_2px_var(--dash-surface-2)]">
                {unreadLabel}
              </span>
            ) : null}
          </NavLink>

          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close navigation"
            className="border-dash flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-[var(--dash-surface)] transition hover:border-dash-strong hover:shadow-[0_0_18px_-8px_var(--dash-glow-cyan)] lg:hidden"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden />
          </button>
        </div>
      </div>

      {/* Mobile uses a 2-column quick-nav grid, desktop keeps the classic vertical stack. */}
      <nav className="grid grid-cols-2 gap-2 overflow-y-auto p-3 sm:p-4 lg:flex lg:flex-1 lg:flex-col lg:gap-1 lg:p-4">
        {NAV_ITEMS.map(({ id, label, path, end }) => {
          const Icon = ICONS[id] || LayoutDashboard;
          return (
            <NavLink
              key={id}
              to={path}
              end={end}
              onClick={() => onClose?.()}
              className={({ isActive }) =>
                [
                  "group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition lg:gap-3",
                  isActive
                    ? "border-dash-strong dash-text border bg-[var(--dash-surface)] shadow-[0_0_28px_-8px_var(--dash-glow-purple)]"
                    : "dash-text-muted hover:dash-text border border-transparent hover:border-[var(--dash-border)] hover:bg-[var(--dash-surface)]",
                ].join(" ")
              }
            >
              <Icon
                className="h-4 w-4 shrink-0 opacity-80 group-hover:opacity-100"
                strokeWidth={2}
                aria-hidden
              />
              <span className="truncate">{label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer — Backend: optional static version or env label from config API */}
      <div className="border-dash hidden border-t p-4 lg:block">
        <p className="text-[10px] font-medium uppercase tracking-wider dash-text-subtle">
          Ethereum Admin
        </p>
        <p className="mt-1 text-xs dash-text-muted">Secure operations console</p>
      </div>
    </aside>
  );
}
