import React, { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

/**
 * Public A4-printable digital prescription viewer (`/prescription/view/:appointmentId`).
 *
 * Calls `GET /api/prescription/search/{appointmentId}` directly via `axios` on mount
 * (bypassing `prescriptionService.js`), displays loading/not-found states, and
 * embeds dedicated screen, mobile, and `@media print` CSS sized to exact A4 portrait
 * dimensions (`210mm x 297mm`) with `7mm` margins so `window.print()` fits on one page.
 *
 * @returns {JSX.Element} Printable prescription view.
 */
function PublicPrescriptionView() {
  const { appointmentId } = useParams();
  const [searchParams] = useSearchParams();
  const rxToken = searchParams.get("token");

  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    const loadPrescription = async () => {
      try {
        setAuthError(false);
        const query = rxToken ? `?token=${encodeURIComponent(rxToken)}` : "";
        const response = await axios.get(
          `${API_URL}/api/prescription/search/${appointmentId}${query}`
        );

        setPrescription(response.data);
      } catch (error) {
        if (error?.response?.status === 401 || error?.response?.status === 403) {
          setAuthError(true);
        }
        setPrescription(null);
      } finally {
        setLoading(false);
      }
    };

    loadPrescription();
  }, [appointmentId, rxToken]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <h2 className="text-white text-xl">
          Loading Prescription...
        </h2>
      </div>
    );
  }

  if (!prescription) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center px-4 text-center">
        <h2 className="text-red-500 text-xl">
          {authError
            ? "This prescription link is invalid, expired, or requires authorization."
            : "Prescription Not Found"}
        </h2>
      </div>
    );
  }

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB");
  };

  return (
    <>
      {/* =====================================================
          SCREEN VIEW
      ====================================================== */}

      <div className="prescription-screen">

        {/* Top buttons */}
        <div className="prescription-actions no-print">
          <button
            onClick={() => window.history.back()}
            className="back-button"
          >
            ← Back
          </button>

          <button
            onClick={() => window.print()}
            className="download-button"
          >
            ↓ Download PDF
          </button>
        </div>

        {/* =====================================================
            PRESCRIPTION
        ====================================================== */}

        <div className="prescription-sheet">

          {/* HEADER */}
          <header className="prescription-header">
            <h1>Karna Clinic</h1>

            <p>Online Doctor Consultation</p>

            <div className="prescription-title">
              <span>▣</span>
              <h2>Digital Prescription</h2>
            </div>
          </header>

          {/* PATIENT INFORMATION */}
          <section className="patient-section">

            <div className="patient-grid">

              <PatientInfo
                label="Patient Name"
                value={prescription.patientName}
                icon="♙"
              />

              <PatientInfo
                label="Age"
                value={prescription.patientAge}
                icon="▣"
              />

              <PatientInfo
                label="Appointment ID"
                value={prescription.appointmentId}
                icon="▤"
              />

              <PatientInfo
                label="Date"
                value={formatDate(prescription.prescribedAt)}
                icon="▣"
              />

            </div>

          </section>

          {/* PRESCRIPTION DETAILS */}
          <section className="details-section">

            <PrescriptionSection
              icon="⚕"
              title="Diagnosis"
              value={prescription.diagnosis}
            />

            <PrescriptionSection
              icon="♢"
              title="Medicines"
              value={prescription.medicines}
            />

            <PrescriptionSection
              icon="▤"
              title="Dosage"
              value={prescription.dosage}
            />

            <PrescriptionSection
              icon="✚"
              title="Doctor Advice"
              value={prescription.advice}
            />

            <PrescriptionSection
              icon="↻"
              title="Follow Up"
              value={prescription.followUp}
            />

          </section>

          {/* SIGNATURE */}
          <footer className="prescription-footer">
            <div>
              <strong>Doctor Signature</strong>
              <p>Karna Clinic</p>
            </div>
          </footer>

        </div>
      </div>

      {/* =====================================================
          PRINT STYLES
      ====================================================== */}

      <style>
        {`

          /* =====================================================
             SCREEN
          ====================================================== */

          .prescription-screen {
            min-height: 100vh;
            background: #020617;
            padding: 40px 20px;
          }

          .prescription-actions {
            max-width: 1050px;
            margin: 0 auto 24px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .back-button,
          .download-button {
            border: none;
            cursor: pointer;
            color: white;
            font-weight: 600;
            padding: 12px 24px;
            border-radius: 12px;
          }

          .back-button {
            background: #0f172a;
            border: 1px solid #334155;
          }

          .download-button {
            background: #2563eb;
          }

          .prescription-sheet {
            width: 100%;
            max-width: 1050px;
            margin: 0 auto;
            background: white;
            color: #0f172a;
            border-radius: 24px;
            overflow: hidden;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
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
            justify-content: center;
            align-items: center;
            gap: 10px;
            margin-top: 22px;
          }

          .prescription-title span {
            color: #16a34a;
            font-size: 22px;
          }

          .prescription-title h2 {
            margin: 0;
            font-size: 24px;
            font-weight: 700;
          }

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

          .patient-label {
            margin: 0;
            color: #64748b;
            font-size: 13px;
          }

          .patient-value {
            margin: 3px 0 0;
            color: #0f172a;
            font-weight: 700;
            font-size: 15px;
          }

          .details-section {
            padding: 12px 40px 20px;
          }

          .prescription-section {
            margin-top: 18px;
          }

          .section-title {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 8px;
          }

          .section-icon {
            color: #16a34a;
            font-size: 18px;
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
          }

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


          /* =====================================================
             MOBILE SCREEN
          ====================================================== */

          @media (max-width: 640px) {

            .prescription-screen {
              padding: 20px 12px;
            }

            .prescription-actions {
              gap: 10px;
            }

            .back-button,
            .download-button {
              flex: 1;
              padding: 11px 12px;
              font-size: 13px;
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


          /* =====================================================
             PRINT / A4 PDF
          ====================================================== */

          @media print {

            @page {
              size: A4 portrait;
              margin: 0;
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

            body {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .no-print {
              display: none !important;
            }

            .prescription-screen {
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
             * IMPORTANT:
             * This is the actual printable A4 sheet.
             *
             * A4 = 297mm high
             * Screen padding = 7mm top + 7mm bottom
             * Printable area = 283mm
             */

            .prescription-sheet {
              width: 196mm !important;
              height: 283mm !important;
              max-width: none !important;
              margin: 0 !important;
              padding: 0 !important;

              border-radius: 0 !important;
              box-shadow: none !important;

              background: white !important;

              overflow: hidden !important;

              box-sizing: border-box !important;

              page-break-after: avoid !important;
              break-after: avoid !important;

              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }

            /* Header */

            .prescription-header {
              padding: 7mm 5mm 5mm !important;
            }

            .prescription-header h1 {
              font-size: 25px !important;
            }

            .prescription-header > p {
              font-size: 10px !important;
              margin-top: 1mm !important;
            }

            .prescription-title {
              margin-top: 3mm !important;
              gap: 2mm !important;
            }

            .prescription-title span {
              font-size: 14px !important;
            }

            .prescription-title h2 {
              font-size: 15px !important;
            }


            /* Patient details */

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
            }

            .patient-icon {
              width: 8mm !important;
              height: 8mm !important;
              border-radius: 2mm !important;
              font-size: 10px !important;
            }

            .patient-label {
              font-size: 7.5px !important;
            }

            .patient-value {
              font-size: 9.5px !important;
              margin-top: 0.5mm !important;
            }


            /* Prescription details */

            .details-section {
              padding: 1mm 5mm 2mm !important;
            }

            .prescription-section {
              margin-top: 3mm !important;

              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }

            .section-title {
              margin-bottom: 1.5mm !important;
              gap: 2mm !important;
            }

            .section-icon {
              font-size: 12px !important;
            }

            .section-title h2 {
              font-size: 11.5px !important;
            }

            .section-content {
              padding: 2.2mm 3mm !important;
              border-radius: 2.5mm !important;

              font-size: 8.5px !important;
              line-height: 1.3 !important;

              min-height: 0 !important;
              height: auto !important;
            }


            /* Footer */

            .prescription-footer {
              margin: 3mm 5mm 0 !important;
              padding: 4mm 0 3mm !important;
            }

            .prescription-footer strong {
              font-size: 9px !important;
            }

            .prescription-footer p {
              font-size: 8px !important;
              margin-top: 1mm !important;
            }

            /*
             * Prevent all elements from creating an
             * accidental second page.
             */

            .prescription-screen,
            .prescription-sheet,
            .prescription-header,
            .patient-section,
            .details-section,
            .prescription-footer {
              break-after: avoid !important;
              page-break-after: avoid !important;
            }

          }

        `}
      </style>
    </>
  );
}


/* =========================================================
   PATIENT INFO COMPONENT
========================================================= */

function PatientInfo({ label, value, icon }) {
  return (
    <div className="patient-info">
      <div className="patient-icon">
        {icon}
      </div>

      <div>
        <p className="patient-label">
          {label}
        </p>

        <p className="patient-value">
          {value || "-"}
        </p>
      </div>
    </div>
  );
}


/* =========================================================
   PRESCRIPTION SECTION
========================================================= */

function PrescriptionSection({ icon, title, value }) {
  return (
    <div className="prescription-section">

      <div className="section-title">
        <span className="section-icon">
          {icon}
        </span>

        <h2>{title}</h2>
      </div>

      <div className="section-content">
        {value || "-"}
      </div>

    </div>
  );
}


export default PublicPrescriptionView;