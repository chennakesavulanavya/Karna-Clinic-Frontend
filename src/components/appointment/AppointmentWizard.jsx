import { useEffect, useState } from "react";

import StepIndicator from "./StepIndicator";

import PatientDetailsStep from "./PatientDetailsStep";
import MedicalInfoStep from "./MedicalInfoStep";
import ConsentStep from "./ConsentStep";
import SlotSelectionStep from "./SlotSelectionStep";
import ReviewStep from "./ReviewStep";
import PaymentStep from "./PaymentStep";

import { getPublicDoctors } from "@/services/doctorService";

export default function AppointmentWizard() {
  const [step, setStep] = useState(1);

  const [doctors, setDoctors] = useState([]);

  const [loadingDoctors, setLoadingDoctors] =
    useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadDoctors() {
      try {
        const data = await getPublicDoctors();

        if (mounted) {
          setDoctors(data || []);
        }
      } catch (error) {
        console.error(
          "Unable to load doctors:",
          error
        );

        if (mounted) {
          setDoctors([]);
        }
      } finally {
        if (mounted) {
          setLoadingDoctors(false);
        }
      }
    }

    loadDoctors();

    return () => {
      mounted = false;
    };
  }, []);

  const nextStep = () => {
    if (step < 6) {
      setStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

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
            prevStep={prevStep}
            nextStep={nextStep}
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
            text-muted-foreground
            mt-4
          "
        >
          Complete the steps below to confirm your appointment.
        </p>
      </div>

      <StepIndicator
        currentStep={step}
        totalSteps={6}
      />

      {renderStep()}
    </div>
  );
}