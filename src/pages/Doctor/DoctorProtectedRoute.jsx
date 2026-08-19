import { Navigate } from "react-router-dom";

import { getCurrentDoctor } from "@/services/doctorAuthService";

export default function DoctorProtectedRoute({
  children,
}) {
  const doctor = getCurrentDoctor();

  // No login session
  if (!doctor) {
    return (
      <Navigate
        to="/doctor/login"
        replace
      />
    );
  }

  // Extra security check
  if (doctor.role !== "DOCTOR") {
    localStorage.removeItem("doctor");

    return (
      <Navigate
        to="/doctor/login"
        replace
      />
    );
  }

  return children;
}