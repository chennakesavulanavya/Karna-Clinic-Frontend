import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Search,
  RefreshCw,
  UserRound,
  X,
} from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";

import {
  getCompletedConsultations,
} from "@/services/adminConsultationService";

/**
 * Admin history view of completed consultations (`/admin/completed-consultations`).
 *
 * Loads all `COMPLETED` appointments (`GET /api/admin/consultations/completed`),
 * applies memoized (`useMemo`) client-side search (name / `appointmentId`) and
 * exact date filtering, and links each item to `/admin/view-prescription/{id}`.
 *
 * @returns {JSX.Element} Completed consultation archive inside `AdminLayout`.
 */
export default function AdminCompletedConsultations() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);

  /*
  |--------------------------------------------------------------------------
  | LOAD COMPLETED CONSULTATIONS
  |--------------------------------------------------------------------------
  */

  const loadData = async () => {
    try {
      setLoading(true);

      const data = await getCompletedConsultations();

      setAppointments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load completed consultations:", error?.response?.status || "request_error");

      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await loadData();
    };
    fetchData();
  }, []);

  /*
  |--------------------------------------------------------------------------
  | FILTER
  |--------------------------------------------------------------------------
  */

  const filteredAppointments = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return appointments.filter((item) => {
      const patientName = item.fullName?.toLowerCase() || "";

      const appointmentId =
        item.appointmentId?.toLowerCase() || "";

      const patientMatch =
        !searchValue ||
        patientName.includes(searchValue) ||
        appointmentId.includes(searchValue);

      const dateMatch =
        !date || item.appointmentDate === date;

      return patientMatch && dateMatch;
    });
  }, [appointments, search, date]);

  /*
  |--------------------------------------------------------------------------
  | CLEAR FILTERS
  |--------------------------------------------------------------------------
  */

  const clearFilters = () => {
    setSearch("");
    setDate("");
  };

  const hasFilters = search || date;

  return (
    <AdminLayout>
      <div className="mx-auto w-full max-w-7xl space-y-6 sm:space-y-8">

        {/* ================================================================
            HEADER
        ================================================================ */}

        <section>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
                <ClipboardCheck size={18} />
                <span>Admin Portal</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Completed Consultations
              </h1>

              <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400 sm:text-base">
                Review previous patient consultations and access prescriptions.
              </p>
            </div>

            {/* REFRESH */}

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="
                inline-flex
                w-full
                items-center
                justify-center
                gap-2
                rounded-xl
                border
                border-slate-300
                bg-white
                px-4
                py-2.5
                text-sm
                font-semibold
                text-slate-700
                transition
                hover:bg-slate-50
                disabled:cursor-not-allowed
                disabled:opacity-60
                dark:border-slate-700
                dark:bg-slate-900
                dark:text-slate-200
                dark:hover:bg-slate-800
                sm:w-auto
              "
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />

              Refresh
            </button>
          </div>
        </section>

        {/* ================================================================
            SUMMARY
        ================================================================ */}

        <section
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-5
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
            sm:rounded-3xl
            sm:p-6
          "
        >
          <div className="flex items-center gap-4">

            <div
              className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                rounded-2xl
                bg-green-500/10
                text-green-600
                dark:text-green-400
              "
            >
              <CheckCircle2 size={25} />
            </div>

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Completed consultations
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {appointments.length}
              </p>
            </div>

          </div>
        </section>

        {/* ================================================================
            FILTERS
        ================================================================ */}

        <section
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-5
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
            sm:rounded-3xl
            sm:p-6
          "
        >
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Search & Filter
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Find a completed consultation quickly.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">

            {/* SEARCH */}

            <div className="relative">
              <Search
                size={18}
                className="
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-slate-400
                "
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search patient name or appointment ID..."
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-300
                  bg-white
                  py-3
                  pl-11
                  pr-4
                  text-sm
                  text-slate-900
                  outline-none
                  transition
                  placeholder:text-slate-400
                  focus:border-green-500
                  focus:ring-2
                  focus:ring-green-500/20
                  dark:border-slate-700
                  dark:bg-slate-800
                  dark:text-white
                "
              />
            </div>

            {/* DATE */}

            <div className="relative">
              <CalendarDays
                size={18}
                className="
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-slate-400
                "
              />

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-300
                  bg-white
                  py-3
                  pl-11
                  pr-4
                  text-sm
                  text-slate-900
                  outline-none
                  transition
                  focus:border-green-500
                  focus:ring-2
                  focus:ring-green-500/20
                  dark:border-slate-700
                  dark:bg-slate-800
                  dark:text-white
                "
              />
            </div>

          </div>

          {/* CLEAR */}

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="
                mt-4
                inline-flex
                items-center
                gap-2
                rounded-lg
                px-3
                py-2
                text-sm
                font-medium
                text-slate-500
                transition
                hover:bg-slate-100
                hover:text-slate-900
                dark:text-slate-400
                dark:hover:bg-slate-800
                dark:hover:text-white
              "
            >
              <X size={16} />
              Clear filters
            </button>
          )}
        </section>

        {/* ================================================================
            RESULTS
        ================================================================ */}

        <section>

          {/* RESULT COUNT */}

          {!loading && appointments.length > 0 && (
            <div className="mb-4 flex items-center justify-between">

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing{" "}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {filteredAppointments.length}
                </span>{" "}
                consultation
                {filteredAppointments.length !== 1 ? "s" : ""}
              </p>

            </div>
          )}

          {/* LOADING */}

          {loading ? (
            <div
              className="
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-10
                text-center
                shadow-sm
                dark:border-slate-800
                dark:bg-slate-900
                sm:rounded-3xl
              "
            >
              <RefreshCw
                size={28}
                className="
                  mx-auto
                  animate-spin
                  text-green-600
                  dark:text-green-400
                "
              />

              <p className="mt-4 font-medium text-slate-700 dark:text-slate-200">
                Loading completed consultations...
              </p>
            </div>
          ) : filteredAppointments.length === 0 ? (

            /* EMPTY */

            <div
              className="
                rounded-2xl
                border
                border-dashed
                border-slate-300
                bg-white
                p-10
                text-center
                dark:border-slate-700
                dark:bg-slate-900
                sm:rounded-3xl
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
                  bg-slate-100
                  text-slate-500
                  dark:bg-slate-800
                  dark:text-slate-400
                "
              >
                <ClipboardCheck size={27} />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-slate-900 dark:text-white">
                {hasFilters
                  ? "No matching consultations"
                  : "No completed consultations"}
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {hasFilters
                  ? "Try changing your search or date filter."
                  : "Completed patient consultations will appear here."}
              </p>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="
                    mt-5
                    inline-flex
                    items-center
                    gap-2
                    rounded-xl
                    bg-green-600
                    px-5
                    py-2.5
                    text-sm
                    font-semibold
                    text-white
                    transition
                    hover:bg-green-700
                  "
                >
                  <X size={17} />
                  Clear Filters
                </button>
              )}
            </div>

          ) : (

            /* CONSULTATION LIST */

            <div className="space-y-4">

              {filteredAppointments.map((item) => (

                <article
                  key={item.id}
                  className="
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white
                    p-5
                    shadow-sm
                    transition
                    hover:shadow-md
                    dark:border-slate-800
                    dark:bg-slate-900
                    sm:rounded-3xl
                    sm:p-6
                  "
                >

                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                    {/* PATIENT INFO */}

                    <div className="flex min-w-0 items-start gap-4">

                      <div
                        className="
                          flex
                          h-12
                          w-12
                          shrink-0
                          items-center
                          justify-center
                          rounded-2xl
                          bg-green-500/10
                          text-green-600
                          dark:text-green-400
                        "
                      >
                        <UserRound size={24} />
                      </div>

                      <div className="min-w-0">

                        <h2 className="truncate text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
                          {item.fullName || "Unknown Patient"}
                        </h2>

                        {item.appointmentId && (
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Appointment ID:{" "}
                            <span className="font-medium">
                              {item.appointmentId}
                            </span>
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500 dark:text-slate-400">

                          <span className="inline-flex items-center gap-2">
                            <CalendarDays size={15} />
                            {item.appointmentDate || "-"}
                          </span>

                          <span className="inline-flex items-center gap-2">
                            <span>◷</span>
                            {item.slot || "-"}
                          </span>

                        </div>

                      </div>
                    </div>

                    {/* STATUS + ACTION */}

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0">

                      <span
                        className="
                          inline-flex
                          items-center
                          justify-center
                          gap-2
                          rounded-full
                          bg-green-500/10
                          px-4
                          py-2
                          text-xs
                          font-bold
                          tracking-wide
                          text-green-600
                          dark:text-green-400
                        "
                      >
                        <CheckCircle2 size={15} />
                        COMPLETED
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/admin/view-prescription/${item.id}`
                          )
                        }
                        className="
                          inline-flex
                          w-full
                          items-center
                          justify-center
                          gap-2
                          rounded-xl
                          bg-blue-600
                          px-5
                          py-3
                          text-sm
                          font-semibold
                          text-white
                          transition
                          hover:bg-blue-700
                          sm:w-auto
                        "
                      >
                        <Eye size={17} />
                        View Prescription
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>
          )}

        </section>
      </div>
    </AdminLayout>
  );
}