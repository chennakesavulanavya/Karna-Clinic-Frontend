import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Home from "@/pages/Home/Home";
import Appointment from "@/pages/Appointment/Appointment";
import AppointmentSuccess from "@/pages/Success/AppointmentSuccess";
import About from "@/pages/About/About";

import AdminDashboard from "@/pages/Admin/AdminDashboard";
import ManageAppointments from "@/pages/Admin/ManageAppointments";
import AdminLogin from "@/pages/Admin/AdminLogin";
import AdminProtectedRoute from "@/pages/Admin/AdminProtectedRoute";
import AdminSettings from "@/pages/Admin/AdminSettings";
import ManageDoctors from "@/pages/Admin/ManageDoctors";

import TermsAndConditions from "@/pages/TermsAndConditions/TermsAndConditions";
import PrivacyPolicy from "@/pages/PrivacyPolicy/PrivacyPolicy";
import RefundPolicy from "@/pages/RefundPolicy/RefundPolicy";
import ContactUs from "@/pages/ContactUs/ContactUs";
import Analytics from "@/components/Analytics";

function AppRoutes() {
  return (
    <BrowserRouter>
    <Analytics />
      <Routes>

        {/* PUBLIC ROUTES */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/appointment"
          element={<Appointment />}
        />

        <Route
          path="/success/appointment"
          element={<AppointmentSuccess />}
        />

        {/* LEGAL ROUTES */}

        <Route
          path="/terms-and-conditions"
          element={<TermsAndConditions />}
        />

        <Route
          path="/privacy-policy"
          element={<PrivacyPolicy />}
        />

        <Route
          path="/refund-policy"
          element={<RefundPolicy />}
        />

        <Route
          path="/contact-us"
          element={<ContactUs />}
        />

        {/* ADMIN LOGIN */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* PROTECTED ADMIN ROUTES */}

        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/appointments"
          element={
            <AdminProtectedRoute>
              <ManageAppointments />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/settings"
          element={
            <AdminProtectedRoute>
              <AdminSettings />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/doctors"
          element={
            <AdminProtectedRoute>
              <ManageDoctors />
            </AdminProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;