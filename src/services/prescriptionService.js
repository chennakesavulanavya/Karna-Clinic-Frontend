import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",

  timeout: 120000,
});

const API_URL = "/api/prescription";

/*
|--------------------------------------------------------------------------
| SAVE PRESCRIPTION
|--------------------------------------------------------------------------
*/

export const savePrescription = async (prescription) => {
  const response = await api.post(API_URL, prescription);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| DOCTOR / ADMIN VIEW PRESCRIPTION
|--------------------------------------------------------------------------
*/

export const getPrescription = async (appointmentId) => {
  if (!appointmentId) {
    throw new Error("Appointment ID missing");
  }

  const response = await api.get(`${API_URL}/search/${appointmentId}`);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| PUBLIC PATIENT EMAIL VIEW
|--------------------------------------------------------------------------
*/

export const getPublicPrescription = async (appointmentId) => {
  if (!appointmentId) {
    throw new Error("Appointment ID missing");
  }

  const response = await api.get(`${API_URL}/search/${appointmentId}`);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| PATIENT SEARCH PAGE
|--------------------------------------------------------------------------
*/

export const searchPrescription = async (appointmentId) => {
  if (!appointmentId) {
    throw new Error("Enter Appointment ID");
  }

  const response = await api.get(`${API_URL}/search/${appointmentId}`);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| DOCTOR PRESCRIPTION HISTORY
|--------------------------------------------------------------------------
*/

export const getDoctorPrescriptions = async (doctorId) => {
  if (!doctorId) {
    throw new Error("Doctor ID missing");
  }

  const response = await api.get(`${API_URL}/doctor/${doctorId}`);

  return response.data;
};
