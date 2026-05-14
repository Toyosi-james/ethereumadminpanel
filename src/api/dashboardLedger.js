import { http } from "./httpClient";

/**
 * Dashboard “transaction records” table — demo rows until the ledger endpoint ships.
 *
 * ### Backend (recommended contract)
 * - **`GET /admin/ledger/transactions?page=&pageSize=`** → `{ items: [...], total: number }`
 * - Row shape (camelCase or snake_case via {@link normalizeLedgerRows}): id, date, amount, status, txHash, direction (`in` | `out`).
 *
 * Set **`VITE_ADMIN_LEDGER_PATH`** to the list endpoint base (e.g. `/admin/ledger/transactions`).
 */

const LEDGER_LIST_PATH =
  typeof import.meta.env.VITE_ADMIN_LEDGER_PATH === "string" ? import.meta.env.VITE_ADMIN_LEDGER_PATH.trim() : "";

/**
 * @param {unknown} raw
 * @returns {number | null}
 */
function extractLedgerTotal(raw) {
  if (!raw || typeof raw !== "object") return null;
  const o = /** @type {Record<string, unknown>} */ (raw);
  const candidates = [o.total, o.count, o.totalCount];
  const nested = o.data && typeof o.data === "object" ? /** @type {Record<string, unknown>} */ (o.data) : null;
  if (nested) {
    candidates.push(nested.total, nested.count);
    const meta = nested.meta && typeof nested.meta === "object" ? /** @type {Record<string, unknown>} */ (nested.meta) : null;
    if (meta) candidates.push(meta.total);
  }
  for (const c of candidates) {
    if (typeof c === "number" && Number.isFinite(c)) return c;
  }
  return null;
}

/** Fallback rows — exported so Storybook/tests can import without mocking fetch */
export const HARDCODED_LEDGER_ROWS = [
  { id: "1", date: "May 2, 2026", amount: "$1,200.00", status: "Success", txHash: "0x71ce…9a2f", direction: "in" },
  { id: "2", date: "May 2, 2026", amount: "$340.00", status: "Pending", txHash: "0x3a12…e8bc", direction: "out" },
  { id: "3", date: "May 1, 2026", amount: "$89.50", status: "Success", txHash: "0xb91a…441e", direction: "in" },
  { id: "4", date: "Apr 30, 2026", amount: "$2,010.00", status: "Failed", txHash: "0x0dd4…22a1", direction: "out" },
  { id: "5", date: "Apr 29, 2026", amount: "$512.00", status: "Success", txHash: "0x9f2c…01ab", direction: "in" },
  { id: "6", date: "Apr 28, 2026", amount: "$120.00", status: "Pending", txHash: "0x44aa…77ce", direction: "out" },
  { id: "7", date: "Apr 27, 2026", amount: "$3,400.00", status: "Success", txHash: "0xcc10…55ff", direction: "in" },
  { id: "8", date: "Apr 26, 2026", amount: "$75.20", status: "Success", txHash: "0x01ab…90dd", direction: "in" },
];

/**
 * @param {unknown} raw
 * @returns {Record<string, unknown>[]}
 */
export function normalizeLedgerRows(raw) {
  if (!raw || typeof raw !== "object") return [];
  const root = /** @type {Record<string, unknown>} */ (raw);
  const items =
    root.items ??
    root.rows ??
    root.transactions ??
    (root.data && typeof root.data === "object" ? /** @type {Record<string, unknown>} */ (root.data).items : null);

  if (!Array.isArray(items)) return [];

  return items
    .map((row) => {
      if (!row || typeof row !== "object") return null;
      const r = /** @type {Record<string, unknown>} */ (row);
      const id = String(r.id ?? r.tx_id ?? "").trim();
      const date = String(r.date ?? r.created_at ?? r.createdAt ?? "").trim();
      const amount = String(r.amount ?? r.display_amount ?? "").trim();
      const status = String(r.status ?? "").trim();
      const txHash = String(r.txHash ?? r.tx_hash ?? "").trim();
      const dirRaw = String(r.direction ?? r.flow ?? "").toLowerCase();
      const direction = dirRaw === "out" || dirRaw === "withdrawal" ? "out" : "in";
      if (!id && !txHash) return null;
      return { id: id || txHash, date: date || "—", amount: amount || "—", status: status || "—", txHash: txHash || "—", direction };
    })
    .filter(Boolean);
}

/**
 * Fetch one page of ledger rows for the dashboard table. Falls back to {@link HARDCODED_LEDGER_ROWS} when path unset or request fails.
 *
 * @param {{ page?: number; pageSize?: number }} [params]
 * @returns {Promise<{ rows: typeof HARDCODED_LEDGER_ROWS; total: number }>}
 */
export async function fetchDashboardLedgerPage(params = {}) {
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.max(1, Number(params.pageSize) || 8);

  if (!LEDGER_LIST_PATH) {
    return { rows: HARDCODED_LEDGER_ROWS, total: HARDCODED_LEDGER_ROWS.length };
  }

  try {
    const { data } = await http.get(LEDGER_LIST_PATH, {
      params: { page, pageSize },
      timeout: 30_000,
    });
    const rows = normalizeLedgerRows(data);
    const resolvedRows = rows.length ? rows : HARDCODED_LEDGER_ROWS;
    const totalFromApi = extractLedgerTotal(data);
    const total =
      typeof totalFromApi === "number" && totalFromApi >= resolvedRows.length
        ? totalFromApi
        : resolvedRows.length;

    return { rows: resolvedRows, total };
  } catch {
    return { rows: HARDCODED_LEDGER_ROWS, total: HARDCODED_LEDGER_ROWS.length };
  }
}
