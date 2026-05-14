import { http } from "./httpClient";

/**
 * Admin authentication — wires Login / Register screens to your backend.
 *
 * ### Environment
 * - **`VITE_ADMIN_LOGIN_PATH`** — e.g. `/admin/auth/login` — POST JSON `{ adminUserName, adminPassword }` (match {@link Login} field names or rename payload below).
 * - **`VITE_ADMIN_REGISTER_PATH`** — e.g. `/admin/auth/register` — POST JSON aligned with `Register.jsx` payload.
 * When either variable is **unset**, this module runs in **demo mode**: resolves after a short delay with a fake token so routing/UI work without a server (see {@link loginAdmin} / {@link registerAdmin}).
 *
 * ### Expected backend responses (flexible)
 * Any JSON object accepted by {@link extractAccessToken} works — extend that helper if your gateway wraps JWT differently.
 *
 * ### Related
 * - Token persistence: `localStorage.token` (see `httpClient` interceptor).
 * - Global route guards: not implemented yet — wrap `/dashboard` + `/action/*` in `<Navigate>` when unauthenticated (planned in `App.jsx`).
 */

const LOGIN_PATH = typeof import.meta.env.VITE_ADMIN_LOGIN_PATH === "string" ? import.meta.env.VITE_ADMIN_LOGIN_PATH.trim() : "";
const REGISTER_PATH =
  typeof import.meta.env.VITE_ADMIN_REGISTER_PATH === "string" ? import.meta.env.VITE_ADMIN_REGISTER_PATH.trim() : "";

function demoDelay(ms = 450) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Pulls an access token from common REST shapes. Extend when your API settles on one schema.
 * @param {unknown} raw — Axios response body or envelope.
 * @returns {string | null}
 */
export function extractAccessToken(raw) {
  if (raw == null) return null;
  if (typeof raw === "string" && raw.trim()) return raw.trim();

  if (typeof raw === "object") {
    const o = /** @type {Record<string, unknown>} */ (raw);

    const direct =
      (typeof o.token === "string" && o.token) ||
      (typeof o.accessToken === "string" && o.accessToken) ||
      (typeof o.access_token === "string" && o.access_token);
    if (direct) return String(direct).trim();

    const data = o.data;
    if (data && typeof data === "object") {
      const d = /** @type {Record<string, unknown>} */ (data);
      const nested =
        (typeof d.token === "string" && d.token) ||
        (typeof d.accessToken === "string" && d.accessToken) ||
        (typeof d.access_token === "string" && d.access_token);
      if (nested) return String(nested).trim();
    }

    const auth = o.authResult ?? o.result;
    if (auth && typeof auth === "object") {
      const a = /** @type {Record<string, unknown>} */ (auth);
      const inner =
        (typeof a.token === "string" && a.token) || (typeof a.accessToken === "string" && a.accessToken);
      if (inner) return String(inner).trim();
    }
  }

  return null;
}

/**
 * @param {{ adminUserName: string; adminPassword: string }} payload — mirrors `Login.jsx` field names; rename here if the API differs.
 * @returns {Promise<{ raw: unknown; demo?: boolean }>}
 */
export async function loginAdmin(payload) {
  if (!LOGIN_PATH) {
    if (import.meta.env.DEV) {
      console.warn("[auth] VITE_ADMIN_LOGIN_PATH unset — using demo login (no HTTP).");
    }
    await demoDelay();
    const raw = { token: "dev-demo-token", message: "Set VITE_ADMIN_LOGIN_PATH for real authentication." };
    return { raw, demo: true };
  }

  const { data } = await http.post(LOGIN_PATH, payload);
  return { raw: data };
}

/**
 * @param {Record<string, unknown>} payload — same subset `Register.jsx` POSTs (confirm password stays client-side only).
 * @returns {Promise<{ raw: unknown; demo?: boolean }>}
 */
export async function registerAdmin(payload) {
  if (!REGISTER_PATH) {
    if (import.meta.env.DEV) {
      console.warn("[auth] VITE_ADMIN_REGISTER_PATH unset — using demo register (no HTTP).");
    }
    await demoDelay();
    const raw = { ok: true, message: "Set VITE_ADMIN_REGISTER_PATH for real sign-up." };
    return { raw, demo: true };
  }

  const { data } = await http.post(REGISTER_PATH, payload);
  return { raw: data };
}
