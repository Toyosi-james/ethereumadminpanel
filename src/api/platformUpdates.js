import { http } from "./httpClient";

/**
 * Product / ops updates feed for the Updates dashboard page.
 *
 * Set **`VITE_PLATFORM_UPDATES_PATH`** for `GET` (e.g. `/admin/updates`) returning `{ items: [...] }`.
 */

const UPDATES_PATH =
  typeof import.meta.env.VITE_PLATFORM_UPDATES_PATH === "string" ? import.meta.env.VITE_PLATFORM_UPDATES_PATH.trim() : "";

/** @typedef {'feature' | 'fix' | 'security' | 'notice'} PlatformUpdateKind */

/** Demo timeline — backend replaces via {@link fetchPlatformUpdates} */
export const HARDCODED_PLATFORM_UPDATES = /** @type {const} */ ([
  {
    id: "upd-2026-05-09-a",
    title: "Treasury console: operational marquee API",
    summary: "Ticker copy can load from GET /admin/operational-marquee per scope when VITE_OPERATIONAL_MARQUEE_FROM_API=true.",
    publishedAt: "2026-05-09T14:00:00Z",
    kind: "feature",
  },
  {
    id: "upd-2026-05-08-b",
    title: "Withdrawal flows: stricter error surfaces",
    summary: "Native and ERC-20 withdrawal forms now surface API message fields when custody rejects a submission.",
    publishedAt: "2026-05-08T09:30:00Z",
    kind: "fix",
  },
  {
    id: "upd-2026-05-01-c",
    title: "Session handling roadmap",
    summary: "ProtectedRoute + 401 redirect paths are documented in App.jsx and httpClient.js for when auth goes live.",
    publishedAt: "2026-05-01T16:45:00Z",
    kind: "notice",
  },
]);

/**
 * @param {unknown} raw
 */
export function normalizePlatformUpdates(raw) {
  if (!raw || typeof raw !== "object") return [];
  const root = /** @type {Record<string, unknown>} */ (raw);
  const arr = root.items ?? root.updates ?? root.data ?? (Array.isArray(raw) ? raw : null);
  if (!Array.isArray(arr)) return [];

  return arr
    .map((row) => {
      if (!row || typeof row !== "object") return null;
      const r = /** @type {Record<string, unknown>} */ (row);
      const id = String(r.id ?? "").trim();
      const title = String(r.title ?? "").trim();
      const summary = String(r.summary ?? r.body ?? r.description ?? "").trim();
      const publishedAt = String(r.publishedAt ?? r.published_at ?? r.date ?? "").trim();
      const kindRaw = String(r.kind ?? r.type ?? "notice").toLowerCase();
      const kind =
        kindRaw === "feature" || kindRaw === "fix" || kindRaw === "security" || kindRaw === "notice" ? kindRaw : "notice";
      if (!title) return null;
      return {
        id: id || `${title}-${publishedAt}`,
        title,
        summary: summary || "—",
        publishedAt: publishedAt || new Date().toISOString(),
        kind,
      };
    })
    .filter(Boolean);
}

/**
 * @returns {Promise<typeof HARDCODED_PLATFORM_UPDATES>}
 */
export async function fetchPlatformUpdates() {
  if (!UPDATES_PATH) {
    return [...HARDCODED_PLATFORM_UPDATES];
  }
  try {
    const { data } = await http.get(UPDATES_PATH, { timeout: 20_000 });
    const rows = normalizePlatformUpdates(data);
    return rows.length ? rows : [...HARDCODED_PLATFORM_UPDATES];
  } catch {
    return [...HARDCODED_PLATFORM_UPDATES];
  }
}
