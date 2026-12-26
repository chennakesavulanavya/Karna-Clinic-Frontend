import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  CalendarCheck2,
  Clock3,
  CreditCard,
  Eye,
  FileText,
  RefreshCw,
  Stethoscope,
  UserRound,
  UsersRound,
  Video,
} from "lucide-react";

import DoctorLayout from "@/layouts/DoctorLayout";

import {
  getUpcomingAppointments,
} from "@/services/doctorDashboardService";

import {
  getCurrentDoctor,
} from "@/services/doctorAuthService";

/**
 * Doctor's future appointments view (`/doctor/upcoming`).
 *
 * Calls `GET /api/doctor/appointments/upcoming/{doctorId}` (which returns
 * `appointmentDate >= today` on the backend), then filters strictly client-side
 * to dates **after** today (`appointmentDate > today`) while excluding `CANCELLED`
 * appointments. Groups remaining rows chronologically by normalized `YYYY-MM-DD`
 * date via `useMemo`.
 *
 * Note: Payment status highlight checks `"PAID"` while bookings store `"SUCCESS"`.
 *
 * @returns {JSX.Element} Date-grouped upcoming schedule inside `DoctorLayout`.
 */
export default function UpcomingAppointments() {
  const navigate = useNavigate();

  const doctor = getCurrentDoctor();

  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  // ============================================================
  // GET TODAY'S DATE
  // Returns YYYY-MM-DD based on the user's local timezone.
  //
  // Example:
  // 2026-08-18
  // ============================================================

  // Builds a local-timezone `YYYY-MM-DD` string so comparisons match backend date strings
  // without UTC offset drift from `new Date().toISOString()`.
  const getTodayDateKey = () => {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // ============================================================
  // NORMALIZE APPOINTMENT DATE
  //
  // Handles:
  // 2026-08-19
  // 2026-08-19T00:00:00
  // 2026-08-19T10:30:00
  // ============================================================

  // Extracts and validates only the `YYYY-MM-DD` portion so both ISO dates and timestamps compare cleanly.
  const normalizeDate = (dateValue) => {
    if (!dateValue) {
      return null;
    }

    const value = String(dateValue);

    // Take only YYYY-MM-DD part
    const datePart = value.split("T")[0];

    // Validate expected YYYY-MM-DD format
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(
        datePart
      )
    ) {
      return null;
    }

    return datePart;
  };

  // ============================================================
  // FETCH APPOINTMENTS
  // ============================================================

  /**
   * Fetches upcoming appointments from the backend (`appointmentDate >= today`),
   * then narrows them client-side to *strictly future* dates (`appointmentDate > today`)
   * excluding `CANCELLED` rows so today's queue stays isolated in `TodayAppointments`.
   * Sorted lexicographically by normalized `YYYY-MM-DD` strings.
   */
  const fetchAppointments = useCallback(
    async (isRefresh = false) => {
      if (!doctor?.doctorId) {
        setAppointments([]);

        setLoading(false);

        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const data =
          await getUpcomingAppointments(
            doctor.doctorId
          );

        const allAppointments =
          Array.isArray(data)
            ? data
            : [];

        // --------------------------------------------------------
        // TODAY
        // --------------------------------------------------------

        const today =
          getTodayDateKey();

        // --------------------------------------------------------
        // FILTER ONLY FUTURE APPOINTMENTS
        //
        // IMPORTANT:
        //
        // appointmentDate > today
        //
        // NOT >=
        //
        // Therefore today's appointments are ALWAYS excluded.
        // --------------------------------------------------------

        const futureAppointments =
          allAppointments.filter(
            (appointment) => {
              const appointmentDate =
                normalizeDate(
                  appointment.appointmentDate ||
                    appointment.date
                );

              if (!appointmentDate) {
                return false;
              }

              // --------------------------------------------------
              // STRICTLY GREATER THAN TODAY
              // --------------------------------------------------

              if (
                appointmentDate <= today
              ) {
                return false;
              }

              // --------------------------------------------------
              // Cancelled appointments should not appear in
              // upcoming consultations.
              // --------------------------------------------------

              const status = String(
                appointment.status || ""
              ).toUpperCase();

              if (
                status === "CANCELLED"
              ) {
                return false;
              }

              return true;
            }
          );

        // --------------------------------------------------------
        // SORT BY DATE
        // Earliest future appointment first.
        // --------------------------------------------------------

        futureAppointments.sort(
          (a, b) => {
            const dateA =
              normalizeDate(
                a.appointmentDate ||
                  a.date
              );

            const dateB =
              normalizeDate(
                b.appointmentDate ||
                  b.date
              );

            if (!dateA) return 1;

            if (!dateB) return -1;

            return dateA.localeCompare(
              dateB
            );
          }
        );

        setAppointments(
          futureAppointments
        );
      } catch (error) {
        console.error(
          "Failed to load upcoming appointments:",
          error?.response?.status || "request_error"
        );

        setAppointments([]);
      } finally {
        setLoading(false);

        setRefreshing(false);
      }
    },
    [doctor?.doctorId]
  );

  // ============================================================
  // LOAD DATA
  // ============================================================

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // ============================================================
  // GROUP APPOINTMENTS BY DATE
  // ============================================================

  // Groups the sorted flat list into `[dateKey, appointments[]]` tuples via `useMemo`
  // so the UI renders chronological date section headers without recomputing on unrelated renders.
  const groupedAppointments =
    useMemo(() => {
      const groups = {};

      appointments.forEach(
        (appointment) => {
          const date =
            normalizeDate(
              appointment.appointmentDate ||
                appointment.date
            );

          if (!date) {
            return;
          }

          if (!groups[date]) {
            groups[date] = [];
          }

          groups[date].push(
            appointment
          );
        }
      );

      return Object.entries(
        groups
      ).sort(
        ([dateA], [dateB]) =>
          dateA.localeCompare(
            dateB
          )
      );
    }, [appointments]);

  // ============================================================
  // UI
  // ============================================================

  return (
    <DoctorLayout>
      <div className="mx-auto w-full max-w-7xl space-y-6">

        {/* ======================================================
            HEADER
        ======================================================= */}

        <div
          className="
            flex
            flex-col
            gap-4
            sm:flex-row
            sm:items-end
            sm:justify-between
          "
        >
          <div>
            <div
              className="
                mb-2
                flex
                items-center
                gap-2
                text-sm
                font-semibold
                text-green-600
                dark:text-green-400
              "
            >
              <Stethoscope size={17} />

              Doctor Portal
            </div>

            <h1
              className="
                text-2xl
                font-bold
                tracking-tight
                text-slate-900
                sm:text-3xl
                dark:text-white
              "
            >
              Upcoming Appointments
            </h1>

            <p
              className="
                mt-1
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              View appointments scheduled
              from tomorrow onwards.
            </p>
          </div>

          {/* REFRESH */}

          <button
            type="button"
            onClick={() =>
              fetchAppointments(true)
            }
            disabled={refreshing}
            className="
              inline-flex
              w-fit
              items-center
              justify-center
              gap-2
              rounded-xl
              border
              border-slate-200
              bg-white
              px-4
              py-2.5
              text-sm
              font-semibold
              text-slate-700
              shadow-sm
              transition
              hover:bg-slate-50
              disabled:cursor-not-allowed
              disabled:opacity-60
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-slate-200
              dark:hover:bg-slate-800
            "
          >
            <RefreshCw
              size={17}
              className={
                refreshing
                  ? "animate-spin"
                  : ""
              }
            />

            {refreshing
              ? "Refreshing..."
              : "Refresh"}
          </button>
        </div>

        {/* ======================================================
            SUMMARY
        ======================================================= */}

        {!loading &&
          appointments.length > 0 && (
            <div
              className="
                grid
                gap-4
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              <StatCard
                icon={
                  <CalendarDays
                    size={20}
                  />
                }
                label="Upcoming Appointments"
                value={
                  appointments.length
                }
              />

              <StatCard
                icon={
                  <Clock3 size={20} />
                }
                label="Scheduled"
                value={
                  appointments.filter(
                    (appointment) =>
                      String(
                        appointment.status ||
                          "BOOKED"
                      ).toUpperCase() ===
                      "BOOKED"
                  ).length
                }
              />

              <StatCard
                icon={
                  <UsersRound
                    size={20}
                  />
                }
                label="Upcoming Patients"
                value={
                  appointments.length
                }
              />
            </div>
          )}

        {/* ======================================================
            CONTENT
        ======================================================= */}

        {loading ? (
          <LoadingState />
        ) : appointments.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-8">

            {groupedAppointments.map(
              ([date, dateAppointments]) => (
                <section
                  key={date}
                  className="space-y-4"
                >

                  {/* DATE */}

                  <div className="flex items-center gap-3">
                    <div
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        bg-green-50
                        text-green-600
                        dark:bg-green-950/30
                        dark:text-green-400
                      "
                    >
                      <CalendarCheck2
                        size={20}
                      />
                    </div>

                    <div>
                      <h2
                        className="
                          text-lg
                          font-bold
                          text-slate-900
                          dark:text-white
                        "
                      >
                        {formatAppointmentDate(
                          date
                        )}
                      </h2>

                      <p
                        className="
                          text-xs
                          text-slate-500
                          dark:text-slate-400
                        "
                      >
                        {
                          dateAppointments.length
                        }{" "}
                        appointment
                        {dateAppointments.length !==
                        1
                          ? "s"
                          : ""}
                      </p>
                    </div>
                  </div>

                  {/* APPOINTMENTS */}

                  <div className="grid gap-4">
                    {dateAppointments.map(
                      (appointment) => (
                        <AppointmentCard
                          key={
                            appointment.id
                          }
                          appointment={
                            appointment
                          }
                          onPatientDetails={() =>
                            navigate(
                              `/doctor/patient/${appointment.id}`
                            )
                          }
                          onConsultation={() =>
                            navigate(
                              `/doctor/consultation/${appointment.id}`
                            )
                          }
                        />
                      )
                    )}
                  </div>
                </section>
              )
            )}
          </div>
        )}
      </div>
    </DoctorLayout>
  );
}

