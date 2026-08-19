import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080",
  timeout: 120000,
});

const API_URL = "/api/doctor";

/*
|--------------------------------------------------------------------------
| DASHBOARD
|--------------------------------------------------------------------------
*/

export const getDoctorDashboard = async (doctorId) => {
  console.log("Dashboard Doctor ID:", doctorId);

  const response = await api.get(
    `${API_URL}/dashboard/${doctorId}`
  );

  console.log("Dashboard Response:", response.data);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| TODAY APPOINTMENTS
|--------------------------------------------------------------------------
*/

export const getTodayAppointments = async (doctorId) => {
  console.log("Today Doctor ID:", doctorId);

  const response = await api.get(
    `${API_URL}/appointments/today/${doctorId}`
  );

  console.log("Today Response:", response.data);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| UPCOMING APPOINTMENTS
|--------------------------------------------------------------------------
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

export const completeConsultation = async (
  doctorId,
  appointmentId
) => {
  const response = await api.put(
    `${API_URL}/consultation/complete/${doctorId}/${appointmentId}`
  );

  return response.data;
};