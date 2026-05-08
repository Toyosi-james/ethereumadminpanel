import { http } from "./httpClient";

/**
 * Admin notification feed — paths relative to `VITE_API_BASE_URL` (Bearer session).
 *
 * | Method | Path | Body | Role |
 * |--------|------|------|------|
 * | GET | `/admin/notifications` | — | List items (optional `?category=` filter server-side) |
 * | POST | `/admin/notifications/read` | `{ "notificationIds": string[] }` or `{ "markAll": true }` | Mark read |
 *
 * **GET response** (any of these shapes is normalized):
 * - `{ "notifications": NotificationRaw[] }`
 * - `{ "items": NotificationRaw[] }`
 * - `{ "data": NotificationRaw[] }`
 * - `NotificationRaw[]` (top-level array)
 *
 * **NotificationRaw** (snake_case accepted):
 * - `id` / `notificationId`
 * - `category` / `channel` / `type` — `security` \| `treasury` \| `network` \| `system`
 * - `kind` / `event` / `notificationType` — `pin_update` \| `password_update` \| `transaction` \| `login`
 * - `variant` / `severity` / `level` — `success` \| `info` \| `warning` \| `critical` (aliases: `error`→critical, `warn`→warning)
 * - `title` / `subject` / `headline`
 * - `detail` / `body` / `message` / `description`
 * - `time` / `timeLabel` / `relativeTime` — or `createdAt` ISO8601 (formatted client-side)
 * - `read` / `isRead` / `is_read`
 * - `ref` / `txHash` / `transactionHash` (optional short hash string)
 */

export const ADMIN_NOTIFICATIONS_PATH = "/admin/notifications";
export const ADMIN_NOTIFICATIONS_MARK_READ_PATH = "/admin/notifications/read";

/** @typedef {'success' | 'info' | 'warning' | 'critical'} NotificationVariant */
/** @typedef {'security' | 'treasury' | 'network' | 'system'} NotificationCategory */

/**
 * @typedef {Object} AdminNotification
 * @property {string} id
 * @property {NotificationCategory} category
 * @property {NotificationVariant} variant
 * @property {string} title
 * @property {string} detail
 * @property {string} time
 * @property {string} [createdAt]
 * @property {boolean} read
 * @property {'updates' | 'transactions' | 'logins' | 'other'} channel
 * @property {'pin_update' | 'password_update' | 'transaction' | 'login' | 'other'} kind
 * @property {string} [device]
 * @property {string} [ipAddress]
 * @property {string} [location]
 * @property {string} [asset]
 * @property {string} [amount]
 * @property {string} [status]
 * @property {string} [ref]
 */

const VARIANT_ALIASES = {
  error: "critical",
  danger: "critical",
  warn: "warning",
  notice: "info",
};

const CATEGORY_ALIASES = {
  security: "security",
  auth: "security",
  treasury: "treasury",
  wallet: "treasury",
  finance: "treasury",
  network: "network",
  chain: "network",
  rpc: "network",
  system: "system",
  ops: "system",
  operational: "system",
  general: "system",
};

