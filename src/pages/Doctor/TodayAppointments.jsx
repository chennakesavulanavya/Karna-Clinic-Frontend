import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  CreditCard,
  Eye,
  FileText,
  RefreshCw,
  Stethoscope,
  UserRound,
  UsersRound,
  Video,
  XCircle,
} from "lucide-react";

import DoctorLayout from "@/layouts/DoctorLayout";

import {
  getTodayAppointments,
} from "@/services/doctorDashboardService";

import { getCurrentDoctor } from "@/services/doctorAuthService";
import MeetingStatusAction from "@/components/meeting/MeetingStatusAction";

/**
 * Doctor's daily consultation queue (`/doctor/today`).
 *
 * Uses `useCallback` to stabilize `fetchAppointments` across initial mount and
 * manual refresh triggers, and `useMemo` to derive status counts (`BOOKED`,
 * `COMPLETED`, `CANCELLED`). Each card links to `/doctor/patient/{id}` and
 * `/doctor/consultation/{id}` (disabled when completed or cancelled).
 *
 * Note: Payment badge highlights green only for `"PAID"`, whereas `PaymentStep`
 * and `RazorpayService` persist `"SUCCESS"`.
 *
 * @returns {JSX.Element} Today's appointments view inside `DoctorLayout`.
 */
