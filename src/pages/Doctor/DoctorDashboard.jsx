import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  Users,
  IndianRupee,
  Activity,
  ArrowRight,
  Clock3,
} from "lucide-react";

import DoctorLayout from "@/layouts/DoctorLayout";

import { getCurrentDoctor } from "@/services/doctorAuthService";
import MeetingStatusAction from "@/components/meeting/MeetingStatusAction";

import {
  getDoctorDashboard,
  getTodayAppointments,
} from "@/services/doctorDashboardService";

/**
 * Doctor Portal overview dashboard (`/doctor/dashboard`).
 *
 * Fetches KPI statistics (`getDoctorDashboard`) and today's schedule
 * (`getTodayAppointments`) sequentially inside `useEffect` keyed by `doctor?.doctorId`.
 * Displays four stat cards (using `doctor.consultationFee` from `localStorage`)
 * and today's appointment status list with a link to `/doctor/today`.
 *
 * @returns {JSX.Element} Doctor dashboard inside `DoctorLayout`.
 */
export default function DoctorDashboard() {
  const navigate = useNavigate();

  const doctor = getCurrentDoctor();

  const [stats, setStats] = useState({
    todayAppointments: 0,
    upcomingAppointments: 0,
    completedAppointments: 0,
    totalAppointments: 0,
  });

  const [todayAppointments, setTodayAppointments] = useState([]);

  useEffect(() => {
    if (!doctor?.doctorId) {
      return;
    }

    const loadDashboard = async () => {
      try {
        const dashboard = await getDoctorDashboard(
          doctor.doctorId
        );

        setStats(dashboard);

        const appointments = await getTodayAppointments(
          doctor.doctorId
        );

        setTodayAppointments(appointments);
      } catch (error) {
        console.error("Failed to load doctor dashboard:", error?.response?.status || "request_error");
      }
    };

    loadDashboard();
  }, [doctor?.doctorId]);

  const cards = [
    {
      title: "Today's Appointments",
      value: stats.todayAppointments,
      icon: CalendarDays,
    },
    {
      title: "Upcoming",
      value: stats.upcomingAppointments,
      icon: Users,
    },
    {
      title: "Consultation Fee",
      value: `₹${doctor?.consultationFee ?? 0}`,
      icon: IndianRupee,
    },
    {
      title: "Completed",
      value: stats.completedAppointments,
      icon: Activity,
    },
  ];

  return (
    <DoctorLayout>

      <div className="mx-auto max-w-7xl space-y-8">

        {/* HEADER */}

        <section>
          <p className="mb-1 text-sm font-medium text-green-600">
            Doctor Portal
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Welcome, Dr. {doctor?.fullName || "Doctor"} 👋
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Here's your consultation overview for today.
          </p>
        </section>

        {/* STATS */}

        <section>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white
                    p-5
                    shadow-sm
                    dark:border-slate-800
                    dark:bg-slate-900
                  "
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
                      className="
                        flex
                        h-11
                        w-11
                        items-center
                        justify-center
                        rounded-xl
                        bg-green-50
                        text-green-600
                        dark:bg-green-950/40
                        dark:text-green-400
                      "
                    >
                      <Icon size={22} />
                    </div>

                  </div>
                </div>
              );
            })}

          </div>
        </section>

        {/* TODAY'S SCHEDULE */}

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
                Today's Schedule
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Your appointments scheduled for today.
              </p>
            </div>

            <button
              onClick={() => navigate("/doctor/today")}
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

          <div className="p-4 sm:p-5">

            {todayAppointments.length === 0 ? (

              <div className="flex flex-col items-center justify-center py-12 text-center">

                <div
                  className="
                    flex
                    h-14
                    w-14
                    items-center
                    justify-center
                    rounded-full
                    bg-slate-100
                    text-slate-500
                    dark:bg-slate-800
                    dark:text-slate-400
                  "
                >
                  <CalendarDays size={25} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
                  No appointments today
                </h3>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Your schedule is currently clear.
                </p>

              </div>

            ) : (

              <div className="space-y-3">

                {todayAppointments.map((appointment) => (

                  <div
                    key={appointment.id}
                    className="
                      rounded-xl
                      border
                      border-slate-200
                      p-4
                      transition
                      hover:shadow-sm
                      dark:border-slate-800
                    "
                  >

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                      <div className="flex min-w-0 items-center gap-4">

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
                          <Clock3 size={20} />
                        </div>

                        <div className="min-w-0">

                          <h3 className="font-semibold text-slate-900 dark:text-white">
                            {appointment.fullName}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {appointment.slot}
                          </p>

                          <div className="mt-2">
                            <MeetingStatusAction appointment={appointment} compact />
                          </div>

                        </div>

                      </div>

                      <span
                        className={`
                          self-start
                          rounded-full
                          px-3
                          py-1
                          text-xs
                          font-semibold
                          sm:self-auto

                          ${
                            appointment.status === "BOOKED"
                              ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400"
                              : appointment.status === "COMPLETED"
                                ? "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                                : appointment.status === "CANCELLED"
                                  ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          }
                        `}
                      >
                        {appointment.status}
                      </span>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>

        </section>

      </div>

    </DoctorLayout>
  );
}