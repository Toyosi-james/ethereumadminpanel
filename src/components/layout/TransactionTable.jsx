import { useEffect, useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Paginated ledger table (client slice by default).
 * Backend: for server-driven pages, pass only `rows` for the current page + `totalCount`
 * and wire `onPageChange` to fetch the next slice instead of local slicing.
 */
const PLACEHOLDER_ROWS = [
  { id: "1", date: "May 2, 2026", amount: "$1,200.00", status: "Success", txHash: "0x71ce…9a2f", direction: "in" },
  { id: "2", date: "May 2, 2026", amount: "$340.00", status: "Pending", txHash: "0x3a12…e8bc", direction: "out" },
  { id: "3", date: "May 1, 2026", amount: "$89.50", status: "Success", txHash: "0xb91a…441e", direction: "in" },
  { id: "4", date: "Apr 30, 2026", amount: "$2,010.00", status: "Failed", txHash: "0x0dd4…22a1", direction: "out" },
  { id: "5", date: "Apr 29, 2026", amount: "$512.00", status: "Success", txHash: "0x9f2c…01ab", direction: "in" },
  { id: "6", date: "Apr 28, 2026", amount: "$120.00", status: "Pending", txHash: "0x44aa…77ce", direction: "out" },
  { id: "7", date: "Apr 27, 2026", amount: "$3,400.00", status: "Success", txHash: "0xcc10…55ff", direction: "in" },
  { id: "8", date: "Apr 26, 2026", amount: "$75.20", status: "Success", txHash: "0x01ab…90dd", direction: "in" },
];

function statusStyles(status) {
  const s = String(status).toLowerCase();
  if (s === "success" || s === "confirmed")
    return "border-emerald-500/35 bg-emerald-500/[0.12] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300";
  if (s === "pending" || s === "processing")
    return "border-amber-500/35 bg-amber-500/[0.12] text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200";
  if (s === "failed" || s === "error")
    return "border-rose-500/35 bg-rose-500/[0.12] text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/10 dark:text-rose-300";
  return "border-dash bg-[var(--dash-surface-2)] dash-text-muted";
}

export default function TransactionTable({
  rows = PLACEHOLDER_ROWS,
  /** Rows per page — keep small on dashboard; raise when embedding full-page */
  pageSize = 3,
  /** Server mode: total rows across all pages; omit to use rows.length */
  totalCount,
  /** Server mode: invoked with 1-based page index when user changes page */
  onPageChange,
}) {
  const [page, setPage] = useState(1);
  const total = totalCount ?? rows.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    setPage((p) => Math.min(p, totalPages));
  }, [totalPages, rows]);

  const pageRows = useMemo(() => {
    if (onPageChange) return rows;
    const start = (page - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, page, pageSize, onPageChange]);

  const go = (next) => {
    const clamped = Math.max(1, Math.min(totalPages, next));
    setPage(clamped);
    onPageChange?.(clamped);
  };

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = total === 0 ? 0 : Math.min(page * pageSize, total);

  return (
    <section
      className="dash-card dash-text overflow-hidden rounded-2xl p-0"
      aria-labelledby="tx-table-heading"
    >
      <div className="relative overflow-hidden border-b border-dash bg-[var(--dash-surface-2)] px-5 py-4 sm:px-6">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-violet-400/65 via-cyan-400/45 to-transparent" />
        <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="tx-table-heading" className="text-lg font-semibold tracking-tight sm:text-xl">
            Transaction records
          </h2>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-dash bg-[var(--dash-surface)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider dash-text-subtle">
            On-chain
          </span>
        </div>
      </div>

      <div className="overflow-x-auto px-3 py-3 sm:px-5 sm:py-4">
        <table className="w-full min-w-[340px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-dash text-[11px] font-bold uppercase tracking-[0.18em] dash-text-subtle">
              <th className="px-3 py-2.5 pl-1 sm:pl-2">Date</th>
              <th className="px-3 py-2.5">Flow</th>
              <th className="px-3 py-2.5">Amount</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="hidden px-3 py-2.5 sm:table-cell">Tx hash</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--dash-border)]">
            {pageRows.map((row) => {
              const out = row.direction === "out";
              const DirIcon = out ? ArrowUpRight : ArrowDownLeft;
              return (
                <tr
                  key={row.id}
                  className="group transition-colors hover:bg-[color-mix(in_srgb,var(--dash-surface-2)_85%,var(--dash-surface))]"
                >
                  <td className="px-3 py-2.5 pl-1 align-middle text-xs font-medium sm:pl-2 sm:text-sm">
                    {row.date}
                  </td>
                  <td className="px-3 py-2.5 align-middle">
                    <span
                      className={`inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg border border-dash px-2 ${
                        out
                          ? "bg-rose-500/10 text-rose-500 dark:text-rose-400"
                          : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      }`}
                      title={out ? "Outbound" : "Inbound"}
                    >
                      <DirIcon className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
                      <span className="hidden text-[10px] font-semibold uppercase tracking-wide md:inline">
                        {out ? "Out" : "In"}
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-2.5 align-middle font-mono text-xs font-semibold tracking-tight sm:text-sm">
                    {row.amount}
                  </td>
                  <td className="px-3 py-2.5 align-middle">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyles(row.status)}`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="hidden max-w-[10rem] truncate px-3 py-2.5 align-middle font-mono text-[10px] dash-text-muted sm:table-cell sm:max-w-none sm:text-[11px]">
                    {row.txHash ?? "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-dash bg-[color-mix(in_srgb,var(--dash-surface-2)_70%,transparent)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-center text-[11px] dash-text-muted sm:text-left">
          Showing <span className="font-semibold dash-text">{from}</span>–
          <span className="font-semibold dash-text">{to}</span> of{" "}
          <span className="font-semibold dash-text">{total}</span>
        </p>
        <div className="flex items-center justify-center gap-2 sm:justify-end">
          <button
            type="button"
            onClick={() => go(page - 1)}
            disabled={page <= 1}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-dash bg-[var(--dash-surface-2)] text-[var(--dash-text)] transition enabled:hover:border-dash-strong enabled:hover:bg-[var(--dash-surface)] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.25} />
          </button>
          <span className="min-w-[5.5rem] text-center text-xs font-semibold tabular-nums dash-text-muted">
            Page {page} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => go(page + 1)}
            disabled={page >= totalPages}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-dash bg-[var(--dash-surface-2)] text-[var(--dash-text)] transition enabled:hover:border-dash-strong enabled:hover:bg-[var(--dash-surface)] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>
      </div>
    </section>
  );
}
