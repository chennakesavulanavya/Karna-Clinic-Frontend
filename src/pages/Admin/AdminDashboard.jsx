import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  ClipboardList,
  UserRound,
  Stethoscope,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";

import {
  getDashboardStats,
  getRecentAppointments,
} from "../../services/dashboardService";

/**
 * Admin Portal overview dashboard (`/admin/dashboard`).
 *
 * Fetches KPI statistics (`getDashboardStats`) and the 5 most recent bookings
 * (`getRecentAppointments`) in parallel via `Promise.all` inside `useEffect`,
 * rendering summary cards, quick-action navigation tiles, a desktop table
 * (`hidden md:block`), and responsive mobile appointment cards (`md:hidden`).
 *
 * Note: On the backend, `AppointmentService.getDashboardStats()` currently
 * returns the same `completed` count for both `completedAppointments` and
 * `completedConsultations`.
 *
 * @returns {JSX.Element} Admin dashboard view inside `AdminLayout`.
 */
export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalAppointments: 0,
    bookedAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
    todayConsultations: 0,
    completedConsultations: 0,
  });

  const [appointments, setAppointments] = useState([]);

  async function loadDashboard() {
    try {
      const [dashboardData, appointmentData] =
        await Promise.all([
          getDashboardStats(),
          getRecentAppointments(),
        ]);

      setStats(dashboardData);
      setAppointments(appointmentData);
    } catch (error) {
      console.error("Dashboard load error:", error?.response?.status || "request_error");
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      await loadDashboard();
    };
    fetchData();
  }, []);

  const cards = [
    {
      title: "Total Appointments",
      value: stats.totalAppointments,
      icon: CalendarDays,
      iconStyle:
        "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
      onClick: () => navigate("/admin/appointments"),
    },
    {
      title: "Booked",
      value: stats.bookedAppointments,
      icon: CheckCircle2,
      iconStyle:
        "bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400",
    },
    {
      title: "Today's Consultations",
      value: stats.todayConsultations,
      icon: Stethoscope,
      iconStyle:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
      onClick: () => navigate("/admin/consultations"),
    },
    {
      title: "Completed Consultations",
      value: stats.completedConsultations,
      icon: ClipboardCheck,
      iconStyle:
        "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400",
      onClick: () =>
        navigate("/admin/completed-consultations"),
    },
    {
      title: "Completed",
      value: stats.completedAppointments,
      icon: ClipboardCheck,
      iconStyle:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400",
    },
    {
      title: "Cancelled",
      value: stats.cancelledAppointments,
      icon: XCircle,
      iconStyle:
        "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
    },
  ];

  return (
    <AdminLayout>

      <div className="mx-auto max-w-7xl space-y-8">

        {/* PAGE HEADER */}

        <section>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <p className="mb-1 text-sm font-medium text-green-600">
                Admin Portal
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Dashboard
              </h1>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Monitor appointments and clinic activity.
              </p>
            </div>

            <button
              onClick={() => navigate("/admin/appointments")}
              className="
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-green-600
                px-4
                py-3
                text-sm
                font-semibold
                text-white
                shadow-sm
                transition
                hover:bg-green-700
                focus:outline-none
                focus:ring-2
                focus:ring-green-500
                focus:ring-offset-2
                sm:w-auto
                dark:focus:ring-offset-slate-950
              "
            >
              <ClipboardList size={18} />

              Manage Appointments

              <ArrowRight size={16} />
            </button>

          </div>
        </section>

        {/* STATISTICS */}

        <section>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={card.onClick}
                  disabled={!card.onClick}
                  className={`
                    group
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white
                    p-5
                    text-left
                    shadow-sm
                    transition
                    dark:border-slate-800
                    dark:bg-slate-900

                    ${
                      card.onClick
                        ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-md"
                        : "cursor-default"
                    }
                  `}
                >
                  <div className="flex items-start justify-between">

                    <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {card.title}
                      </p>

                      <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
                        {card.value}
                      </p>
                    </div>

                    <div
                      className={`
                        flex
                        h-11
                        w-11
                        items-center
                        justify-center
                        rounded-xl
                        ${card.iconStyle}
                      `}
                    >
                      <Icon size={22} />
                    </div>

                  </div>
                </button>
              );
            })}

          </div>
        </section>

        {/* QUICK ACTIONS */}

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">

          <QuickAction
            icon={UserRound}
            title="Manage Doctors"
            description="Add and update clinic doctors."
            onClick={() => navigate("/admin/doctors")}
          />

          <QuickAction
            icon={Stethoscope}
            title="Today's Consultations"
            description="View today's scheduled consultations."
            onClick={() => navigate("/admin/consultations")}
          />

          <QuickAction
            icon={ClipboardCheck}
            title="Completed Consultations"
            description="Review completed consultations."
            onClick={() =>
              navigate("/admin/completed-consultations")
            }
          />

        </section>

        {/* RECENT APPOINTMENTS */}

        <section
          className="
            overflow-hidden
            rounded-2xl
            border
            border-slate-200
            bg-white
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
          "
        >

          <div
            className="
              flex
              flex-col
              gap-3
              border-b
              border-slate-200
              px-5
              py-5
              sm:flex-row
              sm:items-center
              sm:justify-between
              dark:border-slate-800
            "
          >
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Recent Appointments
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Latest appointment activity.
              </p>
            </div>

            <button
              onClick={() => navigate("/admin/appointments")}
              className="
                inline-flex
                items-center
                gap-1.5
                self-start
                text-sm
                font-semibold
                text-green-600
                hover:text-green-700
              "
            >
              View all
              <ArrowRight size={16} />
            </button>
          </div>

          {/* DESKTOP TABLE */}

          <div className="hidden overflow-x-auto md:block">

            <table className="w-full">

              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40">

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Patient
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Date
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Time
                  </th>

                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Payment
                  </th>

                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                </tr>
              </thead>

              <tbody>

                {appointments.length > 0 ? (
                  appointments.map((item) => (
                    <tr
                      key={item.id}
                      className="
                        border-b
                        border-slate-100
                        transition
                        hover:bg-slate-50
                        dark:border-slate-800
                        dark:hover:bg-slate-800/40
                      "
                    >

                      <td className="px-5 py-4 text-sm font-semibold text-slate-800 dark:text-white">
                        {item.fullName}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                        {item.appointmentDate}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                        {item.slot}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-slate-800 dark:text-white">
                        ₹{item.paymentAmount}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <StatusBadge status={item.status} />
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-12 text-center text-sm text-slate-500"
                    >
                      No appointments found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

          {/* MOBILE CARDS */}

          <div className="space-y-3 p-4 md:hidden">

            {appointments.length > 0 ? (
              appointments.map((item) => (
                <div
                  key={item.id}
                  className="
                    rounded-xl
                    border
                    border-slate-200
                    p-4
                    dark:border-slate-800
                  "
                >

                  <div className="flex items-start justify-between gap-3">

                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        {item.fullName}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {item.appointmentDate}
                      </p>
                    </div>

                    <StatusBadge status={item.status} />

                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">

                    <div>
                      <p className="text-xs text-slate-400">
                        Time
                      </p>

                      <p className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                        {item.slot}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Payment
                      </p>

                      <p className="mt-1 font-semibold text-slate-700 dark:text-slate-200">
                        ₹{item.paymentAmount}
                      </p>
                    </div>

                  </div>

                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
                No appointments found.
              </p>
            )}

          </div>

        </section>

      </div>

    </AdminLayout>
  );
}

function QuickAction({
  icon: Icon,
  title,
  description,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        flex
        items-center
        gap-4
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-5
        text-left
        shadow-sm
        transition
        hover:-translate-y-0.5
        hover:shadow-md
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div
        className="
          flex
          h-11
          w-11
          shrink-0
          items-center
          justify-center
          rounded-xl
          bg-green-50
          text-green-600
          dark:bg-green-950/40
          dark:text-green-400
        "
      >
        <Icon size={21} />
      </div>

      <div className="min-w-0">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
    </button>
  );
}

function StatusBadge({ status }) {
  const styles = {
    BOOKED:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",

    COMPLETED:
      "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400",

    CANCELLED:
      "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400",

    IN_PROGRESS:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  };

  return (
    <span
      className={`
        inline-flex
        rounded-full
        px-3
        py-1
        text-xs
        font-semibold
        ${styles[status] || "bg-slate-100 text-slate-600"}
      `}
    >
      {status}
    </span>
  );
}