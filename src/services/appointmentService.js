/**
 * Public appointment API service (native `fetch` client).
 *
 * Wraps patient-facing endpoints exposed by `AppointmentController`
 * (`/api/appointments/*`). Requires `VITE_API_BASE_URL` (no localhost fallback).
 */
import { formatApiErrorMessage } from "@/utils/safeLog";

const API = `${import.meta.env.VITE_API_BASE_URL}/api/appointments`;

/* -----------------------------
   Save Appointment
------------------------------ */

/**
 * Creates a new `PENDING_PAYMENT` (or server-verified zero-fee `BOOKED`) appointment
 * record via `POST /api/appointments`.
 *
 * The backend generates the authoritative `appointmentId`, enforces doctor fee/slot
 * validation, rejects client-supplied payment or meeting fields, and returns an
 * `AppointmentSummaryDTO` (with `meetingAccessToken`, never a raw `meetingLink`).
 * Paid appointments are finalized exclusively by server-side Razorpay verification
 * (`POST /api/payment/verify` or webhook).
 *
 * Reads the response as text first so non-JSON backend error messages can be
 * surfaced verbatim in the thrown `Error` before calling `JSON.parse`.
 *
 * @param {Object} appointmentData Booking payload accepted by `AppointmentCreateRequestDTO`.
 * @returns {Promise<Object>} Saved `AppointmentSummaryDTO` JSON (no raw `meetingLink`).
 * @throws {Error} When the HTTP status is not OK.
 */
export async function saveAppointment(appointmentData) {
  const response = await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(appointmentData),
  });

  const data = await response.text();

  if (!response.ok) {
    let parsed = data;
    try {
      parsed = JSON.parse(data);
    } catch {
      // Plain-text error body from backend
    }
    throw new Error(formatApiErrorMessage(parsed, "Unable to create appointment."));
  }

  return JSON.parse(data);
}

/* -----------------------------
   Get Available Slots
------------------------------ */

/**
 * Fetches unbooked consultation time slots for a specific doctor and date.
 * Calls `GET /api/appointments/available-slots?doctorId={doctorId}&date={YYYY-MM-DD}`.
 *
 * Short-circuits to `[]` if either parameter is missing to avoid invalid requests
 * during initial wizard render before doctor/date selection settles.
 *
 * @param {number|string} doctorId Selected doctor ID (admin default is `16`).
 * @param {string} appointmentDate Local date formatted as `YYYY-MM-DD`.
 * @returns {Promise<string[]>} Available slot labels (e.g. `["9:00 AM", "9:30 AM"]`).
 * @throws {Error} When the backend responds with a non-OK status.
 */
export async function getAvailableSlots(doctorId, appointmentDate) {
  if (!doctorId || !appointmentDate) {
    return [];
  }

  const response = await fetch(
    `${API}/available-slots?doctorId=${doctorId}&date=${appointmentDate}`,
  );

  if (!response.ok) {
    throw new Error("Failed to load available slots");
  }

  return await response.json();
}
