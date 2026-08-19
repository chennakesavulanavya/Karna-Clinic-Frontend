import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  FileSearch,
  HeartPulse,
  Search,
  ShieldCheck,
} from "lucide-react";

export default function SearchPrescription() {
  const navigate = useNavigate();

  const [appointmentId, setAppointmentId] =
    useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] =
    useState(false);

  // ============================================================
  // HANDLE SEARCH
  // ============================================================

  const handleSubmit = (e) => {
    e.preventDefault();

    const id = appointmentId.trim();

    if (!id) {
      setError(
        "Please enter your Appointment ID."
      );

      return;
    }

    setError("");

    setLoading(true);

    navigate(
      `/prescription/view/${id}`
    );
  };

  // ============================================================
  // HANDLE INPUT
  // ============================================================

  const handleChange = (e) => {
    setAppointmentId(e.target.value);

    if (error) {
      setError("");
    }
  };

  return (
    <div
      className="
        min-h-screen
        bg-slate-50
        text-slate-900

        dark:bg-slate-950
        dark:text-white

        flex
        flex-col
      "
    >
      {/* ========================================================
          HEADER
      ========================================================= */}

      <header
        className="
          border-b
          border-slate-200
          bg-white

          dark:border-slate-800
          dark:bg-slate-950
        "
      >
        <div
          className="
            mx-auto
            flex
            w-full
            max-w-7xl
            items-center
            justify-between

            px-5
            py-4

            sm:px-8
          "
        >
          {/* LOGO */}

          <button
            type="button"
            onClick={() =>
              navigate("/")
            }
            className="
              flex
              items-center
              gap-3
              text-left
            "
          >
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

                dark:bg-green-950/40
                dark:text-green-400
              "
            >
              <HeartPulse
                size={22}
                strokeWidth={2.2}
              />
            </div>

            <div>
              <p
                className="
                  text-lg
                  font-bold
                  leading-tight
                  text-green-600
                  dark:text-green-400
                "
              >
                Karna Clinic
              </p>

              <p
                className="
                  text-xs
                  text-slate-500
                  dark:text-slate-400
                "
              >
                Online Doctor Consultation
              </p>
            </div>
          </button>

          {/* HOME */}

          <button
            type="button"
            onClick={() =>
              navigate("/")
            }
            className="
              hidden
              items-center
              gap-2
              rounded-xl
              px-4
              py-2

              text-sm
              font-semibold

              text-slate-600

              transition

              hover:bg-slate-100
              hover:text-green-600

              sm:flex

              dark:text-slate-300
              dark:hover:bg-slate-900
              dark:hover:text-green-400
            "
          >
            <ArrowLeft size={17} />

            Back to Home
          </button>
        </div>
      </header>

      {/* ========================================================
          MAIN
      ========================================================= */}

      <main
        className="
          flex
          flex-1
          items-center
          justify-center

          px-5
          py-12

          sm:px-8
          sm:py-16
        "
      >
        <div
          className="
            w-full
            max-w-xl
          "
        >
          {/* ====================================================
              ICON
          ===================================================== */}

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

              dark:bg-green-950/40
              dark:text-green-400
            "
          >
            <FileSearch
              size={31}
              strokeWidth={1.8}
            />
          </div>

          {/* ====================================================
              TITLE
          ===================================================== */}

          <div
            className="
              mt-6
              text-center
            "
          >
            <p
              className="
                text-sm
                font-semibold
                uppercase
                tracking-wider

                text-green-600

                dark:text-green-400
              "
            >
              Digital Prescription
            </p>

            <h1
              className="
                mt-2

                text-3xl
                font-bold
                tracking-tight

                text-slate-900

                sm:text-4xl

                dark:text-white
              "
            >
              Find Your Prescription
            </h1>

            <p
              className="
                mx-auto
                mt-3
                max-w-md

                text-sm
                leading-6

                text-slate-500

                sm:text-base

                dark:text-slate-400
              "
            >
              Enter your Appointment ID to
              securely access your digital
              prescription.
            </p>
          </div>

          {/* ====================================================
              SEARCH CARD
          ===================================================== */}

          <div
            className="
              mt-8

              rounded-3xl

              border
              border-slate-200

              bg-white

              p-6

              shadow-sm

              sm:p-8

              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <form
              onSubmit={handleSubmit}
            >
              {/* LABEL */}

              <label
                htmlFor="appointmentId"
                className="
                  mb-2
                  block

                  text-sm
                  font-semibold

                  text-slate-800

                  dark:text-slate-200
                "
              >
                Appointment ID
              </label>

              {/* INPUT */}

              <div
                className="
                  relative
                "
              >
                <FileSearch
                  size={19}
                  className="
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2

                    text-slate-400

                    dark:text-slate-500
                  "
                />

                <input
                  id="appointmentId"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={appointmentId}
                  onChange={
                    handleChange
                  }
                  placeholder="Enter your Appointment ID"
                  className={`
                    h-13
                    w-full

                    rounded-xl

                    border

                    bg-slate-50

                    pl-11
                    pr-4

                    text-base

                    text-slate-900

                    outline-none

                    transition

                    placeholder:text-slate-400

                    focus:bg-white
                    focus:ring-2

                    dark:bg-slate-950
                    dark:text-white
                    dark:placeholder:text-slate-500
                    dark:focus:bg-slate-950

                    ${
                      error
                        ? `
                          border-red-400
                          focus:border-red-500
                          focus:ring-red-500/20

                          dark:border-red-500
                        `
                        : `
                          border-slate-200
                          focus:border-green-500
                          focus:ring-green-500/20

                          dark:border-slate-700
                        `
                    }
                  `}
                />
              </div>

              {/* EXAMPLE */}

              <p
                className="
                  mt-2

                  text-xs

                  text-slate-500

                  dark:text-slate-400
                "
              >
                Example:{" "}
                <span
                  className="
                    font-semibold
                    text-slate-700
                    dark:text-slate-300
                  "
                >
                  51
                </span>
              </p>

              {/* ERROR */}

              {error && (
                <p
                  className="
                    mt-3

                    rounded-lg

                    bg-red-50

                    px-3
                    py-2

                    text-sm
                    font-medium

                    text-red-600

                    dark:bg-red-950/30
                    dark:text-red-400
                  "
                >
                  {error}
                </p>
              )}

              {/* BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="
                  mt-6

                  flex
                  h-12
                  w-full
                  items-center
                  justify-center
                  gap-2

                  rounded-xl

                  bg-green-600

                  px-5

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

                  disabled:cursor-not-allowed
                  disabled:opacity-70

                  dark:focus:ring-offset-slate-900
                "
              >
                {loading ? (
                  <>
                    <span
                      className="
                        h-4
                        w-4

                        animate-spin

                        rounded-full

                        border-2
                        border-white/40
                        border-t-white
                      "
                    />

                    Opening Prescription...
                  </>
                ) : (
                  <>
                    <Search
                      size={18}
                    />

                    View Prescription
                  </>
                )}
              </button>
            </form>
          </div>

          {/* ====================================================
              SECURITY NOTE
          ===================================================== */}

          <div
            className="
              mt-5

              flex
              items-start
              gap-3

              rounded-2xl

              border
              border-green-100

              bg-green-50

              p-4

              dark:border-green-900/40
              dark:bg-green-950/20
            "
          >
            <ShieldCheck
              size={20}
              className="
                mt-0.5
                shrink-0
                text-green-600
                dark:text-green-400
              "
            />

            <div>
              <p
                className="
                  text-sm
                  font-semibold

                  text-green-800

                  dark:text-green-300
                "
              >
                Your prescription is digital
                and easy to access
              </p>

              <p
                className="
                  mt-1

                  text-xs
                  leading-5

                  text-green-700

                  dark:text-green-400
                "
              >
                Use the Appointment ID provided
                during your consultation to
                view your prescription.
              </p>
            </div>
          </div>

          {/* MOBILE BACK BUTTON */}

          <button
            type="button"
            onClick={() =>
              navigate("/")
            }
            className="
              mx-auto
              mt-6

              flex
              items-center
              gap-2

              text-sm
              font-semibold

              text-slate-500

              transition

              hover:text-green-600

              sm:hidden

              dark:text-slate-400
              dark:hover:text-green-400
            "
          >
            <ArrowLeft size={16} />

            Back to Home
          </button>
        </div>
      </main>

      {/* ========================================================
          FOOTER
      ========================================================= */}

      <footer
        className="
          border-t
          border-slate-200

          bg-white

          px-5
          py-5

          text-center

          dark:border-slate-800
          dark:bg-slate-950
        "
      >
        <p
          className="
            text-xs
            text-slate-500
            dark:text-slate-400
          "
        >
          © {new Date().getFullYear()} Karna
          Clinic. All rights reserved.
        </p>
      </footer>
    </div>
  );
}