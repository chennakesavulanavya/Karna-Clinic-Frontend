import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle2 } from "lucide-react";

import { useState } from "react";

import { useAppointment } from "@/hooks/useAppointment";

import { useNavigate } from "react-router-dom";

import { saveAppointment } from "@/services/appointmentService";

import { formatApiErrorMessage, safeErrorSummary } from "@/utils/safeLog";
import { createOrder, verifyPayment } from "@/services/paymentService";

/**
 * Dynamically injects Razorpay's `checkout.js` SDK script once per page session.
 *
 * Checks for the existing `#razorpay-sdk` `<script>` tag to avoid duplicate loads
 * if the user retries payment or closes and reopens checkout.
 *
 * @returns {Promise<boolean>} Resolves `true` when loaded successfully, `false` on script error.
 */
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

/**
 * Booking Wizard — Step 6: Razorpay Checkout & Appointment Finalization.
 *
 * Complete end-to-end payment sequence executed in `handlePayment()`:
 * 1. Saves a `PENDING_PAYMENT` row via `POST /api/appointments` (server generates
 *    the authoritative `appointmentId`, consultation fee, and initial status).
 * 2. For legitimate server-verified zero-fee doctors (`paymentStatus: "NOT_REQUIRED"`),
 *    skips Checkout, stores pending report `File` objects in memory only, deletes any
 *    raw `meetingLink`/`reportAccessToken`, and navigates to `/success/appointment`.
 * 3. Loads `https://checkout.razorpay.com/v1/checkout.js` if not already loaded.
 * 4. Calls `POST /api/payment/create-order` to obtain `{ orderId, amount, currency, razorpayKey }`.
 * 5. Opens the Razorpay Checkout modal; inside `handler`:
 *    a. Verifies the payment signature server-side via `POST /api/payment/verify`,
 *       which finalizes the appointment and queues Google Meet creation.
 *    b. Holds any attached report `File` objects in React memory for email-OTP-gated
 *       upload on `/success/appointment`.
 *    c. Caches the safe receipt snapshot in `localStorage["appointment"]` (without raw
 *       `meetingLink` or `reportAccessToken`), clears draft wizard state, and navigates
 *       to `/success/appointment`.
 *
 * Known minor limitations (preserved unchanged outside Google Meet scope):
 * - The 30-second `setTimeout` alert reads `loading` from a stale closure.
 * - `doctorWhatsapp` uses a hardcoded clinic WhatsApp link.
 *
 * @param {{ prevStep: Function }} props Wizard navigation callback back to Step 5.
 * @returns {JSX.Element} Summary, payment trigger button, and Razorpay notice card.
 */
export default function PaymentStep({ prevStep }) {
  const { appointmentData, clearAppointmentData, setPendingReportFiles } =
    useAppointment();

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

      // Server generates the authoritative appointmentId, fee, and initial PENDING_PAYMENT status.
      const pendingAppointment = {
        fullName: appointmentData?.fullName,

        age: Number(appointmentData?.age),

        phone: appointmentData?.phone,

        email: appointmentData?.email || null,

        issue: appointmentData?.issue || "",

        investigations: appointmentData?.investigations || "",

        appointmentDate: selectedDate || "",

        slot: appointmentData?.slot,

        consent: true,

        doctorId: appointmentData?.selectedDoctorId,

        medicalReports: "",
      };

      const savedPendingAppointment = await saveAppointment(pendingAppointment);
      const serverAppointmentId = savedPendingAppointment?.appointmentId;
      const serverFee = savedPendingAppointment?.paymentAmount ?? consultationFee;

      // Legitimate zero-fee consultations are confirmed server-side without Razorpay Checkout.
      // Phase 2.7.2: Patients independently verify their registered email via OTP on the
      // confirmation page before uploading or viewing medical reports (zero weaker shortcut).
      if (savedPendingAppointment?.paymentStatus === "NOT_REQUIRED") {
        const queuedReports = Array.isArray(appointmentData?.reports)
          ? appointmentData.reports.filter((file) => file instanceof File)
          : [];
        const hasPendingReports = queuedReports.length > 0;
        if (hasPendingReports) {
          // Hold File objects strictly in React memory (never localStorage) across redirect
          // so patients do not have to re-select files after email OTP verification (P272R-LOW-04).
          setPendingReportFiles(queuedReports);
        }
        const freeSuccessData = {
          ...savedPendingAppointment,
          medicalReports: "",
          reportUploadWarning: hasPendingReports
            ? `${queuedReports.length} medical report(s) are ready to upload in this tab. Verify your registered email below to securely upload them without re-selecting.`
            : "",
          doctorWhatsapp: "https://wa.me/918555866631",
        };
        delete freeSuccessData.meetingLink;
        delete freeSuccessData.reportAccessToken;
        localStorage.setItem("appointment", JSON.stringify(freeSuccessData));
        clearAppointmentData();
        setLoading(false);
        navigate("/success/appointment");
        return;
      }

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
        serverFee,
        serverAppointmentId,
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
          appointmentId: serverAppointmentId,
          consultationType: "Online Consultation",
        },

        // Runs only after Razorpay confirms payment in the Checkout modal.
        // Verifies signature server-side (which also finalizes payment & queues Google Meet).
        // Phase 2.7.2: Payment alone does NOT issue a medical-report token; patients
        // verify their registered email via OTP on the confirmation page before uploading
        // or viewing private reports.
        handler: async function (response) {
          try {
            const verification = await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              appointmentId: serverAppointmentId,
            });

            if (verification !== "PAYMENT_VERIFIED") {
              alert("Payment verification failed.");
              setLoading(false);
              return;
            }

            const queuedReports = Array.isArray(appointmentData?.reports)
              ? appointmentData.reports.filter((file) => file instanceof File)
              : [];
            const hasPendingReports = queuedReports.length > 0;
            if (hasPendingReports) {
              // Hold File objects strictly in React memory (never localStorage) across redirect
              // so patients do not have to re-select files after email OTP verification (P272R-LOW-04).
              setPendingReportFiles(queuedReports);
            }

            const successData = {
              ...savedPendingAppointment,
              paymentStatus: "SUCCESS",
              status: "BOOKED",
              paymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              medicalReports: "",
              reportUploadWarning: hasPendingReports
                ? `Payment verified! ${queuedReports.length} medical report(s) are ready to upload in this tab. Verify your registered email below to securely upload them without re-selecting.`
                : "",
              doctorWhatsapp: "https://wa.me/918555866631",
            };
            delete successData.reportAccessToken;
            // Never cache raw meeting URLs in localStorage; use meetingAccessToken via authorized API.
            delete successData.meetingLink;

            localStorage.setItem("appointment", JSON.stringify(successData));

            clearAppointmentData();

            setLoading(false);

            navigate("/success/appointment");
          } catch (err) {
            console.error("Payment verification failed:", safeErrorSummary(err));
            setLoading(false);

            alert(
              formatApiErrorMessage(
                err?.response?.data ?? err?.message,
                "Unable to verify payment.",
              ),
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
        console.error("Payment failed:", response?.error?.code || "payment_failed");

        alert(
          response.error?.description || "Payment failed. Please try again.",
        );

        setLoading(false);
      });

      razorpay.open();
    } catch (error) {
      console.error("Payment flow error:", safeErrorSummary(error));

      setLoading(false);

      alert(
        formatApiErrorMessage(
          error?.response?.data ?? error?.message,
          "Unable to complete payment.",
        ),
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
