/**
 * Quick operations — ids and titles for dashboard cards and `/action/:id` pages (not under /dashboard).
 * Backend: replace with `GET /admin/actions` (id + label + path) or merge with RBAC.
 */
export const QUICK_ACTIONS = [
  { id: "check-balance", title: "Check Balance", toneIndex: 0 },
  { id: "update-wallet-status", title: "Update Wallet Status", toneIndex: 1 },
  { id: "update-fee-deduction", title: "Update Fee Deduction", toneIndex: 2 },
  { id: "admin-withdrawal", title: "Admin withdrawal", toneIndex: 3 },
  { id: "update-generated-wallet-status", title: "Update Generated Wallet Status", toneIndex: 4 },
];

/** Top-level action URL — not nested under `/dashboard` */
export const actionPath = (id) => `/action/${id}`;

export function getActionById(id) {
  return QUICK_ACTIONS.find((a) => a.id === id) ?? null;
}
