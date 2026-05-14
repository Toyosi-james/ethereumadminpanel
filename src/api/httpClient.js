import axios from "axios";

/**
 * ### HTTP layer for the Ethereum Admin Panel
 *
 * All treasury / settings / auth modules should import **`http`** instead of raw `axios` so:
 * - **`VITE_API_BASE_URL`** is honored once (trailing slash stripped).
 * - **`Authorization: Bearer <token>`** is injected when `localStorage.token` exists (`loginAdmin` in `api/auth.js` should persist it).
 *
 * ### Env cheat-sheet (see each `src/api/*.js` for defaults & demo behaviour)
 * | Variable | Purpose |
 * |----------|---------|
 * | `VITE_API_BASE_URL` | API origin (optional if same-origin). |
 * | `VITE_ADMIN_LOGIN_PATH` / `VITE_ADMIN_REGISTER_PATH` | Auth POST paths (`api/auth.js`). |
 * | `VITE_FORGOT_PASSWORD_PATH` / `VITE_RESET_PASSWORD_PATH` | Password reset (`api/forgotPassword.js`). |
 * | `VITE_ADMIN_LEDGER_PATH` | Dashboard transaction table (`api/dashboardLedger.js`). |
 * | `VITE_ETH_NATIVE_WITHDRAWAL_PATH` / `VITE_ERC20_WITHDRAWAL_PATH` | Custody withdrawals (`api/ethWithdrawal.js`, `api/erc20Withdrawal.js`). |
 * | `VITE_WALLET_STATUS_UPDATE_PATH` / generated twin | Wallet flag mutations (`api/walletStatusUpdate.js`, `api/generatedWalletStatusUpdate.js`). |
 * | `VITE_COINGECKO_PROXY_BASE` | Optional origin that proxies CoinGecko (`api/coingecko.js`) for CORS / API keys. |
 * | `VITE_COINGECKO_DIRECT` | Set to `true` to call CoinGecko from the browser (often blocked by CORS; default uses Vite `/coingecko` in dev). |
 * | `VITE_COINGECKO_BROWSER_PROXY` | Set to `true` to use same-origin `/coingecko` when the app is not on ports 5173/4173 (needs a matching server rewrite in production). |
 * | `VITE_CRYPTO_MARKETS_PATH` | Crypto snapshot table (`api/cryptoMarkets.js`). |
 * | `VITE_MARKETS_SLIDER_IMAGE_URLS` / `VITE_MARKETS_SLIDER_PATH` | Optional image list helper (`api/marketsSliderImages.js`); not used by the markets chart UI. |
 * | `VITE_PLATFORM_UPDATES_PATH` | Updates / changelog feed (`api/platformUpdates.js`). |
 *
 * ### Response interceptor
 * - **`401`** — clears `localStorage.token` and sends the browser to `/login` unless the user is already on a public route (`/`, `/login`, `/register`, `/forgot…`). Works with `ProtectedRoute` (`components/auth/ProtectedRoute.jsx`).
 *
 * ### Backend follow-ups
 * - Prefer typed OpenAPI clients later; until then JSDoc `@typedef` blocks in API modules document contracts.
 */

const rawBase = import.meta.env.VITE_API_BASE_URL ?? "";
const baseURL = typeof rawBase === "string" ? rawBase.replace(/\/$/, "") : "";

export const http = axios.create({
  baseURL: baseURL || undefined,
  headers: { "Content-Type": "application/json" },
  timeout: 60_000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function isPublicAppPath(pathname) {
  if (!pathname || pathname === "/") return true;
  return (
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot")
  );
}

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      localStorage.removeItem("token");
      const path = typeof window !== "undefined" ? window.location.pathname || "" : "";
      if (!isPublicAppPath(path)) {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);
