import { useEffect, useState } from "react";

import { useNavigate, useParams, useLocation } from "react-router-dom";

import AdminLayout from "@/layouts/AdminLayout";
import DoctorLayout from "@/layouts/DoctorLayout";

import { getCurrentDoctor } from "@/services/doctorAuthService";

import {
  getPatientDetails,
  completeConsultation,
} from "@/services/doctorDashboardService";

import { savePrescription } from "@/services/prescriptionService";

import {
  getAdminPatientDetails,
  completeAdminConsultation,
} from "@/services/adminConsultationService";

import {
  User,
  CalendarDays,
  Clock,
  CircleCheck,
  VenusAndMars,
  FileText,
  Stethoscope,
  ClipboardList,
  ArrowLeft,
  Save,
  Loader2,
} from "lucide-react";

/**
 * Shared digital prescription authoring form (`WritePrescription.jsx`).
 *
 * Supports both Doctor (`/doctor/prescription/:appointmentId`) and Admin
 * (`/admin/prescription/:appointmentId`, intended) flows by inspecting
 * `location.pathname.startsWith("/admin")`:
 * 1. Loads appointment details from the matching role endpoint.
 * 2. Validates required `diagnosis` and `medicines` fields before submit.
 * 3. Calls `savePrescription` (`POST /api/prescription`) passing
 *    `appointmentId: appointment.id` (the numeric DB PK, matching what
 *    `PrescriptionService.savePrescription` parses with `Long.valueOf(...)`).
 *    Saving triggers patient email and WhatsApp notifications on the backend.
 * 4. Calls `completeConsultation` / `completeAdminConsultation` to mark status `COMPLETED`.
 * 5. Redirects to the corresponding `ViewPrescription` route.
 *
 * Note: Component is exported as `Prescription`, which shares its name with
 * `src/pages/Doctor/Prescription.jsx` (the history list). In `AppRoutes.jsx`,
 * `/admin/prescription/:appointmentId` currently points to the history list by mistake.
 *
 * @returns {JSX.Element} Prescription creation form wrapped in `AdminLayout` or `DoctorLayout`.
 */
