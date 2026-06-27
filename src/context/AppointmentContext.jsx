import { useEffect, useState } from "react";

import { AppointmentContext } from "./appointment-context";

const STORAGE_KEY = "appointmentData";

const defaultAppointmentData = {
  // Patient Details
  fullName: "",
  age: "",
  gender: "",
  phone: "",
  email: "",

  // Medical Information
  issue: "",
  investigations: "",

  // Consent
  consent: false,

  // Slot Selection
  selectedDate: null,
  appointmentDate: "",
  slot: "",

  // Doctor Selection
  selectedDoctorId: "",
  selectedDoctorName: "",
  selectedDoctorSpecialization: "",
  selectedDoctorPhoto: "",
  consultationFee: 350,

  // Files
  files: [],
};

export function AppointmentProvider({
  children,
}) {
  const [appointmentData, setAppointmentData] =
    useState(() => {
      try {
        const savedData =
          localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
          return defaultAppointmentData;
        }

        return {
          ...defaultAppointmentData,
          ...JSON.parse(savedData),
        };
      } catch (error) {
        console.error(
          "Unable to restore appointment data:",
          error
        );

        localStorage.removeItem(STORAGE_KEY);

        return defaultAppointmentData;
      }
    });

  /* ----------------------------
      Persist Appointment Data
  -----------------------------*/

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(appointmentData)
      );
    } catch (error) {
      console.error(
        "Unable to save appointment data:",
        error
      );
    }
  }, [appointmentData]);

  /* ----------------------------
      Clear Appointment
  -----------------------------*/

  const clearAppointmentData = () => {
    localStorage.removeItem(STORAGE_KEY);

    localStorage.removeItem("appointmentStep");

    setAppointmentData(defaultAppointmentData);
  };

  return (
    <AppointmentContext.Provider
      value={{
        appointmentData,
        setAppointmentData,
        clearAppointmentData,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
}