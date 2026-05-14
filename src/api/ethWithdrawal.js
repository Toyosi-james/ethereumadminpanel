import { http } from "./httpClient";

/** Override default POST URL — falls through to `/admin/withdrawals/native` when unset (`httpClient` applies `VITE_API_BASE_URL`). */
const NATIVE_ETH_PATH =
  import.meta.env.VITE_ETH_NATIVE_WITHDRAWAL_PATH ?? "/admin/withdrawals/native";

/**
 * POST native ETH withdrawal to custody backend (Bearer auth via {@link http}).
 * Expected JSON body matches server contract; adjust keys if your API differs.
 *
 * @param {{ customerId: string; withdrawalAddress: string; withdrawalAmount: string; adminPincode: string }} payload
 * @returns {Promise<unknown>} Parsed JSON response body
 */
export async function submitNativeEthWithdrawal(payload) {
  const { data } = await http.post(NATIVE_ETH_PATH, {
    customerId: payload.customerId.trim(),
    withdrawalAddress: payload.withdrawalAddress.trim(),
    withdrawalAmount: payload.withdrawalAmount.trim(),
    adminPincode: payload.adminPincode,
  });
  return data;
}

/**
 * Normalize axios / network errors for UI copy.
 * @param {unknown} error
 * @returns {string}
 */
export function getWithdrawalErrorMessage(error) {
  if (error == null) return "Something went wrong.";
  if (typeof error === "string") return error;
  if (typeof error !== "object") return "Request failed.";

  const status = error.response?.status;
  const body = error.response?.data;

  if (body != null && typeof body === "object") {
    if (typeof body.message === "string" && body.message) return body.message;
    if (typeof body.error === "string" && body.error) return body.error;
    const first = Array.isArray(body.errors) ? body.errors[0] : null;
    if (first && typeof first === "object" && typeof first.message === "string") {
      return first.message;
    }
    if (typeof body.detail === "string") return body.detail;
  }

  if (error.code === "ECONNABORTED") return "Request timed out. Try again.";
  if (error.message === "Network Error") return "Network error. Check your connection and API URL.";

  if (status === 401) return "Unauthorized. Sign in again or check your token.";
  if (status === 403) return "Forbidden. Your role may not allow this withdrawal.";
  if (status === 404) return "Withdrawal endpoint not found. Check VITE_ETH_NATIVE_WITHDRAWAL_PATH.";
  if (status === 422) return "Validation failed. Check the highlighted fields.";
  if (status >= 500) return "Server error. Try again later.";

  if (typeof error.message === "string" && error.message) return error.message;
  return "Request failed.";
}
