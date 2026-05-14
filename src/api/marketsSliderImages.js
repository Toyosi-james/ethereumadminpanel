import { http } from "./httpClient";

/** Parses `VITE_MARKETS_SLIDER_IMAGE_URLS` (comma- or newline-separated absolute URLs). */
function splitUrlList(raw) {
  return String(raw || "")
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * URLs for an optional image strip / carousel (e.g. legacy markets UI).
 * Priority: **`VITE_MARKETS_SLIDER_IMAGE_URLS`** (static list), else **`VITE_MARKETS_SLIDER_PATH`**
 * (`GET` JSON with `images`, `slides`, or `items` — strings or `{ url | src }`).
 *
 * @returns {Promise<string[]>}
 */
export async function fetchMarketsSliderImageUrls() {
  const envList =
    typeof import.meta.env.VITE_MARKETS_SLIDER_IMAGE_URLS === "string"
      ? splitUrlList(import.meta.env.VITE_MARKETS_SLIDER_IMAGE_URLS)
      : [];
  if (envList.length) return envList;

  const path =
    typeof import.meta.env.VITE_MARKETS_SLIDER_PATH === "string"
      ? import.meta.env.VITE_MARKETS_SLIDER_PATH.trim()
      : "";
  if (!path) return [];

  try {
    const { data } = await http.get(path, { timeout: 15_000 });
    if (!data || typeof data !== "object") return [];
    const root = /** @type {Record<string, unknown>} */ (data);
    const arr = root.images ?? root.slides ?? root.items;
    if (!Array.isArray(arr)) return [];
    return arr
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          const o = /** @type {Record<string, unknown>} */ (item);
          const u = o.url ?? o.src;
          return typeof u === "string" ? u.trim() : "";
        }
        return "";
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}
