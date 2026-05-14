import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

/** Matches `Header` fixed height (`h-[5.25rem] sm:h-[5.5rem]`) so content sits flush under the bar */
const MAIN_TOP_PAD = "pt-[5.25rem] sm:pt-[5.5rem]";

/**
 * Shell for authenticated dashboard routes (`/dashboard`, `/profile`, `/notifications`, `/settings`).
 *
 * Layout behavior:
 * - Sidebar + header stay fixed; **`main`** scrolls (`MAIN_TOP_PAD` tracks header height exactly).
 * - Child routes supply content only — no data fetching here (keep loaders in page components or future route APIs).
 *
 * Backend-ready: gate this layout behind auth (see `App.jsx`) so `/dashboard` never flashes protected chrome anonymously.
 */
export default function DashboardLayout({ children }) {
  // Single source of truth for mobile drawer state (sidebar + backdrop + header toggle).
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar mobileOpen={mobileSidebarOpen} onClose={() => setMobileSidebarOpen(false)} />

      {/* Mobile backdrop: closes drawer on outside click. */}
      {mobileSidebarOpen ? (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[1px] lg:hidden"
        />
      ) : null}

      {/* Content column: no sidebar offset on mobile; desktop leaves room for fixed sidebar. */}
      <div className="relative flex h-screen min-h-0 w-0 flex-1 flex-col overflow-hidden pl-0 lg:pl-64">
        <Header onMenuToggle={() => setMobileSidebarOpen((v) => !v)} />
        <main
          className={`dash-text relative z-0 min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-4 pb-4 sm:space-y-5 sm:px-5 sm:pb-5 lg:space-y-6 lg:px-6 lg:pb-6 ${MAIN_TOP_PAD}`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
