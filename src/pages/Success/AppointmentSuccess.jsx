import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function AppointmentSuccess() {
  const appointment = JSON.parse(
    localStorage.getItem("appointment") || "{}"
  );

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
        Number(day)
      ).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    } catch {
      return rawDate;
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
          <div className="text-6xl mb-4">
            ✅
          </div>

          <h1 className="text-4xl font-bold">
            Appointment Confirmed
          </h1>

          <p className="text-muted-foreground mt-4">
            Payment completed successfully.
          </p>

          <p className="text-muted-foreground">
            Your appointment has been confirmed.
          </p>

          <p className="text-muted-foreground">
            Contact details and appointment information are shared below.
          </p>
        </div>

        <DetailRow
          label="Appointment ID"
          value={appointment?.appointmentId}
        />

        <DetailRow
          label="Patient Name"
          value={appointment?.fullName}
        />

        <DetailRow
          label="Phone"
          value={appointment?.phone}
        />

        <DetailRow
          label="Email"
          value={appointment?.email}
        />

        <DetailRow
          label="Appointment Date"
          value={formatAppointmentDate()}
        />

        <DetailRow
          label="Appointment Time"
          value={appointment?.slot}
        />

        <DetailRow
          label="Payment Status"
          value={appointment?.paymentStatus || "Paid"}
        />

        <DetailRow
          label="Consultation Fee"
          value={`₹${appointment?.paymentAmount || 500}`}
        />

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
          <h3 className="font-bold text-lg mb-2">
            Need Help?
          </h3>

          <p
            className="
            text-gray-700
            dark:text-gray-300
            mb-4
            "
          >
            Contact doctor directly through WhatsApp.
          </p>

          <a
            href="https://wa.me/918555866631"
            target="_blank"
            rel="noreferrer"
          >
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