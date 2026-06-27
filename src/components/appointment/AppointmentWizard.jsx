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

export default function AppointmentWizard() {

  /* ----------------------------
      Restore Current Step
  -----------------------------*/

  const [step, setStep] = useState(() => {
    const savedStep = localStorage.getItem("appointmentStep");
    return savedStep ? Number(savedStep) : 1;
  });

  const [doctors, setDoctors] = useState([]);

  const [loadingDoctors, setLoadingDoctors] = useState(true);

  /* ----------------------------
      Save Current Step
  -----------------------------*/

  useEffect(() => {
    localStorage.setItem("appointmentStep", step);
  }, [step]);

  /* ----------------------------
      Load Doctors With Retry
  -----------------------------*/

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
          `Doctor load failed (Attempt ${retry + 1})`,
          error
        );

        if (!mounted) return;

        if (retry < MAX_RETRIES) {

          console.log(
            `Retrying in ${RETRY_DELAY / 1000} seconds...`
          );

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