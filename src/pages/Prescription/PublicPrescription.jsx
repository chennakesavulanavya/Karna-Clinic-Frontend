import { useEffect, useState } from "react";

import { useParams } from "react-router-dom";

import { getPublicPrescription } from "@/services/prescriptionService";

/**
 * Legacy/alternative public prescription view component.
 *
 * Status note: Currently **unused** — `AppRoutes.jsx` routes
 * `/prescription/view/:appointmentId` to `PublicPrescriptionView.jsx` instead.
 *
 * @returns {JSX.Element} Minimal printable prescription view.
 */
export default function PublicPrescription() {
  const { appointmentId } = useParams();

  const [data, setData] = useState(null);

  useEffect(() => {
    loadPrescription();
  }, []);

  const loadPrescription = async () => {
    try {
      const result = await getPublicPrescription(appointmentId);

      setData(result);
    } catch (error) {
      console.error("Failed to load prescription:", error?.response?.status || "request_error");
    }
  };

  if (!data) {
    return <p>Loading...</p>;
  }

  return (
    <div
      className="
min-h-screen
bg-slate-100
flex
justify-center
p-6
"
    >
      <div
        id="prescription-pdf"
        className="
bg-white
max-w-3xl
w-full
rounded-3xl
shadow-xl
p-10
"
      >
        <div className="text-center border-b pb-5">
          <h1 className="text-3xl font-bold">Karna Clinic</h1>

          <p>Digital Prescription</p>
        </div>

        <div className="mt-8 space-y-4">
          <p>
            <b>Patient :</b> {data.patientName}
          </p>

          <p>
            <b>Age :</b> {data.patientAge}
          </p>
        </div>

        <Section title="Diagnosis" value={data.diagnosis} />

        <Section title="Medicines" value={data.medicines} />

        <Section title="Dosage" value={data.dosage} />

        <Section title="Doctor Advice" value={data.advice} />

        <Section title="Follow Up" value={data.followUp} />

        <div className="text-right mt-14">
          <b>Doctor Signature</b>

          <p>Karna Clinic</p>
        </div>

        <button
          onClick={() => window.print()}
          className="
no-print
mt-8
bg-blue-600
text-white
px-8
py-3
rounded-xl
"
        >
          Download PDF
        </button>
      </div>
    </div>
  );
}

function Section({ title, value }) {
  return (
    <div className="mt-8">
      <h2 className="font-bold text-xl">{title}</h2>

      <p className="mt-2">{value || "-"}</p>
    </div>
  );
}
