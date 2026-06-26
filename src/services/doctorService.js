import axios from "axios";

/*
|--------------------------------------------------------------------------
| AXIOS INSTANCE
|--------------------------------------------------------------------------
*/

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080",
  timeout: 10000,
});

const API_URL = "/api/doctors";

/*
|--------------------------------------------------------------------------
| GET ALL DOCTORS (ADMIN)
|--------------------------------------------------------------------------
*/

export const getAllDoctors = async () => {
  const response = await api.get(
    `${API_URL}/admin/all`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| GET AVAILABLE DOCTORS (PUBLIC)
|--------------------------------------------------------------------------
*/

export const getAvailableDoctors =
  async () => {
    const response = await api.get(
      API_URL
    );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| GET PUBLIC DOCTORS
|--------------------------------------------------------------------------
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

export const createDoctor = async (
  doctorData
) => {
  const response = await api.post(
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

export const updateDoctor = async (
  id,
  doctor
) => {
  const response = await api.put(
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

export const deleteDoctor = async (
  doctorId
) => {
  const response = await api.delete(
    `${API_URL}/admin/${doctorId}`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| TOGGLE DOCTOR STATUS
|--------------------------------------------------------------------------
*/

export const toggleDoctorStatus =
  async (id) => {
    const response = await api.put(
      `${API_URL}/admin/${id}/toggle`
    );

    return response.data;
  };

/*
|--------------------------------------------------------------------------
| UPLOAD DOCTOR IMAGE
|--------------------------------------------------------------------------
*/

export const uploadDoctorImage =
  async (file) => {
    const formData = new FormData();

    formData.append("file", file);

    const response = await api.post(
      `${API_URL}/admin/upload`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      }
    );

    return response.data.imageUrl;
  };