import { Button } from "@/components/ui/button";
import { useAppointment } from "@/hooks/useAppointment";

export default function ReviewStep({
  prevStep,
  nextStep,
}) {
  const { appointmentData } = useAppointment();

  const handleContinuePayment = () => {
    nextStep();
  };

  return (
    <div
      className="
      rounded-3xl
      border
      border-border
      bg-card
      p-8
      shadow-sm
      space-y-6
      "
    >
      {/* HEADER */}

      <div>
        <h2
          className="
          text-4xl
          md:text-5xl
          font-bold
          text-foreground
          "
        >
          Review Appointment
        </h2>

        <p
          className="
          text-muted-foreground
          mt-3
          "
        >
          Verify all details before payment.
        </p>
      </div>

      {/* PATIENT */}

      <div
        className="
        border
        border-border
        rounded-2xl
        p-6
        "
      >
        <h3
          className="
          text-2xl
          font-semibold
          mb-5
          text-foreground
          "
        >
          Patient Information
        </h3>

        <div
          className="
          grid
          grid-cols-1
          md:grid-cols-2
          gap-6
          "
        >
          <Info
            label="Full Name"
            value={appointmentData.fullName}
          />

          <Info
            label="Age"
            value={appointmentData.age}
          />

          <Info
            label="Phone Number"
            value={appointmentData.phone}
          />

          <Info
            label="Email Address"
            value={appointmentData.email}
          />
        </div>
      </div>

      {/* MEDICAL */}

      <div
        className="
        border
        border-border
        rounded-2xl
        p-6
        "
      >
        <h3
          className="
          text-2xl
          font-semibold
          mb-5
          text-foreground
          "
        >
          Medical Information
        </h3>

        <div className="space-y-5">

          <Info
            label="Issue Description"
            value={appointmentData.issue}
          />

          <Info
            label="Previous Investigations"
            value={appointmentData.investigations}
          />

          <Info
            label="Uploaded Reports"
            value={
              appointmentData.reports?.length
                ? `${appointmentData.reports.length} file(s) uploaded`
                : "No files uploaded"
            }
          />

        </div>
      </div>

      {/* SLOT */}

      <div
        className="
        border
        border-border
        rounded-2xl
        p-6
        "
      >
        <h3
          className="
          text-2xl
          font-semibold
          mb-4
          text-foreground
          "
        >
          Appointment Slot
        </h3>

        <p className="text-foreground">
          {appointmentData.slot || "No slot selected"}
        </p>
      </div>

      {/* CONSENT */}

      <div
        className="
        border
        border-border
        rounded-2xl
        p-6
        "
      >
        <h3
          className="
          text-2xl
          font-semibold
          mb-4
          text-foreground
          "
        >
          Consent Status
        </h3>

        <p className="text-foreground">
          {appointmentData.consent
            ? "Consent Accepted"
            : "Consent Not Accepted"}
        </p>
      </div>

      {/* PAYMENT NOTICE */}

      <div
        className="
        border
        border-green-500/30
        bg-green-500/10
        rounded-2xl
        p-5
        "
      >
        <p
          className="
          text-green-500
          font-medium
          "
        >
          Consultation Fee: ₹350
        </p>

        <p
          className="
          text-sm
          text-muted-foreground
          mt-1
          "
        >
          Payment is required before confirming appointment.
        </p>
      </div>

      {/* BUTTONS */}

      <div
        className="
        flex
        flex-col
        sm:flex-row
        justify-between
        items-center
        gap-4
        pt-6
        border-t
        border-border
        "
      >

        <Button
          type="button"
          variant="outline"
          onClick={prevStep}
          className="w-full sm:w-auto"
        >
          Previous
        </Button>

        <Button
          onClick={handleContinuePayment}
          className="
          w-full
          sm:w-auto
          bg-white
          text-black
          hover:bg-gray-200
          "
        >
          Continue To Payment
        </Button>

      </div>

    </div>
  );
}

function Info({ label, value }) {

  return (

    <div>

      <p
        className="
        text-sm
        text-muted-foreground
        "
      >
        {label}
      </p>

      <p
        className="
        mt-1
        text-foreground
        "
      >
        {value || "N/A"}
      </p>

    </div>

  );

}