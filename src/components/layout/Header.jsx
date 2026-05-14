import { useTheme } from "../../context/ThemeContext";
import { Sun, Moon, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Fixed top bar (offset for sidebar). Main column scrolls underneath.
 *
 * Backend-ready:
 * - Replace hardcoded `name` with session claims from `/admin/me` ({@link fetchAdminProfile}) or a dedicated auth context once routing guards land (`App.jsx`).
 * - Optional bell/count badges already hydrate via `adminNotifications.js` in `Sidebar.jsx`.
 */
export default function Header({ onMenuToggle }) {
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  /** Backend: replace with user display name from session */
  const name = "Admin";
  const firstLetter = name.charAt(0).toUpperCase();

  const handleLogout = () => {
    /** Backend: optional POST /auth/logout before clearing client session */
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header
      className="dash-header-shell fixed left-0 right-0 top-0 z-30 flex h-[5.25rem] shrink-0 items-center justify-between px-4 dash-text sm:h-[5.5rem] sm:px-5 lg:left-64 lg:px-6"
      role="banner"
    >
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        {/* Mobile-only menu trigger for the top-sheet sidebar. */}
        <button
          type="button"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
          className="border-dash flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-[var(--dash-surface)] transition hover:border-dash-strong hover:shadow-[0_0_20px_-4px_var(--dash-glow-purple)] lg:hidden"
        >
          <Menu size={17} aria-hidden />
        </button>

        <div className="hidden h-7 w-px shrink-0 bg-[var(--dash-border)] sm:block lg:hidden" aria-hidden />

        <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] dash-text-subtle">
          Ethereum Admin
        </p>
        <h1 className="truncate text-lg font-bold tracking-tight sm:text-xl lg:text-2xl">
          {getGreeting()}, {name}{" "}
          <span className="font-normal dash-text-muted" aria-hidden>
            ·
          </span>{" "}
          <span className="inline-block" aria-hidden>
            👋
          </span>
        </h1>
        </div>
      </div>

      {/* Right rail keeps only essential actions to avoid crowding on small screens. */}
      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3 lg:gap-4">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          className="border-dash flex h-10 w-10 items-center justify-center rounded-full border transition hover:shadow-[0_0_20px_-4px_var(--dash-glow-cyan)]"
          style={{
            background: dark ? "var(--dash-surface)" : "var(--dash-surface-2)",
          }}
        >
          {dark ? (
            <Sun size={18} className="text-amber-300" aria-hidden />
          ) : (
            <Moon size={18} className="text-indigo-600" aria-hidden />
          )}
        </button>

        <div
          className="hidden h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-400 text-sm font-semibold text-white shadow-md shadow-violet-500/25 sm:flex"
          title={name}
        >
          {firstLetter}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 sm:px-3 sm:text-sm sm:font-medium"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
