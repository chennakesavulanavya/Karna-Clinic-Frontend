import { BrowserRouter, Routes, Route } from "react-router-dom";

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
import AdminTodayConsultations from "@/pages/Admin/AdminTodayConsultations";
import AdminConsultation from "@/pages/Admin/AdminConsultation";
import SearchPrescription from "@/pages/Prescription/SearchPrescription";

import TermsAndConditions from "@/pages/TermsAndConditions/TermsAndConditions";
import PrivacyPolicy from "@/pages/PrivacyPolicy/PrivacyPolicy";
import RefundPolicy from "@/pages/RefundPolicy/RefundPolicy";
import ContactUs from "@/pages/ContactUs/ContactUs";
import Analytics from "@/components/Analytics";

import DoctorLogin from "@/pages/Doctor/DoctorLogin";
import DoctorDashboard from "@/pages/Doctor/DoctorDashboard";
import TodayAppointments from "@/pages/Doctor/TodayAppointments";
import UpcomingAppointments from "@/pages/Doctor/UpcomingAppointments";
import PatientDetails from "@/pages/Doctor/PatientDetails";
import Consultation from "@/pages/Doctor/Consultation";
import WritePrescription from "@/pages/Doctor/WritePrescription";
import Prescription from "@/pages/Doctor/Prescription";
import Profile from "@/pages/Doctor/Profile";
import ViewPrescription from "@/pages/Doctor/ViewPrescription";
import AdminCompletedConsultations from "@/pages/Admin/AdminCompletedConsultations";
import PublicPrescriptionView from "@/pages/Prescription/PublicPrescriptionView";

import DoctorProtectedRoute from "@/pages/Doctor/DoctorProtectedRoute";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Analytics />
      <Routes>
        {/* PUBLIC ROUTES */}

        <Route path="/" element={<Home />} />

        <Route path="/about" element={<About />} />

        <Route path="/appointment" element={<Appointment />} />

        <Route path="/success/appointment" element={<AppointmentSuccess />} />

        {/* LEGAL ROUTES */}

        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />

        <Route path="/privacy-policy" element={<PrivacyPolicy />} />

        <Route path="/refund-policy" element={<RefundPolicy />} />

        <Route path="/contact-us" element={<ContactUs />} />

        {/* ADMIN LOGIN */}

        <Route path="/admin/login" element={<AdminLogin />} />

        {/* DOCTOR LOGIN */}

        <Route path="/doctor/login" element={<DoctorLogin />} />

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
          path="/admin/consultations"
          element={
            <AdminProtectedRoute>
              <AdminTodayConsultations />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/completed-consultations"
          element={
            <AdminProtectedRoute>
              <AdminCompletedConsultations />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/consultation/:appointmentId"
          element={
            <AdminProtectedRoute>
              <AdminConsultation />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/prescription/:appointmentId"
          element={
            <AdminProtectedRoute>
              <Prescription />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/view-prescription/:appointmentId"
          element={
            <AdminProtectedRoute>
              <ViewPrescription />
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

        <Route path="/find-prescription" element={<SearchPrescription />} />

        {/* DOCTOR PROTECTED ROUTES */}

        <Route
          path="/doctor/dashboard"
          element={
            <DoctorProtectedRoute>
              <DoctorDashboard />
            </DoctorProtectedRoute>
          }
        />

        <Route
          path="/doctor/today"
          element={
            <DoctorProtectedRoute>
              <TodayAppointments />
            </DoctorProtectedRoute>
          }
        />

        <Route
          path="/doctor/prescription"
          element={
            <DoctorProtectedRoute>
              <Prescription />
            </DoctorProtectedRoute>
          }
        />

        <Route
          path="/doctor/upcoming"
          element={
            <DoctorProtectedRoute>
              <UpcomingAppointments />
            </DoctorProtectedRoute>
          }
        />

        <Route
          path="/doctor/patient/:appointmentId"
          element={
            <DoctorProtectedRoute>
              <PatientDetails />
            </DoctorProtectedRoute>
          }
        />

        <Route
          path="/doctor/consultation/:appointmentId"
          element={
            <DoctorProtectedRoute>
              <Consultation />
            </DoctorProtectedRoute>
          }
        />

        {/* PATIENT PRESCRIPTION */}

        <Route path="/search-prescription" element={<SearchPrescription />} />

        <Route
          path="/prescription/view/:appointmentId"
          element={<PublicPrescriptionView />}
        />

        <Route
          path="/doctor/prescription/:appointmentId"
          element={
            <DoctorProtectedRoute>
              <WritePrescription />
            </DoctorProtectedRoute>
          }
        />

        <Route
          path="/doctor/view-prescription/:appointmentId"
          element={
            <DoctorProtectedRoute>
              <ViewPrescription />
            </DoctorProtectedRoute>
          }
        />

        <Route
          path="/doctor/profile"
          element={
            <DoctorProtectedRoute>
              <Profile />
            </DoctorProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
