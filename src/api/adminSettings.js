import { http } from "./httpClient";

/**
 * Admin security settings — all paths are relative to `VITE_API_BASE_URL` (Bearer session).
 *
 * | Method | Path | Role |
 * |--------|------|------|
 * | POST | `/admin/settings/request-password-token` | Email/SMS a token when opening update-password flow |
 * | POST | `/admin/settings/request-pin-token` | Email/SMS a token when opening update-PIN flow |
 * | POST | `/admin/settings/verify-token` | Body `{ token, purpose: "password" \| "pin" }` |
 * | PUT | `/admin/settings/password` | Body `{ token, newPassword }` |
 * | PUT | `/admin/settings/pin` | Body `{ token, newPin }` (change existing PIN) |
 * | POST | `/admin/settings/create-pin` | Body `{ newPin }` — first-time PIN, session only |
 *
 * Return JSON errors as `{ "message": "Human-readable reason" }` (no raw codes in `message`).
 */
export const SETTINGS_VERIFY_TOKEN_PATH = "/admin/settings/verify-token";
export const SETTINGS_UPDATE_PASSWORD_PATH = "/admin/settings/password";
export const SETTINGS_UPDATE_PIN_PATH = "/admin/settings/pin";
/** First-time PIN for admins who have not set one yet (session-auth only; no email token). */
export const SETTINGS_CREATE_INITIAL_PIN_PATH = "/admin/settings/create-pin";
/** Backend emails/SMS a one-time token — call when the admin opens the update password flow. */
export const SETTINGS_REQUEST_PASSWORD_TOKEN_PATH = "/admin/settings/request-password-token";
/** Backend emails/SMS a one-time token — call when the admin opens the update PIN flow. */
export const SETTINGS_REQUEST_PIN_TOKEN_PATH = "/admin/settings/request-pin-token";

/**
 * Ask the server to send a verification token to the admin’s email (password change flow).
 * @returns {Promise<unknown>}
 */
export async function requestAdminPasswordTokenEmail() {
  const { data } = await http.post(SETTINGS_REQUEST_PASSWORD_TOKEN_PATH, {});
  return data;
}

/**
 * Ask the server to send a verification token to the admin’s email (PIN change flow).
 * @returns {Promise<unknown>}
 */
export async function requestAdminPinTokenEmail() {
  const { data } = await http.post(SETTINGS_REQUEST_PIN_TOKEN_PATH, {});
  return data;
}

/**
 * Step 1 — backend validates the emailed/SMS token before showing the “new password/PIN” step.
 *
 * @param {{ token: string, purpose: 'password' | 'pin' }} params
 * @returns {Promise<unknown>} Parsed JSON (e.g. `{ ok: true }` or `{ challengeId }`).
 */
export async function verifyAdminSettingsToken({ token, purpose }) {
  const { data } = await http.post(SETTINGS_VERIFY_TOKEN_PATH, {
    token: token.trim(),
    purpose,
  });
  return data;
}

/**
 * Step 2 — persist new password (backend may require same token or session from verify step).
 *
 * @param {{ token: string, newPassword: string }} params
 */
export async function submitAdminPasswordChange({ token, newPassword }) {
  const { data } = await http.put(SETTINGS_UPDATE_PASSWORD_PATH, {
    token: token.trim(),
    newPassword,
  });
  return data;
}

/**
 * Step 2 — persist new PIN.
 *
 * @param {{ token: string, newPin: string }} params
 */
export async function submitAdminPinChange({ token, newPin }) {
  const { data } = await http.put(SETTINGS_UPDATE_PIN_PATH, {
    token: token.trim(),
    newPin,
  });
  return data;
}

/**
 * Create PIN for the first time (no verification token; backend should require no existing PIN).
 *
 * Recommended JSON response: `{ "ok": true }` or `{ "pinConfigured": true }` after `GET /admin/me`
 * includes `pinConfigured: true`.
 *
 * @param {{ newPin: string }} params
 */
export async function createAdminInitialPin({ newPin }) {
  const { data } = await http.post(SETTINGS_CREATE_INITIAL_PIN_PATH, { newPin });
  return data;
}
