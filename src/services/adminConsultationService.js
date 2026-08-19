import axios from "axios";

const API_URL = import.meta.env.VITE_API_BASE_URL;

/*
|--------------------------------------------------------------------------
| ADMIN TODAY CONSULTATIONS
|--------------------------------------------------------------------------
*/

export const getAdminTodayConsultations = async () => {
  const response = await axios.get(`${API_URL}/api/admin/consultations/today`);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| ADMIN UPCOMING CONSULTATIONS
|--------------------------------------------------------------------------
*/

export const getAdminUpcomingConsultations = async () => {
  const response = await axios.get(
    `${API_URL}/api/admin/consultations/upcoming`,
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| ADMIN PATIENT DETAILS
|--------------------------------------------------------------------------
*/

export const getAdminPatientDetails = async (appointmentId) => {
  const response = await axios.get(
    `${API_URL}/api/admin/consultations/patient/${appointmentId}`,
  );

  return response.data;
};

export const completeAdminConsultation = async (id) => {
  const response = await axios.put(`${API_URL}/api/admin/consultations/${id}/complete`);

  return response.data;
};

export const getCompletedConsultations = async () => {
  const response = await axios.get(`${API_URL}/api/admin/consultations/completed`);

  return response.data;
};
