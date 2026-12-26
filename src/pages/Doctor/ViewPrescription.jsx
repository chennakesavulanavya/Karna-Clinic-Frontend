import { useEffect, useState } from "react";

import { useParams, useLocation, useNavigate } from "react-router-dom";

import AdminLayout from "@/layouts/AdminLayout";
import DoctorLayout from "@/layouts/DoctorLayout";

import {
  getPrescription,
  getPublicPrescription,
} from "@/services/prescriptionService";

import {
  FileText,
  User,
  CalendarDays,
  Pill,
  Stethoscope,
  ClipboardList,
  ArrowLeft,
  Download,
  Loader2,
  AlertCircle,
} from "lucide-react";

/**
 * Printable A4 digital prescription viewer for Doctor (`/doctor/view-prescription/:appointmentId`)
 * and Admin (`/admin/view-prescription/:appointmentId`) portals.
 *
 * Detects layout context from `location.pathname` (`isAdmin`, `isPublic`), loads
 * the latest prescription via `prescriptionService`, and embeds `@media print` CSS
 * that hides portal chrome (`body * { visibility: hidden }`) while sizing
 * `#prescription-pdf` to an exact A4 portrait sheet (`196mm x 283mm` inside `7mm` padding).
 *
 * Routing note: The `isPublic` branch (`location.pathname.startsWith("/prescription")`)
 * is currently unreachable under `AppRoutes.jsx`, because `/prescription/view/:appointmentId`
 * mounts `PublicPrescriptionView.jsx` instead of this component.
 *
 * @returns {JSX.Element} Prescription view inside the active portal layout.
 */
