import { getAdminAuthHeaders, handleUnauthorizedStatus } from "@/utils/authHeaders";

/**
 * Admin-only Google Calendar OAuth integration client (Phase 3.5.42).
 *
 * Security rules:
 * - Strictly sends `getAdminAuthHeaders()` — never doctor tokens or unauthenticated calls.
 * - Never stores OAuth tokens, client secrets, or refresh tokens in frontend code or storage.
 * - Validates returned Google consent URLs strictly start with Google's official OAuth endpoint
 *   before redirecting the administrator's browser.
 * - Maps callback query parameters strictly through a known safe-message allowlist.
 */
const OAUTH_API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api/admin/google/oauth`;
const GOOGLE_AUTH_ENDPOINT_PREFIX = "https://accounts.google.com/o/oauth2/v2/auth?";

const CALLBACK_ERROR_MESSAGES = {
  ACCESS_DENIED:
    "Google Calendar authorization was cancelled or denied. Please try again using the clinic-owned Google account.",
  OAUTH_DENIED:
    "Google Calendar authorization was denied. Please try again.",
  EXPIRED_OAUTH_STATE:
    "Your authorization session expired before returning from Google. Please click Connect Google Calendar again.",
  REPLAYED_OAUTH_STATE:
    "That authorization link was already used or the backend restarted during consent. Please start the connection again.",
  INVALID_OAUTH_STATE:
    "Security verification failed for the Google OAuth callback. Please start the connection again from Admin Settings.",
  MISSING_AUTH_CODE:
    "Google did not return an authorization code. Please try connecting again.",
  MISSING_REFRESH_TOKEN:
    "Google did not grant offline access (refresh token). Please retry and approve all requested permissions.",
  GOOGLE_NOT_CONFIGURED:
    "Google OAuth credentials are not configured on the backend server yet.",
  TOKEN_EXCHANGE_FAILED:
    "Could not exchange the Google authorization code. Verify backend OAuth credentials and redirect URI.",
};

export function isValidGoogleAuthUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith(GOOGLE_AUTH_ENDPOINT_PREFIX) &&
    !trimmed.includes(" ") &&
    !trimmed.includes("\n") &&
    !trimmed.includes("\r")
  );
}

/**
 * Parses a backend UTC timestamp into a timezone-accurate localized display string
 * (P3543-MED-03). Legacy bare ISO strings without `Z` or `±HH:MM` are treated strictly
 * as UTC so browsers in IST/other timezones never misread UTC values as local time.
 */
export function formatConnectedAtTimestamp(value, timeZone, locale = "en-IN") {
  if (!value) return "-";
  const raw = String(value).trim();
  if (!raw) return "-";
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(raw);
  const normalized = hasZone ? raw : `${raw}Z`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return raw;
  }
  const options = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    ...(timeZone ? { timeZone } : {}),
  };
  return new Intl.DateTimeFormat(locale, options).format(parsed);
}

/**
 * Parses backend redirect query params on `/admin/settings` without reflecting
 * arbitrary untrusted text into the UI.
 */
export function parseGoogleCalendarCallbackParams(search) {
  if (!search || typeof search !== "string") {
    return null;
  }
  const params = new URLSearchParams(search);
  const status = params.get("googleCalendar");
  if (!status) {
    return null;
  }
  if (status === "connected") {
    return {
      type: "success",
      message: "Google Calendar connected successfully. New eligible consultations can now generate Google Meet links.",
    };
  }
  if (status === "error") {
    const rawReason = (params.get("reason") || "").trim().toUpperCase();
    return {
      type: "error",
      code: CALLBACK_ERROR_MESSAGES[rawReason] ? rawReason : "OAUTH_FAILED",
      message:
        CALLBACK_ERROR_MESSAGES[rawReason] ||
        "Google Calendar connection failed. Please verify backend configuration and try again.",
    };
  }
  return null;
}

/** Fetches safe clinic Google Calendar connection metadata (no tokens or secrets). */
export async function getGoogleCalendarStatus() {
  const response = await fetch(`${OAUTH_API_BASE}/status`, {
    headers: getAdminAuthHeaders(),
  });
  handleUnauthorizedStatus(response.status, "admin");
  if (response.status === 401 || response.status === 403) {
    const err = new Error("Admin authentication required to view Google Calendar status.");
    err.status = response.status;
    throw err;
  }
  if (!response.ok) {
    const err = new Error("Unable to load Google Calendar connection status.");
    err.status = response.status;
    throw err;
  }
  return response.json();
}

/** Requests a signed, single-use Google OAuth consent URL from the authenticated backend. */
export async function getGoogleCalendarAuthorizeUrl() {
  const response = await fetch(`${OAUTH_API_BASE}/authorize`, {
    headers: getAdminAuthHeaders(),
  });
  handleUnauthorizedStatus(response.status, "admin");
  if (response.status === 401 || response.status === 403) {
    const err = new Error("Admin authentication required to connect Google Calendar.");
    err.status = response.status;
    throw err;
  }
  if (!response.ok) {
    const err = new Error("Could not start Google Calendar authorization.");
    err.status = response.status;
    throw err;
  }
  const data = await response.json();
  if (!isValidGoogleAuthUrl(data?.authorizationUrl)) {
    throw new Error("Backend returned an invalid Google authorization URL.");
  }
  return data.authorizationUrl.trim();
}

/** Disconnects the clinic Google account (best-effort remote revoke + local token clear). */
export async function disconnectGoogleCalendar() {
  const response = await fetch(`${OAUTH_API_BASE}/disconnect`, {
    method: "POST",
    headers: getAdminAuthHeaders(),
  });
  handleUnauthorizedStatus(response.status, "admin");
  if (response.status === 401 || response.status === 403) {
    const err = new Error("Admin authentication required to disconnect Google Calendar.");
    err.status = response.status;
    throw err;
  }
  if (!response.ok) {
    const err = new Error("Failed to disconnect Google Calendar.");
    err.status = response.status;
    throw err;
  }
  return response.json();
}
