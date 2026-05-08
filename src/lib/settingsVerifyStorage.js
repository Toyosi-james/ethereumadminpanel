/** Session-only tokens after successful verify (same browser tab/session). */
export const STORAGE_VERIFIED_PASSWORD_TOKEN = "adminSettings:verifiedToken:password";
export const STORAGE_VERIFIED_PIN_TOKEN = "adminSettings:verifiedToken:pin";

/**
 * Set to `"1"` after POST /admin/settings/create-pin succeeds so Settings can show the disabled card
 * until GET /admin/me returns `pinConfigured: true`. Cleared when profile confirms PIN.
 */
export const STORAGE_PIN_CONFIGURED_CLIENT = "adminSettings:pinConfiguredClient";
