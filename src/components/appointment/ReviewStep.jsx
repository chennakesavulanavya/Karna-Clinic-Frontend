import { Button } from "@/components/ui/button";
import { useAppointment } from "@/hooks/useAppointment";

export default function ReviewStep({ prevStep, nextStep }) {
  const { appointmentData } = useAppointment();

  const handleContinuePayment = () => {
    if (
      !appointmentData.selectedDoctorId ||
      !appointmentData.slot ||
      !appointmentData.appointmentDate
    ) {
      alert("Please complete appointment details before payment.");
      return;
    }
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
          <Info label="Full Name" value={appointmentData.fullName} />

          <Info label="Age" value={appointmentData.age} />

          <Info label="Phone Number" value={appointmentData.phone} />

          <Info label="Email Address" value={appointmentData.email} />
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
          <Info label="Issue Description" value={appointmentData.issue} />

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

      {/* APPOINTMENT DETAILS */}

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
          Appointment Details
        </h3>

        <div
          className="
    grid
    grid-cols-1
    md:grid-cols-2
    gap-6
    "
        >
          <Info label="Doctor" value={appointmentData.selectedDoctorName} />

          <Info
            label="Specialization"
            value={appointmentData.selectedDoctorSpecialization}
          />

          <Info
            label="Appointment Date"
            value={appointmentData.appointmentDate}
          />

          <Info label="Time Slot" value={appointmentData.slot} />
        </div>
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
  border-green-500/20
  bg-green-500/10
  rounded-2xl
  p-6
  "
      >
        <div className="flex justify-between">
          <span className="font-medium">Consultation Fee</span>

          <span className="font-bold">
            ₹{appointmentData.consultationFee || 350}
          </span>
        </div>

        <div
          className="
    mt-4
    pt-4
    border-t
    border-green-500/20
    flex
    justify-between
    text-lg
    font-bold
    "
        >
          <span>Total Amount</span>

          <span>₹{appointmentData.consultationFee || 350}</span>
        </div>

        <p
          className="
    text-sm
    text-muted-foreground
    mt-4
    "
        >
          Payment is required before confirming your appointment.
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
