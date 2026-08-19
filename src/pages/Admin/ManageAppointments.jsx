import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Copy,
  CreditCard,
  FileText,
  Mail,
  Phone,
  Search,
  Stethoscope,
  User,
  X,
  XCircle,
  Eye,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import AdminLayout from "@/layouts/AdminLayout";

import {
  getAllAppointments,
  updateAppointmentStatus,
} from "../../services/dashboardService";

export default function ManageAppointments() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");

  const [selectedReports, setSelectedReports] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  /*
  |--------------------------------------------------------------------------
  | LOAD APPOINTMENTS
  |--------------------------------------------------------------------------
  */

  async function loadAppointments() {
    try {
      const data = await getAllAppointments();

      setAppointments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load appointments:", error);
    }
  }

  useEffect(() => {
    const fetchAppointments = async () => {
      await loadAppointments();
    };

    fetchAppointments();  
  }, []);

  /*
  |--------------------------------------------------------------------------
  | UPDATE STATUS
  |--------------------------------------------------------------------------
  */

  async function changeStatus(id, status) {
    try {
      await updateAppointmentStatus(id, status);

      await loadAppointments();

      if (selectedAppointment?.id === id) {
        const updated = appointments.find((item) => item.id === id);

        if (updated) {
          setSelectedAppointment({
            ...updated,
            status,
          });
        }
      }
    } catch (error) {
      console.error("Failed to update appointment status:", error);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | SEARCH
  |--------------------------------------------------------------------------
  */

  const searchValue = search.trim().toLowerCase();

  const filteredAppointments = appointments.filter((item) => {
    if (!searchValue) return true;

    return (
      item.fullName?.toLowerCase().includes(searchValue) ||
      item.email?.toLowerCase().includes(searchValue) ||
      item.phone?.toLowerCase().includes(searchValue) ||
      item.doctorName?.toLowerCase().includes(searchValue) ||
      String(item.id || "").toLowerCase().includes(searchValue)
    );
  });

  /*
  |--------------------------------------------------------------------------
  | COUNTS
  |--------------------------------------------------------------------------
  */

  const totalAppointments = appointments.length;

  const bookedAppointments = appointments.filter(
    (item) => item.status === "BOOKED",
  ).length;

  const completedAppointments = appointments.filter(
    (item) => item.status === "COMPLETED",
  ).length;

  const cancelledAppointments = appointments.filter(
    (item) => item.status === "CANCELLED",
  ).length;

  /*
  |--------------------------------------------------------------------------
  | REPORT URLS
  |--------------------------------------------------------------------------
  */

  const openReports = (reports) => {
    if (!reports) return;

    const urls = reports
      .split(",")
      .map((file) => file.trim())
      .filter(Boolean)
      .map(
        (file) =>
          `${import.meta.env.VITE_API_BASE_URL}/uploads/medical-reports/${file}`,
      );

    setSelectedReports(urls);
  };

  /*
  |--------------------------------------------------------------------------
  | COPY
  |--------------------------------------------------------------------------
  */

  const copyTransactionId = async (paymentId) => {
    if (!paymentId) return;

    try {
      await navigator.clipboard.writeText(paymentId);
    } catch (error) {
      console.error("Failed to copy transaction ID:", error);
    }
  };

  return (
    <AdminLayout>
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-white">
        <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {/* ================================================================
              HEADER
          ================================================================ */}

          <div className="mb-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-400">
                  <CalendarDays size={18} />
                  Admin Portal
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Manage Appointments
                </h1>

                <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-600 dark:text-slate-400 sm:text-base">
                  View, manage and update patient appointments and payment
                  information.
                </p>
              </div>

              <button
                onClick={() => navigate("/admin/dashboard")}
                className="
                  inline-flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-slate-300 dark:border-slate-700
                  bg-white dark:bg-slate-900
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-slate-900 dark:text-white
                  transition
                  hover:border-slate-400 dark:border-slate-600
                  hover:bg-slate-100 dark:hover:bg-slate-800
                  sm:w-auto
                "
              >
                <ArrowLeft size={18} />
                Back to Dashboard
              </button>
            </div>
          </div>

          {/* ================================================================
              SUMMARY CARDS
          ================================================================ */}

          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <SummaryCard
              icon={<CalendarDays size={20} />}
              label="Total Appointments"
              value={totalAppointments}
              iconClass="bg-blue-500/10 text-blue-400"
            />

            <SummaryCard
              icon={<Clock3 size={20} />}
              label="Booked"
              value={bookedAppointments}
              iconClass="bg-yellow-500/10 text-yellow-400"
            />

            <SummaryCard
              icon={<CheckCircle2 size={20} />}
              label="Completed"
              value={completedAppointments}
              iconClass="bg-green-500/10 text-green-400"
            />

            <SummaryCard
              icon={<XCircle size={20} />}
              label="Cancelled"
              value={cancelledAppointments}
              iconClass="bg-red-500/10 text-red-400"
            />
          </div>

          {/* ================================================================
              SEARCH / TOOLBAR
          ================================================================ */}

          <div
            className="
              mb-6
              rounded-2xl
              border
              border-slate-200 dark:border-slate-800
              bg-white dark:bg-slate-900
              p-4
              shadow-lg
              sm:p-5
            "
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  Appointment Records
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-600 dark:text-slate-400">
                  {filteredAppointments.length} appointment
                  {filteredAppointments.length !== 1 ? "s" : ""} found
                </p>
              </div>

              <div className="relative w-full md:max-w-md">
                <Search
                  size={19}
                  className="
                    pointer-events-none
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    text-slate-500
                  "
                />

                <input
                  type="text"
                  placeholder="Search patient, doctor, phone or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="
                    w-full
                    rounded-xl
                    border
                    border-slate-300 dark:border-slate-700
                    bg-slate-50 dark:bg-slate-950
                    py-3
                    pl-11
                    pr-4
                    text-sm
                    text-slate-900 dark:text-white
                    outline-none
                    transition
                    placeholder:text-slate-400 dark:placeholder:text-slate-500
                    focus:border-green-500
                    focus:ring-2
                    focus:ring-green-500/20
                  "
                />
              </div>
            </div>
          </div>

          {/* ================================================================
              DESKTOP TABLE
          ================================================================ */}

          <div
            className="
              hidden
              overflow-hidden
              rounded-2xl
              border
              border-slate-200 dark:border-slate-800
              bg-white dark:bg-slate-900
              shadow-xl
              xl:block
            "
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1450px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-white dark:bg-slate-900/80">
                    <TableHeader>Patient</TableHeader>
                    <TableHeader>Phone</TableHeader>
                    <TableHeader>Date</TableHeader>
                    <TableHeader>Time</TableHeader>
                    <TableHeader>Doctor</TableHeader>
                    <TableHeader>Amount</TableHeader>
                    <TableHeader>Payment</TableHeader>
                    <TableHeader>Transaction</TableHeader>
                    <TableHeader>Reports</TableHeader>
                    <TableHeader>Status</TableHeader>
                    <TableHeader>Action</TableHeader>
                  </tr>
                </thead>

                <tbody>
                  {filteredAppointments.length === 0 ? (
                    <EmptyTable />
                  ) : (
                    filteredAppointments.map((item) => (
                      <AppointmentTableRow
                        key={item.id}
                        item={item}
                        onView={() => setSelectedAppointment(item)}
                        onComplete={() =>
                          changeStatus(item.id, "COMPLETED")
                        }
                        onCancel={() =>
                          changeStatus(item.id, "CANCELLED")
                        }
                        onReports={() => openReports(item.medicalReports)}
                        onCopy={() =>
                          copyTransactionId(item.paymentId)
                        }
                      />
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ================================================================
              MOBILE / TABLET CARDS
          ================================================================ */}

          <div className="space-y-4 xl:hidden">
            {filteredAppointments.length === 0 ? (
              <div
                className="
                  rounded-2xl
                  border
                  border-slate-200 dark:border-slate-800
                  bg-white dark:bg-slate-900
                  p-10
                  text-center
                "
              >
                <CalendarDays
                  size={40}
                  className="mx-auto mb-4 text-slate-500 dark:text-slate-600"
                />

                <h3 className="font-semibold text-slate-900 dark:text-white">
                  No appointments found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Try searching with another patient or doctor name.
                </p>
              </div>
            ) : (
              filteredAppointments.map((item) => (
                <AppointmentCard
                  key={item.id}
                  item={item}
                  onView={() => setSelectedAppointment(item)}
                  onComplete={() =>
                    changeStatus(item.id, "COMPLETED")
                  }
                  onCancel={() =>
                    changeStatus(item.id, "CANCELLED")
                  }
                  onReports={() => openReports(item.medicalReports)}
                  onCopy={() => copyTransactionId(item.paymentId)}
                />
              ))
            )}
          </div>
        </div>

        {/* ================================================================
            MEDICAL REPORTS MODAL
        ================================================================ */}

        {selectedReports.length > 0 && (
          <ReportsModal
            reports={selectedReports}
            onClose={() => setSelectedReports([])}
          />
        )}

        {/* ================================================================
            APPOINTMENT DETAILS MODAL
        ================================================================ */}

        {selectedAppointment && (
          <AppointmentDetailsModal
            appointment={selectedAppointment}
            onClose={() => setSelectedAppointment(null)}
            onCopy={() =>
              copyTransactionId(selectedAppointment.paymentId)
            }
          />
        )}
      </div>
    </AdminLayout>
  );
}

/* ==========================================================================
   SUMMARY CARD
========================================================================== */

function SummaryCard({ icon, label, value, iconClass }) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-slate-200 dark:border-slate-800
        bg-white dark:bg-slate-900
        p-4
        shadow-lg
        sm:p-5
      "
    >
      <div className="flex items-center gap-3">
        <div className={`rounded-xl p-3 ${iconClass}`}>{icon}</div>

        <div className="min-w-0">
          <p className="truncate text-xs text-slate-500 dark:text-slate-600 dark:text-slate-400 sm:text-sm">
            {label}
          </p>

          <p className="mt-1 text-xl font-bold sm:text-2xl">{value}</p>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   TABLE HEADER
========================================================================== */

function TableHeader({ children }) {
  return (
    <th
      className="
        whitespace-nowrap
        px-4
        py-4
        text-left
        text-xs
        font-semibold
        uppercase
        tracking-wider
        text-slate-500 dark:text-slate-600 dark:text-slate-400
      "
    >
      {children}
    </th>
  );
}

/* ==========================================================================
   TABLE ROW
========================================================================== */

function AppointmentTableRow({
  item,
  onView,
  onComplete,
  onCancel,
  onReports,
  onCopy,
}) {
  return (
    <tr
      className="
        border-b
        border-slate-200 dark:border-slate-800
        transition
        last:border-b-0
        hover:bg-slate-50 dark:hover:bg-slate-100 dark:hover:bg-slate-800/40
      "
    >
      <td className="px-4 py-4">
        <div className="flex items-center gap-3">
          <Avatar />

          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-white">
              {item.fullName || "-"}
            </p>

            <p className="max-w-[190px] truncate text-xs text-slate-500">
              {item.email || "-"}
            </p>
          </div>
        </div>
      </td>

      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-700 dark:text-slate-300">
        {item.phone || "-"}
      </td>

      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-700 dark:text-slate-300">
        {item.appointmentDate || "-"}
      </td>

      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-700 dark:text-slate-300">
        {item.slot || "-"}
      </td>

      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <Stethoscope size={16} className="text-green-400" />

          <div>
            <p className="whitespace-nowrap text-sm font-medium">
              {item.doctorName || "-"}
            </p>

            {item.doctorId && (
              <p className="text-xs text-slate-500">
                ID: {item.doctorId}
              </p>
            )}
          </div>
        </div>
      </td>

      <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold">
        ₹{item.paymentAmount ?? "-"}
      </td>

      <td className="px-4 py-4">
        <PaymentBadge status={item.paymentStatus} />
      </td>

      <td className="px-4 py-4">
        {item.paymentId ? (
          <div className="flex max-w-[180px] items-center gap-2">
            <span
              title={item.paymentId}
              className="
                truncate
                text-xs
                font-medium
                text-blue-400
              "
            >
              {item.paymentId}
            </span>

            <button
              onClick={onCopy}
              title="Copy transaction ID"
              className="
                shrink-0
                rounded-lg
                p-2
                text-slate-500 dark:text-slate-600 dark:text-slate-400
                transition
                hover:bg-slate-100 dark:hover:bg-slate-800
                hover:text-slate-900 dark:hover:text-white
              "
            >
              <Copy size={14} />
            </button>
          </div>
        ) : (
          <span className="text-sm text-slate-500">N/A</span>
        )}
      </td>

      <td className="px-4 py-4">
        {item.medicalReports ? (
          <button
            onClick={onReports}
            className="
              inline-flex
              items-center
              gap-2
              whitespace-nowrap
              rounded-lg
              bg-purple-500/10
              px-3
              py-2
              text-xs
              font-semibold
              text-purple-400
              transition
              hover:bg-purple-500/20
            "
          >
            <FileText size={14} />
            {item.medicalReports.split(",").length} Report
            {item.medicalReports.split(",").length !== 1 ? "s" : ""}
          </button>
        ) : (
          <span className="text-xs text-slate-500">No Reports</span>
        )}
      </td>

      <td className="px-4 py-4">
        <StatusBadge status={item.status} />
      </td>

      <td className="px-4 py-4">
        <ActionButtons
          item={item}
          onView={onView}
          onComplete={onComplete}
          onCancel={onCancel}
        />
      </td>
    </tr>
  );
}

/* ==========================================================================
   MOBILE CARD
========================================================================== */

function AppointmentCard({
  item,
  onView,
  onComplete,
  onCancel,
  onReports,
  onCopy,
}) {
  return (
    <div
      className="
        overflow-hidden
        rounded-2xl
        border
        border-slate-200 dark:border-slate-800
        bg-white dark:bg-slate-900
        shadow-lg
      "
    >
      {/* Card Header */}

      <div className="border-b border-slate-200 dark:border-slate-800 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar />

            <div className="min-w-0">
              <h3 className="truncate font-semibold text-slate-900 dark:text-white">
                {item.fullName || "-"}
              </h3>

              <p className="mt-1 truncate text-xs text-slate-500">
                {item.email || "-"}
              </p>
            </div>
          </div>

          <StatusBadge status={item.status} />
        </div>
      </div>

      {/* Appointment Information */}

      <div className="grid grid-cols-2 gap-3 p-5">
        <MobileInfo
          icon={<CalendarDays size={16} />}
          label="Date"
          value={item.appointmentDate}
        />

        <MobileInfo
          icon={<Clock3 size={16} />}
          label="Time"
          value={item.slot}
        />

        <MobileInfo
          icon={<Phone size={16} />}
          label="Phone"
          value={item.phone}
        />

        <MobileInfo
          icon={<Stethoscope size={16} />}
          label="Doctor"
          value={item.doctorName}
        />

        <MobileInfo
          icon={<CreditCard size={16} />}
          label="Amount"
          value={`₹${item.paymentAmount ?? "-"}`}
        />

        <MobileInfo
          icon={<CheckCircle2 size={16} />}
          label="Payment"
          value={item.paymentStatus || "-"}
        />
      </div>

      {/* Transaction */}

      {item.paymentId && (
        <div className="mx-5 mb-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Transaction ID</p>

              <p className="mt-1 truncate text-xs text-blue-400">
                {item.paymentId}
              </p>
            </div>

            <button
              onClick={onCopy}
              className="
                shrink-0
                rounded-lg
                border
                border-slate-300 dark:border-slate-700
                p-2
                text-slate-500 dark:text-slate-600 dark:text-slate-400
                hover:bg-slate-100 dark:hover:bg-slate-800
                hover:text-slate-900 dark:hover:text-white
              "
            >
              <Copy size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Reports */}

      {item.medicalReports && (
        <div className="px-5 pb-4">
          <button
            onClick={onReports}
            className="
              flex
              w-full
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-purple-500/30
              bg-purple-500/10
              px-4
              py-3
              text-sm
              font-semibold
              text-purple-400
              transition
              hover:bg-purple-500/20
            "
          >
            <FileText size={17} />

            View Medical Reports (
            {item.medicalReports.split(",").length})
          </button>
        </div>
      )}

      {/* Actions */}

      <div className="border-t border-slate-200 dark:border-slate-800 p-5">
        <ActionButtons
          item={item}
          onView={onView}
          onComplete={onComplete}
          onCancel={onCancel}
          mobile
        />
      </div>
    </div>
  );
}

/* ==========================================================================
   MOBILE INFO
========================================================================== */

function MobileInfo({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
      <div className="mb-2 flex items-center gap-2 text-slate-500">
        {icon}

        <span className="text-xs">{label}</span>
      </div>

      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
        {value || "-"}
      </p>
    </div>
  );
}

/* ==========================================================================
   ACTION BUTTONS
========================================================================== */

function ActionButtons({
  item,
  onView,
  onComplete,
  onCancel,
  mobile = false,
}) {
  return (
    <div
      className={
        mobile
          ? "grid grid-cols-1 gap-2 sm:grid-cols-3"
          : "flex items-center gap-2"
      }
    >
      <button
        onClick={onView}
        className="
          inline-flex
          items-center
          justify-center
          gap-2
          rounded-lg
          border
          border-slate-300 dark:border-slate-700
          bg-slate-100 dark:bg-slate-800
          px-3
          py-2
          text-xs
          font-semibold
          text-slate-900 dark:text-white
          transition
          hover:bg-slate-200 dark:hover:bg-slate-700
        "
      >
        <Eye size={15} />
        View Details
      </button>

      <button
        onClick={onComplete}
        disabled={item.status === "COMPLETED"}
        className={`
          inline-flex
          items-center
          justify-center
          gap-2
          rounded-lg
          px-3
          py-2
          text-xs
          font-semibold
          text-slate-900 dark:text-white
          transition

          ${
            item.status === "COMPLETED"
              ? "cursor-not-allowed bg-slate-200 dark:bg-slate-700 text-slate-500"
              : "bg-green-600 hover:bg-green-500"
          }
        `}
      >
        <CheckCircle2 size={15} />
        Complete
      </button>

      <button
        onClick={onCancel}
        disabled={item.status === "CANCELLED"}
        className={`
          inline-flex
          items-center
          justify-center
          gap-2
          rounded-lg
          px-3
          py-2
          text-xs
          font-semibold
          text-slate-900 dark:text-white
          transition

          ${
            item.status === "CANCELLED"
              ? "cursor-not-allowed bg-slate-200 dark:bg-slate-700 text-slate-500"
              : "bg-red-600 hover:bg-red-500"
          }
        `}
      >
        <XCircle size={15} />
        Cancel
      </button>
    </div>
  );
}

/* ==========================================================================
   STATUS BADGES
========================================================================== */

function StatusBadge({ status }) {
  const styles = {
    BOOKED: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    COMPLETED: "bg-green-500/10 text-green-400 border-green-500/20",
    CANCELLED: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  return (
    <span
      className={`
        inline-flex
        items-center
        rounded-full
        border
        px-3
        py-1
        text-xs
        font-semibold
        ${styles[status] || "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700"}
      `}
    >
      {status || "UNKNOWN"}
    </span>
  );
}

function PaymentBadge({ status }) {
  const success = status === "SUCCESS";

  return (
    <span
      className={`
        inline-flex
        items-center
        rounded-full
        border
        px-3
        py-1
        text-xs
        font-semibold
        ${
          success
            ? "border-green-500/20 bg-green-500/10 text-green-400"
            : "border-yellow-500/20 bg-yellow-500/10 text-yellow-400"
        }
      `}
    >
      {status || "PENDING"}
    </span>
  );
}

/* ==========================================================================
   AVATAR
========================================================================== */

function Avatar() {
  return (
    <div
      className="
        flex
        h-10
        w-10
        shrink-0
        items-center
        justify-center
        rounded-xl
        bg-green-500/10
        text-green-400
      "
    >
      <User size={19} />
    </div>
  );
}

/* ==========================================================================
   EMPTY TABLE
========================================================================== */

function EmptyTable() {
  return (
    <tr>
      <td colSpan="11" className="px-6 py-16 text-center">
        <CalendarDays
          size={42}
          className="mx-auto mb-4 text-slate-700"
        />

        <p className="font-semibold text-slate-900 dark:text-white">
          No appointments found
        </p>

        <p className="mt-1 text-sm text-slate-500">
          Try changing your search.
        </p>
      </td>
    </tr>
  );
}

/* ==========================================================================
   APPOINTMENT DETAILS MODAL
========================================================================== */

function AppointmentDetailsModal({
  appointment,
  onClose,
  onCopy,
}) {
  return (
    <div
      className="
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        bg-black/80
        p-4
        backdrop-blur-sm
      "
      onClick={onClose}
    >
      <div
        className="
          max-h-[90vh]
          w-full
          max-w-3xl
          overflow-y-auto
          rounded-2xl
          border
          border-slate-200 dark:border-slate-800
          bg-white dark:bg-slate-900
          shadow-2xl
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}

        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-slate-200 dark:border-slate-800
            p-5
            sm:p-6
          "
        >
          <div>
            <div className="mb-1 flex items-center gap-2 text-green-400">
              <CalendarDays size={18} />

              <span className="text-sm font-medium">
                Appointment
              </span>
            </div>

            <h2 className="text-xl font-bold sm:text-2xl">
              Appointment Details
            </h2>
          </div>

          <button
            onClick={onClose}
            className="
              rounded-xl
              border
              border-slate-300 dark:border-slate-700
              p-2
              text-slate-500 dark:text-slate-600 dark:text-slate-400
              transition
              hover:bg-slate-100 dark:hover:bg-slate-800
              hover:text-slate-900 dark:hover:text-white
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}

        <div className="p-5 sm:p-6">
          <div className="mb-6 flex items-center gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <Avatar />

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-lg font-bold">
                {appointment.fullName || "-"}
              </h3>

              <p className="mt-1 truncate text-sm text-slate-500">
                Appointment ID: {appointment.id}
              </p>
            </div>

            <StatusBadge status={appointment.status} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <DetailItem
              icon={<User size={18} />}
              label="Patient Name"
              value={appointment.fullName}
            />

            <DetailItem
              icon={<Phone size={18} />}
              label="Phone"
              value={appointment.phone}
            />

            <DetailItem
              icon={<Mail size={18} />}
              label="Email"
              value={appointment.email}
            />

            <DetailItem
              icon={<Stethoscope size={18} />}
              label="Doctor"
              value={appointment.doctorName}
            />

            <DetailItem
              icon={<CalendarDays size={18} />}
              label="Appointment Date"
              value={appointment.appointmentDate}
            />

            <DetailItem
              icon={<Clock3 size={18} />}
              label="Consultation Time"
              value={appointment.slot}
            />

            <DetailItem
              icon={<CreditCard size={18} />}
              label="Amount Paid"
              value={`₹${appointment.paymentAmount ?? "-"}`}
            />

            <DetailItem
              icon={<CheckCircle2 size={18} />}
              label="Payment Status"
              value={appointment.paymentStatus || "-"}
            />
          </div>

          {/* Transaction */}

          <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <p className="mb-2 text-xs font-medium text-slate-500">
              Razorpay Transaction ID
            </p>

            <div className="flex items-center gap-3">
              <p className="min-w-0 flex-1 break-all text-sm font-semibold text-blue-400">
                {appointment.paymentId || "N/A"}
              </p>

              {appointment.paymentId && (
                <button
                  onClick={onCopy}
                  className="
                    inline-flex
                    shrink-0
                    items-center
                    gap-2
                    rounded-lg
                    bg-blue-500/10
                    px-3
                    py-2
                    text-xs
                    font-semibold
                    text-blue-400
                    transition
                    hover:bg-blue-500/20
                  "
                >
                  <Copy size={14} />
                  Copy
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}

        <div className="border-t border-slate-200 dark:border-slate-800 p-5 text-right sm:p-6">
          <button
            onClick={onClose}
            className="
              rounded-xl
              bg-slate-100 dark:bg-slate-800
              px-6
              py-3
              text-sm
              font-semibold
              text-slate-900 dark:text-white
              transition
              hover:bg-slate-200 dark:hover:bg-slate-700
            "
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   DETAIL ITEM
========================================================================== */

function DetailItem({ icon, label, value }) {
  return (
    <div
      className="
        rounded-xl
        border
        border-slate-200 dark:border-slate-800
        bg-slate-50 dark:bg-slate-950
        p-4
      "
    >
      <div className="mb-2 flex items-center gap-2 text-slate-500">
        {icon}

        <span className="text-xs font-medium">{label}</span>
      </div>

      <p className="break-words text-sm font-semibold text-slate-900 dark:text-white">
        {value || "-"}
      </p>
    </div>
  );
}

/* ==========================================================================
   REPORTS MODAL
========================================================================== */

function ReportsModal({ reports, onClose }) {
  return (
    <div
      className="
        fixed
        inset-0
        z-[60]
        flex
        items-center
        justify-center
        bg-black/85
        p-4
        backdrop-blur-sm
      "
      onClick={onClose}
    >
      <div
        className="
          flex
          max-h-[92vh]
          w-full
          max-w-5xl
          flex-col
          overflow-hidden
          rounded-2xl
          border
          border-slate-200 dark:border-slate-800
          bg-white dark:bg-slate-900
          shadow-2xl
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}

        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-slate-200 dark:border-slate-800
            p-5
          "
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
              <FileText size={20} />
            </div>

            <div>
              <h2 className="text-lg font-bold sm:text-xl">
                Patient Medical Reports
              </h2>

              <p className="text-xs text-slate-500">
                {reports.length} report
                {reports.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="
              rounded-xl
              border
              border-slate-300 dark:border-slate-700
              p-2
              text-slate-500 dark:text-slate-600 dark:text-slate-400
              hover:bg-slate-100 dark:hover:bg-slate-800
              hover:text-slate-900 dark:hover:text-white
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* Reports */}

        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="space-y-6">
            {reports.map((reportUrl, index) => (
              <div
                key={index}
                className="
                  overflow-hidden
                  rounded-2xl
                  border
                  border-slate-200 dark:border-slate-800
                  bg-slate-50 dark:bg-slate-950
                "
              >
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-4">
                  <div className="flex items-center gap-2">
                    <FileText size={17} className="text-purple-400" />

                    <h3 className="text-sm font-semibold">
                      Medical Report {index + 1}
                    </h3>
                  </div>

                  <a
                    href={reportUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="
                      text-xs
                      font-semibold
                      text-blue-400
                      hover:text-blue-300
                    "
                  >
                    Open in New Tab
                  </a>
                </div>

                <div className="p-4">
                  {reportUrl.toLowerCase().includes(".pdf") ? (
                    <iframe
                      src={reportUrl}
                      title={`Medical Report ${index + 1}`}
                      className="
                        h-[500px]
                        w-full
                        rounded-xl
                        border
                        border-slate-200 dark:border-slate-800
                        bg-white
                        sm:h-[650px]
                      "
                    />
                  ) : (
                    <div className="flex max-h-[650px] justify-center overflow-auto rounded-xl bg-white dark:bg-slate-900 p-2">
                      <img
                        src={reportUrl}
                        alt={`Medical Report ${index + 1}`}
                        className="
                          max-h-[620px]
                          w-auto
                          max-w-full
                          rounded-lg
                          object-contain
                        "
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}

        <div className="border-t border-slate-200 dark:border-slate-800 p-5 text-right">
          <button
            onClick={onClose}
            className="
              rounded-xl
              bg-red-600
              px-6
              py-3
              text-sm
              font-semibold
              text-slate-900 dark:text-white
              transition
              hover:bg-red-500
            "
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}