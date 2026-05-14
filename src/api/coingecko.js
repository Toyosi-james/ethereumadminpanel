/**
 * Client-side CoinGecko public API (no API key required for demo tier; rate limits apply).
 * When your backend proxy is ready, set **`VITE_COINGECKO_PROXY_BASE`** (full origin + `/api/v3` path) so the app never calls CoinGecko from the browser.
 * **Local dev:** Vite proxies `/coingecko` → `api.coingecko.com` (see root `vite.config.js`). Set **`VITE_COINGECKO_DIRECT=true`** only if you need to bypass that proxy (often breaks in-browser due to CORS).
 * Set **`VITE_COINGECKO_BROWSER_PROXY=true`** to force same-origin `/coingecko` when dev runs on a non-default port.
 *
 * Docs: https://docs.coingecko.com/reference/coins-id
 */

const PUBLIC_BASE = "https://api.coingecko.com/api/v3";
const PROXY_BASE =
  typeof import.meta.env.VITE_COINGECKO_PROXY_BASE === "string" ? import.meta.env.VITE_COINGECKO_PROXY_BASE.replace(/\/$/, "") : "";

/** Use Vite same-origin proxy (`/coingecko` → api.coingecko.com) to avoid browser CORS. See `vite.config.js`. */
function useSameOriginCoingeckoProxy() {
  if (PROXY_BASE) return false;
  if (import.meta.env.VITE_COINGECKO_DIRECT === "true") return false;
  if (import.meta.env.DEV) return true;
  if (import.meta.env.VITE_COINGECKO_BROWSER_PROXY === "true") return true;
  if (typeof window !== "undefined") {
    const port = window.location.port;
    if (port === "4173" || port === "5173") return true;
  }
  return false;
}

/**
 * Base URL for REST calls. Order: custom backend proxy → Vite `/coingecko` proxy (dev) → public API (may hit CORS in some browsers).
 */
function apiRoot() {
  if (PROXY_BASE) return PROXY_BASE;
  if (useSameOriginCoingeckoProxy()) return "VITE_PROXY";
  return PUBLIC_BASE;
}

/**
 * @param {string} path - e.g. `/coins/bitcoin?...` (leading slash optional)
 */