export default function Prescription() {
  const { appointmentId } = useParams();

  const navigate = useNavigate();

  const location = useLocation();

  // Reuses this single form for both roles by switching API calls and layout based on URL prefix.
  const isAdmin = location.pathname.startsWith("/admin");

  // Only read doctor session state when outside `/admin` routes to avoid unnecessary coupling.
  const doctor = isAdmin ? null : getCurrentDoctor();

  const [appointment, setAppointment] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [prescription, setPrescription] = useState({
    diagnosis: "",
    medicines: "",
    dosage: "",
    advice: "",
    followUp: "",
  });

  /*
  |--------------------------------------------------------------------------
  | LOAD PATIENT DETAILS
  |--------------------------------------------------------------------------
  */

  // Loads the target appointment from either the admin or doctor endpoint so patient
  // identity fields can be shown for verification and copied into the prescription payload.
  useEffect(() => {
    const loadPatient = async () => {
      try {
        setLoading(true);
        setError("");

        let data;

        if (isAdmin) {
          data = await getAdminPatientDetails(appointmentId);
        } else {
          if (!doctor?.doctorId) {
            throw new Error("Doctor information not available");
          }

          data = await getPatientDetails(
            doctor.doctorId,
            appointmentId
          );
        }

        setAppointment(data);
      } catch (error) {
        console.error("Failed to load patient:", error?.response?.status || "request_error");

        setError(
          error?.message ||
            "Unable to load patient consultation details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadPatient();
  }, [appointmentId, isAdmin, doctor?.doctorId]);

  /*
  |--------------------------------------------------------------------------
  | UPDATE PRESCRIPTION FIELD
  |--------------------------------------------------------------------------
  */

  /** Functional state updater modifying a single prescription field while preserving sibling inputs. */
  const updatePrescription = (field, value) => {
    setPrescription((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | SAVE PRESCRIPTION
  |--------------------------------------------------------------------------
  */

  /**
   * Orchestrates the two-step prescription submission:
   * 1. Persists the prescription (`POST /api/prescription`) using `appointment.id`
   *    (numeric DB PK parsed by `PrescriptionService.savePrescription`), which also
   *    triggers Brevo email and WhatsApp "prescription ready" alerts server-side.
   * 2. Immediately marks the parent appointment `COMPLETED` on the matching role endpoint.
   * 3. Navigates to the matching printable `ViewPrescription` route.
   *
   * Note: Saving and completing are separate HTTP calls, so if step 2 fails after step 1
   * succeeds, the prescription row already exists while the appointment stays open.
   */
  const handleSavePrescription = async () => {
    if (!appointment?.id) {
      alert("Appointment information is missing.");
      return;
    }

    if (!prescription.diagnosis.trim()) {
      alert("Please enter the diagnosis.");
      return;
    }

    if (!prescription.medicines.trim()) {
      alert("Please enter the medicines.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        appointmentId: appointment.id,

        doctorId: isAdmin ? null : doctor.doctorId,

        consultantType: isAdmin ? "ADMIN" : "DOCTOR",

        patientName: appointment.fullName,

        patientAge: appointment.age,

        diagnosis: prescription.diagnosis,

        medicines: prescription.medicines,

        dosage: prescription.dosage,

        advice: prescription.advice,

        followUp: prescription.followUp,

        patientEmail: appointment.email,
      };

      await savePrescription(payload);

      /*
      |--------------------------------------------------------------------------
      | COMPLETE CONSULTATION
      |--------------------------------------------------------------------------
      */

      if (isAdmin) {
        await completeAdminConsultation(appointment.id);
      } else {
        await completeConsultation(
          doctor.doctorId,
          appointment.id
        );
      }

      alert("Prescription saved successfully.");

      navigate(
        isAdmin
          ? `/admin/view-prescription/${appointment.id}`
          : `/doctor/view-prescription/${appointment.id}`
      );
    } catch (error) {
      console.error("Failed to save prescription:", error?.response?.status || "request_error");

      alert(
        error?.response?.data?.message ||
          "Failed to save prescription."
      );
    } finally {
      setSaving(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    const loadingContent = (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-green-500" />

          <p className="text-slate-500 dark:text-slate-400">
            Loading consultation...
          </p>
        </div>
      </div>
    );

    return isAdmin ? (
      <AdminLayout>{loadingContent}</AdminLayout>
    ) : (
      <DoctorLayout>{loadingContent}</DoctorLayout>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ERROR
  |--------------------------------------------------------------------------
  */

  if (error || !appointment) {
    const errorContent = (
      <div className="mx-auto max-w-2xl py-10">
        <div
          className="
          rounded-3xl
          border
          border-red-200
          bg-white
          p-8
          text-center
          shadow-sm
          dark:border-red-900/50
          dark:bg-slate-900
          "
        >
          <div
            className="
            mx-auto
            mb-4
            flex
            h-14
            w-14
            items-center
            justify-center
            rounded-2xl
            bg-red-100
            text-red-600
            dark:bg-red-950/40
            dark:text-red-400
            "
          >
            <FileText className="h-7 w-7" />
          </div>

          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Unable to load consultation
          </h2>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {error || "Patient information could not be loaded."}
          </p>

          <button
            onClick={() => navigate(-1)}
            className="
            mt-6
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-xl
            bg-slate-700
            px-5
            py-3
            font-semibold
            text-white
            transition
            hover:bg-slate-800
            "
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </div>
    );

    return isAdmin ? (
      <AdminLayout>{errorContent}</AdminLayout>
    ) : (
      <DoctorLayout>{errorContent}</DoctorLayout>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | PAGE CONTENT
  |--------------------------------------------------------------------------
  */

  const PageContent = (
    <div className="space-y-8">
      {/* --------------------------------------------------------------- */}
      {/* PAGE HEADER */}
      {/* --------------------------------------------------------------- */}

      <section>
        <div className="mb-1 flex items-center gap-2 text-sm font-medium text-green-500">
          <Stethoscope className="h-4 w-4" />

          <span>
            {isAdmin ? "Admin Portal" : "Doctor Portal"}
          </span>
        </div>

        <div
          className="
          flex
          flex-col
          gap-5
          sm:flex-row
          sm:items-center
          sm:justify-between
          "
        >
          <div>
            <h1
              className="
              text-2xl
              font-bold
              tracking-tight
              text-slate-900
              dark:text-white
              sm:text-3xl
              "
            >
              Write Prescription
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Complete the patient's consultation and provide the
              prescription.
            </p>
          </div>

          <button
            onClick={() => navigate(-1)}
            disabled={saving}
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
            disabled:cursor-not-allowed
            disabled:opacity-50
            dark:border-slate-700
            dark:bg-slate-900
            dark:text-slate-200
            dark:hover:bg-slate-800
            sm:w-auto
            "
          >
            <ArrowLeft className="h-4 w-4" />

            Back
          </button>
        </div>
      </section>

      {/* --------------------------------------------------------------- */}
      {/* PATIENT SUMMARY */}
      {/* --------------------------------------------------------------- */}

      <section
        className="
        overflow-hidden
        rounded-3xl
        border
        border-slate-200
        bg-white
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
        "
      >
        <div className="p-5 sm:p-6">
          <div
            className="
            flex
            flex-col
            gap-5
            sm:flex-row
            sm:items-center
            "
          >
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
              text-green-500
              "
            >
              <User className="h-8 w-8" />
            </div>

            <div className="min-w-0 flex-1">
              <h2
                className="
                truncate
                text-xl
                font-bold
                text-slate-900
                dark:text-white
                sm:text-2xl
                "
              >
                {appointment.fullName}
              </h2>

              <p className="mt-1 break-all text-sm text-slate-500 dark:text-slate-400">
                Appointment ID: {appointment.appointmentId || appointment.id}
              </p>

              <div className="mt-3">
                <StatusBadge status={appointment.status} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- */}
      {/* PATIENT INFORMATION */}
      {/* --------------------------------------------------------------- */}

      <section>
        <div className="mb-4">
          <h2
            className="
            text-xl
            font-bold
            text-slate-900
            dark:text-white
            "
          >
            Patient Information
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review the patient's details before writing the prescription.
          </p>
        </div>

        <div
          className="
          grid
          grid-cols-1
          gap-4
          sm:grid-cols-2
          lg:grid-cols-3
          "
        >
          <InfoCard
            icon={<User />}
            title="Patient"
            value={appointment.fullName}
          />

          <InfoCard
            icon={<CalendarDays />}
            title="Age"
            value={appointment.age}
          />

          <InfoCard
            icon={<VenusAndMars />}
            title="Gender"
            value={appointment.gender}
          />

          <InfoCard
            icon={<Clock />}
            title="Consultation Time"
            value={appointment.slot}
          />

          <InfoCard
            icon={<CircleCheck />}
            title="Status"
            value={appointment.status}
            status
          />

          <InfoCard
            icon={<CalendarDays />}
            title="Appointment Date"
            value={appointment.appointmentDate}
          />
        </div>
      </section>

      {/* --------------------------------------------------------------- */}
      {/* SYMPTOMS */}
      {/* --------------------------------------------------------------- */}

      <section
        className="
        overflow-hidden
        rounded-3xl
        border
        border-slate-200
        bg-white
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
        "
      >
        <div className="border-b border-slate-200 p-5 dark:border-slate-800 sm:p-6">
          <div className="flex items-center gap-3">
            <div
              className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-blue-500/10
              text-blue-500
              "
            >
              <ClipboardList className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Symptoms
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Patient-reported symptoms
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div
            className="
            min-h-[90px]
            rounded-2xl
            bg-slate-100
            p-4
            text-sm
            leading-6
            text-slate-700
            dark:bg-slate-800
            dark:text-slate-300
            "
          >
            {appointment.symptoms || "No symptoms provided."}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- */}
      {/* PRESCRIPTION FORM */}
      {/* --------------------------------------------------------------- */}

      <section
        className="
        overflow-hidden
        rounded-3xl
        border
        border-slate-200
        bg-white
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
        "
      >
        <div className="border-b border-slate-200 p-5 dark:border-slate-800 sm:p-6">
          <div className="flex items-center gap-3">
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
              text-green-500
              "
            >
              <FileText className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Prescription Details
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enter diagnosis, medicines and medical advice.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <PrescriptionField
            label="Diagnosis"
            placeholder="Enter patient's diagnosis..."
            value={prescription.diagnosis}
            onChange={(value) =>
              updatePrescription("diagnosis", value)
            }
            required
          />

          <PrescriptionField
            label="Medicines"
            placeholder="Enter prescribed medicines..."
            value={prescription.medicines}
            onChange={(value) =>
              updatePrescription("medicines", value)
            }
            required
          />

          <PrescriptionField
            label="Dosage"
            placeholder="Enter dosage and frequency..."
            value={prescription.dosage}
            onChange={(value) =>
              updatePrescription("dosage", value)
            }
          />

          <PrescriptionField
            label="Advice"
            placeholder="Enter medical advice for the patient..."
            value={prescription.advice}
            onChange={(value) =>
              updatePrescription("advice", value)
            }
          />

          <PrescriptionField
            label="Follow-up"
            placeholder="Enter follow-up instructions..."
            value={prescription.followUp}
            onChange={(value) =>
              updatePrescription("followUp", value)
            }
          />
        </div>
      </section>

      {/* --------------------------------------------------------------- */}
      {/* ACTIONS */}
      {/* --------------------------------------------------------------- */}

      <section
        className="
        rounded-3xl
        border
        border-green-500/20
        bg-green-500/5
        p-5
        dark:bg-green-500/5
        sm:p-6
        "
      >
        <div
          className="
          flex
          flex-col
          gap-5
          sm:flex-row
          sm:items-center
          sm:justify-between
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
              text-green-500
              "
            >
              <FileText className="h-5 w-5" />
            </div>

            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">
                Ready to complete consultation?
              </h3>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Save the prescription to complete this consultation.
              </p>
            </div>
          </div>

          <div
            className="
            flex
            w-full
            flex-col-reverse
            gap-3
            sm:w-auto
            sm:flex-row
            "
          >
            <button
              onClick={() => navigate(-1)}
              disabled={saving}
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
              disabled:cursor-not-allowed
              disabled:opacity-50
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-slate-200
              dark:hover:bg-slate-800
              sm:w-auto
              "
            >
              Cancel
            </button>

            <button
              onClick={handleSavePrescription}
              disabled={saving}
              className="
              inline-flex
              w-full
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-green-600
              px-5
              py-3
              text-sm
              font-semibold
              text-white
              shadow-sm
              transition
              hover:bg-green-700
              disabled:cursor-not-allowed
              disabled:opacity-60
              sm:w-auto
              "
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Prescription
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>
  );

  /*
  |--------------------------------------------------------------------------
  | RETURN CORRECT PORTAL LAYOUT
  |--------------------------------------------------------------------------
  */

  return isAdmin ? (
    <AdminLayout>{PageContent}</AdminLayout>
  ) : (
    <DoctorLayout>{PageContent}</DoctorLayout>
  );
}

/*
|--------------------------------------------------------------------------
| INFO CARD
|--------------------------------------------------------------------------
*/

function InfoCard({
  icon,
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
      p-4
      shadow-sm
      dark:border-slate-800
      dark:bg-slate-900
      "
    >
      <div className="flex items-center gap-3">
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
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <p
            className={`
              mt-1
              truncate
              text-sm
              font-semibold
              ${
                status
                  ? "text-green-500"
                  : "text-slate-900 dark:text-white"
              }
            `}
          >
            {value || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| STATUS BADGE
|--------------------------------------------------------------------------
*/

function StatusBadge({ status }) {
  const normalizedStatus = status?.toUpperCase();

  return (
    <span
      className={`
      inline-flex
      items-center
      gap-1.5
      rounded-full
      px-3
      py-1
      text-xs
      font-semibold
      ${
        normalizedStatus === "COMPLETED"
          ? "bg-green-500/10 text-green-500"
          : normalizedStatus === "CANCELLED"
          ? "bg-red-500/10 text-red-500"
          : "bg-blue-500/10 text-blue-500"
      }
      `}
    >
      <CircleCheck className="h-3.5 w-3.5" />

      {status || "BOOKED"}
    </span>
  );
}

/*
|--------------------------------------------------------------------------
| PRESCRIPTION FIELD
|--------------------------------------------------------------------------
*/

function PrescriptionField({
  label,
  placeholder,
  value,
  onChange,
  required = false,
}) {
  return (
    <div>
      <label
        className="
        mb-2
        block
        text-sm
        font-semibold
        text-slate-900
        dark:text-white
        "
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={4}
        className="
        w-full
        resize-y
        rounded-2xl
        border
        border-slate-300
        bg-white
        px-4
        py-3
        text-sm
        text-slate-900
        outline-none
        transition
        placeholder:text-slate-400
        focus:border-green-500
        focus:ring-2
        focus:ring-green-500/20
        dark:border-slate-700
        dark:bg-slate-800
        dark:text-white
        dark:placeholder:text-slate-500
        "
      />
    </div>
  );
}