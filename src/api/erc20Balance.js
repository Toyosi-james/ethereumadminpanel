import { http } from "./httpClient";
import { normalizeEthBalanceResponse } from "./ethBalance";

const ERC20_WALLET_BALANCE_PATH =
  import.meta.env.VITE_ERC20_WALLET_BALANCE_PATH ?? "/admin/wallets/erc20/balance";

const MOCK_DELAY_MS = 850;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @typedef {Object} Erc20TokenNetworkOption
 * @property {string} id Stable UI + client key; send as `tokenNetworkId` (backend may treat as primary route id).
 * @property {string} chainKey Backend-friendly chain slug (use as-is in your service / DB enum).
 * @property {number} chainId EIP-155 chain id.
 * @property {string} contractAddress Token contract on that chain (checksummed lowercase ok for JSON).
 * @property {string} networkLabel Human-readable network name.
 * @property {string} tokenName Human-readable token name.
 * @property {string} tokenSymbol Ticker sent to the API.
 * @property {string} logo URL for UI only (not sent to API).
 */

/**
 * Canonical mapping: each entry is the single source of truth for UI + {@link buildErc20BalanceRequestBody}.
 * Add rows here when onboarding new tokens or chains — the POST body is derived from the selected row.
 */
export const ERC20_TOKEN_NETWORK_OPTIONS = Object.freeze([
  {
    id: "eth-usdc",
    chainKey: "ETHEREUM_MAINNET",
    chainId: 1,
    contractAddress: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    networkLabel: "Ethereum mainnet",
    tokenName: "USD Coin",
    tokenSymbol: "USDC",
    logo: "https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48/logo.png",
  },
  {
    id: "eth-usdt",
    chainKey: "ETHEREUM_MAINNET",
    chainId: 1,
    contractAddress: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    networkLabel: "Ethereum mainnet",
    tokenName: "Tether USD",
    tokenSymbol: "USDT",
    logo: "https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0xdAC17F958D2ee523a2206206994597C13D831ec7/logo.png",
  },
  {
    id: "eth-dai",
    chainKey: "ETHEREUM_MAINNET",
    chainId: 1,
    contractAddress: "0x6B175474E89094C44Da98b954EedeAC495271d0F",
    networkLabel: "Ethereum mainnet",
    tokenName: "Dai Stablecoin",
    tokenSymbol: "DAI",
    logo: "https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0x6B175474E89094C44Da98b954EedeAC495271d0F/logo.png",
  },
  {
    id: "eth-wbtc",
    chainKey: "ETHEREUM_MAINNET",
    chainId: 1,
    contractAddress: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
    networkLabel: "Ethereum mainnet",
    tokenName: "Wrapped Bitcoin",
    tokenSymbol: "WBTC",
    logo: "https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599/logo.png",
  },
  {
    id: "polygon-usdc",
    chainKey: "POLYGON_POS",
    chainId: 137,
    contractAddress: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
    networkLabel: "Polygon PoS",
    tokenName: "USD Coin",
    tokenSymbol: "USDC",
    logo: "https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/polygon/assets/0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359/logo.png",
  },
  {
    id: "arb-usdc",
    chainKey: "ARBITRUM_ONE",
    chainId: 42161,
    contractAddress: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
    networkLabel: "Arbitrum One",
    tokenName: "USD Coin",
    tokenSymbol: "USDC",
    logo: "https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/arbitrum/assets/0xaf88d065e77c8cC2239327C5EDb3A432268e5831/logo.png",
  },
]);

/** @param {string} id */
export function getErc20TokenNetworkOption(id) {
  return ERC20_TOKEN_NETWORK_OPTIONS.find((o) => o.id === id) ?? ERC20_TOKEN_NETWORK_OPTIONS[0];
}

/** Same routing keys as in {@link buildErc20BalanceRequestBody} (no `walletAddress`). */
export function getErc20RoutingPayload(option) {
  return {
    tokenNetworkId: option.id,
    chainKey: option.chainKey,
    chainId: option.chainId,
    contractAddress: option.contractAddress,
    tokenSymbol: option.tokenSymbol,
    tokenName: option.tokenName,
    networkLabel: option.networkLabel,
  };
}

/**
 * Human-readable first line + newline + exact routing fields sent with the inquiry (see {@link getErc20RoutingPayload}).
 * @param {Erc20TokenNetworkOption} option
 */
export function formatErc20NetworkOverviewValue(option) {
  const friendly = `${option.networkLabel} · ${option.tokenName} (${option.tokenSymbol})`;
  const routing = getErc20RoutingPayload(option);
  const keys = Object.entries(routing)
    .map(([k, v]) => `${k}: ${typeof v === "string" ? v : String(v)}`)
    .join("\n");
  return `${friendly}\n${keys}`;
}

/**
 * @param {{ tokenNetworkId?: string; chainKey?: string; chainId?: number; contractAddress?: string; tokenSymbol?: string; networkLabel?: string; tokenName?: string }} row
 * @param {Erc20TokenNetworkOption} fallbackOption
 */
