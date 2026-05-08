/**
 * ERC-20 withdrawal networks: **backend is the source of truth** once wired.
 *
 * - {@link HARDCODED_ERC20_NETWORK_FALLBACK} — dev-only stand-in rows until the API returns a list.
 * - {@link mapErc20NetworksFromBackend} — maps whatever the backend sends into UI `Erc20NetworkOption[]`
 *   (same shape you POST as `erc20NetworkId` / display in the dropdown).
 *
 * Expected **per-row** payload from the backend (flexible keys → normalized in the mapper):
 * `id` or `slug` or `chainId`, `chainId?`, `label` or `name` or `network`, `subtitle?`,
 * `defaultTokenSymbol?` or `symbol`, `imageUrl?` or `iconUrl?` or `icon`.
 *
 * Expected **list** envelope: `{ networks: BackendNetworkRow[] }` **or** a raw `BackendNetworkRow[]`.
 */

/**
 * Normalized row for UI + `erc20NetworkId` POST field (output of {@link mapErc20NetworksFromBackend}).
 * @typedef {{ id: string; chainId?: number; label: string; subtitle?: string; defaultTokenSymbol?: string; imageUrl?: string }} Erc20NetworkOption
 */

/** One raw row from the backend before mapping. */
/** @typedef {Record<string, unknown>} BackendNetworkRow */

/** Trust Wallet `blockchains/{folder}/info/logo.png` folder per numeric chain id (fallback URLs). */
const TW_FOLDER_BY_CHAIN_ID = {
  1: "ethereum",
  42161: "arbitrum",
  137: "polygon",
  8453: "base",
  10: "optimism",
  324: "zksync",
  534352: "scroll",
  59144: "linea",
  81457: "blast",
  5000: "mantle",
  56: "smartchain",
  43114: "avalanchec",
  100: "xdai",
  250: "fantom",
  1284: "moonbeam",
  1088: "metis",
  42220: "celo",
  42170: "arbitrum",
  25: "cronos",
  1313161554: "aurora",
};

/**
 * Primary icons from CoinGecko CDN (works reliably as `<img src>` in browsers).
 * @type {Record<number, string>}
 */
export const CHAIN_ICON_URLS = {
  1: "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  42161: "https://assets.coingecko.com/coins/images/16547/small/arb.PNG",
  137: "https://assets.coingecko.com/coins/images/4713/small/polygon.png",
  8453: "https://assets.coingecko.com/coins/images/31108/small/base.jpeg",
  10: "https://assets.coingecko.com/coins/images/25244/small/Optimism.png",
  324: "https://assets.coingecko.com/coins/images/38062/small/zksync.jpeg",
  534352: "https://assets.coingecko.com/coins/images/33469/small/scroll.jpeg",
  59144: "https://assets.coingecko.com/coins/images/35766/small/linea.jpeg",
  81457: "https://assets.coingecko.com/coins/images/35494/small/Blast.jpg",
  5000: "https://assets.coingecko.com/coins/images/30980/small/Mantle_Network.jpeg",
  56: "https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png",
  43114: "https://assets.coingecko.com/coins/images/12559/small/Avalanche%20(AVAX).png",
  100: "https://assets.coingecko.com/coins/images/662/small/gnosis.png",
  250: "https://assets.coingecko.com/coins/images/4001/small/Fantom.png",
  1284: "https://assets.coingecko.com/coins/images/22459/small/glmr.png",
  1088: "https://assets.coingecko.com/coins/images/15525/small/metis.jpeg",
  42220: "https://assets.coingecko.com/coins/images/11090/small/celo.jpg",
  42170: "https://assets.coingecko.com/coins/images/16547/small/arb.PNG",
  25: "https://assets.coingecko.com/coins/images/7310/small/cro_token_logo.png",
  1313161554: "https://assets.coingecko.com/coins/images/20582/small/aurora.jpeg",
};

/**
 * Ordered icon URLs for the network row (Coingecko first, then API `imageUrl`, then Trust Wallet mirrors).
 *
 * @param {{ chainId?: number; imageUrl?: string; id?: string } | null | undefined} row
 * @returns {string[]}
 */
