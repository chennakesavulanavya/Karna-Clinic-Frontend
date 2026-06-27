import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function AppointmentSuccess() {
  const appointment = JSON.parse(localStorage.getItem("appointment") || "{}");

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

        <DetailRow label="Doctor ID" value={appointment?.doctorId || "-"} />

        <DetailRow label="Appointment Date" value={formatAppointmentDate()} />

        <DetailRow label="Appointment Time" value={appointment?.slot} />

        <DetailRow
          label="Appointment Status"
          value={appointment?.status || "BOOKED"}
        />

        <DetailRow
          label="Payment Status"
          value={appointment?.paymentStatus || "SUCCESS"}
        />

        <DetailRow
          label="Consultation Fee"
          value={`₹${appointment?.paymentAmount ?? 350}`}
        />

        <DetailRow
          label="Transaction ID"
          value={appointment?.paymentId || "N/A"}
        />

        <DetailRow label="Payment Date" value={formatPaymentDate()} />

        {appointment?.paymentId && (
          <div
            className="
mt-6
flex
justify-center
"
          >
            <Button variant="outline" onClick={copyTransactionId}>
              Copy Transaction ID
            </Button>
          </div>
        )}

        {/* HELP SECTION */}
        <div
          className="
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
          <h3 className="font-bold text-lg mb-2">Need Assistance?</h3>

          <p
            className="
            text-gray-700
            dark:text-gray-300
            mb-4
            "
          >
            If you have any questions regarding your appointment, please contact
            the clinic or your doctor using WhatsApp.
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
          <p>Karna Clinic</p>

          <p>This document serves as your official appointment confirmation.</p>

          <p>Generated on {new Date().toLocaleString("en-IN")}</p>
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
