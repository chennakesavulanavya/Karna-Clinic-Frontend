/**
 * Admin dashboard and appointment management API service (native `fetch` client).
 *
 * Wraps summary, listing, and status-update endpoints on `AppointmentController`
 * (`/api/appointments/*`). Requires `VITE_API_BASE_URL` (no localhost fallback).
 */
import { getAdminAuthHeaders, handleUnauthorizedStatus } from "@/utils/authHeaders";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/appointments`;

/**
 * Fetches aggregate appointment counts for the `AdminDashboard` KPI cards.
 * Calls `GET /api/appointments/dashboard/stats`.
 *
 * Graceful fallback: On network or HTTP failure, logs the error and returns a
 * zeroed stats object so the dashboard UI still renders without crashing.
 *
 * @returns {Promise<{
 *   totalAppointments: number,
 *   bookedAppointments: number,
 *   completedAppointments: number,
 *   cancelledAppointments: number,
 *   todayConsultations: number,
 *   completedConsultations: number
 * }>}
 */
export async function getDashboardStats() {
  try {
    const response = await fetch(`${API_URL}/dashboard/stats`, {
      headers: getAdminAuthHeaders(),
    });
    handleUnauthorizedStatus(response.status, "admin");

    if (!response.ok) {
      throw new Error("Failed to load dashboard stats");
    }

    return await response.json();
  } catch (error) {
    console.error("Dashboard stats error:", error?.response?.status || "request_error");

    return {
      totalAppointments: 0,

      bookedAppointments: 0,

      completedAppointments: 0,

      cancelledAppointments: 0,

      todayConsultations: 0,

      completedConsultations: 0,
    };
  }
}

/**
 * Fetches the 5 most recently booked appointments for `AdminDashboard`.
 * Calls `GET /api/appointments/recent`.
 *
 * Returns an empty array on failure so the table falls back to its empty state.
 *
 * @returns {Promise<Array<Object>>} Up to 5 recent `Appointment` records.
 */
export async function getRecentAppointments() {
  try {
    const response = await fetch(`${API_URL}/recent`, {
      headers: getAdminAuthHeaders(),
    });
    handleUnauthorizedStatus(response.status, "admin");

    if (!response.ok) {
      throw new Error("Failed to load appointments");
    }

    return await response.json();
  } catch (error) {
    console.error("Recent appointments error:", error?.response?.status || "request_error");

    return [];
  }
}

/**
 * Fetches all appointments ordered newest-first for `ManageAppointments`.
 * Calls `GET /api/appointments/all`.
 *
 * @returns {Promise<Array<Object>>} Full list of `Appointment` records.
 */
export async function getAllAppointments() {
  const response = await fetch(`${API_URL}/all`, {
    headers: getAdminAuthHeaders(),
  });
  handleUnauthorizedStatus(response.status, "admin");
  if (!response.ok) {
    throw new Error("Failed to load appointments");
  }

  return response.json();
}

/**
 * Updates an appointment's lifecycle status (e.g. `COMPLETED`, `CANCELLED`).
 * Calls `PUT /api/appointments/{id}/status?status={status}`.
 *
 * @param {number|string} id Numeric appointment primary key (`appointments.id`).
 * @param {string} status Target status string passed as a query parameter.
 * @returns {Promise<Object>} Updated `Appointment` JSON.
 */
export async function updateAppointmentStatus(id, status) {
  const response = await fetch(
    `${API_URL}/${id}/status?status=${status}`,

    {
      method: "PUT",
      headers: getAdminAuthHeaders(),
    },
  );
  handleUnauthorizedStatus(response.status, "admin");
  if (!response.ok) {
    throw new Error("Failed to update appointment status");
  }

  return response.json();
}
