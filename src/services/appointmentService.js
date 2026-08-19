const API = `${import.meta.env.VITE_API_BASE_URL}/api/appointments`;

/* -----------------------------
   Save Appointment
------------------------------ */

export async function saveAppointment(appointmentData) {
  console.log("Sending:", appointmentData);

  const response = await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(appointmentData),
  });

  console.log("Status:", response.status);

  const data = await response.text();

  console.log("Response:", data);

  if (!response.ok) {
    throw new Error(data);
  }

  return JSON.parse(data);
}

/* -----------------------------
   Get Available Slots
------------------------------ */

export async function getAvailableSlots(doctorId, appointmentDate) {
  if (!doctorId || !appointmentDate) {
    return [];
  }

  const response = await fetch(
    `${API}/available-slots?doctorId=${doctorId}&date=${appointmentDate}`,
  );

  if (!response.ok) {
    throw new Error("Failed to load available slots");
  }

  return await response.json();
}

/* -----------------------------
   Upload Payment Screenshot
------------------------------ */

export const uploadPaymentScreenshot = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(`${API}/upload-screenshot`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Screenshot upload failed");
  }

  return await response.text();
};

/* -----------------------------
   Upload Medical Reports
------------------------------ */

export const uploadMedicalReports = async (files) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("files", file);
  });

  const response = await fetch(`${API}/upload-medical-reports`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Medical report upload failed");
  }

  return await response.json();
};
