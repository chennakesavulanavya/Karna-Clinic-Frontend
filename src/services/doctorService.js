import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/doctors`;
const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080",
});
/*
|--------------------------------------------------------------------------
| GET ALL DOCTORS (ADMIN)
|--------------------------------------------------------------------------
*/
export const getAllDoctors = async () => {
  const response = await axios.get(
    `${API_URL}/admin/all`
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| GET AVAILABLE DOCTORS (PUBLIC)
|--------------------------------------------------------------------------
*/
export const getAvailableDoctors = async () => {
  const response = await axios.get(
    API_URL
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
  const response = await axios.post(
    `${API_URL}/admin`,
    doctorData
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
  const response = await axios.delete(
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
      `/api/doctors/admin/${id}/toggle`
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
    `/api/doctors/admin/${id}`,
    doctor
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

    const response = await axios.post(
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

export const getPublicDoctors = async () => {
  const response = await api.get("/api/doctors/public");
  return response.data;
};