/* ============================================================
   APPOINTMENT CARD
============================================================ */

function AppointmentCard({
  appointment,
  onPatientDetails,
  onConsultation,
}) {
  const status = String(
    appointment.status ||
      "BOOKED"
  ).toUpperCase();

  const paymentStatus =
    String(
      appointment.paymentStatus ||
        "-"
    ).toUpperCase();

  const isCancelled =
    status === "CANCELLED";

  const isCompleted =
    status === "COMPLETED";

  return (
    <article
      className="
        overflow-hidden
        rounded-2xl
        border
        border-slate-200
        bg-white
        shadow-sm
        transition
        hover:-translate-y-0.5
        hover:shadow-md
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* TOP LINE */}

      <div
        className={`
          h-1
          w-full
          ${
            isCancelled
              ? "bg-red-500"
              : isCompleted
                ? "bg-emerald-500"
                : "bg-green-500"
          }
        `}
      />

      <div className="p-5 sm:p-6">

        <div
          className="
            flex
            flex-col
            gap-5
            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >

          {/* PATIENT */}

          <div className="min-w-0 flex-1">

            <div className="flex items-start gap-4">

              <div
                className="
                  flex
                  h-12
                  w-12
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-green-50
                  text-green-600
                  dark:bg-green-950/30
                  dark:text-green-400
                "
              >
                <UserRound size={22} />
              </div>

              <div className="min-w-0">

                <div
                  className="
                    flex
                    flex-wrap
                    items-center
                    gap-2
                  "
                >
                  <h3
                    className="
                      truncate
                      text-lg
                      font-bold
                      text-slate-900
                      sm:text-xl
                      dark:text-white
                    "
                  >
                    {appointment.fullName ||
                      "Patient"}
                  </h3>

                  <StatusBadge
                    status={status}
                  />
                </div>

                <p
                  className="
                    mt-1
                    text-sm
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  {appointment.issue ||
                    appointment.symptoms ||
                    "Consultation appointment"}
                </p>

              </div>
            </div>

            {/* DETAILS */}

            <div
              className="
                mt-5
                grid
                gap-3
                sm:grid-cols-2
                xl:grid-cols-4
              "
            >
              <DetailItem
                icon={
                  <Clock3 size={16} />
                }
                label="Appointment Time"
                value={
                  appointment.slot ||
                  "-"
                }
              />

              <DetailItem
                icon={
                  <CreditCard
                    size={16}
                  />
                }
                label="Payment"
                value={
                  appointment.paymentStatus ||
                  "-"
                }
                valueClass={
                  paymentStatus ===
                  "PAID"
                    ? "text-green-600 dark:text-green-400"
                    : ""
                }
              />

              <DetailItem
                icon={
                  <FileText
                    size={16}
                  />
                }
                label="Appointment ID"
                value={
                  appointment.id ??
                  "-"
                }
              />

              <DetailItem
                icon={
                  <CalendarDays
                    size={16}
                  />
                }
                label="Date"
                value={
                  appointment.appointmentDate ||
                  appointment.date ||
                  "-"
                }
              />
            </div>
          </div>

          {/* ACTIONS */}

          <div
            className="
              flex
              w-full
              flex-col
              gap-2
              lg:w-48
            "
          >
            <button
              type="button"
              onClick={
                onPatientDetails
              }
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-slate-200
                bg-white
                px-4
                py-2.5
                text-sm
                font-semibold
                text-slate-700
                transition
                hover:bg-slate-50
                dark:border-slate-700
                dark:bg-slate-950
                dark:text-slate-200
                dark:hover:bg-slate-800
              "
            >
              <Eye size={17} />

              Patient Details
            </button>

            <button
              type="button"
              onClick={
                onConsultation
              }
              disabled={
                isCancelled ||
                isCompleted
              }
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                rounded-xl
                bg-green-600
                px-4
                py-2.5
                text-sm
                font-semibold
                text-white
                shadow-sm
                transition
                hover:bg-green-700
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              <Video size={17} />

              {isCompleted
                ? "Completed"
                : "Consultation"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   DETAIL ITEM
============================================================ */

function DetailItem({
  icon,
  label,
  value,
  valueClass = "",
}) {
  return (
    <div
      className="
        rounded-xl
        border
        border-slate-200
        bg-slate-50
        px-3.5
        py-3
        dark:border-slate-700
        dark:bg-slate-950
      "
    >
      <div
        className="
          flex
          items-center
          gap-2
          text-xs
          font-medium
          text-slate-500
          dark:text-slate-400
        "
      >
        <span
          className="
            text-slate-400
            dark:text-slate-500
          "
        >
          {icon}
        </span>

        {label}
      </div>

      <p
        className={`
          mt-1
          truncate
          text-sm
          font-semibold
          text-slate-900
          dark:text-white
          ${valueClass}
        `}
        title={String(value)}
      >
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({
  status,
}) {
  const styles = {
    BOOKED:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400",

    COMPLETED:
      "bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400",

    CANCELLED:
      "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400",

    IN_PROGRESS:
      "bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400",
  };

  return (
    <span
      className={`
        inline-flex
        items-center
        rounded-full
        px-2.5
        py-1
        text-xs
        font-semibold
        ${
          styles[status] ||
          "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
        }
      `}
    >
      {status}
    </span>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({
  icon,
  label,
  value,
}) {
  return (
    <div
      className="
        flex
        items-center
        gap-4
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
          dark:bg-green-950/30
          dark:text-green-400
        "
      >
        {icon}
      </div>

      <div>
        <p
          className="
            text-xs
            font-medium
            text-slate-500
            dark:text-slate-400
          "
        >
          {label}
        </p>

        <p
          className="
            mt-1
            text-2xl
            font-bold
            text-slate-900
            dark:text-white
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function LoadingState() {
  return (
    <div
      className="
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-10
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div
        className="
          flex
          flex-col
          items-center
          justify-center
        "
      >
        <div
          className="
            h-10
            w-10
            animate-spin
            rounded-full
            border-4
            border-slate-200
            border-t-green-600
            dark:border-slate-700
            dark:border-t-green-500
          "
        />

        <p
          className="
            mt-4
            text-sm
            font-medium
            text-slate-500
            dark:text-slate-400
          "
        >
          Loading upcoming
          appointments...
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   EMPTY
============================================================ */

function EmptyState() {
  return (
    <div
      className="
        rounded-2xl
        border
        border-dashed
        border-slate-300
        bg-white
        px-6
        py-14
        text-center
        shadow-sm
        dark:border-slate-700
        dark:bg-slate-900
      "
    >
      <div
        className="
          mx-auto
          flex
          h-14
          w-14
          items-center
          justify-center
          rounded-2xl
          bg-green-50
          text-green-600
          dark:bg-green-950/30
          dark:text-green-400
        "
      >
        <CalendarDays
          size={27}
        />
      </div>

      <h2
        className="
          mt-5
          text-xl
          font-bold
          text-slate-900
          dark:text-white
        "
      >
        No upcoming
        appointments
      </h2>

      <p
        className="
          mx-auto
          mt-2
          max-w-md
          text-sm
          leading-6
          text-slate-500
          dark:text-slate-400
        "
      >
        There are currently no
        appointments scheduled
        from tomorrow onwards.
      </p>
    </div>
  );
}

/* ============================================================
   FORMAT DATE
============================================================ */

/** Parses a `YYYY-MM-DD` key into a local `Date` (avoids UTC shift) and formats it in `en-IN`. */
function formatAppointmentDate(
  date
) {
  if (!date) {
    return "Upcoming Appointment";
  }

  const parts =
    String(date).split("-");

  if (parts.length !== 3) {
    return date;
  }

  const year = Number(
    parts[0]
  );

  const month = Number(
    parts[1]
  );

  const day = Number(
    parts[2]
  );

  const parsedDate = new Date(
    year,
    month - 1,
    day
  );

  if (
    Number.isNaN(
      parsedDate.getTime()
    )
  ) {
    return date;
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  ).format(parsedDate);
}