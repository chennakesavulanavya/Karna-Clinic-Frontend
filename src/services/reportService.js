/**
 * Authorized private medical report API client (Phase 2.7.1 / P27R-HIGH-01 / P27R-MED-01).
 *
 * Security invariants:
 * - Never sends or receives Supabase service-role credentials.
 * - Uses dedicated `X-Report-Token` header for patients (NEVER `X-Meeting-Token` and
 *   never URL query strings).
 * - Uploads sequentially **one file per HTTP request** so peak JVM heap on Render Free
 *   stays bounded to a single file (<= 10 MB) and partial successes are preserved.
 * - Never caches signed URLs in `localStorage` or logs signed URLs / tokens.
 * - Client-side validation is UX only; the Spring Boot backend remains authoritative.
 */
import {
  getAdminAuthHeaders,
  getDoctorAuthHeaders,
  handleUnauthorizedStatus,
} from "@/utils/authHeaders";
import { formatApiErrorMessage } from "@/utils/safeLog";

export const REPORT_MAX_BYTES = 10 * 1024 * 1024; // 10 MB
export const REPORT_MAX_COUNT = 5;
export const REPORT_ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "webp"];
export const REPORT_ACCEPT_ATTR = ".pdf,.jpg,.jpeg,.png,.webp";

const API_BASE = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api/appointments`;

function buildReportAuthHeaders(authScope, reportToken) {
  if (authScope === "admin") {
    return getAdminAuthHeaders();
  }
  if (authScope === "doctor") {
    return getDoctorAuthHeaders();
  }
  if (authScope === "patient") {
    // Strictly require dedicated report token — never fall back to meeting token.
    return reportToken ? { "X-Report-Token": reportToken } : {};
  }
  const admin = getAdminAuthHeaders();
  if (admin.Authorization) return admin;
  const doctor = getDoctorAuthHeaders();
  if (doctor.Authorization) return doctor;
  return reportToken ? { "X-Report-Token": reportToken } : {};
}

async function parseError(response, fallback) {
  const status = response.status;
  if (status === 401) {
    return "Authentication required to access medical reports.";
  }
  if (status === 403) {
    return "You do not have permission to access medical reports for this appointment.";
  }
  if (status === 413) {
    return "Uploaded file exceeds the maximum allowed size of 10 MB.";
  }
  const text = await response.text().catch(() => "");
  let parsed = text;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Plain-text backend error
  }
  return formatApiErrorMessage(parsed, fallback);
}

/** UX pre-validation matching server allowlist (backend enforces magic bytes & limits). */
export function validateReportFiles(files) {
  const list = Array.from(files || []);
  if (list.length > REPORT_MAX_COUNT) {
    return `Maximum ${REPORT_MAX_COUNT} medical reports are allowed per appointment.`;
  }
  for (const file of list) {
    if (!file || file.size === 0) {
      return "Empty files cannot be uploaded.";
    }
    if (file.size > REPORT_MAX_BYTES) {
      return "Each medical report must be 10 MB or smaller.";
    }
    const name = String(file.name || "");
    const lastDot = name.lastIndexOf(".");
    const ext = lastDot > 0 ? name.substring(lastDot + 1).toLowerCase() : "";
    if (!REPORT_ALLOWED_EXTENSIONS.includes(ext)) {
      return "Only PDF, JPG, JPEG, PNG, and WebP files are allowed.";
    }
  }
  return null;
}

/** Uploads a single validated file to `POST /api/appointments/{id}/reports`. */
export async function uploadSingleAppointmentReport(
  appointmentDbId,
  file,
  reportToken,
  authScope = "patient",
) {
  const validationError = validateReportFiles([file]);
  if (validationError) {
    throw new Error(validationError);
  }
  const formData = new FormData();
  formData.append("files", file);

  const response = await fetch(`${API_BASE}/${appointmentDbId}/reports`, {
    method: "POST",
    headers: buildReportAuthHeaders(authScope, reportToken),
    body: formData,
  });

  if (!response.ok) {
    if (authScope === "admin" || authScope === "doctor") {
      handleUnauthorizedStatus(response.status, authScope);
    }
    throw new Error(await parseError(response, "Unable to upload medical report."));
  }
  return await response.json();
}

/**
 * Uploads selected medical reports sequentially (one file per HTTP request) to keep
 * backend heap bounded on Render Free and preserve partial success without duplicating
 * already-persisted files on retry (P27R-MED-01).
 *
 * @returns {Promise<{ uploadedReports: Array<Object>, failedFiles: Array<{ file: File, name: string, error: string }>, partialSuccess: boolean }>}
 */
export async function uploadAppointmentReports(
  appointmentDbId,
  files,
  reportToken,
  authScope = "patient",
) {
  const list = Array.from(files || []);
  const validationError = validateReportFiles(list);
  if (validationError) {
    throw new Error(validationError);
  }

  const uploadedReports = [];
  const failedFiles = [];

  for (const file of list) {
    try {
      const result = await uploadSingleAppointmentReport(
        appointmentDbId,
        file,
        reportToken,
        authScope,
      );
      if (Array.isArray(result?.reports)) {
        uploadedReports.push(...result.reports);
      }
    } catch (err) {
      failedFiles.push({
        file,
        name: file?.name || "report",
        error: err?.message || "Upload failed.",
      });
    }
  }

  return {
    uploadedReports,
    failedFiles,
    partialSuccess: uploadedReports.length > 0 && failedFiles.length > 0,
  };
}

/** Lists authorized medical reports for an appointment with fresh 300-second signed URLs. */
export async function getAppointmentReports(
  appointmentDbId,
  reportToken,
  authScope,
) {
  const response = await fetch(`${API_BASE}/${appointmentDbId}/reports`, {
    method: "GET",
    headers: buildReportAuthHeaders(authScope, reportToken),
  });

  if (!response.ok) {
    if (authScope === "admin" || authScope === "doctor") {
      handleUnauthorizedStatus(response.status, authScope);
    }
    throw new Error(await parseError(response, "Unable to load medical reports."));
  }
  return await response.json();
}

/** Refreshes a single expired 300-second signed URL after verifying ownership server-side. */
export async function refreshReportSignedUrl(
  appointmentDbId,
  reportId,
  reportToken,
  authScope,
) {
  const response = await fetch(
    `${API_BASE}/${appointmentDbId}/reports/${encodeURIComponent(reportId)}/access`,
    {
      method: "GET",
      headers: buildReportAuthHeaders(authScope, reportToken),
    },
  );

  if (!response.ok) {
    if (authScope === "admin" || authScope === "doctor") {
      handleUnauthorizedStatus(response.status, authScope);
    }
    throw new Error(await parseError(response, "Unable to refresh report link."));
  }
  return await response.json();
}

const SESSION_KEY_PREFIX = "kc_report_token:";

/** Reads a verified patient report token strictly from tab-scoped sessionStorage (never localStorage). */
export function getSessionReportToken(appointmentDbId) {
  try {
    return sessionStorage.getItem(`${SESSION_KEY_PREFIX}${appointmentDbId}`) || null;
  } catch {
    return null;
  }
}

export function setSessionReportToken(appointmentDbId, token) {
  try {
    if (token) {
      sessionStorage.setItem(`${SESSION_KEY_PREFIX}${appointmentDbId}`, token);
    } else {
      sessionStorage.removeItem(`${SESSION_KEY_PREFIX}${appointmentDbId}`);
    }
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

/** Requests a single-use 6-digit email OTP bound to the appointment's registered email. */
export async function requestPatientReportOtp(appointmentDbId, appointmentRef, email) {
  const response = await fetch(
    `${API_BASE}/${appointmentDbId}/reports/verification/request`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId: appointmentRef, email }),
    },
  );
  if (!response.ok) {
    throw new Error(await parseError(response, "Unable to send verification code."));
  }
  return await response.json();
}

/** Verifies the emailed OTP and stores the returned X-Report-Token in sessionStorage only. */
export async function verifyPatientReportOtp(appointmentDbId, appointmentRef, email, otp) {
  const response = await fetch(
    `${API_BASE}/${appointmentDbId}/reports/verification/verify`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId: appointmentRef, email, otp }),
    },
  );
  if (!response.ok) {
    throw new Error(await parseError(response, "Invalid verification code."));
  }
  const reportToken = response.headers.get("X-Report-Token") || null;
  if (!reportToken) {
    throw new Error("Verification succeeded, but report access token was missing.");
  }
  setSessionReportToken(appointmentDbId, reportToken);
  return { status: "VERIFIED", reportToken };
}
