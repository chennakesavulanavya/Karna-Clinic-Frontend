import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle2 } from "lucide-react";

import { useState } from "react";

import { useAppointment } from "@/hooks/useAppointment";

import { useNavigate } from "react-router-dom";

import {
  saveAppointment,
  uploadPaymentScreenshot,
  uploadMedicalReports,
} from "@/services/appointmentService";

export default function PaymentStep({ prevStep }) {
  const { appointmentData } = useAppointment();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [paymentScreenshot, setPaymentScreenshot] = useState(null);

  const consultationFee = 350;

  const selectedDate =
    appointmentData?.appointmentDate ||
    appointmentData?.selectedDate ||
    appointmentData?.date ||
    appointmentData?.appointment_date ||
    null;

  function handleScreenshotUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setPaymentScreenshot(file);
  }

  async function handlePayment() {
    try {
      setLoading(true);

      if (!paymentScreenshot) {
        alert("Please upload payment screenshot to proceed.");
        return;
      }

      // Upload payment screenshot
      const uploadedFileName = await uploadPaymentScreenshot(paymentScreenshot);

      // Upload medical reports
      let uploadedMedicalReports = [];

      if (appointmentData?.reports && appointmentData.reports.length > 0) {
        uploadedMedicalReports = await uploadMedicalReports(
          appointmentData.reports,
        );
      }

      const appointmentId = `KC-${Date.now()}`;

      const paymentId = `PAY-${Date.now()}`;

      const doctorWhatsapp = "https://wa.me/918555866631";

      const finalAppointment = {
        appointmentId,

        fullName: appointmentData?.fullName,

        age: Number(appointmentData?.age),

        phone: appointmentData?.phone,

        email: appointmentData?.email,

        issue: appointmentData?.issue || "",

        investigations: appointmentData?.investigations || "",

        appointmentDate: selectedDate || "",

        slot: appointmentData?.slot,

        consent: true,

        paymentStatus: "SUCCESS",

        paymentAmount: consultationFee,

        paymentScreenshot: uploadedFileName || "",

        // NEW FIELD
        medicalReports: uploadedMedicalReports.join(","),

        paymentId,

        doctorWhatsapp,

        status: "BOOKED",

        bookedAt: new Date().toISOString(),
      };

      const response = await saveAppointment(finalAppointment);

      const successData = {
        ...finalAppointment,
        ...(response || {}),
      };

      successData.appointmentDate = finalAppointment.appointmentDate;

      localStorage.setItem("appointment", JSON.stringify(successData));

      navigate("/success/appointment");
    } catch (error) {
      console.error(error);

      alert("Unable to save appointment. Check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="
      rounded-3xl
      border
      border-border
      bg-card
      p-8
      shadow-sm
      space-y-8
      "
    >
      {/* HEADER */}
      <div>
        <h2
          className="
          text-4xl
          md:text-5xl
          font-bold
          "
        >
          Payment
        </h2>

        <p
          className="
          text-muted-foreground
          mt-3
          "
        >
          Complete payment and upload screenshot to confirm your appointment.
        </p>
      </div>

      {/* APPOINTMENT SUMMARY */}
      <div
        className="
        border
        rounded-2xl
        p-6
        space-y-4
        "
      >
        <h3
          className="
          text-2xl
          font-semibold
          "
        >
          Appointment Summary
        </h3>

        <p>
          Patient :<b> {appointmentData?.fullName}</b>
        </p>

        <p>
          Date :
          {selectedDate
            ? new Date(selectedDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            : " Not Selected"}
        </p>

        <p>Time : {appointmentData?.slot || "-"}</p>

        <p>Consultation Fee : ₹{consultationFee}</p>
      </div>

      {/* PAYMENT SECTION */}
      <div
        className="
        border
        rounded-2xl
        p-8
        text-center
        space-y-6
        "
      >
        <CreditCard
          className="
          w-16
          h-16
          mx-auto
          "
        />

        <h3
          className="
          text-2xl
          font-bold
          "
        >
          UPI Payment
        </h3>

        <p>Consultation Fee</p>

        <p
          className="
          text-5xl
          font-bold
          text-green-600
          "
        >
          ₹350
        </p>

        <div
          className="
          border
          rounded-xl
          p-5
          bg-muted
          "
        >
          <p
            className="
            text-sm
            text-muted-foreground
            "
          >
            UPI ID
          </p>

          <p
            className="
            font-bold
            text-lg
            break-all
            "
          >
            8555866631-cf61@ybl
          </p>
        </div>

        <div className="space-y-3">
          <label
            className="
            block
            font-medium
            "
          >
            Upload Payment Screenshot
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={handleScreenshotUpload}
            className="
            w-full
            border
            rounded-lg
            p-3
            "
          />
        </div>

        {paymentScreenshot && (
          <p
            className="
            text-green-600
            font-medium
            "
          >
            Selected: {paymentScreenshot.name}
          </p>
        )}
      </div>

      {/* PAYMENT STATUS */}
      <div
        className="
        border
        border-green-500
        bg-green-100
        dark:bg-green-950/20
        rounded-2xl
        p-5
        flex
        gap-3
        "
      >
        <CheckCircle2
          className="
          text-green-600
          "
        />

        <div>
          <p
            className="
            font-semibold
            "
          >
            Verification Required
          </p>

          <p
            className="
            text-sm
            "
          >
            Upload payment screenshot. The clinic will verify your payment
            before confirming consultation.
          </p>
        </div>
      </div>

      {/* BUTTONS */}
      <div
        className="
        flex
        justify-between
        "
      >
        <Button variant="outline" onClick={prevStep}>
          Previous
        </Button>

        <Button
          onClick={handlePayment}
          disabled={loading || !paymentScreenshot}
        >
          {loading ? "Submitting..." : "Submit Appointment"}
        </Button>
      </div>
    </div>
  );
}
