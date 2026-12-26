/**
 * Doctor directory, Admin CRUD, and Supabase Storage photo upload service.
 *
 * Combines two backends:
 * - Spring Boot (`DoctorController` under `/api/doctors/*`) for doctor records.
 * - Supabase Storage (`doctor-images` bucket) for persistent profile photo hosting,
 *   avoiding ephemeral container disk storage on the backend.
 */
import axios from "axios";
import { getAdminAuthHeaders, handleUnauthorizedStatus } from "@/utils/authHeaders";

/*
|--------------------------------------------------------------------------
| AXIOS INSTANCE
|--------------------------------------------------------------------------
*/

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080",
  timeout: 120000,
});

// Separate admin Axios instance so public `/api/doctors/public` requests NEVER receive
// privileged admin Bearer tokens, while `/api/doctors/admin/**` strictly sends admin auth.
const adminApi = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080",
  timeout: 120000,
});

adminApi.interceptors.request.use((config) => {
  const headers = getAdminAuthHeaders();
  if (headers.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = headers.Authorization;
  }
  return config;
});

adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    handleUnauthorizedStatus(error?.response?.status, "admin");
    return Promise.reject(error);
  },
);

const API_URL = "/api/doctors";

/*
|--------------------------------------------------------------------------
| GET ALL DOCTORS (ADMIN)
|--------------------------------------------------------------------------
*/

/**
 * Fetches every doctor (available and unavailable) ordered by `displayOrder`.
 * Calls `GET /api/doctors/admin/all`.
 *
 * @returns {Promise<Array<Object>>} Full doctor list for `ManageDoctors.jsx`.
 */
