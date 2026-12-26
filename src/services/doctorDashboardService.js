/**
 * Doctor portal appointment and consultation API service (Axios client).
 *
 * Wraps `DoctorAppointmentController` (`/api/doctor/*`). Uses a 120s timeout
 * to accommodate cold starts and falls back to `http://localhost:8080` when
 * `VITE_API_BASE_URL` is unset.
 */
import axios from "axios";
import { getDoctorAuthHeaders, handleUnauthorizedStatus } from "@/utils/authHeaders";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080",
  timeout: 120000,
});

api.interceptors.request.use((config) => {
  const authHeaders = getDoctorAuthHeaders();
  if (authHeaders.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = authHeaders.Authorization;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    handleUnauthorizedStatus(error?.response?.status, "doctor");
    return Promise.reject(error);
  },
);

const API_URL = "/api/doctor";

/*
|--------------------------------------------------------------------------
| DASHBOARD
|--------------------------------------------------------------------------
*/

/**
 * Fetches aggregate appointment counts for a doctor's dashboard cards.
 * Calls `GET /api/doctor/dashboard/{doctorId}`.
 *
 * @param {number|string} doctorId Logged-in doctor ID from `localStorage`.
 * @returns {Promise<{
 *   todayAppointments: number,
 *   upcomingAppointments: number,
 *   completedAppointments: number,
 *   totalAppointments: number
 * }>}
 */
export const getDoctorDashboard = async (doctorId) => {
  const response = await api.get(
    `${API_URL}/dashboard/${doctorId}`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| TODAY APPOINTMENTS
|--------------------------------------------------------------------------
*/

/**
 * Fetches appointments scheduled for today for the given doctor.
 * Calls `GET /api/doctor/appointments/today/{doctorId}`.
 *
 * @param {number|string} doctorId Doctor database ID.
 * @returns {Promise<Array<Object>>} Today's `Appointment` records ordered by slot.
 */
export const getTodayAppointments = async (doctorId) => {
  const response = await api.get(
    `${API_URL}/appointments/today/${doctorId}`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| UPCOMING APPOINTMENTS
|--------------------------------------------------------------------------
*/

/**
 * Fetches upcoming appointments (`appointmentDate >= today` on backend).
 * Calls `GET /api/doctor/appointments/upcoming/{doctorId}`.
 * `UpcomingAppointments.jsx` filters strictly to dates after today client-side.
 *
 * @param {number|string} doctorId Doctor database ID.
 * @returns {Promise<Array<Object>>} List of `Appointment` records.
 */
export const getUpcomingAppointments = async (doctorId) => {
  const response = await api.get(
    `${API_URL}/appointments/upcoming/${doctorId}`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| ALL APPOINTMENTS
|--------------------------------------------------------------------------
*/

/**
 * Fetches every appointment assigned to the doctor ordered by date and slot.
 * Calls `GET /api/doctor/appointments/{doctorId}`.
 * Status note: Defined for completeness; currently unused by page components.
 *
 * @param {number|string} doctorId Doctor database ID.
 * @returns {Promise<Array<Object>>} All matching `Appointment` records.
 */
export const getDoctorAppointments = async (doctorId) => {
  const response = await api.get(
    `${API_URL}/appointments/${doctorId}`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| PATIENT DETAILS
|--------------------------------------------------------------------------
*/

/**
 * Fetches a single appointment only if it belongs to the specified `doctorId`.
 * Calls `GET /api/doctor/patient/{doctorId}/{appointmentId}`.
 *
 * @param {number|string} doctorId Doctor database ID.
 * @param {number|string} appointmentId Numeric appointment PK (`appointments.id`).
 * @returns {Promise<Object>} Matching `Appointment` record.
 */
export const getPatientDetails = async (
  doctorId,
  appointmentId
) => {
  const response = await api.get(
    `${API_URL}/patient/${doctorId}/${appointmentId}`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| START CONSULTATION
|--------------------------------------------------------------------------
*/

/**
 * Transitions an appointment's status to `IN_PROGRESS`.
 * Calls `PUT /api/doctor/consultation/start/{doctorId}/{appointmentId}`.
 *
 * @param {number|string} doctorId Doctor database ID.
 * @param {number|string} appointmentId Numeric appointment PK (`appointments.id`).
 * @returns {Promise<Object>} Updated `Appointment` record.
 */
export const startConsultation = async (
  doctorId,
  appointmentId
) => {
  const response = await api.put(
    `${API_URL}/consultation/start/${doctorId}/${appointmentId}`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| COMPLETE CONSULTATION
|--------------------------------------------------------------------------
*/

/**
 * Transitions an appointment's status to `COMPLETED`.
 * Calls `PUT /api/doctor/consultation/complete/{doctorId}/{appointmentId}`.
 * Called from `WritePrescription.jsx` right after saving the prescription.
 *
 * @param {number|string} doctorId Doctor database ID.
 * @param {number|string} appointmentId Numeric appointment PK (`appointments.id`).
 * @returns {Promise<Object>} Updated `Appointment` record.
 */
export const completeConsultation = async (
  doctorId,
  appointmentId
) => {
  const response = await api.put(
    `${API_URL}/consultation/complete/${doctorId}/${appointmentId}`
  );

  return response.data;
};