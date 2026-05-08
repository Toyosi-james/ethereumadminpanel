import { useEffect } from "react";

/** Auto-hide durations for the fixed settings toast (ms). */
export const SETTINGS_TOAST_DISMISS_MS = {
  info: 4800,
  success: 3400,
  error: 5200,
};

/**
 * Pull a message string from an Axios-style error or plain Error (backend should send `{ message }`).
 */
export function extractRawApiError(err) {
  const d = err?.response?.data;
  if (d && typeof d === "object") {
    if (typeof d.message === "string" && d.message.trim()) return d.message.trim();
    if (typeof d.error === "string" && d.error.trim()) return d.error.trim();
  }
  if (typeof err?.message === "string" && err.message.trim()) return err.message.trim();
  return "";
}

/**
 * Removes HTTP status noise so toasts show copy suitable for admins (no status codes).
 */
export function sanitizeNotificationText(raw) {
  let s = String(raw ?? "").trim();
  if (!s) return "";
  s = s.replace(/\s*Request failed with status code\s*\d+\s*\.?/gi, "").trim();
  s = s.replace(/\bstatus\s*(?:code)?\s*:?\s*\d{3}\b/gi, "").trim();
  s = s.replace(/\s*\[\s*\d{3}\s*\]\s*/g, " ").trim();
  s = s.replace(/\s*\(\s*\d{3}\s*\)\s*$/g, "").trim();
  s = s.replace(/\berrcode\s*:?\s*\d+/gi, "").trim();
  s = s.replace(/\berrno\s*:?\s*\d+/gi, "").trim();
  s = s.replace(/\bERR_[A-Z0-9_]+\b/g, "").trim();
  s = s.replace(/\s{2,}/g, " ");
  return s.trim();
}

/** Single line for error toasts — API body message preferred, never shows raw codes. */
export function userFacingErrorMessage(err) {
  const cleaned = sanitizeNotificationText(extractRawApiError(err));
  return cleaned || "Something went wrong. Please try again.";
}

/**
 * Clears the fixed settings toast after a few seconds (info / success / error).
 */
export function useSettingsToastAutoDismiss(toastOpen, setToastOpen, toastKey, variant) {
  useEffect(() => {
    if (!toastOpen) return;
    const ms = SETTINGS_TOAST_DISMISS_MS[variant] ?? 4200;
    const id = window.setTimeout(() => setToastOpen(false), ms);
    return () => window.clearTimeout(id);
  }, [toastOpen, toastKey, variant, setToastOpen]);
}
