import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Eye,
  FileText,
  RefreshCw,
  Search,
  Stethoscope,
  UserRound,
} from "lucide-react";

import DoctorLayout from "@/layouts/DoctorLayout";

import { getCurrentDoctor } from "@/services/doctorAuthService";
import { getDoctorAuthHeaders, handleUnauthorizedStatus } from "@/utils/authHeaders";

/**
 * Doctor prescription history list page (`/doctor/prescription`).
 *
 * Fetches every prescription created by the logged-in doctor directly via `fetch`
 * (`GET /api/prescription/doctor/{doctorId}`), computes total/unique-patient/latest
 * stats with `useMemo`, supports client-side search across patient name,
 * `appointmentId`, and `diagnosis`, and links to `/doctor/view-prescription/{appointmentId}`.
 *
 * Routing note: `AppRoutes.jsx` also currently mounts this history component at
 * `/admin/prescription/:appointmentId`, where `getCurrentDoctor()` is null and the
 * page shows `"Doctor information is not available."` inside `DoctorLayout`.
 *
 * @returns {JSX.Element} Prescription history view inside `DoctorLayout`.
 */
export default function Prescription() {
  const navigate = useNavigate();

  const doctor = getCurrentDoctor();

  const [prescriptions, setPrescriptions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [error, setError] = useState("");

  // ============================================================
  // LOAD ALL PRESCRIPTIONS
  // ============================================================

  const loadPrescriptions = useCallback(
    async (isRefresh = false) => {
      if (!doctor?.doctorId) {
        setPrescriptions([]);

        setError(
          "Doctor information is not available."
        );

        setLoading(false);

        return;
      }

      try {
        setError("");

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const API_URL =
          import.meta.env.VITE_API_BASE_URL ||
          "http://localhost:8080";

        const response = await fetch(
          `${API_URL}/api/prescription/doctor/${doctor.doctorId}`,
          {
            headers: getDoctorAuthHeaders(),
          },
        );

        if (response.status === 401 || response.status === 403) {
          handleUnauthorizedStatus(response.status, "doctor");
          setError("Your doctor session has expired. Please sign in again.");
          setPrescriptions([]);
          return;
        }

        if (!response.ok) {
          throw new Error(
            "Failed to load prescriptions"
          );
        }

        const data =
          await response.json();

        setPrescriptions(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (error) {
        console.error(
          "Failed to load prescriptions:",
          error?.response?.status || "request_error"
        );

        setPrescriptions([]);

        setError(
          "Unable to load prescriptions. Please try again."
        );
      } finally {
        setLoading(false);

        setRefreshing(false);
      }
    },
    [doctor?.doctorId]
  );

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {
    loadPrescriptions();
  }, [loadPrescriptions]);

  // ============================================================
  // SEARCH
  // ============================================================

  const filteredPrescriptions =
    useMemo(() => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      if (!search) {
        return prescriptions;
      }

      return prescriptions.filter(
        (prescription) => {
          const patientName =
            String(
              prescription.patientName ||
                ""
            ).toLowerCase();

          const appointmentId =
            String(
              prescription.appointmentId ||
                ""
            ).toLowerCase();

          const diagnosis =
            String(
              prescription.diagnosis ||
                ""
            ).toLowerCase();

          return (
            patientName.includes(search) ||
            appointmentId.includes(search) ||
            diagnosis.includes(search)
          );
        }
      );
    }, [
      prescriptions,
      searchTerm,
    ]);

  // ============================================================
  // STATS
  // ============================================================

  const stats = useMemo(() => {
    return {
      total: prescriptions.length,

      patients: new Set(
        prescriptions
          .map(
            (item) =>
              item.patientName
          )
          .filter(Boolean)
      ).size,

      recent:
        prescriptions.length > 0
          ? prescriptions[0]
          : null,
    };
  }, [prescriptions]);

  // ============================================================
  // VIEW PRESCRIPTION
  // ============================================================

  const handleViewPrescription = (
    appointmentId
  ) => {
    if (!appointmentId) {
      alert(
        "Appointment ID is not available."
      );

      return;
    }

    navigate(
      `/doctor/view-prescription/${appointmentId}`
    );
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <DoctorLayout>
        <LoadingState />
      </DoctorLayout>
    );
  }

  // ============================================================
  // PAGE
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
              Prescriptions
            </h1>

            <p
              className="
                mt-1
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              View and manage all prescriptions
              created for your patients.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              loadPrescriptions(true)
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
            ERROR
        ======================================================= */}

        {error && (
          <div
            className="
              rounded-2xl
              border
              border-red-200
              bg-red-50
              px-5
              py-4
              text-sm
              text-red-700
              dark:border-red-900/50
              dark:bg-red-950/20
              dark:text-red-400
            "
          >
            {error}
          </div>
        )}

        {/* ======================================================
            SUMMARY CARDS
        ======================================================= */}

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
              <FileText size={21} />
            }
            label="Total Prescriptions"
            value={stats.total}
          />

          <StatCard
            icon={
              <UserRound size={21} />
            }
            label="Patients"
            value={stats.patients}
          />

          <StatCard
            icon={
              <ClipboardList
                size={21}
              />
            }
            label="Latest Prescription"
            value={
              stats.recent
                ?.appointmentId ||
              "-"
            }
          />
        </div>

        {/* ======================================================
            SEARCH
        ======================================================= */}

        {prescriptions.length > 0 && (
          <div
            className="
              flex
              flex-col
              gap-3
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div
              className="
                relative
                w-full
                sm:max-w-md
              "
            >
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
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(
                    e.target.value
                  )
                }
                placeholder="
                  Search patient, appointment ID or diagnosis
                "
                className="
                  h-12
                  w-full
                  rounded-xl
                  border
                  border-slate-200
                  bg-white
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
                  dark:bg-slate-900
                  dark:text-white
                  dark:placeholder:text-slate-500
                "
              />
            </div>

            <div
              className="
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              Showing{" "}
              <span
                className="
                  font-semibold
                  text-slate-900
                  dark:text-white
                "
              >
                {
                  filteredPrescriptions.length
                }
              </span>{" "}
              prescription
              {filteredPrescriptions.length !==
              1
                ? "s"
                : ""}
            </div>
          </div>
        )}

        {/* ======================================================
            PRESCRIPTION LIST
        ======================================================= */}

        {prescriptions.length === 0 ? (
          <EmptyState />
        ) : filteredPrescriptions.length ===
          0 ? (
          <NoSearchResults />
        ) : (
          <div className="space-y-4">

            {filteredPrescriptions.map(
              (prescription) => (
                <PrescriptionCard
                  key={
                    prescription.id
                  }
                  prescription={
                    prescription
                  }
                  onView={() =>
                    handleViewPrescription(
                      prescription.appointmentId
                    )
                  }
                />
              )
            )}
          </div>
        )}
      </div>
    </DoctorLayout>
  );
}

