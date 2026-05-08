import { http } from "./httpClient";

const FEE_DEDUCTION_UPDATE_PATH =
  import.meta.env.VITE_FEE_DEDUCTION_UPDATE_PATH ?? "/admin/fee-deduction";

const MOCK_DELAY_MS = 650;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isFeeDeductionUpdateMockMode() {
  if (import.meta.env.PROD) return false;
  const flag = import.meta.env.VITE_FEE_DEDUCTION_USE_MOCK;
  if (flag === "false") return false;
  if (flag === "true") return true;
  return true;
}

/**
 * POST fee deduction update.
 * Default path: `/admin/fee-deduction` — override with `VITE_FEE_DEDUCTION_UPDATE_PATH`.
 *
 * Request JSON body:
 * `{ tokenType: "ETH" | "ERC20", amount: string, walletAddress: string }`
 *
 * @param {{ tokenType: string; amount: string; walletAddress: string }} payload
 * @returns {Promise<unknown>}
 */
export async function fetchUpdateFeeDeduction(payload) {
  if (isFeeDeductionUpdateMockMode()) {
    await delay(MOCK_DELAY_MS);
    return {
      success: true,
      tokenType: payload.tokenType,
      amount: payload.amount.trim(),
      walletAddress: payload.walletAddress.trim(),
    };
  }

  const { data } = await http.post(FEE_DEDUCTION_UPDATE_PATH, {
    tokenType: payload.tokenType,
    amount: payload.amount.trim(),
    walletAddress: payload.walletAddress.trim(),
  });
  return data;
}

/**
 * @param {unknown} data
 * @returns {{ ok: true; tokenType?: string; amount?: string; walletAddress?: string } | null}
 */
export function normalizeFeeDeductionUpdateResponse(data) {
  if (data == null) return { ok: true };

  let root = /** @type {Record<string, unknown>} */ (data);
  if (root.data != null && typeof root.data === "object" && !Array.isArray(root.data)) {
    root = /** @type {Record<string, unknown>} */ (root.data);
  }

  if (root.success === false || root.error != null) return null;

  const pick = (keys) => {
    for (const k of keys) {
      const v = root[k];
      if (v != null && String(v).trim() !== "") return String(v).trim();
    }
    return undefined;
  };

  const tokenType = pick(["tokenType", "token_type", "token"]);
  const amount = pick(["amount", "value", "feeAmount", "fee_amount"]);
  const walletAddress = pick(["walletAddress", "wallet_address", "address"]);

  return {
    ok: true,
    ...(tokenType ? { tokenType } : {}),
    ...(amount ? { amount } : {}),
    ...(walletAddress ? { walletAddress } : {}),
  };
}

/** @param {unknown} error */
export function getFeeDeductionUpdateErrorMessage(error) {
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
  if (status === 403) return "Forbidden. Your role may not allow this update.";
  if (status === 404) return "Endpoint not found. Check VITE_FEE_DEDUCTION_UPDATE_PATH.";
  if (status === 422) return "Validation failed. Check token type, amount, and wallet address.";
  if (status >= 500) return "Server error. Try again later.";

  if (typeof error.message === "string" && error.message) return error.message;
  return "Request failed.";
}
