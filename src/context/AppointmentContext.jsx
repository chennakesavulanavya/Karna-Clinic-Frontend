import { useState } from "react";

import { AppointmentContext }
from "./appointment-context";

export function AppointmentProvider({
  children,
}) {
  const [appointmentData, setAppointmentData] =
    useState({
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
      slot: "",

      // Doctor Selection
      selectedDoctorId: "",
      selectedDoctorName: "",
      selectedDoctorSpecialization: "",
      selectedDoctorPhoto: "",
      consultationFee: 350,

      // Files
      files: [],
    });

  return (
    <AppointmentContext.Provider
      value={{
        appointmentData,
        setAppointmentData,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
}