export default function ViewPrescription() {
  const { appointmentId } = useParams();

  const location = useLocation();

  const navigate = useNavigate();

  /*
  |--------------------------------------------------------------------------
  | ROUTE TYPE
  |--------------------------------------------------------------------------
  */

  const isPublic = location.pathname.startsWith("/prescription");

  const isAdmin = location.pathname.startsWith("/admin");

  /*
  |--------------------------------------------------------------------------
  | STATE
  |--------------------------------------------------------------------------
  */

  const [prescription, setPrescription] = useState(null);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);

  /*
  |--------------------------------------------------------------------------
  | LOAD PRESCRIPTION
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const loadPrescription = async () => {
      try {
        setLoading(true);

        setError("");

        let data;

        if (isPublic) {
          data = await getPublicPrescription(appointmentId);
        } else {
          data = await getPrescription(appointmentId);
        }

        setPrescription(data);
      } catch (err) {
        console.error("Failed to load prescription:", err?.response?.status || "request_error");

        if (err?.response?.status === 401 || err?.response?.status === 403) {
          setError("You are not authorized to view this prescription.");
        } else {
          setError(
            err?.response?.data?.message ||
              "Prescription not found."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    loadPrescription();
  }, [appointmentId, isPublic]);

  /*
  |--------------------------------------------------------------------------
  | DOWNLOAD / PRINT
  |--------------------------------------------------------------------------
  */

  const downloadPDF = () => {
    window.print();
  };

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    const loadingContent = (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-green-500" />

          <p className="text-sm text-slate-500 dark:text-slate-400">
            Loading prescription...
          </p>
        </div>
      </div>
    );

    if (isPublic) {
      return loadingContent;
    }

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

  if (error || !prescription) {
    const errorContent = (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div
          className="
          w-full
          max-w-md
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
            text-red-500
            dark:bg-red-950/40
            "
          >
            <AlertCircle className="h-7 w-7" />
          </div>

          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Prescription Not Found
          </h2>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {error || "Unable to find the requested prescription."}
          </p>

          {!isPublic && (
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
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-slate-800
              "
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </button>
          )}
        </div>
      </div>
    );

    if (isPublic) {
      return errorContent;
    }

    return isAdmin ? (
      <AdminLayout>{errorContent}</AdminLayout>
    ) : (
      <DoctorLayout>{errorContent}</DoctorLayout>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | PRESCRIPTION CONTENT
  |--------------------------------------------------------------------------
  */

  const content = (
    <>
      {/* ============================================================
          SCREEN PAGE
      ============================================================ */}

      <div
        className="
        prescription-page
        min-h-screen
        bg-slate-950
        px-4
        py-6
        sm:px-6
        sm:py-8
        lg:px-8
        "
      >

        {/* ==========================================================
            ACTION BAR
        ========================================================== */}

        <div
          className="
          prescription-actions
          mx-auto
          mb-6
          flex
          w-full
          max-w-4xl
          flex-col
          gap-3
          sm:flex-row
          sm:items-center
          sm:justify-between
          "
        >
          <button
            onClick={() => navigate(-1)}
            className="
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-xl
            border
            border-slate-700
            bg-slate-900
            px-5
            py-3
            text-sm
            font-semibold
            text-slate-200
            transition
            hover:bg-slate-800
            "
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          <button
            onClick={downloadPDF}
            className="
            inline-flex
            items-center
            justify-center
            gap-2
            rounded-xl
            bg-blue-600
            px-6
            py-3
            text-sm
            font-semibold
            text-white
            transition
            hover:bg-blue-700
            "
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>

        {/* ==========================================================
            PRINTABLE PRESCRIPTION
        ========================================================== */}

        <div
          id="prescription-pdf"
          className="
          prescription-sheet
          mx-auto
          w-full
          max-w-4xl
          overflow-hidden
          rounded-3xl
          bg-white
          text-black
          shadow-2xl
          "
        >

          {/* ========================================================
              HEADER
          ======================================================== */}

          <header className="prescription-header">
            <h1>Karna Clinic</h1>

            <p>
              Online Doctor Consultation
            </p>

            <div className="prescription-title">
              <FileText />

              <h2>
                Digital Prescription
              </h2>
            </div>
          </header>

          {/* ========================================================
              PATIENT INFORMATION
          ======================================================== */}

          <section className="patient-section">

            <div className="patient-grid">

              <Info
                icon={<User />}
                title="Patient Name"
                value={prescription.patientName}
              />

              <Info
                icon={<CalendarDays />}
                title="Age"
                value={prescription.patientAge}
              />

              <Info
                icon={<FileText />}
                title="Appointment ID"
                value={prescription.appointmentId}
              />

              <Info
                icon={<CalendarDays />}
                title="Date"
                value={
                  prescription.prescribedAt
                    ? new Date(
                        prescription.prescribedAt
                      ).toLocaleDateString("en-IN")
                    : "-"
                }
              />

            </div>

          </section>

          {/* ========================================================
              PRESCRIPTION DETAILS
          ======================================================== */}

          <section className="details-section">

            <PrescriptionSection
              icon={<Stethoscope />}
              title="Diagnosis"
              value={prescription.diagnosis}
            />

            <PrescriptionSection
              icon={<Pill />}
              title="Medicines"
              value={prescription.medicines}
            />

            <PrescriptionSection
              icon={<ClipboardList />}
              title="Dosage"
              value={prescription.dosage}
            />

            <PrescriptionSection
              icon={<FileText />}
              title="Doctor Advice"
              value={prescription.advice}
            />

            <PrescriptionSection
              icon={<CalendarDays />}
              title="Follow Up"
              value={prescription.followUp}
            />

          </section>

          {/* ========================================================
              SIGNATURE
          ======================================================== */}

          <footer className="prescription-footer">

            <div>
              <strong>
                Doctor Signature
              </strong>

              <p>
                Karna Clinic
              </p>
            </div>

          </footer>

        </div>
      </div>


      {/* ============================================================
          PRINT CSS
      ============================================================ */}

      <style>
        {`

        /* ==========================================================
           SCREEN
        ========================================================== */

        .prescription-page {
          background: #020617;
        }

        .prescription-sheet {
          background: white;
          color: #0f172a;
        }

        .prescription-header {
          text-align: center;
          padding: 36px 30px 28px;
          border-bottom: 1px solid #e2e8f0;
        }

        .prescription-header h1 {
          margin: 0;
          font-size: 38px;
          line-height: 1.1;
          font-weight: 700;
          color: #16a34a;
        }

        .prescription-header > p {
          margin: 6px 0 0;
          color: #475569;
          font-size: 15px;
        }

        .prescription-title {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-top: 22px;
        }

        .prescription-title svg {
          width: 22px;
          height: 22px;
          color: #16a34a;
        }

        .prescription-title h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
        }

        /* ==========================================================
           PATIENT INFORMATION
        ========================================================== */

        .patient-section {
          padding: 28px 40px 12px;
        }

        .patient-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
        }

        .patient-info {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border: 1px solid #cbd5e1;
          border-radius: 14px;
        }

        .patient-icon {
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f1f5f9;
          border-radius: 10px;
          color: #475569;
        }

        .patient-icon svg {
          width: 20px;
          height: 20px;
        }

        .patient-label {
          margin: 0;
          color: #64748b;
          font-size: 13px;
        }

        .patient-value {
          margin: 3px 0 0;
          color: #0f172a;
          font-size: 15px;
          font-weight: 700;
        }

        /* ==========================================================
           DETAILS
        ========================================================== */

        .details-section {
          padding: 12px 40px 20px;
        }

        .prescription-section {
          margin-top: 18px;

          break-inside: avoid;
          page-break-inside: avoid;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .section-icon {
          display: flex;
          color: #16a34a;
        }

        .section-icon svg {
          width: 19px;
          height: 19px;
        }

        .section-title h2 {
          margin: 0;
          font-size: 17px;
          font-weight: 700;
        }

        .section-content {
          background: #f1f5f9;
          border-radius: 12px;
          padding: 12px 16px;

          color: #334155;
          font-size: 14px;
          line-height: 1.45;

          white-space: pre-wrap;
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        /* ==========================================================
           FOOTER
        ========================================================== */

        .prescription-footer {
          margin: 14px 40px 0;
          padding: 20px 0 28px;

          border-top: 1px solid #cbd5e1;

          display: flex;
          justify-content: flex-end;

          text-align: right;
        }

        .prescription-footer strong {
          font-size: 14px;
        }

        .prescription-footer p {
          margin: 5px 0 0;
          font-size: 13px;
          color: #334155;
        }

        /* ==========================================================
           MOBILE SCREEN
        ========================================================== */

        @media (max-width: 640px) {

          .prescription-page {
            padding: 20px 12px;
          }

          .prescription-actions {
            gap: 10px;
          }

          .prescription-actions button {
            flex: 1;
          }

          .prescription-sheet {
            border-radius: 18px;
          }

          .prescription-header {
            padding: 28px 18px 22px;
          }

          .prescription-header h1 {
            font-size: 28px;
          }

          .prescription-header > p {
            font-size: 13px;
          }

          .prescription-title {
            margin-top: 16px;
          }

          .prescription-title h2 {
            font-size: 19px;
          }

          .patient-section {
            padding: 20px 16px 8px;
          }

          .patient-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .details-section {
            padding: 8px 16px 16px;
          }

          .prescription-section {
            margin-top: 16px;
          }

          .section-title h2 {
            font-size: 16px;
          }

          .section-content {
            font-size: 13px;
          }

          .prescription-footer {
            margin: 12px 16px 0;
          }

        }


        /* ==========================================================
           PRINT
        ========================================================== */

        @media print {

          @page {
            size: A4 portrait;
            margin: 0;
          }

          /*
           * Hide EVERYTHING except the prescription.
           *
           * This is important because ViewPrescription is rendered
           * inside AdminLayout / DoctorLayout.
           */

          body * {
            visibility: hidden !important;
          }

          #prescription-pdf,
          #prescription-pdf * {
            visibility: visible !important;
          }

          html,
          body,
          #root {
            width: 210mm !important;
            height: 297mm !important;

            min-height: 297mm !important;

            margin: 0 !important;
            padding: 0 !important;

            background: white !important;

            overflow: hidden !important;
          }

          /*
           * Remove the normal application layout from printing.
           */

          .prescription-page {
            position: absolute !important;

            left: 0 !important;
            top: 0 !important;

            width: 210mm !important;
            height: 297mm !important;

            min-height: 297mm !important;

            margin: 0 !important;
            padding: 7mm !important;

            box-sizing: border-box !important;

            background: white !important;

            overflow: hidden !important;
          }

          /*
           * Exact A4 printable sheet.
           *
           * A4:
           * 210mm x 297mm
           *
           * 7mm padding on each side:
           * 196mm x 283mm content area
           */

          .prescription-sheet {
            width: 196mm !important;
            height: 283mm !important;

            max-width: none !important;

            margin: 0 !important;
            padding: 0 !important;

            box-sizing: border-box !important;

            border-radius: 0 !important;

            box-shadow: none !important;

            background: white !important;

            overflow: hidden !important;

            page-break-before: avoid !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;

            break-before: avoid !important;
            break-after: avoid !important;
            break-inside: avoid !important;
          }


          /* ========================================================
             HEADER
          ======================================================== */

          .prescription-header {
            padding: 7mm 5mm 5mm !important;

            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          .prescription-header h1 {
            font-size: 25px !important;
            line-height: 1.1 !important;
          }

          .prescription-header > p {
            margin-top: 1mm !important;
            font-size: 10px !important;
          }

          .prescription-title {
            margin-top: 3mm !important;
            gap: 2mm !important;
          }

          .prescription-title svg {
            width: 14px !important;
            height: 14px !important;
          }

          .prescription-title h2 {
            font-size: 15px !important;
          }


          /* ========================================================
             PATIENT INFORMATION
          ======================================================== */

          .patient-section {
            padding: 5mm 5mm 2mm !important;
          }

          .patient-grid {
            gap: 2.5mm !important;
          }

          .patient-info {
            padding: 2.5mm !important;
            border-radius: 3mm !important;
            gap: 2.5mm !important;

            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          .patient-icon {
            width: 8mm !important;
            height: 8mm !important;

            border-radius: 2mm !important;

            font-size: 10px !important;
          }

          .patient-icon svg {
            width: 12px !important;
            height: 12px !important;
          }

          .patient-label {
            font-size: 7.5px !important;
          }

          .patient-value {
            margin-top: 0.5mm !important;
            font-size: 9.5px !important;
          }


          /* ========================================================
             PRESCRIPTION DETAILS
          ======================================================== */

          .details-section {
            padding: 1mm 5mm 2mm !important;
          }

          .prescription-section {
            margin-top: 3mm !important;

            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          .section-title {
            gap: 2mm !important;
            margin-bottom: 1.5mm !important;
          }

          .section-icon svg {
            width: 12px !important;
            height: 12px !important;
          }

          .section-title h2 {
            font-size: 11.5px !important;
          }

          .section-content {
            min-height: 0 !important;

            padding: 2.2mm 3mm !important;

            border-radius: 2.5mm !important;

            font-size: 8.5px !important;
            line-height: 1.3 !important;

            white-space: pre-wrap !important;
            overflow-wrap: anywhere !important;
            word-break: break-word !important;

            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }


          /* ========================================================
             FOOTER
          ======================================================== */

          .prescription-footer {
            margin: 3mm 5mm 0 !important;
            padding: 4mm 0 3mm !important;

            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }

          .prescription-footer strong {
            font-size: 9px !important;
          }

          .prescription-footer p {
            margin-top: 1mm !important;
            font-size: 8px !important;
          }


          /* ========================================================
             PREVENT EXTRA PAGE
          ======================================================== */

          .prescription-page,
          .prescription-sheet,
          .prescription-header,
          .patient-section,
          .details-section,
          .prescription-footer {
            break-before: avoid !important;
            break-after: avoid !important;
            break-inside: avoid !important;

            page-break-before: avoid !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
          }

        }

        `}
      </style>
    </>
  );

  /*
  |--------------------------------------------------------------------------
  | RETURN CORRECT LAYOUT
  |--------------------------------------------------------------------------
  */

  if (isPublic) {
    return content;
  }

  if (isAdmin) {
    return <AdminLayout>{content}</AdminLayout>;
  }

  return <DoctorLayout>{content}</DoctorLayout>;
}


/*
|--------------------------------------------------------------------------
| INFO CARD
|--------------------------------------------------------------------------
*/

function Info({ icon, title, value }) {
  return (
    <div className="patient-info">

      <div className="patient-icon">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="patient-label">
          {title}
        </p>

        <p className="patient-value">
          {value || "-"}
        </p>
      </div>

    </div>
  );
}


/*
|--------------------------------------------------------------------------
| PRESCRIPTION SECTION
|--------------------------------------------------------------------------
*/

function PrescriptionSection({
  icon,
  title,
  value,
}) {
  return (
    <div className="prescription-section">

      <div className="section-title">

        <div className="section-icon">
          {icon}
        </div>

        <h2>
          {title}
        </h2>

      </div>

      <div className="section-content">
        {value || "-"}
      </div>

    </div>
  );
}