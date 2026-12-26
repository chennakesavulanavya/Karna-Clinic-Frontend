import { Navigate } from "react-router-dom";

import { hasValidDoctorSession } from "@/utils/authHeaders";

/**
 * Client-side route guard protecting `/doctor/*` pages in `AppRoutes.jsx`.
 *
 * Allows both ordinary doctors (`role === "DOCTOR"`) and the designated admin doctor
 * (`role === "ADMIN"`) when `localStorage["doctor"]` contains a valid, unexpired
 * matching Bearer token (Phase 3.5.43). Clears stale/invalid doctor sessions.
 *
 * Security note: UX navigation guard only; Spring Boot always enforces server-side
 * HMAC verification, active-account checks, roles, and ownership rules on every request.
 *
 * @param {{ children: React.ReactNode }} props Protected doctor portal element.
 * @returns {JSX.Element} Child component or `<Navigate>` redirect.
 */
export default function DoctorProtectedRoute({
  children,
}) {
  if (!hasValidDoctorSession()) {
    return (
      <Navigate
        to="/doctor/login"
        replace
      />
    );
  }

  return children;
}