/* ============================================================
   PRESCRIPTION CARD
============================================================ */

function PrescriptionCard({
  prescription,
  onView,
}) {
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
      <div
        className="
          h-1
          w-full
          bg-green-500
        "
      />

      <div className="p-5 sm:p-6">

        {/* TOP */}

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
              <FileText
                size={22}
              />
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
                <h2
                  className="
                    text-lg
                    font-bold
                    text-slate-900
                    dark:text-white
                  "
                >
                  {prescription.patientName ||
                    "Patient"}
                </h2>

                <span
                  className="
                    rounded-full
                    bg-green-50
                    px-2.5
                    py-1
                    text-xs
                    font-semibold
                    text-green-700
                    dark:bg-green-950/30
                    dark:text-green-400
                  "
                >
                  Prescription
                </span>
              </div>

              <p
                className="
                  mt-1
                  text-sm
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Appointment ID:{" "}
                <span
                  className="
                    font-semibold
                    text-slate-700
                    dark:text-slate-300
                  "
                >
                  {prescription.appointmentId ||
                    "-"}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onView}
            className="
              inline-flex
              w-full
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-green-600
              px-5
              py-2.5
              text-sm
              font-semibold
              text-white
              shadow-sm
              transition
              hover:bg-green-700
              sm:w-auto
            "
          >
            <Eye size={17} />

            View Prescription
          </button>
        </div>

        {/* DETAILS */}

        <div
          className="
            mt-5
            grid
            gap-3
            sm:grid-cols-2
            lg:grid-cols-4
          "
        >
          <DetailItem
            icon={
              <UserRound size={16} />
            }
            label="Patient"
            value={
              prescription.patientName ||
              "-"
            }
          />

          <DetailItem
            icon={
              <CalendarDays
                size={16}
              />
            }
            label="Prescribed On"
            value={formatDateTime(
              prescription.prescribedAt
            )}
          />

          <DetailItem
            icon={
              <ClipboardList
                size={16}
              />
            }
            label="Appointment ID"
            value={
              prescription.appointmentId ||
              "-"
            }
          />

          <DetailItem
            icon={
              <FileText size={16} />
            }
            label="Prescription ID"
            value={
              prescription.id || "-"
            }
          />
        </div>

        {/* DIAGNOSIS */}

        <div
          className="
            mt-4
            rounded-xl
            border
            border-slate-200
            bg-slate-50
            p-4
            dark:border-slate-700
            dark:bg-slate-950
          "
        >
          <p
            className="
              text-xs
              font-semibold
              uppercase
              tracking-wide
              text-slate-500
              dark:text-slate-400
            "
          >
            Diagnosis
          </p>

          <p
            className="
              mt-1
              line-clamp-2
              text-sm
              leading-6
              text-slate-700
              dark:text-slate-300
            "
          >
            {prescription.diagnosis ||
              "No diagnosis provided."}
          </p>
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
}) {
  return (
    <div
      className="
        rounded-xl
        border
        border-slate-200
        bg-slate-50
        px-4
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
        className="
          mt-1
          truncate
          text-sm
          font-semibold
          text-slate-900
          dark:text-white
        "
        title={String(value)}
      >
        {value}
      </p>
    </div>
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

      <div className="min-w-0">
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
            truncate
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
        flex
        min-h-[60vh]
        items-center
        justify-center
      "
    >
      <div className="flex flex-col items-center gap-4">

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
            text-sm
            font-medium
            text-slate-500
            dark:text-slate-400
          "
        >
          Loading prescriptions...
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   EMPTY STATE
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
        py-16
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
          h-16
          w-16
          items-center
          justify-center
          rounded-2xl
          bg-green-50
          text-green-600
          dark:bg-green-950/30
          dark:text-green-400
        "
      >
        <FileText size={30} />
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
        No prescriptions yet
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
        Prescriptions created during
        your consultations will appear
        here.
      </p>

      <button
        type="button"
        onClick={() =>
          navigate("/doctor/today")
        }
        className="
          mt-6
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
        <ArrowLeft size={17} />

        Go to Today's Appointments
      </button>
    </div>
  );
}

/* ============================================================
   NO SEARCH RESULTS
============================================================ */

function NoSearchResults() {
  return (
    <div
      className="
        rounded-2xl
        border
        border-slate-200
        bg-white
        px-6
        py-14
        text-center
        shadow-sm
        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <Search
        size={30}
        className="
          mx-auto
          text-slate-400
        "
      />

      <h2
        className="
          mt-4
          text-lg
          font-bold
          text-slate-900
          dark:text-white
        "
      >
        No prescriptions found
      </h2>

      <p
        className="
          mt-2
          text-sm
          text-slate-500
          dark:text-slate-400
        "
      >
        Try searching with another
        patient name, appointment ID
        or diagnosis.
      </p>
    </div>
  );
}

/* ============================================================
   DATE FORMAT
============================================================ */

function formatDateTime(
  value
) {
  if (!value) {
    return "-";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return String(value);
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  ).format(date);
}