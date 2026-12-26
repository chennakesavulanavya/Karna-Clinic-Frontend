import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Activity,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  HeartPulse,
  Info as InfoIcon,
  Mail,
  Phone,
  PlayCircle,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

import DoctorLayout from "@/layouts/DoctorLayout";
import MeetingStatusAction from "@/components/meeting/MeetingStatusAction";
import ReportsViewerModal from "@/components/reports/ReportsViewerModal";

import {
  getPatientDetails,
  startConsultation,
} from "@/services/doctorDashboardService";

import { getCurrentDoctor } from "@/services/doctorAuthService";

/**
 * Doctor pre-consultation patient review page (`/doctor/patient/:appointmentId`).
 *
 * Loads an appointment scoped to `doctor.doctorId` (`GET /api/doctor/patient/{doctorId}/{appointmentId}`).
 * Clicking "Start Consultation" calls `PUT /api/doctor/consultation/start/{doctorId}/{appointmentId}`
 * (sets status to `IN_PROGRESS`) and navigates to `/doctor/consultation/{id}`.
 *
 * Documented mismatches preserved unchanged:
 * - Displays `appointment.symptoms` and `appointment.gender`, though `Appointment`
 *   stores `issue` and omits `gender`.
 * - Payment green styling checks `"paid"` instead of `"SUCCESS"`.
 *
 * @returns {JSX.Element} Patient review screen inside `DoctorLayout`.
 */
