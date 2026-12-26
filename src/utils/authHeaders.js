/**
 * Role-scoped Bearer authentication header helpers for Admin and Doctor portals.
 *
 * Security rules:
 * - Strictly separates `localStorage["adminToken"]` from `localStorage["doctor"].token`
 *   so an admin token and a doctor token can NEVER be confused or accidentally swapped.
 * - Checks token expiry client-side strictly for UX hygiene (clearing stale tokens before
 *   sending dead headers). The Spring Boot backend ALWAYS performs authoritative HMAC
 *   signature and expiry verification; `localStorage` is never treated as authorization.
 * - Never logs raw tokens or Authorization headers.
 */

const ADMIN_TOKEN_KEY = "adminToken";
const ADMIN_FLAG_KEY = "adminLoggedIn";
const DOCTOR_STORAGE_KEY = "doctor";

/**
 * Safely decodes the base64url payload of a backend custom HMAC token purely to detect
 * expiration on the client before sending requests.
 * Supports both:
 * - `v2|<iss>|<aud>|<jti>|<subject>|<role>|<expiresAt>` (Phase 2.6B)
 * - `v1|<subject>|<role>|<expiresAt>` (legacy rollout compatibility)
 *
 * @param {string} token
 * @returns {{ version: string, subject: string, role: string, expiresAt: number, issuer?: string, audience?: string, jti?: string } | null}
 */
