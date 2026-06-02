const API =
`${import.meta.env.VITE_API_BASE_URL}/api/appointments`;

export async function saveAppointment(
appointmentData
){

console.log(
"Sending:",
appointmentData
);

const response=
await fetch(
API,
{
method:"POST",

headers:{
"Content-Type":
"application/json"
},

body:JSON.stringify(
appointmentData)

}
);

console.log(
"Status:",
response.status
);

const data=
await response.text();

console.log(
"Response:",
data
);

if(!response.ok){

throw new Error(
data
);

}

return JSON.parse(
data
);

}

export const uploadPaymentScreenshot = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/api/appointments/upload-screenshot`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error("Screenshot upload failed");
  }

  return await response.text();
};

export const uploadMedicalReports =
  async (files) => {

    const formData =
      new FormData();

    files.forEach((file) => {

      formData.append(
        "files",
        file
      );

    });

    const response =
      await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/appointments/upload-medical-reports`,
        {
          method: "POST",
          body: formData,
        }
      );

    if (!response.ok) {

      throw new Error(
        "Medical report upload failed"
      );

    }

    return await response.json();
};