export default function PatientDetails() {
  const navigate = useNavigate();

  const { appointmentId } = useParams();

  const doctor = getCurrentDoctor();

  const [appointment, setAppointment] = useState(null);

  const [loading, setLoading] = useState(true);

  const [starting, setStarting] = useState(false);
  const [showReports, setShowReports] = useState(false);

  const handleStartConsultation = async () => {
    if (!doctor?.doctorId || !appointment?.id) {
      alert("Doctor or appointment information is missing.");
      return;
    }

    try {
      setStarting(true);

      await startConsultation(
        doctor.doctorId,
        appointment.id,
      );

      navigate(`/doctor/consultation/${appointment.id}`);
    } catch (error) {
      console.error("Failed to start consultation:", error?.response?.status || "request_error");
      alert("Unable to start consultation.");
    } finally {
      setStarting(false);
    }
  };

  useEffect(() => {
    const fetchPatient = async () => {
      if (!doctor?.doctorId || !appointmentId) {
        setLoading(false);
        return;
      }

      try {
        const data = await getPatientDetails(
          doctor.doctorId,
          appointmentId,
        );

        setAppointment(data);
      } catch (error) {
        console.error("Failed to load patient details:", error?.response?.status || "request_error");
        setAppointment(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [doctor?.doctorId, appointmentId]);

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
              Loading patient details...
            </p>
          </div>
        </div>
      </DoctorLayout>
    );
  }

  if (!appointment) {
    return (
      <DoctorLayout>
        <div className="mx-auto max-w-3xl">
          <div
            className="
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-7
              shadow-sm
              dark:border-slate-800
              dark:bg-slate-900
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
                  bg-red-500/10
                  text-red-600
                  dark:text-red-400
                "
              >
                <InfoIcon size={21} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Patient not found
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  The patient details could not be loaded for this
                  appointment.
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate(-1)}
              className="
                mt-6
                inline-flex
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
                transition
                hover:bg-slate-50
                dark:border-slate-700
                dark:bg-slate-950
                dark:text-slate-200
                dark:hover:bg-slate-800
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

  return (
    <DoctorLayout>
      <div className="mx-auto w-full max-w-6xl">
        {/* Header */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
              <Stethoscope size={17} />
              Patient Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Patient Details
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Review appointment and medical information before
              starting the consultation.
            </p>
          </div>

          <button
            onClick={() => navigate(-1)}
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

        {/* Appointment Overview */}

        <section
          className="
            mb-6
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
          <div
            className="
              flex
              flex-col
              gap-4
              border-b
              border-slate-200
              p-5
              sm:flex-row
              sm:items-center
              sm:justify-between
              dark:border-slate-800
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
                  bg-green-500/10
                  text-green-600
                  dark:text-green-400
                "
              >
                <HeartPulse size={23} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Appointment
                </p>

                <h2 className="mt-1 font-bold text-slate-900 dark:text-white">
                  {appointment.fullName || "Patient"}
                </h2>

                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  ID: {appointment.id || "-"}
                </p>
              </div>
            </div>

            <StatusBadge status={appointment.status} />
          </div>

          <div className="p-5 pb-0">
            <MeetingStatusAction appointment={appointment} />
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <OverviewItem
              icon={<CalendarDays size={18} />}
              label="Appointment Date"
              value={appointment.appointmentDate}
            />

            <OverviewItem
              icon={<Clock3 size={18} />}
              label="Time Slot"
              value={appointment.slot}
            />

            <OverviewItem
              icon={<CreditCard size={18} />}
              label="Payment"
              value={appointment.paymentStatus}
              success={
                String(appointment.paymentStatus || "").toLowerCase() ===
                "paid"
              }
            />

            <OverviewItem
              icon={<FileText size={18} />}
              label="Appointment ID"
              value={appointment.id}
            />
          </div>
        </section>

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
            description="Contact and personal details provided for this appointment."
          />

          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoCard
              icon={<UserRound size={18} />}
              title="Patient Name"
              value={appointment.fullName}
            />

            <InfoCard
              icon={<Activity size={18} />}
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
              icon={<UserRound size={18} />}
              title="Gender"
              value={appointment.gender}
            />

            <InfoCard
              icon={<Phone size={18} />}
              title="Phone"
              value={appointment.phone}
            />

            <InfoCard
              icon={<Mail size={18} />}
              title="Email"
              value={appointment.email}
            />

            <InfoCard
              icon={<ShieldCheck size={18} />}
              title="Payment Status"
              value={appointment.paymentStatus}
            />
          </div>
        </section>

        {/* Medical Information */}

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
            title="Medical Information"
            description="Symptoms and health concerns submitted by the patient."
          />

          <div className="p-5">
            <div
              className="
                rounded-xl
                border
                border-slate-200
                bg-slate-50
                p-5
                dark:border-slate-700
                dark:bg-slate-950
              "
            >
              <div className="mb-3 flex items-center gap-2">
                <HeartPulse
                  size={17}
                  className="text-green-600 dark:text-green-400"
                />

                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Symptoms / Concerns
                </h3>
              </div>

              <p
                className="
                  whitespace-pre-wrap
                  text-sm
                  leading-7
                  text-slate-700
                  dark:text-slate-300
                "
              >
                {appointment.symptoms || "Not provided"}
              </p>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowReports(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-sm font-semibold text-purple-600 transition hover:bg-purple-500/20 dark:text-purple-300"
              >
                <FileText size={16} />
                View Medical Reports
              </button>
            </div>
          </div>
        </section>

        {showReports && (
          <ReportsViewerModal
            appointmentDbId={appointment.id}
            authScope="doctor"
            onClose={() => setShowReports(false)}
          />
        )}

        {/* Action Panel */}

        <section
          className="
            mt-6
            flex
            flex-col
            gap-4
            rounded-2xl
            border
            border-green-200
            bg-green-50
            p-5
            shadow-sm
            sm:flex-row
            sm:items-center
            sm:justify-between
            dark:border-green-900/50
            dark:bg-green-950/20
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
                bg-green-100
                text-green-600
                dark:bg-green-900/30
                dark:text-green-400
              "
            >
              <Stethoscope size={19} />
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Ready to begin?
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Start the consultation when you are ready to review
                the patient's condition.
              </p>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <button
              onClick={() => navigate(-1)}
              disabled={starting}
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
                disabled:cursor-not-allowed
                disabled:opacity-60
                dark:border-slate-700
                dark:bg-slate-900
                dark:text-slate-200
                dark:hover:bg-slate-800
              "
            >
              <ArrowLeft size={17} />
              Back
            </button>

            <button
              onClick={handleStartConsultation}
              disabled={starting}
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
                shadow-green-600/20
                transition
                hover:bg-green-500
                focus:outline-none
                focus:ring-4
                focus:ring-green-500/20
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {starting ? (
                <>
                  <span
                    className="
                      h-4
                      w-4
                      animate-spin
                      rounded-full
                      border-2
                      border-white/40
                      border-t-white
                    "
                  />
                  Starting...
                </>
              ) : (
                <>
                  <PlayCircle size={18} />
                  Start Consultation
                </>
              )}
            </button>
          </div>
        </section>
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

function OverviewItem({ icon, label, value, success = false }) {
  return (
    <div
      className="
        flex
        min-h-[76px]
        items-center
        gap-3
        rounded-xl
        border
        border-slate-200
        bg-slate-50
        p-4
        dark:border-slate-700
        dark:bg-slate-950
      "
    >
      <div
        className="
          flex
          h-9
          w-9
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
          {label}
        </p>

        <p
          className={`
            mt-1
            truncate
            text-sm
            font-semibold
            ${
              success
                ? "text-green-600 dark:text-green-400"
                : "text-slate-900 dark:text-white"
            }
          `}
        >
          {value || "-"}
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

        <p className="mt-1 break-words text-sm font-semibold text-slate-900 dark:text-white">
          {value || "-"}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || "").toUpperCase();

  const isCompleted = normalized === "COMPLETED";
  const isCancelled = normalized === "CANCELLED";
  const isInProgress = normalized === "IN_PROGRESS";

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
              : isInProgress
                ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
        }
      `}
    >
      <CheckCircle2 size={14} />
      {status || "PENDING"}
    </span>
  );
}
