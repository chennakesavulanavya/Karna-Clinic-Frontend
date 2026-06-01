import { Check } from "lucide-react";

const steps = [
  "Patient",
  "Medical",
  "Consent",
  "Slot",
  "Review",
  "Payment",
];

export default function StepIndicator({
  currentStep,
}) {
  return (
    <div
      className="
      flex
      justify-between
      items-start
      mb-10
      overflow-x-auto
      px-2
      "
    >
      {steps.map((step, index) => {

        const stepNumber = index + 1;

        const completed =
          currentStep > stepNumber;

        const active =
          currentStep === stepNumber;

        return (

          <div
            key={step}
            className="
            flex
            flex-col
            items-center
            min-w-[70px]
            "
          >

            <div
              className={`
              h-12
              w-12
              rounded-full
              flex
              items-center
              justify-center
              border-2
              font-bold
              transition-all

              ${
                completed
                ? `
                bg-green-500
                text-white
                border-green-500
                `
                : active
                ? `
                bg-primary
                text-primary-foreground
                border-primary
                shadow-lg
                `
                : `
                bg-background
                text-foreground
                border-border
                `
              }
              `}
            >
              {completed
                ? <Check size={20}/>
                : stepNumber}
            </div>

            <span
              className={`
              mt-2
              text-sm
              font-medium

              ${
                active
                ? "text-primary"
                : completed
                ? "text-green-500"
                : "text-foreground"
              }
              `}
            >
              {step}
            </span>

          </div>

        );

      })}
    </div>
  );
}