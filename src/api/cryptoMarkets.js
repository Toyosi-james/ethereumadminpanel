import { http } from "./httpClient";

/**
 * Spot-style market snapshot rows for the Crypto markets dashboard page.
 *
 * Set **`VITE_CRYPTO_MARKETS_PATH`** (e.g. `/admin/markets/crypto`) for `GET` JSON once backend exists.
 * Expected shapes handled by {@link normalizeCryptoMarketRows}: `{ items: [...] }` or bare arrays.
 */

/** Backend GET path; empty string means UI uses {@link HARDCODED_CRYPTO_MARKETS} only. */
const MARKETS_PATH =
  typeof import.meta.env.VITE_CRYPTO_MARKETS_PATH === "string" ? import.meta.env.VITE_CRYPTO_MARKETS_PATH.trim() : "";

/** Static demo rows used when env path is unset or the HTTP call fails / returns no valid rows. */
export const HARDCODED_CRYPTO_MARKETS = [
  {
    symbol: "BTC",
    name: "Bitcoin",
    priceUsd: 97240.12,
    change24hPct: 1.82,
    volume24hUsd: 41_200_000_000,
    marketCapUsd: 1_930_000_000_000,
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    priceUsd: 3521.45,
    change24hPct: -0.34,
    volume24hUsd: 18_500_000_000,
    marketCapUsd: 423_000_000_000,
  },
  {
    symbol: "SOL",
    name: "Solana",
    priceUsd: 178.92,
    change24hPct: 3.41,
    volume24hUsd: 4_100_000_000,
    marketCapUsd: 92_000_000_000,
  },
  {
    symbol: "XRP",
    name: "XRP",
    priceUsd: 2.31,
    change24hPct: 0.56,
    volume24hUsd: 3_200_000_000,
    marketCapUsd: 138_000_000_000,
  },
  {
    symbol: "DOGE",
    name: "Dogecoin",
    priceUsd: 0.162,
    change24hPct: -1.2,
    volume24hUsd: 1_800_000_000,
    marketCapUsd: 24_000_000_000,
  },
];

/**
 * @param {unknown} raw
 * @returns {typeof HARDCODED_CRYPTO_MARKETS}
 */
export function normalizeCryptoMarketRows(raw) {
  if (!raw || typeof raw !== "object") return [];
  const root = /** @type {Record<string, unknown>} */ (raw);
  // Accept common API envelope keys or a bare array at the root.
  const arr =
    root.items ??
    root.data ??
    root.markets ??
    (Array.isArray(raw) ? raw : null);

  if (!Array.isArray(arr)) return [];

  return arr
    .map((row) => {
      if (!row || typeof row !== "object") return null;
      const r = /** @type {Record<string, unknown>} */ (row);
      // Field names: camelCase first, then snake_case / alternate keys some backends use.
      const symbol = String(r.symbol ?? r.asset ?? "").trim().toUpperCase();
      const name = String(r.name ?? r.label ?? symbol).trim();
      const priceUsd = Number(r.priceUsd ?? r.price_usd ?? r.price ?? NaN);
      const change24hPct = Number(r.change24hPct ?? r.change_24h_pct ?? r.changePercent24h ?? NaN);
      const volume24hUsd = Number(r.volume24hUsd ?? r.volume_24h_usd ?? NaN);
      const marketCapUsd = Number(r.marketCapUsd ?? r.market_cap_usd ?? NaN);
      if (!symbol || !Number.isFinite(priceUsd)) return null;
      return {
        symbol,
        name: name || symbol,
        priceUsd,
        change24hPct: Number.isFinite(change24hPct) ? change24hPct : 0,
        volume24hUsd: Number.isFinite(volume24hUsd) ? volume24hUsd : 0,
        marketCapUsd: Number.isFinite(marketCapUsd) ? marketCapUsd : 0,
      };
    })
    .filter(Boolean);
}

/**
 * @returns {Promise<typeof HARDCODED_CRYPTO_MARKETS>}
 */
export async function fetchCryptoMarkets() {
  if (!MARKETS_PATH) {
    return HARDCODED_CRYPTO_MARKETS;
  }
  try {
    const { data } = await http.get(MARKETS_PATH, { timeout: 20_000 });
    const rows = normalizeCryptoMarketRows(data);
    // Empty parse result: keep UX stable with demo data instead of a blank table.
    return rows.length ? rows : HARDCODED_CRYPTO_MARKETS;
  } catch {
    // Network / 4xx / 5xx: same fallback as empty.
    return HARDCODED_CRYPTO_MARKETS;
  }
}
