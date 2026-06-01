import { useContext } from "react";

import { AppointmentContext }
from "@/context/appointment-context";

export function useAppointment() {
  return useContext(AppointmentContext);
}