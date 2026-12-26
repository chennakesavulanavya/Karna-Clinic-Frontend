import { useEffect, useState } from "react";

import StepIndicator from "./StepIndicator";

import PatientDetailsStep from "./PatientDetailsStep";
import MedicalInfoStep from "./MedicalInfoStep";
import ConsentStep from "./ConsentStep";
import SlotSelectionStep from "./SlotSelectionStep";
import ReviewStep from "./ReviewStep";
import PaymentStep from "./PaymentStep";

import { getPublicDoctors } from "@/services/doctorService";

const TOTAL_STEPS = 6;
const MAX_RETRIES = 5;
const RETRY_DELAY = 5000;

/**
 * 6-step online appointment booking wizard controller.
 *
 * Responsibilities:
 * - Restores and persists the active step index (1–6) in `localStorage["appointmentStep"]`
 *   so refreshing mid-flow resumes where the patient left off.
 * - Pre-loads public doctors (`GET /api/doctors/public`) on mount with a bounded
 *   retry loop (`MAX_RETRIES = 5`, `RETRY_DELAY = 5000ms`) specifically to handle
 *   free-tier backend cold starts before the patient reaches Step 4 (`SlotSelectionStep`).
 * - Guards against React state updates after unmount using a `mounted` boolean flag.
 * - Passes `nextStep`/`prevStep` callbacks to step components; field data itself lives
 *   in `AppointmentContext` so step transitions never discard entered values.
 *
 * Note: Passes `totalSteps={TOTAL_STEPS}` to `StepIndicator`, which currently reads
 * its own static `steps` array and ignores `totalSteps`.
 *
 * @returns {JSX.Element} Wizard header, step indicator, and active step form.
 */
export default function AppointmentWizard() {

  /* ----------------------------
      Restore Current Step
  -----------------------------*/

  // Lazy initializer avoids reading localStorage on every re-render.
  const [step, setStep] = useState(() => {
    const savedStep = localStorage.getItem("appointmentStep");
    return savedStep ? Number(savedStep) : 1;
  });

  // Available consulting doctors fetched from `/api/doctors/public` (passed to Step 4).
  const [doctors, setDoctors] = useState([]);

  // Drives the cold-start loading notice and Step 4 doctor dropdown placeholder.
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  /* ----------------------------
      Save Current Step
  -----------------------------*/

  // Keeps `localStorage["appointmentStep"]` synced whenever the user moves forward or back.
  useEffect(() => {
    localStorage.setItem("appointmentStep", step);
  }, [step]);

  /* ----------------------------
      Load Doctors With Retry
  -----------------------------*/

  // Retries failed fetches up to 5 times (5s apart) to tolerate sleeping cloud backend instances.
  useEffect(() => {

    let mounted = true;

    async function loadDoctors(retry = 0) {

      try {

        if (retry === 0) {
          setLoadingDoctors(true);
        }

        const data = await getPublicDoctors();

        if (!mounted) return;

        setDoctors(Array.isArray(data) ? data : []);

        setLoadingDoctors(false);

      } catch (error) {

        console.error(
          `Doctor load failed (Attempt ${retry + 1}):`,
          error?.response?.status || "request_error"
        );

        if (!mounted) return;

        if (retry < MAX_RETRIES) {
          setTimeout(() => {

            if (mounted) {
              loadDoctors(retry + 1);
            }

          }, RETRY_DELAY);

        } else {

          console.error(
            "Unable to load doctors after retries."
          );

          setDoctors([]);

          setLoadingDoctors(false);

        }

      }

    }

    loadDoctors();

    return () => {
      mounted = false;
    };

  }, []);

  /* ----------------------------
      Navigation
  -----------------------------*/

  const nextStep = () => {

    if (step < TOTAL_STEPS) {

      setStep(prev => prev + 1);

    }

  };

  const prevStep = () => {

    if (step > 1) {

      setStep(prev => prev - 1);

    }

  };

  /* ----------------------------
      Render Steps
  -----------------------------*/

  const renderStep = () => {

    switch (step) {

      case 1:
        return (
          <PatientDetailsStep
            nextStep={nextStep}
          />
        );

      case 2:
        return (
          <MedicalInfoStep
            nextStep={nextStep}
            prevStep={prevStep}
          />
        );

      case 3:
        return (
          <ConsentStep
            nextStep={nextStep}
            prevStep={prevStep}
          />
        );

      case 4:
        return (
          <SlotSelectionStep
            doctors={doctors}
            loadingDoctors={loadingDoctors}
            nextStep={nextStep}
            prevStep={prevStep}
          />
        );

      case 5:
        return (
          <ReviewStep
            nextStep={nextStep}
            prevStep={prevStep}
          />
        );

      case 6:
        return (
          <PaymentStep
            prevStep={prevStep}
          />
        );

      default:
        return (
          <PatientDetailsStep
            nextStep={nextStep}
          />
        );

    }

  };

  return (

    <div
      className="
        max-w-7xl
        mx-auto
        px-4
        py-10
      "
    >

      <div className="text-center mb-12">

        <h1
          className="
            text-5xl
            font-bold
            text-foreground
          "
        >
          Book Appointment
        </h1>

        <p
          className="
            mt-4
            text-muted-foreground
          "
        >
          Complete the steps below to confirm your appointment.
        </p>

        {loadingDoctors && (
          <p
            className="
              mt-3
              text-sm
              text-primary
              animate-pulse
            "
          >
            Loading doctors...
            If this is your first visit, the server may take a few seconds to wake up.
          </p>
        )}

      </div>

      <StepIndicator
        currentStep={step}
        totalSteps={TOTAL_STEPS}
      />

      {renderStep()}

    </div>

  );

}