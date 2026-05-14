import { http } from "./httpClient";

/** Env override — default `/admin/withdrawals/erc20` (resolved against `VITE_API_BASE_URL`). */
const ERC20_PATH = import.meta.env.VITE_ERC20_WITHDRAWAL_PATH ?? "/admin/withdrawals/erc20";

/**
 * POST ERC-20 withdrawal to custody backend ({@link http} adds Bearer token when present).
 *
 * @param {{
 *   customerId: string;
 *   erc20NetworkId: string;
 *   withdrawalAddress: string;
 *   withdrawalAmount: string;
 *   adminPincode: string;
 * }} payload
 * @returns {Promise<unknown>}
 */
export async function submitErc20Withdrawal(payload) {
  const { data } = await http.post(ERC20_PATH, {
    customerId: payload.customerId.trim(),
    erc20NetworkId: payload.erc20NetworkId,
    withdrawalAddress: payload.withdrawalAddress.trim(),
    withdrawalAmount: payload.withdrawalAmount.trim(),
    adminPincode: payload.adminPincode,
  });
  return data;
}
