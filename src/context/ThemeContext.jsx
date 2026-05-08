import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

/**
 * Wraps the app shell so routes share light/dark “eth” backgrounds.
 * Backend: optionally persist `dark` via `PATCH /user/preferences` or read system
 * preference on first paint; keep Provider at the root (see main.jsx).
 */
export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(true);

  const toggleTheme = () => setDark((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ dark, toggleTheme }}>
      <div className={dark ? "eth-bg dark" : "eth-bg light"}>{children}</div>
    </ThemeContext.Provider>
  );
}

/** Throws if used outside ThemeProvider — catches wiring mistakes early */
export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
};