export default function TodayAppointments() {
  const navigate = useNavigate();

  const doctor = getCurrentDoctor();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  /**
   * Memoized loader bound to `doctor?.doctorId` so both initial `useEffect` and
   * manual refresh reuse the same handler. Tracks initial `loading` separately
   * from `refreshing` so manual refresh spins the button icon instead of blanking cards.
   */
  const fetchAppointments = useCallback(
    async (showRefresh = false) => {
      if (!doctor?.doctorId) {
        setAppointments([]);
        setLoading(false);
        return;
      }

      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const data = await getTodayAppointments(doctor.doctorId);

        setAppointments(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch today's appointments:", error?.response?.status || "request_error");
        setAppointments([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [doctor?.doctorId]
  );

  // Re-fetches whenever the active doctor changes (via stable `fetchAppointments` reference).
  useEffect(() => {
    const fetchAppoints = async () => {
      await fetchAppointments();
    }
    fetchAppoints();
  }, [fetchAppointments]);

  // Derives status card counts once per appointment array update rather than on every render.
  const stats = useMemo(() => {
    const total = appointments.length;

    const booked = appointments.filter(
      (appointment) =>
        String(appointment.status || "").toUpperCase() === "BOOKED"
    ).length;

    const completed = appointments.filter(
      (appointment) =>
        String(appointment.status || "").toUpperCase() === "COMPLETED"
    ).length;

    const cancelled = appointments.filter(
      (appointment) =>
        String(appointment.status || "").toUpperCase() === "CANCELLED"
    ).length;

    return {
      total,
      booked,
      completed,
      cancelled,
    };
  }, [appointments]);

  // Formats today's header badge using Indian English locale conventions (`en-IN`).
  const formatDate = () => {
    return new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
  };

  return (
    <DoctorLayout>
      <div className="mx-auto w-full max-w-7xl space-y-6">
        {/* PAGE HEADER */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
              <Stethoscope size={17} />
              Doctor Portal
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Today&apos;s Appointments
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              View and manage your consultations scheduled for today.
            </p>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 dark:bg-green-950/30 dark:text-green-400">
              <CalendarCheck2 size={14} />
              {formatDate()}
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchAppointments(true)}
            disabled={refreshing}
            className="
              inline-flex w-fit items-center justify-center gap-2
              rounded-xl border border-slate-200 bg-white px-4 py-2.5
              text-sm font-semibold text-slate-700 shadow-sm transition
              hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60
              dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200
              dark:hover:bg-slate-800
            "
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* SUMMARY CARDS */}

        {!loading && appointments.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<UsersRound size={20} />}
              label="Total Today"
              value={stats.total}
              tone="blue"
            />

            <StatCard
              icon={<Clock3 size={20} />}
              label="Booked"
              value={stats.booked}
              tone="green"
            />

            <StatCard
              icon={<CheckCircle2 size={20} />}
              label="Completed"
              value={stats.completed}
              tone="emerald"
            />

            <StatCard
              icon={<XCircle size={20} />}
              label="Cancelled"
              value={stats.cancelled}
              tone="red"
            />
          </div>
        )}

        {/* CONTENT */}

        {loading ? (
          <LoadingState />
        ) : appointments.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Scheduled Consultations
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {appointments.length} appointment
                  {appointments.length !== 1 ? "s" : ""} scheduled today.
                </p>
              </div>
            </div>

            <div className="grid gap-4">
              {appointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  onPatientDetails={() =>
                    navigate(`/doctor/patient/${appointment.id}`)
                  }
                  onStartConsultation={() =>
                    navigate(`/doctor/consultation/${appointment.id}`)
                  }
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </DoctorLayout>
  );
}

function AppointmentCard({
  appointment,
  onPatientDetails,
  onStartConsultation,
}) {
  const status = String(appointment.status || "BOOKED").toUpperCase();

  const paymentStatus = String(
    appointment.paymentStatus || "-"
  ).toUpperCase();

  const isCompleted = status === "COMPLETED";
  const isCancelled = status === "CANCELLED";

  return (
    <article
      className="
        overflow-hidden rounded-2xl border border-slate-200
        bg-white shadow-sm transition
        hover:-translate-y-0.5 hover:shadow-md
        dark:border-slate-800 dark:bg-slate-900
      "
    >
      {/* TOP ACCENT */}

      <div
        className={`
          h-1 w-full
          ${
            isCompleted
              ? "bg-emerald-500"
              : isCancelled
                ? "bg-red-500"
                : "bg-green-500"
          }
        `}
      />

      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* PATIENT */}

          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-4">
              <div
                className="
                  flex h-12 w-12 shrink-0 items-center justify-center
                  rounded-xl bg-green-50 text-green-600
                  dark:bg-green-950/30 dark:text-green-400
                "
              >
                <UserRound size={22} />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                    {appointment.fullName || "Patient"}
                  </h3>

                  <StatusBadge status={status} />
                </div>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {appointment.issue ||
                    appointment.symptoms ||
                    "Consultation appointment"}
                </p>
              </div>
            </div>

            {/* DETAILS */}

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <DetailItem
                icon={<Clock3 size={16} />}
                label="Appointment Time"
                value={appointment.slot || "-"}
              />

              <DetailItem
                icon={<CreditCard size={16} />}
                label="Payment"
                value={appointment.paymentStatus || "-"}
                valueClass={
                  paymentStatus === "PAID"
                    ? "text-green-600 dark:text-green-400"
                    : ""
                }
              />

              <DetailItem
                icon={<FileText size={16} />}
                label="Appointment ID"
                value={appointment.id ?? "-"}
              />

              <DetailItem
                icon={<CalendarCheck2 size={16} />}
                label="Date"
                value={appointment.appointmentDate || "Today"}
              />
            </div>

            <div className="mt-4">
              <MeetingStatusAction appointment={appointment} compact />
            </div>
          </div>

          {/* ACTIONS */}

          <div className="flex w-full flex-col gap-2 lg:w-48">
            <button
              type="button"
              onClick={onPatientDetails}
              className="
                inline-flex items-center justify-center gap-2 rounded-xl
                border border-slate-200 bg-white px-4 py-2.5
                text-sm font-semibold text-slate-700 transition
                hover:bg-slate-50
                dark:border-slate-700 dark:bg-slate-950
                dark:text-slate-200 dark:hover:bg-slate-800
              "
            >
              <Eye size={17} />
              Patient Details
            </button>

            <button
              type="button"
              onClick={onStartConsultation}
              disabled={isCompleted || isCancelled}
              className="
                inline-flex items-center justify-center gap-2 rounded-xl
                bg-green-600 px-4 py-2.5 text-sm font-semibold text-white
                shadow-sm transition hover:bg-green-700
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              <Video size={17} />
              {isCompleted
                ? "Completed"
                : isCancelled
                  ? "Cancelled"
                  : "Start Consultation"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function DetailItem({
  icon,
  label,
  value,
  valueClass = "",
}) {
  return (
    <div
      className="
        rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3
        dark:border-slate-700 dark:bg-slate-950
      "
    >
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="text-slate-400 dark:text-slate-500">
          {icon}
        </span>

        {label}
      </div>

      <p
        className={`
          mt-1 truncate text-sm font-semibold text-slate-900
          dark:text-white ${valueClass}
        `}
        title={String(value)}
      >
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    BOOKED:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400",
    COMPLETED:
      "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400",
    CANCELLED:
      "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",
  };

  const icons = {
    BOOKED: <Clock3 size={13} />,
    COMPLETED: <CheckCircle2 size={13} />,
    CANCELLED: <XCircle size={13} />,
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-full px-2.5 py-1
        text-xs font-semibold
        ${
          styles[status] ||
          "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
        }
      `}
    >
      {icons[status] || <Clock3 size={13} />}
      {status}
    </span>
  );
}

function StatCard({ icon, label, value, tone }) {
  const tones = {
    blue: {
      wrapper:
        "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
    },
    green: {
      wrapper:
        "bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400",
    },
    emerald: {
      wrapper:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
    },
    red: {
      wrapper:
        "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400",
    },
  };

  return (
    <div
      className="
        flex items-center gap-4 rounded-2xl border border-slate-200
        bg-white p-5 shadow-sm
        dark:border-slate-800 dark:bg-slate-900
      "
    >
      <div
        className={`
          flex h-11 w-11 shrink-0 items-center justify-center
          rounded-xl ${tones[tone]?.wrapper || tones.blue.wrapper}
        `}
      >
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>

        <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
          {value}
        </p>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div
      className="
        rounded-2xl border border-slate-200 bg-white p-10
        shadow-sm dark:border-slate-800 dark:bg-slate-900
      "
    >
      <div className="flex flex-col items-center justify-center">
        <div
          className="
            h-10 w-10 animate-spin rounded-full border-4
            border-slate-200 border-t-green-600
            dark:border-slate-700 dark:border-t-green-500
          "
        />

        <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading today&apos;s appointments...
        </p>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div
      className="
        rounded-2xl border border-dashed border-slate-300
        bg-white px-6 py-14 text-center shadow-sm
        dark:border-slate-700 dark:bg-slate-900
      "
    >
      <div
        className="
          mx-auto flex h-14 w-14 items-center justify-center
          rounded-2xl bg-green-50 text-green-600
          dark:bg-green-950/30 dark:text-green-400
        "
      >
        <CalendarCheck2 size={27} />
      </div>

      <h2 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
        No appointments today
      </h2>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
        You currently have no consultations scheduled for today.
        Enjoy your free schedule.
      </p>
    </div>
  );
}
