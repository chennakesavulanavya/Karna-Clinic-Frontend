import axios from "axios";
import { supabase } from "@/lib/supabase";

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
    const response = await api.get(API_URL);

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
| UPLOAD DOCTOR IMAGE TO SUPABASE STORAGE
|--------------------------------------------------------------------------
*/

export const uploadDoctorImage =
  async (file) => {
    const fileExt = file.name.split(".").pop();

    const fileName =
      `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2)}.${fileExt}`;

    const filePath = `doctors/${fileName}`;

    const { error } =
      await supabase.storage
        .from("doctor-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

    if (error) {
      console.error(error);
      throw error;
    }

    const { data } =
      supabase.storage
        .from("doctor-images")
        .getPublicUrl(filePath);

    return data.publicUrl;
  };