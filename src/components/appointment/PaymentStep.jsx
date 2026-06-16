import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle2 } from "lucide-react";

import { useState } from "react";

import { useAppointment } from "@/hooks/useAppointment";

import { useNavigate } from "react-router-dom";

import {
  saveAppointment,
  uploadMedicalReports,
} from "@/services/appointmentService";

import { createOrder, getPaymentStatus } from "@/services/paymentService";
import { load } from "@cashfreepayments/cashfree-js";

export default function PaymentStep({ prevStep }) {
  const { appointmentData } = useAppointment();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const consultationFee = appointmentData?.consultationFee || 0;

  const selectedDate =
    appointmentData?.appointmentDate ||
    appointmentData?.selectedDate ||
    appointmentData?.date ||
    appointmentData?.appointment_date ||
    null;

  async function handlePayment() {
    try {
      setLoading(true);

      const order = await createOrder(
        consultationFee,
        appointmentData?.fullName,
        appointmentData?.email,
        appointmentData?.phone,
      );

      const cashfree = await load({
        mode: "sandbox",
      });

      const result = await cashfree.checkout({
        paymentSessionId: order.paymentSessionId,
        redirectTarget: "_modal",
      });

      if (result?.error) {
        setLoading(false);

        alert(result.error.message || "Payment Failed");

        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 3000));

      const paymentStatusResponse = await getPaymentStatus(order.orderId);

      if (paymentStatusResponse.paymentStatus !== "PAID") {
        setLoading(false);

        alert(
          "Payment not completed. Please complete payment before booking appointment.",
        );

        return;
      }

      let uploadedMedicalReports = [];

      if (appointmentData?.reports && appointmentData.reports.length > 0) {
        uploadedMedicalReports = await uploadMedicalReports(
          appointmentData.reports,
        );
      }

      const appointmentId = `KC-${Date.now()}`;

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

        paymentStatus: "PAID",

        paymentAmount: consultationFee,

        paymentId: order.orderId,
        cashfreeOrderId: order.orderId,

        paymentScreenshot: "",

        doctorId: appointmentData?.doctorId,

        doctorName: appointmentData?.doctorName,

        specialization: appointmentData?.specialization,

        medicalReports: uploadedMedicalReports.join(","),

        doctorWhatsapp,

        status: "BOOKED",

        bookedAt: new Date().toISOString(),
      };

      const savedAppointment = await saveAppointment(finalAppointment);

      const successData = {
        ...finalAppointment,
        ...(savedAppointment || {}),
      };

      successData.appointmentDate = 
      finalAppointment.appointmentDate;

      localStorage.setItem("appointment", JSON.stringify(successData));

      setLoading(false);

      navigate("/success/appointment");
    } catch (error) {
      console.error(error);

      setLoading(false);

      alert("Unable to complete payment.");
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
          Complete your secure online payment to confirm your appointment.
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

        <p>Consultation Fee : Pay ₹{consultationFee}</p>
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
          ₹{consultationFee}
        </p>

        <div
          className="
  border
  rounded-xl
  p-5
  bg-muted
  "
        >
          <p className="font-medium">Secure payment powered by Cashfree</p>

          <p
            className="
    text-sm
    text-muted-foreground
    mt-2
    "
          >
            Pay using UPI, Cards, Net Banking or Wallets.
          </p>
        </div>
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
            Secure Cashfree Payment
          </p>

          <p
            className="
            text-sm
            "
          >
            Your payment is verified automatically through Cashfree before your
            appointment is confirmed.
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

        <Button onClick={handlePayment} disabled={loading}>
          {loading
            ? "Opening Payment...."
            : `Pay ₹${consultationFee} & Book Appointment`}
        </Button>
      </div>
    </div>
  );
}
