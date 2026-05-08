import { http } from "./httpClient";

const GENERATED_WALLET_STATUS_UPDATE_PATH =
  import.meta.env.VITE_GENERATED_WALLET_STATUS_UPDATE_PATH ?? "/admin/wallets/generated/status";

const MOCK_DELAY_MS = 650;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Whether to skip HTTP and return a canned success payload in development.
 * Production: always calls the API.
 */
export function isGeneratedWalletStatusUpdateMockMode() {
  if (import.meta.env.PROD) return false;
  const flag = import.meta.env.VITE_GENERATED_WALLET_STATUS_USE_MOCK;
  if (flag === "false") return false;
  if (flag === "true") return true;
  return true;
}

/**
 * POST generated wallet status update.
 * Default path: `/admin/wallets/generated/status` — override with `VITE_GENERATED_WALLET_STATUS_UPDATE_PATH`.
 *
 * Request JSON body (same shape as custody wallet status):
 * `{ walletId: string, isActive: boolean, isLocked: boolean }`
 *
 * @param {{ walletId: string; isActive: boolean; isLocked: boolean }} payload
 * @returns {Promise<unknown>}
 */
export async function fetchUpdateGeneratedWalletStatus(payload) {
  if (isGeneratedWalletStatusUpdateMockMode()) {
    await delay(MOCK_DELAY_MS);
    return {
      success: true,
      walletId: payload.walletId.trim(),
      isActive: payload.isActive,
      isLocked: payload.isLocked,
    };
  }

  const { data } = await http.post(GENERATED_WALLET_STATUS_UPDATE_PATH, {
    walletId: payload.walletId.trim(),
    isActive: payload.isActive,
    isLocked: payload.isLocked,
  });
  return data;
}

/**
 * @param {unknown} data
 * @returns {{ ok: true; walletId?: string; isActive?: boolean; isLocked?: boolean } | null}
 */
export function normalizeGeneratedWalletStatusUpdateResponse(data) {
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

  const walletId = pick(["walletId", "wallet_id", "generatedWalletId", "generated_wallet_id", "id"]);
  const isActive = typeof root.isActive === "boolean" ? root.isActive : typeof root.is_active === "boolean" ? root.is_active : undefined;
  const isLocked = typeof root.isLocked === "boolean" ? root.isLocked : typeof root.is_locked === "boolean" ? root.is_locked : undefined;

  return {
    ok: true,
    ...(walletId ? { walletId } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
    ...(isLocked !== undefined ? { isLocked } : {}),
  };
}

/** @param {unknown} error */
export function getGeneratedWalletStatusUpdateErrorMessage(error) {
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
  if (status === 404) return "Endpoint not found. Check VITE_GENERATED_WALLET_STATUS_UPDATE_PATH.";
  if (status === 422) return "Validation failed. Check generated wallet ID and status values.";
  if (status >= 500) return "Server error. Try again later.";

  if (typeof error.message === "string" && error.message) return error.message;
  return "Request failed.";
}
