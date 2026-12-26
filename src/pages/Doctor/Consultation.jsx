import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";

import {
  Activity,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  HeartPulse,
  Info,
  Mars,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Venus,
} from "lucide-react";

import DoctorLayout from "@/layouts/DoctorLayout";
import MeetingStatusAction from "@/components/meeting/MeetingStatusAction";

import { getCurrentDoctor } from "@/services/doctorAuthService";

import { getPatientDetails } from "@/services/doctorDashboardService";
import { getAdminAuthHeaders, handleUnauthorizedStatus } from "@/utils/authHeaders";

/**
 * Active consultation summary page (`/doctor/consultation/:appointmentId`).
 *
 * Displays patient metadata, appointment status, and symptoms before proceeding
 * to prescription authoring (`/doctor/prescription/{appointment.id}`).
 *
 * Implementation notes:
 * - Contains an `isAdmin` pathname branch (`location.pathname.startsWith("/admin")`)
 *   and always renders inside `DoctorLayout`, though `AppRoutes.jsx` currently mounts
 *   this component only under `/doctor/consultation/:appointmentId`.
 * - Reads `appointment.symptoms` and `appointment.gender` (backend exposes `issue`, no `gender`).
 *
 * @returns {JSX.Element} Consultation workspace inside `DoctorLayout`.
 */
export default function Consultation() {
  const navigate = useNavigate();

  const location = useLocation();

  const { appointmentId } = useParams();

  const isAdmin = location.pathname.startsWith("/admin");

  const doctor = isAdmin ? null : getCurrentDoctor();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPatient = async () => {
      try {
        setLoading(true);
        setError("");

        let data;

        if (isAdmin) {
          const response = await fetch(
            `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"}/api/admin/consultations/patient/${appointmentId}`,
            {
              headers: getAdminAuthHeaders(),
            },
          );

          if (response.status === 401 || response.status === 403) {
            handleUnauthorizedStatus(response.status, "admin");
            throw new Error("Admin authentication required");
          }

          if (!response.ok) {
            throw new Error("Failed to load patient details");
          }

          data = await response.json();
        } else {
          if (!doctor?.doctorId) {
            throw new Error("Doctor information not found");
          }

          data = await getPatientDetails(
            doctor.doctorId,
            appointmentId,
          );
        }

        setAppointment(data);
      } catch (error) {
        console.error("Failed to load consultation:", error?.response?.status || "request_error");
        setError("Unable to load consultation details.");
      } finally {
        setLoading(false);
      }
    };

    loadPatient();
  }, [appointmentId, isAdmin, doctor?.doctorId]);

  const handleBack = () => {
    navigate(-1);
  };

  const handlePrescription = () => {
    navigate(
      isAdmin
        ? `/admin/prescription/${appointment.id}`
        : `/doctor/prescription/${appointment.id}`,
    );
  };

  if (loading) {
    return (
      <DoctorLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div
              className="
                h-10
                w-10
                animate-spin
                rounded-full
                border-4
                border-slate-200
                border-t-green-600
                dark:border-slate-700
                dark:border-t-green-500
              "
            />
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Loading consultation...
            </p>
          </div>
        </div>
      </DoctorLayout>
    );
  }

  if (error || !appointment) {
    return (
      <DoctorLayout>
        <div className="mx-auto max-w-3xl">
          <div
            className="
              rounded-2xl
              border
              border-red-200
              bg-red-50
              p-6
              dark:border-red-900/50
              dark:bg-red-950/20
            "
          >
            <div className="flex items-start gap-4">
              <div
                className="
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-red-100
                  text-red-600
                  dark:bg-red-900/30
                  dark:text-red-400
                "
              >
                <Info size={21} />
              </div>

              <div>
                <h2 className="font-bold text-red-800 dark:text-red-300">
                  Consultation unavailable
                </h2>

                <p className="mt-1 text-sm text-red-700 dark:text-red-400">
                  {error || "Patient details could not be found."}
                </p>
              </div>
            </div>

            <button
              onClick={handleBack}
              className="
                mt-5
                inline-flex
                items-center
                gap-2
                rounded-xl
                border
                border-red-200
                bg-white
                px-4
                py-2.5
                text-sm
                font-semibold
                text-red-700
                transition
                hover:bg-red-50
                dark:border-red-900/60
                dark:bg-slate-900
                dark:text-red-300
                dark:hover:bg-red-950/30
              "
            >
              <ArrowLeft size={17} />
              Go Back
            </button>
          </div>
        </div>
      </DoctorLayout>
    );
  }

  const isMale =
    String(appointment.gender || "").toLowerCase() === "male";

  const isFemale =
    String(appointment.gender || "").toLowerCase() === "female";

  return (
    <DoctorLayout>
      <div className="mx-auto w-full max-w-6xl">
        {/* Page Header */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
              <Stethoscope size={17} />
              {isAdmin ? "Admin Portal" : "Doctor Portal"}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Patient Consultation
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Review the patient's appointment information and symptoms
              before completing the consultation.
            </p>
          </div>

          <button
            onClick={handleBack}
            className="
              inline-flex
              w-fit
              items-center
              gap-2
              rounded-xl
              border
              border-slate-200
              bg-white
              px-4
              py-2.5
              text-sm
              font-semibold
              text-slate-700
              shadow-sm
              transition
              hover:bg-slate-50
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-slate-200
              dark:hover:bg-slate-800
            "
          >
            <ArrowLeft size={17} />
            Back
          </button>
        </div>

        {/* Appointment Status */}

        <div
          className="
            mb-6
            flex
            flex-col
            gap-4
            rounded-2xl
            border
            border-green-200
            bg-green-50
            p-5
            sm:flex-row
            sm:items-center
            sm:justify-between
            dark:border-green-900/50
            dark:bg-green-950/20
          "
        >
          <div className="flex items-center gap-4">
            <div
              className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-green-100
                text-green-600
                dark:bg-green-900/30
                dark:text-green-400
              "
            >
              <HeartPulse size={23} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-green-700 dark:text-green-400">
                Consultation
              </p>

              <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                Appointment #{appointment.id}
              </p>
            </div>
          </div>

          <StatusBadge status={appointment.status} />
        </div>

        {/* Google Meet status & Join button (hidden whenever link is missing/pending/failed). */}
        <div className="mb-6">
          <MeetingStatusAction appointment={appointment} />
        </div>

        {/* Patient Information */}

        <section
          className="
            overflow-hidden
            rounded-2xl
            border
            border-slate-200
            bg-white
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <SectionHeader
            icon={<UserRound size={20} />}
            title="Patient Information"
            description="Basic details associated with this appointment."
          />

          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoCard
              icon={<UserRound size={18} />}
              title="Patient"
              value={appointment.fullName}
            />

            <InfoCard
              icon={<CalendarDays size={18} />}
              title="Age"
              value={
                appointment.age !== null &&
                appointment.age !== undefined &&
                appointment.age !== ""
                  ? `${appointment.age} years`
                  : "-"
              }
            />

            <InfoCard
              icon={
                isMale ? (
                  <Mars size={18} />
                ) : isFemale ? (
                  <Venus size={18} />
                ) : (
                  <UserRound size={18} />
                )
              }
              title="Gender"
              value={appointment.gender}
            />

            <InfoCard
              icon={<ClipboardList size={18} />}
              title="Appointment Time"
              value={appointment.slot}
            />

            <InfoCard
              icon={<Activity size={18} />}
              title="Appointment Status"
              value={appointment.status}
            />

            <InfoCard
              icon={<FileText size={18} />}
              title="Appointment ID"
              value={appointment.id}
            />
          </div>
        </section>

        {/* Symptoms */}

        <section
          className="
            mt-6
            overflow-hidden
            rounded-2xl
            border
            border-slate-200
            bg-white
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <SectionHeader
            icon={<Activity size={20} />}
            title="Patient Symptoms"
            description="Symptoms or concerns submitted during appointment booking."
          />

          <div className="p-5">
            <div
              className="
                rounded-xl
                border
                border-slate-200
                bg-slate-50
                p-5
                text-sm
                leading-7
                text-slate-700
                whitespace-pre-wrap
                dark:border-slate-700
                dark:bg-slate-950
                dark:text-slate-300
              "
            >
              {appointment.symptoms || "No symptoms were provided."}
            </div>
          </div>
        </section>

        {/* Consultation Actions */}

        <div
          className="
            mt-6
            flex
            flex-col
            gap-4
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-5
            shadow-sm
            sm:flex-row
            sm:items-center
            sm:justify-between
            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-green-500/10
                text-green-600
                dark:text-green-400
              "
            >
              <ShieldCheck size={19} />
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Ready to complete consultation?
              </h3>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Review the symptoms and continue to create the patient's
                digital prescription.
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <button
              onClick={handleBack}
              className="
                inline-flex
                h-11
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-slate-200
                bg-white
                px-5
                text-sm
                font-semibold
                text-slate-700
                transition
                hover:bg-slate-50
                dark:border-slate-700
                dark:bg-slate-950
                dark:text-slate-200
                dark:hover:bg-slate-800
              "
            >
              <ArrowLeft size={17} />
              Back
            </button>

            <button
              onClick={handlePrescription}
              className="
                inline-flex
                h-11
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-green-600
                px-5
                text-sm
                font-semibold
                text-white
                shadow-sm
                transition
                hover:bg-green-500
                focus:outline-none
                focus:ring-2
                focus:ring-green-500/30
              "
            >
              <FileText size={17} />
              Write Prescription
            </button>
          </div>
        </div>
      </div>
    </DoctorLayout>
  );
}