export function formatErc20NetworkOverviewFromDisplay(row, fallbackOption) {
  if (!row) return formatErc20NetworkOverviewValue(fallbackOption);
  const fromMap = row.tokenNetworkId
    ? ERC20_TOKEN_NETWORK_OPTIONS.find((o) => o.id === row.tokenNetworkId)
    : undefined;
  if (fromMap) return formatErc20NetworkOverviewValue(fromMap);

  const friendly =
    [row.networkLabel, row.tokenName, row.tokenSymbol].filter(Boolean).join(" · ") || "ERC-20 (from API)";
  const routing = [
    row.tokenNetworkId && `tokenNetworkId: ${row.tokenNetworkId}`,
    row.chainKey && `chainKey: ${row.chainKey}`,
    row.chainId != null && `chainId: ${row.chainId}`,
    row.contractAddress && `contractAddress: ${row.contractAddress}`,
  ]
    .filter(Boolean)
    .join("\n");
  return routing ? `${friendly}\n${routing}` : formatErc20NetworkOverviewValue(fallbackOption);
}

/**
 * JSON body for `POST` {@link ERC20_WALLET_BALANCE_PATH}. Adjust field names here to match your API contract.
 *
 * Typical server expectations: resolve balance via `chainId` + `contractAddress` + `walletAddress`,
 * with `tokenNetworkId` / `chainKey` for logging or routing rules.
 *
 * @param {string} walletAddress
 * @param {Erc20TokenNetworkOption} option
 */
export function buildErc20BalanceRequestBody(walletAddress, option) {
  return {
    walletAddress: walletAddress.trim(),
    ...getErc20RoutingPayload(option),
  };
}

export const MOCK_ERC20_BALANCE_RESPONSE = Object.freeze({
  walletId: "WLT-erc20-demo-01",
  walletAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
  balance: "4,092.18 USDC",
});

export function isErc20BalanceMockMode() {
  if (import.meta.env.PROD) return false;
  const flag = import.meta.env.VITE_ERC20_BALANCE_USE_MOCK;
  if (flag === "false") return false;
  if (flag === "true") return true;
  return true;
}

export function shouldShowErc20SummaryPreview() {
  if (import.meta.env.PROD) return false;
  return import.meta.env.VITE_ERC20_BALANCE_HIDE_SUMMARY_PREVIEW !== "false";
}

function buildMockErc20Body(walletAddress, option) {
  const trimmed = walletAddress.trim();
  const sym = option.tokenSymbol;
  return {
    ...MOCK_ERC20_BALANCE_RESPONSE,
    walletAddress: trimmed || MOCK_ERC20_BALANCE_RESPONSE.walletAddress,
    balance: `4,092.18 ${sym}`,
    tokenNetworkId: option.id,
    chainKey: option.chainKey,
    chainId: option.chainId,
    contractAddress: option.contractAddress,
  };
}

/**
 * POST ERC-20 wallet balance lookup. Body is {@link buildErc20BalanceRequestBody} for the selected option.
 *
 * @param {{ walletAddress: string; tokenNetworkId: string }} payload
 * @returns {Promise<unknown>}
 */
export async function fetchErc20WalletBalance(payload) {
  const option = getErc20TokenNetworkOption(payload.tokenNetworkId);
  if (isErc20BalanceMockMode()) {
    await delay(MOCK_DELAY_MS);
    return buildMockErc20Body(payload.walletAddress, option);
  }

  const body = buildErc20BalanceRequestBody(payload.walletAddress, option);
  const { data } = await http.post(ERC20_WALLET_BALANCE_PATH, body);
  return data;
}

function pickString(obj, keys) {
  if (obj == null || typeof obj !== "object") return "";
  for (const k of keys) {
    const v = /** @type {Record<string, unknown>} */ (obj)[k];
    if (v != null && String(v).trim() !== "") return String(v).trim();
  }
  return "";
}

function pickNumber(obj, keys) {
  if (obj == null || typeof obj !== "object") return undefined;
  for (const k of keys) {
    const v = /** @type {Record<string, unknown>} */ (obj)[k];
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  }
  return undefined;
}

/**
 * Same wallet fields as native ETH, plus optional ERC-20 routing fields if the API echoes them.
 *
 * @param {unknown} data
 * @returns {{ walletId: string; walletAddress: string; balance: string; tokenNetworkId?: string; chainKey?: string; chainId?: number; contractAddress?: string } | null}
 */
export function normalizeErc20BalanceResponse(data) {
  const base = normalizeEthBalanceResponse(data);
  if (!base) return null;

  let root = /** @type {Record<string, unknown>} */ (data);
  if (root.data != null && typeof root.data === "object" && !Array.isArray(root.data)) {
    root = /** @type {Record<string, unknown>} */ (root.data);
  }

  const tokenNetworkId = pickString(root, ["tokenNetworkId", "token_network_id"]);
  const chainKey = pickString(root, ["chainKey", "chain_key"]);
  const contractAddress = pickString(root, ["contractAddress", "contract_address", "tokenAddress", "token_address"]);
  const chainId = pickNumber(root, ["chainId", "chain_id"]);

  return {
    ...base,
    ...(tokenNetworkId ? { tokenNetworkId } : {}),
    ...(chainKey ? { chainKey } : {}),
    ...(contractAddress ? { contractAddress } : {}),
    ...(chainId !== undefined ? { chainId } : {}),
  };
}

/** @param {unknown} error */
export function getErc20BalanceErrorMessage(error) {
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
  if (status === 404) return "Balance endpoint not found. Check VITE_ERC20_WALLET_BALANCE_PATH.";
  if (status === 422) return "Validation failed. Check the wallet address and token selection.";
  if (status >= 500) return "Server error. Try again later.";

  if (typeof error.message === "string" && error.message) return error.message;
  return "Request failed.";
}
