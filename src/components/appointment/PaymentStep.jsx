import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle2 } from "lucide-react";

import { useState } from "react";

import { useAppointment } from "@/hooks/useAppointment";

import { useNavigate } from "react-router-dom";

import {
  saveAppointment,
  uploadMedicalReports,
} from "@/services/appointmentService";

import { createOrder, verifyPayment } from "@/services/paymentService";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (document.getElementById("razorpay-sdk")) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.id = "razorpay-sdk";

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);

    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

export default function PaymentStep({ prevStep }) {
  const { appointmentData, clearAppointmentData } = useAppointment();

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
    if (loading) return;
    try {
      setLoading(true);

      // Generate appointment ID before creating Razorpay order
      const appointmentId = `KC-${Date.now()}`;

      const doctorWhatsapp = "https://wa.me/918555866631";

      const pendingAppointment = {
        appointmentId,

        fullName: appointmentData?.fullName,

        age: Number(appointmentData?.age),

        phone: appointmentData?.phone,

        email: appointmentData?.email || null,

        issue: appointmentData?.issue || "",

        investigations: appointmentData?.investigations || "",

        appointmentDate: selectedDate || "",

        slot: appointmentData?.slot,

        consent: true,

        paymentStatus: "PENDING_PAYMENT",

        paymentAmount: consultationFee,

        paymentId: null,

        razorpayOrderId: null,

        doctorId: appointmentData?.selectedDoctorId,

        doctorName: appointmentData?.selectedDoctorName,

        specialization: appointmentData?.selectedDoctorSpecialization,

        medicalReports: "",

        status: "PENDING_PAYMENT",

        bookedAt: new Date().toISOString(),
      };

      console.log("Creating pending appointment:", pendingAppointment);

      const savedPendingAppointment = await saveAppointment(pendingAppointment);

      console.log("Pending appointment created:", savedPendingAppointment);

      const timeout = setTimeout(() => {
        if (loading) {
          alert("The server is waking up. Please wait a few seconds...");
        }
      }, 30000);

      const scriptLoaded = await loadRazorpayScript();

      clearTimeout(timeout);

      if (!scriptLoaded) {
        alert("Unable to load Razorpay SDK.");
        setLoading(false);
        return;
      }

      const order = await createOrder(
        consultationFee,
        appointmentId,
        appointmentData?.fullName,
        appointmentData?.email,
        appointmentData?.phone
      );

      const options = {
        key: order.razorpayKey,

        amount: order.amount * 100,

        currency: order.currency,

        name: "Karna Clinic",

        description: "Online Consultation",

        image: "https://karnaclinic.com/logo.png",

        order_id: order.orderId,

        prefill: {
          name: appointmentData?.fullName,
          email: appointmentData?.email || "",
          contact: appointmentData?.phone || "",
        },

        theme: {
          color: "#0f766e",
        },

        retry: {
          enabled: true,
          max_count: 3,
        },

        notes: {
          patientName: appointmentData?.fullName,
          appointmentId,
          consultationType: "Online Consultation",
        },

        handler: async function (response) {
          try {
            const verification = await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            if (verification !== "PAYMENT_VERIFIED") {
              alert("Payment verification failed.");
              setLoading(false);
              return;
            }

            let uploadedMedicalReports = [];

            if (
              appointmentData?.reports &&
              appointmentData.reports.length > 0
            ) {
              uploadedMedicalReports = await uploadMedicalReports(
                appointmentData.reports,
              );
            }

            const finalAppointment = {
              id: savedPendingAppointment?.id,
              appointmentId,

              fullName: appointmentData?.fullName,

              age: Number(appointmentData?.age),

              phone: appointmentData?.phone,

              email: appointmentData?.email || null,

              issue: appointmentData?.issue || "",

              investigations: appointmentData?.investigations || "",

              appointmentDate: selectedDate || "",

              slot: appointmentData?.slot,

              consent: true,

              paymentStatus: "SUCCESS",

              paymentAmount: consultationFee,

              paymentId: response.razorpay_payment_id,

              razorpayOrderId: response.razorpay_order_id,

              doctorId: appointmentData?.selectedDoctorId,

              doctorName: appointmentData?.selectedDoctorName,

              specialization: appointmentData?.selectedDoctorSpecialization,

              medicalReports: uploadedMedicalReports.join(","),

              doctorWhatsapp,

              status: "BOOKED",

              bookedAt: 
              savedPendingAppointment?.bookedAt ||
              new Date().toISOString(),
            };

            console.log("Doctor ID =", appointmentData.selectedDoctorId);
            console.log("Type =", typeof appointmentData.selectedDoctorId);
            console.log(appointmentData);

            const savedAppointment = await saveAppointment(finalAppointment);

            const successData = {
              ...finalAppointment,
              ...(savedAppointment || {}),
            };

            successData.appointmentDate = finalAppointment.appointmentDate;

            localStorage.setItem("appointment", JSON.stringify(successData));

            clearAppointmentData();

            setLoading(false);

            navigate("/success/appointment");
          } catch (err) {
            console.error("Verification Error : ", err);
            if (err.response) {
              console.error(err.response.data);
            }
            setLoading(false);

            alert(
              err?.response?.data ||
                err?.message ||
                "Unable to verify payment.",
            );
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
          },
          escape: false,
          backdropclose: false,
          animation: true,
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        console.error("Payment Failed:", response);

        alert(
          response.error?.description || "Payment failed. Please try again.",
        );

        setLoading(false);
      });

      razorpay.open();
    } catch (error) {
      console.error("Payment Error : ", error);

      if (error.response) {
        console.error(error.response.data);
      }

      setLoading(false);

      alert(
        error?.response?.data ||
          error?.message ||
          "Unable to complete payment.",
      );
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

        <p>
          Doctor :<b> {appointmentData?.selectedDoctorName || "-"}</b>
        </p>

        <p>
          Specialization :
          <b> {appointmentData?.selectedDoctorSpecialization || "-"}</b>
        </p>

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
          Secure Online Payment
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
          <p className="font-medium">Secure payment powered by Razorpay</p>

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
            Secure Razorpay Payment
          </p>

          <p
            className="
            text-sm
            "
          >
            Your payment is verified automatically through Razorpay before your
            appointment is confirmed.
          </p>
        </div>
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
          className="w-full sm:w-auto"
          variant="outline"
          onClick={prevStep}
        >
          Previous
        </Button>

        <Button
          className="
          w-full
          sm:w-auto
          bg-white
          text-black
          hover:bg-gray-200
          "
          onClick={handlePayment}
          disabled={loading}
        >
          {loading
            ? "Preparing Secure Payment..."
            : `Pay ₹${consultationFee} & Book Appointment`}
        </Button>
      </div>
    </div>
  );
}