export function iconCandidatesForNetwork(row) {
  if (row == null || typeof row !== "object") return [];
  const cid = typeof row.chainId === "number" && Number.isFinite(row.chainId) ? row.chainId : undefined;
  const urls = [];

  if (cid != null && CHAIN_ICON_URLS[cid]) {
    urls.push(CHAIN_ICON_URLS[cid]);
  }

  const fromApi = typeof row.imageUrl === "string" ? row.imageUrl.trim() : "";
  if (fromApi) {
    const resolved = resolveChainIconSrc(fromApi) ?? fromApi;
    if (resolved && !urls.includes(resolved)) urls.push(resolved);
  }

  if (cid != null && TW_FOLDER_BY_CHAIN_ID[cid]) {
    const folder = TW_FOLDER_BY_CHAIN_ID[cid];
    const jsd = `https://cdn.jsdelivr.net/gh/trustwallet/assets@master/blockchains/${folder}/info/logo.png`;
    const raw = `https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/${folder}/info/logo.png`;
    if (!urls.includes(jsd)) urls.push(jsd);
    if (!urls.includes(raw)) urls.push(raw);
  }

  return urls;
}

/**
 * Rewrites legacy `raw.githubusercontent.com/trustwallet/assets/.../logo.png` URLs to jsDelivr.
 * Call on any `imageUrl` from the backend before rendering.
 *
 * @param {unknown} url
 * @returns {string | undefined}
 */
export function resolveChainIconSrc(url) {
  if (url == null || typeof url !== "string") return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  const m = trimmed.match(
    /^https:\/\/raw\.githubusercontent\.com\/trustwallet\/assets\/[^/]+\/blockchains\/([^/]+)\/info\/logo\.png$/i,
  );
  if (m) {
    return `https://cdn.jsdelivr.net/gh/trustwallet/assets@master/blockchains/${m[1]}/info/logo.png`;
  }
  return trimmed;
}

/**
 * Hardcoded fallback only — **not** production source of truth. In the page, pass the GET response
 * into {@link mapErc20NetworksFromBackend} (via React state) when the networks endpoint exists.
 *
 * @type {Erc20NetworkOption[]}
 */
export const HARDCODED_ERC20_NETWORK_FALLBACK = [
  {
    id: "ethereum-mainnet",
    chainId: 1,
    label: "Ethereum",
    subtitle: "ERC-20 · Chain ID 1",
    defaultTokenSymbol: "USDT",
    imageUrl: CHAIN_ICON_URLS[1],
  },
  {
    id: "arbitrum-one",
    chainId: 42161,
    label: "Arbitrum One",
    subtitle: "ERC-20 · Chain ID 42161",
    defaultTokenSymbol: "USDT",
    imageUrl: CHAIN_ICON_URLS[42161],
  },
  {
    id: "polygon-pos",
    chainId: 137,
    label: "Polygon PoS",
    subtitle: "ERC-20 · Chain ID 137",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[137],
  },
  {
    id: "base-mainnet",
    chainId: 8453,
    label: "Base",
    subtitle: "ERC-20 · Chain ID 8453",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[8453],
  },
  {
    id: "optimism-mainnet",
    chainId: 10,
    label: "Optimism",
    subtitle: "ERC-20 · Chain ID 10",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[10],
  },
  {
    id: "zksync-era",
    chainId: 324,
    label: "zkSync Era",
    subtitle: "ERC-20 · Chain ID 324",
    defaultTokenSymbol: "USDT",
    imageUrl: CHAIN_ICON_URLS[324],
  },
  {
    id: "scroll-mainnet",
    chainId: 534352,
    label: "Scroll",
    subtitle: "ERC-20 · Chain ID 534352",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[534352],
  },
  {
    id: "linea-mainnet",
    chainId: 59144,
    label: "Linea",
    subtitle: "ERC-20 · Chain ID 59144",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[59144],
  },
  {
    id: "blast-mainnet",
    chainId: 81457,
    label: "Blast",
    subtitle: "ERC-20 · Chain ID 81457",
    defaultTokenSymbol: "USDB",
    imageUrl: CHAIN_ICON_URLS[81457],
  },
  {
    id: "mantle-mainnet",
    chainId: 5000,
    label: "Mantle",
    subtitle: "ERC-20 · Chain ID 5000",
    defaultTokenSymbol: "USDT",
    imageUrl: CHAIN_ICON_URLS[5000],
  },
  {
    id: "bsc-mainnet",
    chainId: 56,
    label: "BNB Smart Chain",
    subtitle: "ERC-20 · Chain ID 56",
    defaultTokenSymbol: "USDT",
    imageUrl: CHAIN_ICON_URLS[56],
  },
  {
    id: "avalanche-c-chain",
    chainId: 43114,
    label: "Avalanche C-Chain",
    subtitle: "ERC-20 · Chain ID 43114",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[43114],
  },
  {
    id: "gnosis-chain",
    chainId: 100,
    label: "Gnosis",
    subtitle: "ERC-20 · Chain ID 100",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[100],
  },
  {
    id: "fantom-opera",
    chainId: 250,
    label: "Fantom",
    subtitle: "ERC-20 · Chain ID 250",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[250],
  },
  {
    id: "moonbeam-mainnet",
    chainId: 1284,
    label: "Moonbeam",
    subtitle: "ERC-20 · Chain ID 1284",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[1284],
  },
  {
    id: "metis-andromeda",
    chainId: 1088,
    label: "Metis Andromeda",
    subtitle: "ERC-20 · Chain ID 1088",
    defaultTokenSymbol: "USDT",
    imageUrl: CHAIN_ICON_URLS[1088],
  },
  {
    id: "celo-mainnet",
    chainId: 42220,
    label: "Celo",
    subtitle: "ERC-20 · Chain ID 42220",
    defaultTokenSymbol: "cUSD",
    imageUrl: CHAIN_ICON_URLS[42220],
  },
  {
    id: "arbitrum-nova",
    chainId: 42170,
    label: "Arbitrum Nova",
    subtitle: "ERC-20 · Chain ID 42170",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[42170],
  },
  {
    id: "cronos-mainnet",
    chainId: 25,
    label: "Cronos",
    subtitle: "ERC-20 · Chain ID 25",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[25],
  },
  {
    id: "aurora-mainnet",
    chainId: 1313161554,
    label: "Aurora",
    subtitle: "ERC-20 · Chain ID 1313161554",
    defaultTokenSymbol: "USDC",
    imageUrl: CHAIN_ICON_URLS[1313161554],
  },
];

