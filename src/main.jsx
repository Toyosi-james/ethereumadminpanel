import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ThemeProvider } from "./context/ThemeContext";
import "./index.css";

/**
 * Shell order: ThemeProvider → BrowserRouter → App route tree.
 * Env-driven APIs: `VITE_*` vars consumed under `src/api/` — overview table lives at top of `httpClient.js`.
 */
ReactDOM.createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ThemeProvider>
);