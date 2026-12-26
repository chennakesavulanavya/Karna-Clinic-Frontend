/**
 * Admin Consultation API service (Axios client).
 *
 * Wraps protected `AdminConsultationController` endpoints (`/api/admin/consultations/*`).
 * Strictly attaches `getAdminAuthHeaders()` (never falls back to a doctor token) and
 * clears stale admin sessions on HTTP `401 Unauthorized`.
 */
import axios from "axios";
import { getAdminAuthHeaders, handleUnauthorizedStatus } from "@/utils/authHeaders";

const API_URL = import.meta.env.VITE_API_BASE_URL;

const adminApi = axios.create({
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

export const getAdminTodayConsultations = async () => {
  const response = await adminApi.get(`${API_URL}/api/admin/consultations/today`);
  return response.data;
};

export const getAdminUpcomingConsultations = async () => {
  const response = await adminApi.get(`${API_URL}/api/admin/consultations/upcoming`);
  return response.data;
};

export const getAdminPatientDetails = async (appointmentId) => {
  const response = await adminApi.get(
    `${API_URL}/api/admin/consultations/patient/${appointmentId}`,
  );
  return response.data;
};

export const completeAdminConsultation = async (id) => {
  const response = await adminApi.put(`${API_URL}/api/admin/consultations/${id}/complete`);
  return response.data;
};

export const getCompletedConsultations = async () => {
  const response = await adminApi.get(`${API_URL}/api/admin/consultations/completed`);
  return response.data;
};
