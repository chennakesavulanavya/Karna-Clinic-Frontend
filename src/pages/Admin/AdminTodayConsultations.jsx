import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  Clock3,
  UserRound,
  ArrowRight,
  RefreshCw,
  ClipboardList,
} from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";

import { getAdminTodayConsultations } from "@/services/adminConsultationService";

/**
 * Admin queue for today's scheduled consultations (`/admin/consultations`).
 *
 * Fetches `GET /api/admin/consultations/today` (backend native query for
 * `appointment_date = CURRENT_DATE AND status = 'BOOKED'`), provides manual refresh,
 * loading/empty states, and navigates each card to `/admin/consultation/{id}`.
 *
 * @returns {JSX.Element} Today's consultation queue inside `AdminLayout`.
 */
export default function AdminTodayConsultations() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  /*
  |--------------------------------------------------------------------------
  | LOAD ADMIN TODAY CONSULTATIONS
  |--------------------------------------------------------------------------
  */

  const loadAppointments = async () => {
    try {
      setLoading(true);

      const data = await getAdminTodayConsultations();

      setAppointments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load today's consultations:", error?.response?.status || "request_error");

      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchAppointments = async () => {
      await loadAppointments();
    };
    fetchAppointments();
  }, []);

  /*
  |--------------------------------------------------------------------------
  | STATUS STYLE
  |--------------------------------------------------------------------------
  */

  const getStatusClass = (status) => {
    switch (status) {
      case "BOOKED":
        return "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400";

      case "IN_PROGRESS":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400";

      case "COMPLETED":
        return "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400";

      case "CANCELLED":
        return "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400";

      default:
        return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  return (
    <AdminLayout>
      <div className="w-full">
        <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8">
          {/* ============================================================
              HEADER
          ============================================================ */}

          <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
                <ClipboardList size={18} />
                Admin Portal
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Today&apos;s Consultations
              </h1>

              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                Manage today&apos;s scheduled patient consultations.
              </p>
            </div>

            <button
              type="button"
              onClick={loadAppointments}
              disabled={loading}
              className="
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-border
                bg-card
                px-4
                py-3
                text-sm
                font-semibold
                text-foreground
                shadow-sm
                transition
                hover:bg-muted
                disabled:cursor-not-allowed
                disabled:opacity-60
                sm:w-auto
              "
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />

              Refresh
            </button>
          </section>

          {/* ============================================================
              SUMMARY
          ============================================================ */}

          {!loading && appointments.length > 0 && (
            <section
              className="
                flex
                items-center
                gap-4
                rounded-2xl
                border
                border-border
                bg-card
                p-4
                shadow-sm
                sm:p-5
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
                  bg-green-500/10
                  text-green-600
                  dark:text-green-400
                "
              >
                <CalendarDays size={22} />
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Scheduled today
                </p>

                <p className="text-2xl font-bold text-foreground">
                  {appointments.length}
                </p>
              </div>
            </section>
          )}

          {/* ============================================================
              LOADING
          ============================================================ */}

          {loading && (
            <section
              className="
                rounded-3xl
                border
                border-border
                bg-card
                p-10
                text-center
                shadow-sm
                sm:p-14
              "
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
                <RefreshCw
                  size={24}
                  className="animate-spin text-green-600 dark:text-green-400"
                />
              </div>

              <h2 className="text-lg font-semibold text-foreground">
                Loading consultations
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Please wait while today&apos;s appointments are loaded.
              </p>
            </section>
          )}

          {/* ============================================================
              EMPTY STATE
          ============================================================ */}

          {!loading && appointments.length === 0 && (
            <section
              className="
                rounded-3xl
                border
                border-border
                bg-card
                p-10
                text-center
                shadow-sm
                sm:p-14
              "
            >
              <div
                className="
                  mx-auto
                  mb-5
                  flex
                  h-16
                  w-16
                  items-center
                  justify-center
                  rounded-2xl
                  bg-slate-100
                  text-slate-500
                  dark:bg-slate-800
                  dark:text-slate-400
                "
              >
                <CalendarDays size={30} />
              </div>

              <h2 className="text-xl font-bold text-foreground">
                No consultations today
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                There are no patient consultations scheduled for today.
              </p>
            </section>
          )}

          {/* ============================================================
              APPOINTMENTS
          ============================================================ */}

          {!loading && appointments.length > 0 && (
            <section className="space-y-4">
              {appointments.map((item) => (
                <article
                  key={item.id}
                  className="
                    overflow-hidden
                    rounded-2xl
                    border
                    border-border
                    bg-card
                    shadow-sm
                    transition
                    hover:shadow-md
                  "
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                      {/* Patient information */}

                      <div className="flex min-w-0 items-start gap-4">
                        <div
                          className="
                            flex
                            h-12
                            w-12
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            bg-green-500/10
                            text-green-600
                            dark:text-green-400
                          "
                        >
                          <UserRound size={23} />
                        </div>

                        <div className="min-w-0">
                          <h2 className="truncate text-lg font-bold text-foreground sm:text-xl">
                            {item.fullName || "Patient"}
                          </h2>

                          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                            <span className="inline-flex items-center gap-2">
                              <Clock3 size={16} />
                              {item.slot || "Time not available"}
                            </span>

                            {item.appointmentDate && (
                              <span className="inline-flex items-center gap-2">
                                <CalendarDays size={16} />
                                {item.appointmentDate}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Status + Action */}

                      <div
                        className="
                          flex
                          w-full
                          flex-col
                          gap-3
                          sm:flex-row
                          sm:items-center
                          lg:w-auto
                        "
                      >
                        <span
                          className={`
                            inline-flex
                            items-center
                            justify-center
                            rounded-full
                            px-3
                            py-1.5
                            text-xs
                            font-bold
                            tracking-wide
                            ${getStatusClass(item.status)}
                          `}
                        >
                          {item.status || "UNKNOWN"}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/admin/consultation/${item.id}`)
                          }
                          className="
                            inline-flex
                            w-full
                            items-center
                            justify-center
                            gap-2
                            rounded-xl
                            bg-green-600
                            px-5
                            py-3
                            text-sm
                            font-semibold
                            text-white
                            shadow-sm
                            transition
                            hover:bg-green-700
                            active:scale-[0.98]
                            sm:w-auto
                          "
                        >
                          Start Consultation
                          <ArrowRight size={17} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}