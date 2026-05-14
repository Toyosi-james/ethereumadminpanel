import { http } from "./httpClient";

/**
 * Authenticated operator profile for dashboard chrome (`DashboardHome`, `SettingsPage`, `AdminProfilePage`).
 *
 * ### Contract
 * - **`GET {@link ADMIN_ME_PATH}`** with Bearer auth (`httpClient`).
 * - Normalize via {@link fetchAdminProfile}; UI falls back to {@link HARDCODED_ADMIN_PROFILE} when offline.
 *
 * Extend {@link AdminProfile} when backend adds fields (roles, KYC flags, etc.).
 */
export const ADMIN_ME_PATH = "/admin/me";

/**
 * @typedef {Object} AdminProfile
 * @property {string} administratorId
 * @property {string} firstName
 * @property {string} lastName
 * @property {string} email
 * @property {string} username
 * @property {string} gender
 * @property {boolean} isActive
 * @property {boolean} [pinConfigured] — true when the admin has already created a security PIN (hides “Create pin”).
 */

/** Offline / pre-backend demo record — replace when {@link fetchAdminProfile} succeeds. */
export const HARDCODED_ADMIN_PROFILE = /** @type {AdminProfile} */ ({
  administratorId: "adm_8f4e2b9c-1d7a-4e63-a891-0c3fdb42e7a1",
  firstName: "Jordan",
  lastName: "Mercier",
  email: "jordan.mercier@ethereum.admin",
  username: "jmercier_ops",
  gender: "Female",
  isActive: true,
  /** Flip to `true` to preview the disabled “Create pin” card before the backend sends this field. */
  pinConfigured: false,
});

/** Coerces API gender to `Male` or `Female`; unknown values become empty (UI shows —). */
export function normalizeGender(raw) {
  const s = String(raw ?? "")
    .trim()
    .toLowerCase();
  if (["male", "m", "man"].includes(s)) return "Male";
  if (["female", "f", "woman"].includes(s)) return "Female";
  return "";
}

/**
 * Normalizes typical REST shapes: `{ data: {...} }`, `{ admin: {...} }`, snake_case fields.
 * @param {unknown} raw
 * @returns {AdminProfile | null}
 */
export function normalizeAdminProfile(raw) {
  if (!raw || typeof raw !== "object") return null;
  const root = /** @type {Record<string, unknown>} */ (raw);
  const r =
    (root.data && typeof root.data === "object" ? root.data : null) ||
    (root.admin && typeof root.admin === "object" ? root.admin : null) ||
    root;

  if (!r || typeof r !== "object") return null;
  const o = /** @type {Record<string, unknown>} */ (r);

  const bool = (v) => v === true || v === "true" || v === 1 || v === "1";

  return {
    administratorId: String(
      o.administratorId ?? o.administrator_id ?? o.adminId ?? o.admin_id ?? o.id ?? ""
    ),
    firstName: String(o.firstName ?? o.first_name ?? ""),
    lastName: String(o.lastName ?? o.last_name ?? ""),
    email: String(o.email ?? ""),
    username: String(o.username ?? o.userName ?? o.admin_user_name ?? ""),
    gender: normalizeGender(o.gender ?? o.sex ?? ""),
    isActive: bool(o.isActive ?? o.is_active ?? true),
    pinConfigured: bool(
      o.pinConfigured ?? o.pin_configured ?? o.hasPin ?? o.has_pin ?? o.pinSet ?? o.pin_set ?? false
    ),
  };
}

/**
 * @returns {Promise<AdminProfile>}
 */
export async function fetchAdminProfile() {
  const { data } = await http.get(ADMIN_ME_PATH);
  const profile = normalizeAdminProfile(data);
  if (!profile) {
    throw new Error("Invalid profile payload");
  }
  return profile;
}
