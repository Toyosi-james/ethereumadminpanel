import { http } from "./httpClient";

/**
 * Relative to `VITE_API_BASE_URL`. Backend: implement GET with Bearer auth.
 *
 * Suggested contract:
 * - Query: `scope` — one of {@link OPERATIONAL_MARQUEE_SCOPES} values (e.g. `withdrawal_hub`).
 * - Response `200`: JSON body parseable by {@link normalizeOperationalMarqueePayload} (non-empty `items` wins).
 *
 * Example: `GET /admin/operational-marquee?scope=check_balance_eth`
 */
export const OPERATIONAL_MARQUEE_PATH = "/admin/operational-marquee";

/**
 * When **`false`** (default): UI uses {@link HARDCODED_OPERATIONAL_MARQUEES} only (no network).
 * Set to **`"true"`** in `.env` when the backend route is deployed — falls back to hardcoded lines if the request fails or returns no strings.
 */
export function operationalMarqueeFromApiEnabled() {
  return import.meta.env.VITE_OPERATIONAL_MARQUEE_FROM_API === "true";
}

/** Stable scope identifiers for query params and hardcoded map keys (snake_case for typical REST). */
export const OPERATIONAL_MARQUEE_SCOPES = /** @type {const} */ ({
  dashboard: "dashboard",
  withdrawalHub: "withdrawal_hub",
  withdrawalEth: "withdrawal_eth",
  withdrawalErc20: "withdrawal_erc20",
  checkBalanceHub: "check_balance_hub",
  checkBalanceEth: "check_balance_eth",
  checkBalanceErc20: "check_balance_erc20",
  updateWalletStatus: "update_wallet_status",
  updateGeneratedWalletStatus: "update_generated_wallet_status",
});

/** @typedef {(typeof OPERATIONAL_MARQUEE_SCOPES)[keyof typeof OPERATIONAL_MARQUEE_SCOPES]} OperationalMarqueeScope */

/** @type {Record<OperationalMarqueeScope, string[]>} */
export const HARDCODED_OPERATIONAL_MARQUEES = {
  [OPERATIONAL_MARQUEE_SCOPES.dashboard]: [
    "Treasury overview — reconcile console actions with on-chain records on a regular cadence.",
    "Sensitive flows require verified admin credentials; sessions should end on shared workstations.",
    "Report anomalies through your internal security channel before retrying failed transfers.",
  ],
  [OPERATIONAL_MARQUEE_SCOPES.withdrawalHub]: [
    "Withdrawals are irreversible once broadcast — verify addresses, networks, and amounts first.",
    "Native ETH and ERC-20 use different calldata and fees — pick the flow that matches the asset.",
    "PIN-gated submissions are logged for audit; never share operator credentials.",
  ],
  [OPERATIONAL_MARQUEE_SCOPES.withdrawalEth]: [
    "Native ETH sends consume gas — confirm chain ID and recipient checksum before submit.",
    "Large withdrawals may queue behind network congestion — allow time for confirmation.",
    "Double-check customer ID binding before releasing funds from custody.",
  ],
  [OPERATIONAL_MARQUEE_SCOPES.withdrawalErc20]: [
    "ERC-20 transfers depend on token contract decimals and balance — validate the mint address.",
    "Insufficient allowance or paused contracts will fail on-chain — review token status first.",
    "Always match network (e.g. mainnet vs L2) to the treasury wallet you operate.",
  ],
  [OPERATIONAL_MARQUEE_SCOPES.checkBalanceHub]: [
    "Balance reads reflect indexer / RPC state — allow brief lag after deposits or internal moves.",
    "Choose native ETH or ERC-20 to query the correct asset contract and decimals.",
    "Rate-limit aggressive polling to avoid RPC throttling — batch lookups where possible.",
  ],
  [OPERATIONAL_MARQUEE_SCOPES.checkBalanceEth]: [
    "ETH balances exclude pending mempool spends — use your explorer for full settlement status.",
    "Customer IDs must match ledger records when attributing an address balance.",
    "If RPC errors persist, retry with backoff or switch to a healthy endpoint.",
  ],
  [OPERATIONAL_MARQUEE_SCOPES.checkBalanceErc20]: [
    "ERC-20 balances require the correct contract address — wrong mints return misleading zeros.",
    "Some tokens use rebasing or fees-on-transfer — interpret balances against token rules.",
    "Cross-check decimals in your backend before displaying amounts to operators.",
  ],
  [OPERATIONAL_MARQUEE_SCOPES.updateWalletStatus]: [
    "Wallet status drives allocation rules — confirm identifiers before toggling flags.",
    "Boolean changes apply immediately after API success — preview downstream effects.",
    "Mis-keyed updates may block customer flows — keep audit notes with each change.",
  ],
  [OPERATIONAL_MARQUEE_SCOPES.updateGeneratedWalletStatus]: [
    "Generated wallet flags gate automation — validate customer ID and intended status transitions.",
    "Batch policies may depend on this signal — coordinate with engineering before bulk edits.",
    "Treat reversals as incidents; document who authorized the rollback.",
  ],
};

function coalesceStringArray(candidate) {
  if (!Array.isArray(candidate)) return [];
  return candidate.map((s) => String(s ?? "").trim()).filter(Boolean);
}

/**
 * Normalizes likely API shapes so the ticker always receives `string[]`.
 * Supports: `{ items }`, `{ messages }`, `{ lines }`, `{ data: { items } }`, or a bare string array.
 * @param {unknown} raw
 * @returns {string[]}
 */
export function normalizeOperationalMarqueePayload(raw) {
  if (raw == null) return [];
  if (Array.isArray(raw)) return coalesceStringArray(raw);
  if (typeof raw !== "object") return [];

  const root = /** @type {Record<string, unknown>} */ (raw);
  const nested =
    root.data && typeof root.data === "object"
      ? /** @type {Record<string, unknown>} */ (root.data)
      : null;

  const buckets = [
    root.items,
    root.messages,
    root.lines,
    nested?.items,
    nested?.messages,
    nested?.lines,
  ];

  for (const b of buckets) {
    const next = coalesceStringArray(b);
    if (next.length) return next;
  }

  return [];
}

/**
 * Loads ticker lines for a console surface. Hardcoded until `VITE_OPERATIONAL_MARQUEE_FROM_API=true`.
 * Never rejects — returns fallback copy when the network fails or returns nothing usable.
 *
 * @param {OperationalMarqueeScope | string | null | undefined} scope
 * @returns {Promise<string[]>}
 */
export async function fetchOperationalMarqueeItems(scope) {
  const key = typeof scope === "string" && scope.trim() ? scope.trim() : "";
  const fallback = key ? HARDCODED_OPERATIONAL_MARQUEES[/** @type {OperationalMarqueeScope} */ (key)] ?? [] : [];

  if (!operationalMarqueeFromApiEnabled() || !key) {
    return fallback;
  }

  try {
    const { data } = await http.get(OPERATIONAL_MARQUEE_PATH, {
      params: { scope: key },
      timeout: 15_000,
    });
    const parsed = normalizeOperationalMarqueePayload(data);
    return parsed.length ? parsed : fallback;
  } catch {
    return fallback;
  }
}