/** Offline / API-failure fallback — same shape as {@link AdminNotification}. */
export const HARDCODED_NOTIFICATIONS = /** @type {AdminNotification[]} */ ([
  {
    id: "demo-1",
    category: "treasury",
    variant: "success",
    channel: "transactions",
    kind: "transaction",
    title: "ETH withdrawal settled",
    detail: "Treasury transfer completed from hot wallet to vault without policy violations.",
    createdAt: "2026-05-05T09:58:00.000Z",
    time: "2 min ago",
    read: false,
    asset: "ETH",
    amount: "12.40",
    status: "confirmed",
    ref: "0xf4a9…21e8",
  },
  {
    id: "demo-2",
    category: "security",
    variant: "warning",
    channel: "logins",
    kind: "login",
    title: "New admin login detected",
    detail: "A fresh session signed in and is awaiting your trust review.",
    createdAt: "2026-05-05T09:42:00.000Z",
    time: "18 min ago",
    read: false,
    device: "Windows 11 · Chrome 136",
    ipAddress: "203.0.113.24",
    location: "Lagos, NG",
  },
  {
    id: "demo-3",
    category: "security",
    variant: "success",
    channel: "updates",
    kind: "pin_update",
    title: "PIN updated successfully",
    detail: "Your admin PIN was changed and is now active for approval-sensitive actions.",
    createdAt: "2026-05-05T09:28:00.000Z",
    time: "32 min ago",
    read: true,
    device: "Windows 11 · Chrome 136",
    ipAddress: "198.51.100.11",
  },
  {
    id: "demo-4",
    category: "security",
    variant: "success",
    channel: "updates",
    kind: "password_update",
    title: "Password changed",
    detail: "Your console password was rotated and previous session tokens were revoked.",
    createdAt: "2026-05-05T09:00:00.000Z",
    time: "1 hr ago",
    read: true,
    device: "macOS · Safari",
    ipAddress: "192.0.2.17",
  },
  {
    id: "demo-5",
    category: "treasury",
    variant: "info",
    channel: "transactions",
    kind: "transaction",
    title: "USDT payout broadcast",
    detail: "Transaction submitted to Ethereum and waiting for additional confirmations.",
    createdAt: "2026-05-05T07:00:00.000Z",
    time: "3 hr ago",
    read: true,
    asset: "USDT",
    amount: "3,200",
    status: "pending",
    ref: "0x1a2b…9fff",
  },
  {
    id: "demo-6",
    category: "security",
    variant: "critical",
    channel: "logins",
    kind: "login",
    title: "Login challenge failed",
    detail: "A sign-in attempt failed PIN confirmation three times and was blocked.",
    createdAt: "2026-05-05T05:00:00.000Z",
    time: "5 hr ago",
    read: true,
    device: "Android · Chrome",
    ipAddress: "203.0.113.98",
    location: "Unknown",
  },
  {
    id: "demo-7",
    category: "treasury",
    variant: "info",
    channel: "transactions",
    kind: "transaction",
    title: "Gas fee deduction recorded",
    detail: "Network fee entry posted for the recent ETH transfer batch.",
    createdAt: "2026-05-04T17:25:00.000Z",
    time: "Yesterday",
    read: true,
    asset: "ETH",
    amount: "0.021",
    status: "recorded",
  },
  {
    id: "demo-8",
    category: "security",
    variant: "warning",
    channel: "updates",
    kind: "password_update",
    title: "Password update required soon",
    detail: "Your password age policy enters warning window in 3 days.",
    createdAt: "2026-05-04T14:10:00.000Z",
    time: "Yesterday",
    read: false,
  },
]);

const KIND_ALIASES = {
  pin_update: "pin_update",
  pinchange: "pin_update",
  update_pin: "pin_update",
  password_update: "password_update",
  passwordchange: "password_update",
  update_password: "password_update",
  transaction: "transaction",
  transfer: "transaction",
  withdrawal: "transaction",
  login: "login",
  sign_in: "login",
  signin: "login",
};

function bool(v) {
  return v === true || v === "true" || v === 1 || v === "1";
}

/** @param {unknown} v */
function normalizeVariant(v) {
  const key = String(v ?? "info")
    .trim()
    .toLowerCase();
  if (VARIANT_ALIASES[key]) return /** @type {NotificationVariant} */ (VARIANT_ALIASES[key]);
  if (["success", "info", "warning", "critical"].includes(key)) return /** @type {NotificationVariant} */ (key);
  return "info";
}

/** @param {unknown} c */
function normalizeCategory(c) {
  const key = String(c ?? "system")
    .trim()
    .toLowerCase();
  return /** @type {NotificationCategory} */ (CATEGORY_ALIASES[key] ?? "system");
}

/** @param {unknown} k */
function normalizeKind(k) {
  const key = String(k ?? "other")
    .trim()
    .toLowerCase();
  return /** @type {'pin_update' | 'password_update' | 'transaction' | 'login' | 'other'} */ (
    KIND_ALIASES[key] ?? "other"
  );
}

/**
 * @param {string | number | undefined} iso
 * @returns {string}
 */
function formatCreatedLabel(iso) {
  if (iso == null || iso === "") return "";
  const t = Date.parse(String(iso));
  if (Number.isNaN(t)) return String(iso);
  const diffSec = Math.round((Date.now() - t) / 1000);
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  if (Math.abs(diffSec) < 60) return rtf.format(-diffSec, "second");
  const diffMin = Math.round(diffSec / 60);
  if (Math.abs(diffMin) < 60) return rtf.format(-diffMin, "minute");
  const diffHr = Math.round(diffMin / 60);
  if (Math.abs(diffHr) < 48) return rtf.format(-diffHr, "hour");
  const diffDay = Math.round(diffHr / 24);
  if (Math.abs(diffDay) < 14) return rtf.format(-diffDay, "day");
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(t);
}

