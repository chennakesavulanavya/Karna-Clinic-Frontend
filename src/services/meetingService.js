import {
  getAdminAuthHeaders,
  getAuthHeaders,
  handleUnauthorizedStatus,
} from "@/utils/authHeaders";

/**
 * Google Meet lifecycle API helpers and URL validation utilities.
 *
 * Security rules:
 * - Patient joins holding a scoped capability `token` send NO privileged admin/doctor
 *   Bearer header (prevents accidental credential leakage on public receipt links).
 * - Admin retry operations strictly send `getAdminAuthHeaders()`.
 * - All returned consultation URLs must pass strict `https://meet.google.com/` validation.
 */
const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api/appointments`;
const GOOGLE_MEET_PREFIX = "https://meet.google.com/";

export function isValidGoogleMeetUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith(GOOGLE_MEET_PREFIX) &&
    trimmed.length > GOOGLE_MEET_PREFIX.length &&
    !trimmed.includes(" ") &&
    !trimmed.includes("\n") &&
    !trimmed.includes("\r")
  );
}

export function hasJoinableGoogleMeet(appointment) {
  if (!appointment) return false;
  const isReady = String(appointment.meetingStatus || "").toUpperCase() === "READY";
  if (!isReady) return false;
  if (appointment.canJoinMeeting === true) return true;
  return isValidGoogleMeetUrl(appointment.meetingLink);
}

export function getMeetingStatusMeta(appointment) {
  const rawStatus = String(appointment?.meetingStatus || "").toUpperCase();
  const canJoin = hasJoinableGoogleMeet(appointment);

  if (canJoin) {
    return {
      status: "READY",
      label: "Google Meet Ready",
      description: "Your Google Meet consultation room is ready.",
      tone: "green",
      canJoin: true,
    };
  }

  switch (rawStatus) {
    case "PENDING":
    case "IN_PROGRESS":
      return {
        status: rawStatus,
        label: "Preparing Google Meet",
        description:
          "Your Google Meet link is being created and will be sent via email and WhatsApp shortly.",
        tone: "amber",
        canJoin: false,
      };
    case "FAILED":
    case "FAILED_PERMANENT":
      return {
        status: rawStatus,
        label:
          rawStatus === "FAILED_PERMANENT"
            ? "Meeting Link Requires Support"
            : "Meeting Link Pending Retry",
        description:
          rawStatus === "FAILED_PERMANENT"
            ? "We could not create the Google Meet link automatically. Please contact Karna Clinic."
            : "We could not create the Google Meet link yet. Our system will retry automatically.",
        tone: "red",
        canJoin: false,
      };
    case "CANCEL_PENDING":
    case "CANCEL_FAILED":
    case "CANCELLED":
      return {
        status: rawStatus,
        label: "Consultation Cancelled",
        description: "This Google Meet consultation has been cancelled.",
        tone: "slate",
        canJoin: false,
      };
    default:
      return {
        status: rawStatus || "NOT_REQUIRED",
        label: "Link Not Ready",
        description:
          "A Google Meet link will be generated automatically once payment is verified.",
        tone: "slate",
        canJoin: false,
      };
  }
}

/**
 * Fetches authorized Google Meet access metadata for an appointment.
 * When a patient capability `token` is supplied, omits Bearer session headers so public
 * patient receipt views never unnecessarily transmit admin/doctor credentials.
 */
export async function getAuthorizedMeetingLink(appointmentId, token) {
  const query = token ? `?token=${encodeURIComponent(token)}` : "";
  const headers = token ? {} : getAuthHeaders("any");
  const response = await fetch(`${API_BASE}/${appointmentId}/meeting${query}`, {
    headers,
  });
  if (response.status === 401 && !token) {
    handleUnauthorizedStatus(401, "any");
  }
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(text || "Meeting link access denied.");
  }
  const data = await response.json();
  if (!isValidGoogleMeetUrl(data?.meetingLink)) {
    throw new Error("Google Meet link is not ready yet.");
  }
  return data;
}

/**
 * Fetches live meeting status for an appointment without throwing on HTTP 409 (not ready yet).
 * Omits Bearer headers when a patient capability `token` is provided.
 * Never returns a raw unvalidated meeting URL.
 */
export async function fetchMeetingStatus(appointmentId, token) {
  const query = token ? `?token=${encodeURIComponent(token)}` : "";
  const headers = token ? {} : getAuthHeaders("any");
  const response = await fetch(`${API_BASE}/${appointmentId}/meeting${query}`, {
    headers,
  });
  if (response.status === 401 && !token) {
    handleUnauthorizedStatus(401, "any");
  }
  if (!response.ok && response.status !== 409) {
    return null;
  }
  const data = await response.json().catch(() => null);
  if (!data || typeof data !== "object") {
    return null;
  }
  const isReady =
    String(data.meetingStatus || "").toUpperCase() === "READY" &&
    isValidGoogleMeetUrl(data.meetingLink);
  return {
    appointmentId: data.appointmentId || null,
    meetingProvider: data.meetingProvider || null,
    meetingStatus: data.meetingStatus || "NOT_REQUIRED",
    canJoinMeeting: isReady,
  };
}

/** Admin-only idempotent retry (`POST /api/appointments/{id}/meeting/retry`). */
export async function retryMeetingProvisioning(appointmentId) {
  const response = await fetch(`${API_BASE}/${appointmentId}/meeting/retry`, {
    method: "POST",
    headers: getAdminAuthHeaders(),
  });
  handleUnauthorizedStatus(response.status, "admin");
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(text || "Failed to retry Google Meet creation.");
  }
  return response.json().catch(() => ({}));
}

/** Reschedules an appointment (`PUT /api/appointments/{id}/reschedule`, admin/owning doctor). */
export async function rescheduleAppointment(appointmentId, payload) {
  const response = await fetch(`${API_BASE}/${appointmentId}/reschedule`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders("any"),
    },
    body: JSON.stringify(payload),
  });
  handleUnauthorizedStatus(response.status, "any");
  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(text || "Failed to reschedule appointment.");
  }
  return response.json().catch(() => ({}));
}