/** @deprecated Use {@link HARDCODED_ERC20_NETWORK_FALLBACK} — alias kept for older imports. */
export const STATIC_ERC20_NETWORK_OPTIONS = HARDCODED_ERC20_NETWORK_FALLBACK;

/**
 * @param {unknown} raw
 * @returns {Erc20NetworkOption}
 */
function mapBackendNetworkRowToOption(raw) {
  if (raw == null || typeof raw !== "object") {
    return { id: "unknown", label: "Unknown network" };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const id = o.id ?? o.slug ?? o.chainId;
  const chainId =
    typeof o.chainId === "number" ? o.chainId : o.chainId != null ? Number(o.chainId) : undefined;
  const apiImageRaw =
    typeof o.imageUrl === "string"
      ? o.imageUrl
      : typeof o.iconUrl === "string"
        ? o.iconUrl
        : typeof o.icon === "string"
          ? o.icon
          : undefined;
  const apiImage = resolveChainIconSrc(apiImageRaw) ?? (typeof apiImageRaw === "string" ? apiImageRaw.trim() : undefined);
  const fallbackCg =
    chainId != null && !Number.isNaN(chainId) && CHAIN_ICON_URLS[chainId] ? CHAIN_ICON_URLS[chainId] : undefined;

  return {
    id: id != null ? String(id) : "unknown",
    chainId: Number.isFinite(chainId) ? chainId : undefined,
    label: String(o.label ?? o.name ?? o.network ?? "Network"),
    subtitle: typeof o.subtitle === "string" ? o.subtitle : undefined,
    defaultTokenSymbol:
      typeof o.defaultTokenSymbol === "string"
        ? o.defaultTokenSymbol
        : typeof o.symbol === "string"
          ? o.symbol
          : undefined,
    imageUrl: apiImage || fallbackCg,
  };
}

/**
 * Maps backend list payload → dropdown options. If the payload is missing, empty, or not an array,
 * returns {@link HARDCODED_ERC20_NETWORK_FALLBACK} so the UI still works offline.
 *
 * @param {unknown} apiBody e.g. `{ networks: BackendNetworkRow[] }` or `BackendNetworkRow[]`
 * @returns {Erc20NetworkOption[]}
 */
export function mapErc20NetworksFromBackend(apiBody) {
  const list =
    apiBody != null && typeof apiBody === "object" && "networks" in apiBody
      ? /** @type {{ networks?: unknown }} */ (apiBody).networks
      : Array.isArray(apiBody)
        ? apiBody
        : null;

  if (!Array.isArray(list) || list.length === 0) {
    return HARDCODED_ERC20_NETWORK_FALLBACK;
  }

  return list.map(mapBackendNetworkRowToOption).filter((n) => n.id && n.label);
}

/** @deprecated Use {@link mapErc20NetworksFromBackend} */
export const erc20NetworkOptionsFromApi = mapErc20NetworksFromBackend;
