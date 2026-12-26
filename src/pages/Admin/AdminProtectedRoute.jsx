import { Navigate } from "react-router-dom";

import { hasValidAdminSession } from "@/utils/authHeaders";

/**
 * Client-side route guard protecting `/admin/*` pages inside `AppRoutes.jsx`.
 *
 * Verifies that `localStorage["adminToken"]` holds a non-empty, unexpired `ADMIN`
 * Bearer token (Phase 3.5.43) rather than trusting `adminLoggedIn` alone. Clears
 * expired/invalid admin session keys and redirects to `/admin/login`.
 *
 * Security note: UX/navigation guard only — Spring Boot always enforces server-side
 * HMAC verification, `ROLE_ADMIN`, active-account status, and designated admin doctor
 * checks on every API request.
 *
 * @param {{ children: React.ReactNode }} props Protected admin page element.
 * @returns {JSX.Element} Either the child page or a `<Navigate>` redirect.
 */
export default function AdminProtectedRoute({
  children,
}) {
  if (!hasValidAdminSession()) {
    return (
      <Navigate
        to="/admin/login"
        replace
      />
    );
  }

  return children;
}