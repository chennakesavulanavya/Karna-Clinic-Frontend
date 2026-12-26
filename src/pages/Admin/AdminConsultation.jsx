import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  UserRound,
  VenusAndMars,
  Clock3,
  Stethoscope,
  RefreshCw,
} from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";

import {
  getAdminPatientDetails,
} from "@/services/adminConsultationService";

/**
 * Admin patient consultation detail page (`/admin/consultation/:appointmentId`).
 *
 * Loads appointment details from `GET /api/admin/consultations/patient/{appointmentId}`
 * and navigates to `/admin/prescription/{appointment.id}` when clicking "Write Prescription".
 *
 * Documented mismatches preserved unchanged:
 * - Reads `appointment.symptoms` and `appointment.gender`, whereas the backend
 *   `Appointment` entity exposes `issue` and has no `gender` field.
 * - Navigating to `/admin/prescription/{id}` currently hits `Doctor/Prescription.jsx`
 *   (history list) instead of `Doctor/WritePrescription.jsx` due to `AppRoutes.jsx`.
 *
 * @returns {JSX.Element} Admin consultation review page inside `AdminLayout`.
 */
export default function AdminConsultation() {
  const { appointmentId } = useParams();

  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);

  const [loading, setLoading] = useState(true);

  /*
  |--------------------------------------------------------------------------
  | LOAD PATIENT DETAILS
  |--------------------------------------------------------------------------
  */

  const loadPatient = async () => {
    try {
      setLoading(true);

      const data = await getAdminPatientDetails(appointmentId);

      setAppointment(data);
    } catch (error) {
      console.error("Failed to load patient details:", error?.response?.status || "request_error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchPatient = async () => {
      await loadPatient();
    };
    fetchPatient();
  }, [appointmentId]);

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <AdminLayout>
        <div
          className="
            flex
            min-h-[60vh]
            items-center
            justify-center
          "
        >
          <div className="text-center">

            <RefreshCw
              size={32}
              className="
                mx-auto
                animate-spin
                text-green-600
                dark:text-green-400
              "
            />

            <p className="mt-4 font-medium text-slate-600 dark:text-slate-300">
              Loading patient details...
            </p>

          </div>
        </div>
      </AdminLayout>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ERROR / NOT FOUND
  |--------------------------------------------------------------------------
  */

  if (!appointment) {
    return (
      <AdminLayout>
        <div
          className="
            flex
            min-h-[60vh]
            items-center
            justify-center
          "
        >
          <div
            className="
              w-full
              max-w-md
              rounded-3xl
              border
              border-slate-200
              bg-white
              p-8
              text-center
              shadow-sm
              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <div
              className="
                mx-auto
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-red-500/10
                text-red-500
              "
            >
              <UserRound size={27} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
              Patient not found
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              We could not load the consultation details.
            </p>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="
                mt-6
                inline-flex
                items-center
                gap-2
                rounded-xl
                bg-slate-700
                px-5
                py-3
                text-sm
                font-semibold
                text-white
                transition
                hover:bg-slate-800
              "
            >
              <ArrowLeft size={17} />
              Go Back
            </button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | MAIN
  |--------------------------------------------------------------------------
  */

  return (
    <AdminLayout>
      <div className="mx-auto w-full max-w-7xl space-y-6 sm:space-y-8">

        {/* ================================================================
            HEADER
        ================================================================ */}

        <section>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
                <Stethoscope size={18} />
                <span>Admin Portal</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Patient Consultation
              </h1>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 sm:text-base">
                Review patient information before writing the prescription.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-slate-300
                bg-white
                px-5
                py-3
                text-sm
                font-semibold
                text-slate-700
                transition
                hover:bg-slate-50
                dark:border-slate-700
                dark:bg-slate-900
                dark:text-slate-200
                dark:hover:bg-slate-800
                sm:w-auto
              "
            >
              <ArrowLeft size={17} />
              Back
            </button>

          </div>
        </section>

        {/* ================================================================
            PATIENT SUMMARY
        ================================================================ */}

        <section
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-5
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
            sm:rounded-3xl
            sm:p-6
          "
        >

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

            <div
              className="
                flex
                h-16
                w-16
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-green-500/10
                text-green-600
                dark:text-green-400
              "
            >
              <UserRound size={32} />
            </div>

            <div className="min-w-0 flex-1">

              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {appointment.fullName || "Unknown Patient"}
              </h2>

              {appointment.appointmentId && (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Appointment ID:{" "}
                  <span className="font-medium">
                    {appointment.appointmentId}
                  </span>
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">

                <span
                  className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-full
                    bg-green-500/10
                    px-3
                    py-1.5
                    text-xs
                    font-semibold
                    text-green-600
                    dark:text-green-400
                  "
                >
                  <CheckCircle2 size={14} />
                  {appointment.status || "BOOKED"}
                </span>

              </div>

            </div>

          </div>
        </section>

        {/* ================================================================
            PATIENT INFORMATION
        ================================================================ */}

        <section>

          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Patient Information
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Basic details related to this consultation.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            <InfoCard
              icon={UserRound}
              title="Patient"
              value={appointment.fullName}
            />

            <InfoCard
              icon={CalendarDays}
              title="Age"
              value={appointment.age}
            />

            <InfoCard
              icon={VenusAndMars}
              title="Gender"
              value={appointment.gender}
            />

            <InfoCard
              icon={Clock3}
              title="Consultation Time"
              value={appointment.slot}
            />

            <InfoCard
              icon={CheckCircle2}
              title="Status"
              value={appointment.status}
              status
            />

          </div>
        </section>

        {/* ================================================================
            SYMPTOMS
        ================================================================ */}

        <section
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
            sm:rounded-3xl
          "
        >

          <div className="border-b border-slate-200 p-5 dark:border-slate-800 sm:p-6">

            <div className="flex items-center gap-3">

              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-blue-500/10
                  text-blue-600
                  dark:text-blue-400
                "
              >
                <ClipboardList size={21} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Symptoms
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Patient-reported symptoms
                </p>
              </div>

            </div>

          </div>

          <div className="p-5 sm:p-6">

            <div
              className="
                min-h-[120px]
                rounded-2xl
                bg-slate-50
                p-5
                text-sm
                leading-7
                text-slate-700
                dark:bg-slate-800
                dark:text-slate-200
              "
            >
              {appointment.symptoms || "No symptoms provided."}
            </div>

          </div>

        </section>

        {/* ================================================================
            ACTIONS
        ================================================================ */}

        <section
          className="
            rounded-2xl
            border
            border-green-200
            bg-green-50
            p-5
            dark:border-green-900/50
            dark:bg-green-950/20
            sm:rounded-3xl
            sm:p-6
          "
        >

          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

            <div className="flex items-start gap-4">

              <div
                className="
                  flex
                  h-12
                  w-12
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-green-500/10
                  text-green-600
                  dark:text-green-400
                "
              >
                <FileText size={24} />
              </div>

              <div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Ready for Prescription
                </h2>

                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Review the patient information and continue to write the
                  consultation prescription.
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={() =>
                navigate(`/admin/prescription/${appointment.id}`)
              }
              className="
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-green-600
                px-6
                py-3.5
                text-sm
                font-semibold
                text-white
                shadow-sm
                transition
                hover:bg-green-700
                sm:w-auto
              "
            >
              <FileText size={18} />
              Write Prescription
            </button>

          </div>

        </section>

      </div>
    </AdminLayout>
  );
}

/*
|--------------------------------------------------------------------------
| INFO CARD
|--------------------------------------------------------------------------
*/

function InfoCard({
  icon: Icon,
  title,
  value,
  status = false,
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-5
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div className="flex items-start gap-4">

        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-slate-100
            text-slate-600
            dark:bg-slate-800
            dark:text-slate-300
          "
        >
          <Icon size={19} />
        </div>

        <div className="min-w-0">

          <p className="text-sm text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <p
            className={`mt-1 truncate text-base font-semibold ${
              status
                ? "text-green-600 dark:text-green-400"
                : "text-slate-900 dark:text-white"
            }`}
          >
            {value || "-"}
          </p>

        </div>

      </div>
    </div>
  );
}