async function coingeckoFetch(path) {
  const p = path.startsWith("/") ? path : `/${path}`;
  const root = apiRoot();
  const url = root === "VITE_PROXY" ? `/coingecko${p}` : `${root}${p}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    const err = new Error(`CoinGecko ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

/** Curated list for the markets page selector — ids are CoinGecko coin ids */
export const COINGECKO_MARKET_PAGE_COINS = [
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETH", name: "Ethereum" },
  { id: "solana", symbol: "SOL", name: "Solana" },
  { id: "ripple", symbol: "XRP", name: "XRP" },
  { id: "dogecoin", symbol: "DOGE", name: "Dogecoin" },
];

/**
 * @typedef {Object} CoinGeckoDisplay
 * @property {string} coinId
 * @property {string} symbol
 * @property {string} name
 * @property {string} imageUrl
 * @property {number} marketCapUsd
 * @property {number} currentPriceUsd
 * @property {number} priceBefore24hUsd - approximate USD price ~24h ago (from `price_change_24h` or % fallback)
 * @property {string} lastUpdatedIso
 * @property {number} change24hPct
 * @property {number} volume24hUsd
 * @property {number} circulatingSupply
 */

/** Fallback when network fails or CoinGecko rate-limits */
export function fallbackCoinDisplay(coinId) {
  const meta = COINGECKO_MARKET_PAGE_COINS.find((c) => c.id === coinId) ?? COINGECKO_MARKET_PAGE_COINS[0];
  return /** @type {CoinGeckoDisplay} */ ({
    coinId: meta.id,
    symbol: meta.symbol,
    name: meta.name,
    imageUrl: "",
    marketCapUsd: 0,
    currentPriceUsd: 0,
    priceBefore24hUsd: 0,
    lastUpdatedIso: new Date().toISOString(),
    change24hPct: 0,
    volume24hUsd: 0,
    circulatingSupply: 0,
  });
}

/**
 * @param {unknown} raw - `/coins/{id}` JSON
 * @param {string} coinId
 * @returns {CoinGeckoDisplay}
 */
export function normalizeCoinDetail(raw, coinId) {
  if (!raw || typeof raw !== "object") return fallbackCoinDisplay(coinId);
  const o = /** @type {Record<string, unknown>} */ (raw);
  const md = o.market_data && typeof o.market_data === "object" ? /** @type {Record<string, unknown>} */ (o.market_data) : {};
  const img = o.image && typeof o.image === "object" ? /** @type {Record<string, unknown>} */ (o.image) : {};
  const imageUrl = String(img.small ?? img.thumb ?? img.large ?? "").trim();

  const current = md.current_price && typeof md.current_price === "object" ? /** @type {Record<string, unknown>} */ (md.current_price) : {};
  const cap = md.market_cap && typeof md.market_cap === "object" ? /** @type {Record<string, unknown>} */ (md.market_cap) : {};
  const vol = md.total_volume && typeof md.total_volume === "object" ? /** @type {Record<string, unknown>} */ (md.total_volume) : {};

  const currentPriceUsd = Number(current.usd ?? NaN);
  const marketCapUsd = Number(cap.usd ?? NaN);
  const volume24hUsd = Number(vol.usd ?? NaN);
  const change24hPct = Number(md.price_change_percentage_24h ?? NaN);
  const change24hUsd = Number(md.price_change_24h ?? NaN);
  const circulatingSupply = Number(md.circulating_supply ?? NaN);
  const lastUpdatedIso = String(o.last_updated ?? md.last_updated ?? new Date().toISOString());

  const symbol = String(o.symbol ?? "").trim().toUpperCase() || "—";
  const name = String(o.name ?? "").trim() || symbol;

  let priceBefore24hUsd = NaN;
  if (Number.isFinite(currentPriceUsd) && Number.isFinite(change24hUsd)) {
    priceBefore24hUsd = currentPriceUsd - change24hUsd;
  }
  if (!Number.isFinite(priceBefore24hUsd) || priceBefore24hUsd <= 0) {
    if (Number.isFinite(currentPriceUsd) && Number.isFinite(change24hPct) && change24hPct !== -100) {
      priceBefore24hUsd = currentPriceUsd / (1 + change24hPct / 100);
    }
  }

  return {
    coinId,
    symbol,
    name,
    imageUrl,
    marketCapUsd: Number.isFinite(marketCapUsd) ? marketCapUsd : 0,
    currentPriceUsd: Number.isFinite(currentPriceUsd) ? currentPriceUsd : 0,
    priceBefore24hUsd: Number.isFinite(priceBefore24hUsd) && priceBefore24hUsd > 0 ? priceBefore24hUsd : 0,
    lastUpdatedIso,
    change24hPct: Number.isFinite(change24hPct) ? change24hPct : 0,
    volume24hUsd: Number.isFinite(volume24hUsd) ? volume24hUsd : 0,
    circulatingSupply: Number.isFinite(circulatingSupply) ? circulatingSupply : 0,
  };
}

/**
 * @param {string} coinId - e.g. `bitcoin`
 * @returns {Promise<CoinGeckoDisplay>}
 */
export async function fetchCoinGeckoDetail(coinId) {
  const id = String(coinId || "bitcoin").trim().toLowerCase() || "bitcoin";
  const q =
    "localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false";
  try {
    const raw = await coingeckoFetch(`/coins/${encodeURIComponent(id)}?${q}`);
    return normalizeCoinDetail(raw, id);
  } catch (e) {
    if (import.meta.env.DEV) console.warn("[coingecko] detail fetch failed:", id, e);
    return fallbackCoinDisplay(id);
  }
}

/**
 * @typedef {{ t: number; p: number }} ChartPoint
 */

/**
 * @param {string} coinId
 * @param {number} [days=7]
 * @returns {Promise<ChartPoint[]>}
 */
export async function fetchCoinGeckoMarketChartPoints(coinId, days = 7) {
  const id = String(coinId || "bitcoin").trim().toLowerCase() || "bitcoin";
  const d = Math.min(90, Math.max(1, days));
  try {
    const raw = await coingeckoFetch(`/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${d}`);
    const prices = raw?.prices;
    if (!Array.isArray(prices)) return [];
    return prices
      .map((pair) => {
        if (!Array.isArray(pair) || pair.length < 2) return null;
        const t = Number(pair[0]);
        const p = Number(pair[1]);
        if (!Number.isFinite(t) || !Number.isFinite(p)) return null;
        return { t, p };
      })
      .filter(Boolean);
  } catch (e) {
    if (import.meta.env.DEV) console.warn("[coingecko] market_chart failed:", id, e);
    return [];
  }
}