export const getAllDoctors = async () => {
  const response = await adminApi.get(
    `${API_URL}/admin/all`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| GET AVAILABLE DOCTORS (PUBLIC)
|--------------------------------------------------------------------------
*/

/**
 * Attempts to fetch doctors from `GET /api/doctors`.
 *
 * Status note: Currently **unused**, and `DoctorController` does not expose a
 * root `GET /api/doctors` mapping (public consumers use `getPublicDoctors()`).
 *
 * @returns {Promise<Array<Object>>} Doctor list if endpoint exists.
 */
export const getAvailableDoctors =
  async () => {
    const response = await api.get(API_URL);

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| GET PUBLIC DOCTORS
|--------------------------------------------------------------------------
*/

/**
 * Fetches doctors marked `available = true` ordered by `displayOrder`.
 * Calls `GET /api/doctors/public`.
 * Used by `Home.jsx`, `About.jsx`, and `AppointmentWizard.jsx`.
 *
 * Security note: The backend currently serializes the raw `Doctor` entity on
 * this endpoint, including sensitive fields such as `passwordHash`.
 *
 * @returns {Promise<Array<Object>>} Available doctor records.
 */
export const getPublicDoctors =
  async () => {
    const response = await api.get(
      `${API_URL}/public`
    );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| CREATE DOCTOR
|--------------------------------------------------------------------------
*/

/**
 * Creates a new doctor account and profile via `POST /api/doctors/admin`.
 * Password hashing is performed server-side by `DoctorServiceImpl`.
 *
 * @param {Object} doctorData Fields matching `DoctorRequestDTO`.
 * @returns {Promise<Object>} Newly created `Doctor` record.
 */
export const createDoctor = async (
  doctorData
) => {
  const response = await adminApi.post(
    `${API_URL}/admin`,
    doctorData
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| UPDATE DOCTOR
|--------------------------------------------------------------------------
*/

/**
 * Updates an existing doctor's profile (and optionally password if non-blank).
 * Calls `PUT /api/doctors/admin/{id}`.
 *
 * @param {number|string} id Doctor database ID.
 * @param {Object} doctor Fields matching `DoctorRequestDTO`.
 * @returns {Promise<Object>} Updated `Doctor` record.
 */
export const updateDoctor = async (
  id,
  doctor
) => {
  const response = await adminApi.put(
    `${API_URL}/admin/${id}`,
    doctor
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| DELETE DOCTOR
|--------------------------------------------------------------------------
*/

/**
 * Permanently deletes a doctor record via `DELETE /api/doctors/admin/{doctorId}`.
 *
 * @param {number|string} doctorId Doctor database ID.
 * @returns {Promise<string>} Empty response body on `204 No Content`.
 */
export const deleteDoctor = async (
  doctorId
) => {
  const response = await adminApi.delete(
    `${API_URL}/admin/${doctorId}`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| TOGGLE DOCTOR STATUS
|--------------------------------------------------------------------------
*/

/**
 * Flips a doctor's `available` boolean flag via `PUT /api/doctors/admin/{id}/toggle`.
 *
 * @param {number|string} id Doctor database ID.
 * @returns {Promise<Object>} Updated `Doctor` record with inverted availability.
 */
export const toggleDoctorStatus =
  async (id) => {
    const response = await adminApi.put(
      `${API_URL}/admin/${id}/toggle`
    );

    return response.data;
  };

/**
 * Sets a doctor's account `active` state (`PUT /api/doctors/admin/{id}/active`).
 * Deactivating (`active = false`) also disables booking availability (`available = false`).
 * Reactivating (`active = true`) keeps `available` unchanged until explicitly enabled.
 */
export const setDoctorActive = async (id, active) => {
  const response = await adminApi.put(`${API_URL}/admin/${id}/active`, {
    active: Boolean(active),
  });
  return response.data;
};

/**
 * Lists upcoming appointments for a departing/inactive doctor along with
 * reassignment eligibility and active, available candidate doctors.
 */
export const getDoctorUpcomingAppointments = async (doctorId) => {
  const response = await adminApi.get(
    `/api/admin/consultations/doctors/${doctorId}/upcoming-appointments`,
  );
  return response.data;
};

/**
 * Lists all upcoming eligible BOOKED appointments currently assigned to inactive doctors.
 */
export const getPendingReassignments = async () => {
  const response = await adminApi.get(
    "/api/admin/consultations/pending-reassignments",
  );
  return response.data;
};

/**
 * Submits an explicit admin-reviewed reassignment (or leaveForAdmin fallback).
 */
export const reassignAppointment = async (appointmentDbId, payload) => {
  const response = await adminApi.post(
    `/api/admin/consultations/appointments/${appointmentDbId}/reassign`,
    payload,
  );
  return response.data;
};

/**
 * Extracts a safe, human-readable error message from Axios/Spring responses
 * (avoiding `[object Object]` when the backend returns JSON error payloads).
 */
export const extractApiErrorMessage = (error, fallback = "Request failed.") => {
  const data = error?.response?.data;
  if (typeof data === "string" && data.trim()) {
    return data.trim();
  }
  if (data && typeof data === "object" && typeof data.message === "string" && data.message.trim()) {
    return data.message.trim();
  }
  if (typeof error?.message === "string" && error.message.trim()) {
    return error.message.trim();
  }
  return fallback;
};

/*
|--------------------------------------------------------------------------
| UPLOAD DOCTOR IMAGE TO SUPABASE STORAGE
|--------------------------------------------------------------------------
*/

/**
 * Uploads a doctor profile photo through the authenticated admin backend endpoint
 * (`POST /api/doctors/admin/upload`), which validates file signatures and stores the
 * image in Supabase Storage (`doctor-images` bucket) with a UUID object key.
 *
 * Phase 2.7 / P23-MED-06: Removes direct browser-side anonymous writes to Supabase
 * Storage so `{public}` INSERT/UPDATE/DELETE policies can be safely revoked.
 *
 * @param {File} file Selected image file from `ManageDoctors.jsx`.
 * @returns {Promise<string>} Public HTTPS URL returned by the backend.
 */
export const uploadDoctorImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await adminApi.post(`${API_URL}/admin/upload`, formData);
    return response.data?.imageUrl || response.data?.url || response.data;
  } catch (error) {
    console.error(
      "Doctor image upload error:",
      error?.response?.status || "request_error",
    );
    const serverMessage =
      typeof error?.response?.data === "string" ? error.response.data : null;
    throw new Error(serverMessage || "Failed to upload doctor image.");
  }
};