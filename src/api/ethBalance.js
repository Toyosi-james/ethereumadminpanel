import { http } from "./httpClient";

const ETH_WALLET_BALANCE_PATH =
  import.meta.env.VITE_ETH_WALLET_BALANCE_PATH ?? "/admin/wallets/eth/balance";

/** Simulated network delay for mock preview (ms). */
const ETH_BALANCE_MOCK_DELAY_MS = 850;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Hardcoded payload shape matches what {@link normalizeEthBalanceResponse} expects.
 * Swap values anytime to preview the ETH balance UI without a backend.
 */
export const MOCK_ETH_BALANCE_RESPONSE = Object.freeze({
  walletId: "WLT-8f3c9a2e-4410",
  walletAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
  balance: "12.45829104 ETH",
});

/**
 * Whether to use {@link MOCK_ETH_BALANCE_RESPONSE} instead of HTTP.
 *
 * - Development (`vite`): mock is **on** by default so you can see the UI.
 * - Set `VITE_ETH_BALANCE_USE_MOCK=false` in `.env.local` to call the real API while developing.
 * - Production builds: mock is **always off** (real API only).
 */
export function isEthBalanceMockMode() {
  if (import.meta.env.PROD) return false;
  const flag = import.meta.env.VITE_ETH_BALANCE_USE_MOCK;
  if (flag === "false") return false;
  if (flag === "true") return true;
  return true;
}

/**
 * Development-only: show {@link MOCK_ETH_BALANCE_RESPONSE}-shaped rows in the custody summary before any inquiry,
 * so the layout can be reviewed without a backend. Production builds never preview.
 * Set `VITE_ETH_BALANCE_HIDE_SUMMARY_PREVIEW=true` to hide.
 */
export function shouldShowCustodySummaryPreview() {
  if (import.meta.env.PROD) return false;
  return import.meta.env.VITE_ETH_BALANCE_HIDE_SUMMARY_PREVIEW !== "false";
}

function buildMockEthBalanceBody(walletAddress) {
  const trimmed = walletAddress.trim();
  return {
    ...MOCK_ETH_BALANCE_RESPONSE,
    walletAddress: trimmed || MOCK_ETH_BALANCE_RESPONSE.walletAddress,
  };
}

/**
 * POST native ETH wallet balance lookup.
 * Adjust {@link ETH_WALLET_BALANCE_PATH} via `VITE_ETH_WALLET_BALANCE_PATH` or change the body keys to match your API.
 *
 * When {@link isEthBalanceMockMode} is true, returns hardcoded JSON after a short delay (no HTTP).
 *
 * @param {{ walletAddress: string }} payload
 * @returns {Promise<unknown>} Parsed JSON response body
 */
export async function fetchEthWalletBalance(payload) {
  if (isEthBalanceMockMode()) {
    await delay(ETH_BALANCE_MOCK_DELAY_MS);
    return buildMockEthBalanceBody(payload.walletAddress);
  }

  const { data } = await http.post(ETH_WALLET_BALANCE_PATH, {
    walletAddress: payload.walletAddress.trim(),
  });
  return data;
}

/**
 * Map common backend shapes into UI fields.
 * Supports flat keys or nested `wallet` object.
 *
 * @param {unknown} data
 * @returns {{ walletId: string; walletAddress: string; balance: string } | null}
 */
export function normalizeEthBalanceResponse(data) {
  if (data == null || typeof data !== "object") return null;

  let root = /** @type {Record<string, unknown>} */ (data);
  if (
    root.data != null &&
    typeof root.data === "object" &&
    !Array.isArray(root.data)
  ) {
    root = /** @type {Record<string, unknown>} */ (root.data);
  }
  const nested =
    root.wallet != null && typeof root.wallet === "object"
      ? /** @type {Record<string, unknown>} */ (root.wallet)
      : null;

  const pick = (keys) => {
    for (const k of keys) {
      const v = nested?.[k] ?? root[k];
      if (v != null && String(v).trim() !== "") return String(v).trim();
    }
    return "";
  };

  const walletId = pick(["walletId", "wallet_id", "id", "customerId", "customer_id"]);
  const walletAddress = pick(["walletAddress", "wallet_address", "address"]);
  const balance = pick([
    "balance",
    "walletBalance",
    "wallet_balance",
    "ethBalance",
    "eth_balance",
    "nativeBalance",
    "native_balance",
    "amount",
  ]);

  if (!walletAddress && !walletId && balance === "") return null;

  return { walletId, walletAddress, balance };
}

/**
 * @param {unknown} error
 * @returns {string}
 */
export function getEthBalanceErrorMessage(error) {
  if (error == null) return "Something went wrong.";
  if (typeof error === "string") return error;
  if (typeof error !== "object") return "Request failed.";

  const status = error.response?.status;
  const body = error.response?.data;

  if (body != null && typeof body === "object") {
    if (typeof body.message === "string" && body.message) return body.message;
    if (typeof body.error === "string" && body.error) return body.error;
    const first = Array.isArray(body.errors) ? body.errors[0] : null;
    if (first && typeof first === "object" && typeof first.message === "string") {
      return first.message;
    }
    if (typeof body.detail === "string") return body.detail;
  }

  if (error.code === "ECONNABORTED") return "Request timed out. Try again.";
  if (error.message === "Network Error") return "Network error. Check your connection and API URL.";

  if (status === 401) return "Unauthorized. Sign in again or check your token.";
  if (status === 403) return "Forbidden. Your role may not allow this lookup.";
  if (status === 404) return "Balance endpoint not found. Check VITE_ETH_WALLET_BALANCE_PATH.";
  if (status === 422) return "Validation failed. Check the wallet address.";
  if (status >= 500) return "Server error. Try again later.";

  if (typeof error.message === "string" && error.message) return error.message;
  return "Request failed.";
}
