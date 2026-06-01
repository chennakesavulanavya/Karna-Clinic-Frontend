import { useState } from "react";

import { AppointmentContext }
from "./appointment-context";

export function AppointmentProvider({
  children,
}) {
  const [appointmentData, setAppointmentData] =
    useState({
      fullName: "",
      age: "",
      gender: "",
      phone: "",
      email: "",
      issue: "",
      investigations: "",
      consent: false,
      selectedDate: null,
      slot: "",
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