/**
 * @param {unknown} raw
 * @returns {AdminNotification | null}
 */
export function normalizeAdminNotification(raw) {
  if (!raw || typeof raw !== "object") return null;
  const o = /** @type {Record<string, unknown>} */ (raw);

  const id = String(o.id ?? o.notificationId ?? o.notification_id ?? "");
  if (!id) return null;

  const createdAt = o.createdAt ?? o.created_at ?? o.timestamp ?? o.sentAt ?? o.sent_at;
  const timeExplicit =
    o.time ?? o.timeLabel ?? o.time_label ?? o.relativeTime ?? o.relative_time ?? "";
  const time =
    typeof timeExplicit === "string" && timeExplicit.trim() !== ""
      ? timeExplicit.trim()
      : typeof createdAt === "string" || typeof createdAt === "number"
        ? formatCreatedLabel(/** @type {string} */ (createdAt))
        : "";

  const refRaw = o.ref ?? o.txHash ?? o.tx_hash ?? o.transactionHash ?? o.transaction_hash ?? "";
  const ref = typeof refRaw === "string" && refRaw.trim() !== "" ? refRaw.trim() : undefined;
  const kind = normalizeKind(o.kind ?? o.event ?? o.notificationType ?? o.notification_type ?? o.type);
  const channel =
    kind === "pin_update" || kind === "password_update"
      ? "updates"
      : kind === "transaction"
        ? "transactions"
        : kind === "login"
          ? "logins"
          : "other";

  return {
    id,
    category: normalizeCategory(o.category ?? o.channel ?? o.type ?? o.kind),
    variant: normalizeVariant(o.variant ?? o.severity ?? o.level ?? o.priority),
    channel,
    kind,
    title: String(o.title ?? o.subject ?? o.headline ?? "Notification"),
    detail: String(o.detail ?? o.body ?? o.message ?? o.description ?? ""),
    time,
    createdAt: typeof createdAt === "string" ? createdAt : undefined,
    read: bool(o.read ?? o.isRead ?? o.is_read ?? false),
    device: String(o.device ?? o.deviceName ?? o.device_name ?? "").trim() || undefined,
    ipAddress: String(o.ipAddress ?? o.ip ?? o.ip_address ?? "").trim() || undefined,
    location: String(o.location ?? o.geo ?? o.country ?? "").trim() || undefined,
    asset: String(o.asset ?? o.token ?? o.symbol ?? "").trim() || undefined,
    amount: String(o.amount ?? o.value ?? "").trim() || undefined,
    status: String(o.status ?? o.state ?? "").trim() || undefined,
    ...(ref ? { ref } : {}),
  };
}

/**
 * @param {unknown} raw
 * @returns {AdminNotification[]}
 */
export function normalizeAdminNotificationsPayload(raw) {
  if (Array.isArray(raw)) {
    return raw.map(normalizeAdminNotification).filter(Boolean);
  }
  if (!raw || typeof raw !== "object") return [];
  const root = /** @type {Record<string, unknown>} */ (raw);
  let inner = root.notifications ?? root.items ?? root.data;
  if (!inner && root.result && typeof root.result === "object") {
    const res = /** @type {Record<string, unknown>} */ (root.result);
    inner = res.items ?? res.notifications ?? res.data;
  }
  if (Array.isArray(inner)) {
    return inner.map(normalizeAdminNotification).filter(Boolean);
  }
  return [];
}

/**
 * @returns {Promise<AdminNotification[]>}
 */
export async function fetchAdminNotifications() {
  const { data } = await http.get(ADMIN_NOTIFICATIONS_PATH);
  const list = normalizeAdminNotificationsPayload(data);
  return list;
}

/**
 * @param {{ ids?: string[], all?: boolean }} params
 * @returns {Promise<unknown>}
 */
export async function markAdminNotificationsRead({ ids, all } = {}) {
  const body =
    all === true
      ? { markAll: true }
      : { notificationIds: Array.isArray(ids) ? ids : [], markAll: false };
  const { data } = await http.post(ADMIN_NOTIFICATIONS_MARK_READ_PATH, body);
  return data;
}
