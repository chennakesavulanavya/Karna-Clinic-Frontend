import axios from "axios";

/*
|--------------------------------------------------------------------------
| AXIOS INSTANCE
|--------------------------------------------------------------------------
*/

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
  timeout: 120000,
});

const API_URL = "/api/doctor";

/*
|--------------------------------------------------------------------------
| DOCTOR LOGIN
|--------------------------------------------------------------------------
*/

export const doctorLogin = async (email, password) => {
  const response = await api.post(`${API_URL}/login`, {
    email,
    password,
  });

  return response.data;
};

/*
|--------------------------------------------------------------------------
| GET DOCTOR PROFILE
|--------------------------------------------------------------------------
*/

export const getDoctorProfile = async (doctorId) => {
  const response = await api.get(`${API_URL}/${doctorId}`);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| UPDATE DOCTOR PROFILE
|--------------------------------------------------------------------------
*/

export const updateDoctorProfile = async (doctorId, doctorData) => {
  const response = await api.put(`${API_URL}/${doctorId}`, doctorData);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| SAVE DOCTOR SESSION
|--------------------------------------------------------------------------
*/

export const saveDoctorSession = (doctor) => {
  localStorage.setItem("doctor", JSON.stringify(doctor));
};

/*
|--------------------------------------------------------------------------
| CLEAR DOCTOR SESSION
|--------------------------------------------------------------------------
*/

export const clearDoctorSession = () => {
  localStorage.removeItem("doctor");
};

/*
|--------------------------------------------------------------------------
| LOGOUT
|--------------------------------------------------------------------------
*/

export const doctorLogout = () => {
  localStorage.removeItem("doctor");

  localStorage.removeItem("doctorToken");
};

/*
|--------------------------------------------------------------------------
| GET CURRENT LOGGED-IN DOCTOR
|--------------------------------------------------------------------------
*/

export const getCurrentDoctor = () => {
  const doctor = localStorage.getItem("doctor");

  return doctor ? JSON.parse(doctor) : null;
};

/*
|--------------------------------------------------------------------------
| CHECK LOGIN STATUS
|--------------------------------------------------------------------------
*/

export const isDoctorLoggedIn = () => {
  return !!localStorage.getItem("doctor");
};