function SectionHeader({ icon, title, description }) {
  return (
    <div
      className="
        flex
        items-center
        gap-4
        border-b
        border-slate-200
        px-5
        py-5
        dark:border-slate-800
      "
    >
      <div
        className="
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-xl
          bg-green-500/10
          text-green-600
          dark:text-green-400
        "
      >
        {icon}
      </div>

      <div>
        <h2 className="font-bold text-slate-900 dark:text-white">
          {title}
        </h2>

        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

function InfoCard({ icon, title, value }) {
  return (
    <div
      className="
        flex
        min-h-[82px]
        items-center
        gap-3
        rounded-xl
        border
        border-slate-200
        bg-slate-50
        p-4
        transition
        dark:border-slate-700
        dark:bg-slate-950
      "
    >
      <div
        className="
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-lg
          bg-white
          text-slate-500
          shadow-sm
          dark:bg-slate-900
          dark:text-slate-400
        "
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {title}
        </p>

        <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
          {value || "-"}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalizedStatus = String(status || "").toUpperCase();

  const isCompleted = normalizedStatus === "COMPLETED";
  const isCancelled = normalizedStatus === "CANCELLED";

  return (
    <span
      className={`
        inline-flex
        w-fit
        items-center
        gap-2
        rounded-full
        px-3
        py-1.5
        text-xs
        font-semibold
        ${
          isCompleted
            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
            : isCancelled
              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
              : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
        }
      `}
    >
      <CheckCircle2 size={14} />
      {status || "PENDING"}
    </span>
  );
}
