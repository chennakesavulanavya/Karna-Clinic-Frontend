/**
 * Digital prescription API service (Axios client).
 *
 * Security rules (P23-CRIT-04):
 * - Doctor/admin reads (`getPrescription`, `getDoctorPrescriptions`) and writes
 *   (`savePrescription`) send role-scoped Bearer headers.
 * - Patient links (`getPublicPrescription`, `searchPrescription`) pass an expiring
 *   `RX` capability `token` query parameter with NO privileged session Bearer header.
 */
import axios from "axios";
import {
  getAuthHeaders,
  getDoctorAuthHeaders,
  handleUnauthorizedStatus,
} from "@/utils/authHeaders";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const API_URL = "/api/prescription";

const publicApi = axios.create({
  baseURL: BASE_URL,
  timeout: 120000,
});

const protectedApi = axios.create({
  baseURL: BASE_URL,
  timeout: 120000,
});

protectedApi.interceptors.response.use(
  (response) => response,
  (error) => {
    handleUnauthorizedStatus(error?.response?.status, "any");
    return Promise.reject(error);
  },
);

export const savePrescription = async (prescription) => {
  const response = await protectedApi.post(API_URL, prescription, {
    headers: getAuthHeaders("any"),
  });
  return response.data;
};

/** Doctor/admin authenticated prescription lookup (supports optional patient token). */
export const getPrescription = async (appointmentId, token) => {
  if (!appointmentId) {
    throw new Error("Appointment ID missing");
  }
  const query = token ? `?token=${encodeURIComponent(token)}` : "";
  const headers = token ? {} : getAuthHeaders("any");
  const apiClient = token ? publicApi : protectedApi;
  const response = await apiClient.get(`${API_URL}/search/${appointmentId}${query}`, {
    headers,
  });
  return response.data;
};

/** Patient capability-token prescription lookup — never sends privileged Bearer header. */
export const getPublicPrescription = async (appointmentId, token) => {
  if (!appointmentId) {
    throw new Error("Appointment ID missing");
  }
  const query = token ? `?token=${encodeURIComponent(token)}` : "";
  const response = await publicApi.get(`${API_URL}/search/${appointmentId}${query}`);
  return response.data;
};

/** Patient prescription lookup requiring a valid scoped `RX` capability token. */
export const searchPrescription = async (appointmentId, token) => {
  if (!appointmentId) {
    throw new Error("Enter Appointment ID");
  }
  const query = token ? `?token=${encodeURIComponent(token)}` : "";
  const response = await publicApi.get(`${API_URL}/search/${appointmentId}${query}`);
  return response.data;
};

/** Doctor prescription history (`GET /api/prescription/doctor/{doctorId}`). */
export const getDoctorPrescriptions = async (doctorId) => {
  if (!doctorId) {
    throw new Error("Doctor ID missing");
  }
  const response = await protectedApi.get(`${API_URL}/doctor/${doctorId}`, {
    headers: getDoctorAuthHeaders(),
  });
  return response.data;
};