export function parseTokenPayload(token) {
  if (typeof token !== "string" || !token.includes(".")) {
    return null;
  }
  try {
    const encoded = token.split(".")[0];
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const decoded = atob(padded);
    const parts = decoded.split("|");
    if (parts.length === 7 && parts[0] === "v2") {
      const expiresAt = Number(parts[6]);
      if (!Number.isFinite(expiresAt)) {
        return null;
      }
      return {
        version: parts[0],
        issuer: parts[1],
        audience: parts[2],
        jti: parts[3],
        subject: parts[4],
        role: parts[5],
        expiresAt,
      };
    }
    if (parts.length === 4 && parts[0] === "v1") {
      const expiresAt = Number(parts[3]);
      if (!Number.isFinite(expiresAt)) {
        return null;
      }
      return { version: parts[0], subject: parts[1], role: parts[2], expiresAt };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Returns `true` when a token is missing, malformed, or past its expiration timestamp.
 *
 * @param {string | null | undefined} token
 * @param {number} [nowEpochSeconds]
 * @returns {boolean}
 */
export function isTokenExpired(token, nowEpochSeconds = Math.floor(Date.now() / 1000)) {
  if (typeof token !== "string" || !token.trim()) {
    return true;
  }
  const payload = parseTokenPayload(token.trim());
  if (!payload) {
    // Allow opaque non-v1 test tokens only if callers explicitly want backend validation;
    // reject clearly invalid tokens with no dot separator.
    return !token.includes(".");
  }
  return nowEpochSeconds > payload.expiresAt;
}

/** Clears stale admin credentials without affecting a doctor session. */
export function clearAdminAuth() {
  try {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_FLAG_KEY);
  } catch {
    // Ignore storage access errors in restricted environments.
  }
}

/** Clears stale doctor credentials without affecting an admin session. */
export function clearDoctorAuth() {
  try {
    localStorage.removeItem(DOCTOR_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted environments.
  }
}

/**
 * Returns `{ Authorization: "Bearer <adminToken>" }` ONLY from `localStorage["adminToken"]`.
 * Never falls back to `doctor.token`. Clears expired admin tokens automatically.
 */
export function getAdminAuthHeaders() {
  try {
    const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!adminToken || !adminToken.trim()) {
      return {};
    }
    if (isTokenExpired(adminToken)) {
      clearAdminAuth();
      return {};
    }
    const payload = parseTokenPayload(adminToken);
    if (payload && payload.role !== "ADMIN") {
      return {};
    }
    return { Authorization: `Bearer ${adminToken.trim()}` };
  } catch {
    return {};
  }
}

/**
 * Returns `{ Authorization: "Bearer <doctorToken>" }` ONLY from `localStorage["doctor"].token`.
 * Never falls back to `adminToken`. Clears expired doctor sessions automatically.
 */
export function getDoctorAuthHeaders() {
  try {
    const rawDoctor = localStorage.getItem(DOCTOR_STORAGE_KEY);
    if (!rawDoctor) {
      return {};
    }
    const doctor = JSON.parse(rawDoctor);
    const token = doctor?.token;
    if (!token || typeof token !== "string" || !token.trim()) {
      return {};
    }
    if (isTokenExpired(token)) {
      clearDoctorAuth();
      return {};
    }
    const payload = parseTokenPayload(token);
    if (payload && payload.role !== "DOCTOR" && payload.role !== "ADMIN") {
      return {};
    }
    return { Authorization: `Bearer ${token.trim()}` };
  } catch {
    return {};
  }
}

/**
 * Returns role-scoped auth headers.
 * - `"admin"`: strictly admin token only
 * - `"doctor"`: strictly doctor token only
 * - `"any"` (default): prefers admin token, then doctor token (for shared doctor/admin endpoints)
 *
 * @param {"admin" | "doctor" | "any"} [scope="any"]
 * @returns {Record<string, string>}
 */
export function getAuthHeaders(scope = "any") {
  if (scope === "admin") {
    return getAdminAuthHeaders();
  }
  if (scope === "doctor") {
    return getDoctorAuthHeaders();
  }
  const adminHeaders = getAdminAuthHeaders();
  if (adminHeaders.Authorization) {
    return adminHeaders;
  }
  return getDoctorAuthHeaders();
}

/**
 * Returns `true` only when `localStorage["adminToken"]` contains a non-empty, unexpired
 * `ADMIN` token. Clears stale or invalid admin session state automatically.
 *
 * Security note: UX route guard only — Spring Boot always verifies the HMAC signature,
 * expiry, and current database role/active state on every API request.
 *
 * @param {number} [nowEpochSeconds]
 * @returns {boolean}
 */
export function hasValidAdminSession(nowEpochSeconds = Math.floor(Date.now() / 1000)) {
  try {
    const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!adminToken || !adminToken.trim()) {
      clearAdminAuth();
      return false;
    }
    const trimmed = adminToken.trim();
    if (isTokenExpired(trimmed, nowEpochSeconds)) {
      clearAdminAuth();
      return false;
    }
    const payload = parseTokenPayload(trimmed);
    if (!payload || payload.role !== "ADMIN") {
      clearAdminAuth();
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns `true` only when `localStorage["doctor"]` holds a valid session object for an
 * ordinary `DOCTOR` or the designated admin doctor (`ADMIN`) with a non-empty, unexpired
 * matching token. Clears stale or malformed doctor session state automatically.
 *
 * @param {number} [nowEpochSeconds]
 * @returns {boolean}
 */
export function hasValidDoctorSession(nowEpochSeconds = Math.floor(Date.now() / 1000)) {
  try {
    const rawDoctor = localStorage.getItem(DOCTOR_STORAGE_KEY);
    if (!rawDoctor) {
      return false;
    }
    const doctor = JSON.parse(rawDoctor);
    const token = typeof doctor?.token === "string" ? doctor.token.trim() : "";
    const role = typeof doctor?.role === "string" ? doctor.role.trim().toUpperCase() : "";
    if (!token || (role !== "DOCTOR" && role !== "ADMIN")) {
      clearDoctorAuth();
      return false;
    }
    if (isTokenExpired(token, nowEpochSeconds)) {
      clearDoctorAuth();
      return false;
    }
    const payload = parseTokenPayload(token);
    if (!payload || (payload.role !== "DOCTOR" && payload.role !== "ADMIN")) {
      clearDoctorAuth();
      return false;
    }
    return true;
  } catch {
    clearDoctorAuth();
    return false;
  }
}

/**
 * Validates that a `POST /api/doctor/login` response belongs to the active designated
 * admin doctor (`role === "ADMIN"`, `isAdmin === true`, numeric doctor-ID `ADMIN` token).
 * Rejects ordinary doctors (`role === "DOCTOR"`), legacy `admin:<stamp>` subjects, and
 * malformed/expired tokens strictly.
 *
 * @param {Object | null | undefined} data
 * @param {number} [nowEpochSeconds]
 * @returns {boolean}
 */
export function isDesignatedAdminDoctorResponse(
  data,
  nowEpochSeconds = Math.floor(Date.now() / 1000),
) {
  if (!data || typeof data !== "object") {
    return false;
  }
  if (data.role !== "ADMIN" || data.isAdmin !== true) {
    return false;
  }
  const token = typeof data.token === "string" ? data.token.trim() : "";
  if (!token || isTokenExpired(token, nowEpochSeconds)) {
    return false;
  }
  const payload = parseTokenPayload(token);
  if (!payload || payload.role !== "ADMIN") {
    return false;
  }
  if (!/^\d+$/.test(payload.subject)) {
    return false;
  }
  return data.doctorId != null && String(data.doctorId) === payload.subject;
}

/**
 * Handles HTTP `401 Unauthorized` responses cleanly by clearing the relevant expired/rejected
 * local session so subsequent renders prompt re-authentication instead of looping forever.
 *
 * @param {number | undefined} status
 * @param {"admin" | "doctor" | "any"} [scope="any"]
 */
export function handleUnauthorizedStatus(status, scope = "any") {
  if (status !== 401) {
    return;
  }
  if (scope === "admin") {
    clearAdminAuth();
  } else if (scope === "doctor") {
    clearDoctorAuth();
  } else {
    clearAdminAuth();
    clearDoctorAuth();
  }
}
