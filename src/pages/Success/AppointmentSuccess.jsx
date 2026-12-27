import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import MeetingStatusAction from "@/components/meeting/MeetingStatusAction";
import ReportsViewerModal from "@/components/reports/ReportsViewerModal";
import { useAppointment } from "@/hooks/useAppointment";
import { fetchMeetingStatus } from "@/services/meetingService";

/**
 * Appointment booking confirmation & printable receipt page (`/success/appointment`).
 *
 * Reads the finalized appointment snapshot written by `PaymentStep.jsx` from
 * `localStorage["appointment"]`, formats dates in `en-IN` locale, provides a
 * WhatsApp support link, copies the Razorpay transaction ID, and exports the
 * `#appointment-pdf` container to PDF via `window.print()` (isolated by print CSS
 * in `src/index.css`).
 *
 * Documented implementation notes (preserved unchanged):
 * - Lines below `formatPaymentDate()` contain a standalone JSX `<div>` block
 *   ("Payment Verified Successfully") that is neither returned nor assigned, so
 *   it does not render in the UI.
 * - Falls back to `₹350` if `paymentAmount` is missing, and reads a hardcoded
 *   clinic WhatsApp support link.
 *
 * @returns {JSX.Element} Printable confirmation receipt.
 */
export default function AppointmentSuccess() {
  const [appointment, setAppointment] = useState(() =>
    JSON.parse(localStorage.getItem("appointment") || "{}"),
  );
  const { pendingReportFiles, setPendingReportFiles, clearPendingReportFiles } =
    useAppointment();
  const [showReports, setShowReports] = useState(false);

  // Refresh live Google Meet status from backend so the confirmation page never stays
  // stuck on the pre-payment NOT_REQUIRED snapshot saved before Meet provisioning ran.
  useEffect(() => {
    const id = appointment?.id;
    const token = appointment?.meetingAccessToken;
    const paymentStatus = String(appointment?.paymentStatus || "").toUpperCase();
    const isPaid =
      paymentStatus === "SUCCESS" ||
      paymentStatus === "PAID" ||
      paymentStatus === "NOT_REQUIRED";
    const isCancelled = String(appointment?.status || "").toUpperCase() === "CANCELLED";
    const alreadyReady =
      String(appointment?.meetingStatus || "").toUpperCase() === "READY" &&
      appointment?.canJoinMeeting === true;

    if (!id || !token || !isPaid || isCancelled || alreadyReady) {
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const live = await fetchMeetingStatus(id, token);
        if (cancelled || !live) return;
        setAppointment((prev) => {
          const updated = {
            ...prev,
            meetingProvider: live.meetingProvider || prev.meetingProvider,
            meetingStatus: live.meetingStatus || prev.meetingStatus,
            canJoinMeeting: live.canJoinMeeting === true,
          };
          delete updated.meetingLink;
          try {
            localStorage.setItem("appointment", JSON.stringify(updated));
          } catch {
            // Ignore storage quota errors
          }
          return updated;
        });
      } catch {
        // Keep current status gracefully on transient fetch failure
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    appointment?.id,
    appointment?.meetingAccessToken,
    appointment?.paymentStatus,
    appointment?.status,
    appointment?.meetingStatus,
    appointment?.canJoinMeeting,
  ]);

  function formatAppointmentDate() {
    const rawDate = appointment?.appointmentDate;

    if (!rawDate) {
      return "N/A";
    }

    try {
      const [year, month, day] = rawDate.split("-");

      return new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
      ).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    } catch {
      return rawDate;
    }
  }

  function formatPaymentDate() {
    if (!appointment?.bookedAt) return "N/A";

    return new Date(appointment.bookedAt).toLocaleString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  <div
    className="
    mt-6
    rounded-xl
    border
    border-green-500/20
    bg-green-500/10
    p-4
    text-center
  "
  >
    <p className="font-semibold text-green-700 dark:text-green-400">
      ✓ Payment Verified Successfully
    </p>

    <p className="text-sm text-muted-foreground mt-1">
      This payment has been securely processed through Razorpay.
    </p>
  </div>;

  function copyTransactionId() {
    if (appointment?.paymentId) {
      navigator.clipboard.writeText(appointment.paymentId);
      alert("Transaction ID copied!");
    }
  }

  function downloadConfirmation() {
    document.title = `Appointment-${appointment?.appointmentId}`;
    window.print();
  }

  return (
    <div
      className="
      min-h-screen
      bg-background
      text-foreground
      flex
      justify-center
      items-center
      px-4
      py-10
      transition-colors
      duration-300
      "
    >
      <div
        id="appointment-pdf"
        className="
        max-w-4xl
        w-full

        bg-card
        text-card-foreground

        border
        border-border

        rounded-3xl
        shadow-xl

        p-6
        md:p-10

        print:bg-white
        print:text-black
        "
      >
        {/* HEADER */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-4">✅</div>

          <h1 className="text-4xl font-bold">Appointment Confirmed</h1>

          <p className="text-muted-foreground mt-4">
            Payment completed successfully.
          </p>

          <p className="text-muted-foreground">
            Your appointment has been successfully booked with Karna Clinic.
          </p>

          <p className="text-muted-foreground">
            A confirmation has been recorded in our system.
          </p>

          <p className="text-muted-foreground">
            Please save this receipt for future reference.
          </p>
        </div>

        <DetailRow label="Appointment ID" value={appointment?.appointmentId} />

        <DetailRow label="Patient Name" value={appointment?.fullName} />

        <DetailRow label="Phone" value={appointment?.phone} />

        <DetailRow label="Email" value={appointment?.email} />

        <DetailRow
          label="Doctor"
          value={appointment?.doctorName || "Not Assigned"}
        />

        <DetailRow
          label="Specialization"
          value={
            appointment?.specialization ||
            appointment?.selectedDoctorSpecialization ||
            "-"
          }
        />

        <DetailRow label="Doctor ID" value={appointment?.doctorId || "-"} />

        <DetailRow label="Appointment Date" value={formatAppointmentDate()} />

        <DetailRow label="Appointment Time" value={appointment?.slot} />

        <DetailRow label="Consultation" value="Online Video Consultation (Google Meet)" />

        {/* Shows Join Google Meet ONLY when backend returned meetingStatus=READY and a valid Meet URL. */}
        <div className="my-6">
          <MeetingStatusAction appointment={appointment} />
        </div>

        <DetailRow
          label="Appointment Status"
          value={
            appointment?.status === "BOOKED"
              ? "Confirmed"
              : appointment?.status || "Confirmed"
          }
        />

        <DetailRow
          label="Payment Status"
          value={
            appointment?.paymentStatus === "SUCCESS"
              ? "Paid"
              : appointment?.paymentStatus || "Paid"
          }
        />

        <DetailRow
          label="Consultation Fee"
          value={`₹${appointment?.paymentAmount ?? 350}`}
        />

        <DetailRow
          label="Transaction ID"
          value={
            appointment?.paymentId
              ? `${appointment.paymentId.substring(0, 10)}...`
              : "N/A"
          }
        />

        {appointment?.paymentId && (
          <p className="text-xs text-muted-foreground mt-2 text-center break-all">
            {appointment.paymentId}
          </p>
        )}

        <DetailRow label="Payment Date" value={formatPaymentDate()} />

        {appointment?.paymentId && (
          <div
            className="
mt-6
flex
justify-center
"
          >
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={copyTransactionId}
            >
              📝Copy Transaction ID
            </Button>
          </div>
        )}

        {/* HELP SECTION */}
        <div
          className="
          help-section
          mt-8
          rounded-2xl
          border

          bg-green-50
          border-green-200

          dark:bg-green-950/30
          dark:border-green-800

          p-6
          "
        >
          <h3 className="font-bold text-lg mb-2">
            Need Help With Your Appointment?
          </h3>

          <p
            className="
            text-gray-700
            dark:text-gray-300
            mb-4
            "
          >
            Need to reschedule, cancel, or have questions about your
            consultation? Our support team is here to help. Contact us directly
            through WhatsApp.
          </p>

          <a href="https://wa.me/918555866631" target="_blank" rel="noreferrer">
            <Button
              className="
              bg-green-600
              hover:bg-green-700

              text-white
              font-semibold

              px-6
              py-3

              rounded-xl
              shadow-md

              transition-all
              duration-300
              hover:scale-105
              "
            >
              💬 Contact Doctor
            </Button>
          </a>
        </div>

        <div
          className="
mt-8
rounded-xl
border
bg-primary/5
p-5
"
        >
          <h3 className="font-bold mb-2">Important Information</h3>

          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              • Please join your consultation 5–10 minutes before your scheduled
              time.
            </li>

            <li>
              • Keep your Appointment ID and Transaction ID available for
              verification.
            </li>

            <li>
              • Medical reports uploaded during booking have been shared with
              the doctor.
            </li>

            <li>
              • If you need to reschedule or cancel, please contact Karna Clinic
              before your appointment.
            </li>
          </ul>
        </div>

        <div
          className="
mt-10
pt-6
border-t
text-center
text-sm
text-muted-foreground
print:text-black
"
        >
          <p className="font-semibold">Karna Clinic</p>

          <p>This is a system-generated appointment confirmation.</p>

          <p>
            Please retain this receipt until your consultation is completed.
          </p>

          <p className="mt-2">
            Generated on {new Date().toLocaleString("en-IN")}
          </p>
        </div>

        {/* ACTION BUTTONS */}
        <div
          className="
          grid
          grid-cols-1
          md:grid-cols-2
          gap-4
          mt-8
          no-print
          "
        >
          {appointment?.reportUploadWarning && (
            <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
              {appointment.reportUploadWarning}
              {pendingReportFiles.length > 0 && (
                <p className="mt-1 text-xs font-medium">
                  Note: {pendingReportFiles.length} file(s) held in memory for this tab only — refreshing the page before uploading will require re-selecting them.
                </p>
              )}
            </div>
          )}

          {appointment?.id &&
            appointment?.appointmentId &&
            String(appointment?.status || "").toUpperCase() !== "CANCELLED" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowReports(true)}
                className="w-full font-semibold"
              >
                Verify Email & Manage Medical Reports
              </Button>
            )}

          <Link to="/">
            <Button
              variant="outline"
              className="
              w-full
              font-semibold
              "
            >
              Return Home
            </Button>
          </Link>

          <Button
            onClick={downloadConfirmation}
            className="
            w-full

            bg-blue-600
            hover:bg-blue-700

            text-white
            font-semibold

            rounded-xl
            shadow-md

            transition-all
            duration-300
            hover:scale-105
            "
          >
            ⬇ Download Confirmation
          </Button>
        </div>
      </div>

      {showReports && appointment?.id && appointment?.appointmentId && (
        <ReportsViewerModal
          appointmentDbId={appointment.id}
          appointmentRef={appointment.appointmentId}
          authScope="patient"
          allowPatientUpload
          pendingFiles={pendingReportFiles}
          onPendingFilesUpdate={(remaining) =>
            remaining.length > 0
              ? setPendingReportFiles(remaining)
              : clearPendingReportFiles()
          }
          onClose={() => setShowReports(false)}
        />
      )}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div
      className="
      flex
      justify-between
      items-center

      py-5

      border-b
      border-border

      gap-4
      "
    >
      <span
        className="
        font-medium
        text-muted-foreground
        "
      >
        {label}
      </span>

      <span
        className="
        font-semibold
        text-right
        "
      >
        {value || "-"}
      </span>
    </div>
  );
}
