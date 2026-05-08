import ConsoleFooter from "./ConsoleFooter";
import { useTheme } from "../../context/ThemeContext";

/**
 * Profile shell — crypto-style backdrop; tuned for both light (white) and dark themes.
 */
export default function ProfilePageShell({ children }) {
  const { dark } = useTheme();

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-hidden eth-bg transition-colors duration-500 ${dark ? "dark" : "light"}`}
    >
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_-15%,rgba(124,58,237,0.11),transparent_58%)] dark:bg-[radial-gradient(ellipse_70%_45%_at_50%_-15%,rgba(139,92,246,0.28),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_100%_0%,rgba(14,165,233,0.07),transparent_50%)] dark:opacity-100" />
        <div className="absolute bottom-0 left-1/2 h-[55vh] w-[130%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.11),transparent_68%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.12),transparent_60%)]" />
        <div
          className="absolute inset-0 opacity-[0.55] dark:opacity-[0.22]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(124,58,237,0.055) 1px, transparent 1px),
              linear-gradient(90deg, rgba(124,58,237,0.055) 1px, transparent 1px)
            `,
            backgroundSize: "64px 64px",
          }}
        />
        <div
          className="absolute inset-0 hidden bg-[radial-gradient(ellipse_100%_80%_at_50%_100%,rgba(99,102,241,0.06),transparent_55%)] dark:block"
          aria-hidden
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-1 flex-col">
        <div className="flex min-h-0 w-full max-w-none flex-1 flex-col px-0 pb-0 pt-0">
          {children}
        </div>
        <footer
          className="relative z-10 mt-auto w-full shrink-0 border-t border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_92%,transparent)] px-5 py-7 backdrop-blur-md sm:px-8 md:px-12 lg:px-16"
          role="contentinfo"
        >
          <ConsoleFooter />
        </footer>
      </div>
    </div>
  );
}
