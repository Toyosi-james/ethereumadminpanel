import { http } from "./httpClient";

/**
 * Forgot-password flows — uses shared {@link http} (Bearer header when `localStorage.token` exists).
 *
 * - `VITE_FORGOT_PASSWORD_PATH` — POST `{ email }`; respond 200/204 without confirming the inbox exists.
 * - `VITE_RESET_PASSWORD_PATH` — POST `{ token, newPassword }` for `/forgot/reset?token=…`.
 * When paths are unset, functions resolve after a short delay so UI stays testable offline.
 */
const FORGOT_PASSWORD_REQUEST_PATH = import.meta.env.VITE_FORGOT_PASSWORD_PATH ?? "";
const RESET_PASSWORD_PATH = import.meta.env.VITE_RESET_PASSWORD_PATH ?? "";

/**
 * Ask the server to email a reset link. Without `VITE_FORGOT_PASSWORD_PATH`, resolves after a short delay (UI demo).
 * Backend: returns 200/204; avoid leaking whether the email exists.
 */
export async function requestPasswordResetEmail(email) {
  const trimmed = String(email ?? "").trim();
  if (!trimmed) {
    const err = new Error("Email is required");
    err.code = "VALIDATION";
    throw err;
  }
  if (!FORGOT_PASSWORD_REQUEST_PATH) {
    await new Promise((r) => setTimeout(r, 650));
    return { ok: true };
  }
  await http.post(FORGOT_PASSWORD_REQUEST_PATH, { email: trimmed });
  return { ok: true };
}

/**
 * Complete reset using token from the email link (`/forgot/reset?token=…`).
 */
export async function submitPasswordReset({ token, newPassword }) {
  const t = String(token ?? "").trim();
  const p = String(newPassword ?? "");
  if (!t) {
    const err = new Error("Reset link is invalid or expired.");
    err.code = "VALIDATION";
    throw err;
  }
  if (!RESET_PASSWORD_PATH) {
    await new Promise((r) => setTimeout(r, 650));
    return { ok: true };
  }
  await http.post(RESET_PASSWORD_PATH, { token: t, newPassword: p });
  return { ok: true };
}
