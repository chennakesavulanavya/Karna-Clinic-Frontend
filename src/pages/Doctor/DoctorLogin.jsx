import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

import {
  doctorLogin,
  saveDoctorSession,
} from "@/services/doctorAuthService";

/**
 * Doctor Portal sign-in page (`/doctor/login`).
 *
 * Authenticates via `doctorLogin()` (`POST /api/doctor/login`), stores the
 * returned `DoctorLoginResponseDTO` in `localStorage["doctor"]` through
 * `saveDoctorSession()`, and redirects to `/doctor/dashboard`.
 *
 * Notes on current behavior:
 * - Includes password visibility toggle (`showPassword`).
 * - The "Remember me" checkbox updates local `form.remember` state only and does
 *   not alter session storage or expiration.
 * - "Forgot password?" alerts users to contact the clinic administrator (no reset flow).
 *
 * @returns {JSX.Element} Doctor login screen.
 */
export default function DoctorLogin() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email.trim()) {
      alert("Email is required");
      return;
    }

    if (!form.password.trim()) {
      alert("Password is required");
      return;
    }

    try {
      setLoading(true);

      const doctor = await doctorLogin(
        form.email.trim(),
        form.password,
      );

      if (
        !doctor?.token ||
        (doctor.role !== "DOCTOR" && doctor.role !== "ADMIN")
      ) {
        alert("Invalid login response. Please try again.");
        return;
      }

      saveDoctorSession(doctor);

      navigate("/doctor/dashboard");
    } catch (error) {
      console.error("Doctor login failed:", error?.response?.status || "request_error");

      alert(
        error?.response?.data ||
          "Invalid login credentials",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="
        relative
        min-h-screen
        overflow-hidden
        bg-slate-50
        px-4
        py-8
        text-slate-900
        dark:bg-slate-950
        dark:text-white
        sm:px-6
      "
    >
      {/* Decorative background */}

      <div
        className="
          pointer-events-none
          absolute
          -left-32
          -top-32
          h-72
          w-72
          rounded-full
          bg-green-200/40
          blur-3xl
          dark:bg-green-900/20
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -bottom-40
          -right-32
          h-80
          w-80
          rounded-full
          bg-emerald-100/60
          blur-3xl
          dark:bg-emerald-900/20
        "
      />

      <div
        className="
          relative
          flex
          min-h-[calc(100vh-4rem)]
          items-center
          justify-center
        "
      >
        <div className="w-full max-w-md">
          {/* Branding */}

          <div className="mb-7 text-center">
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
                bg-green-600
                text-white
                shadow-lg
                shadow-green-600/20
              "
            >
              <Stethoscope size={31} strokeWidth={2.2} />
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Karna Clinic
            </h1>

            <p className="mt-1.5 text-sm font-medium text-green-600 dark:text-green-400">
              Doctor Portal
            </p>
          </div>

          {/* Login Card */}

          <div
            className="
              rounded-3xl
              border
              border-slate-200
              bg-white
              p-6
              shadow-xl
              shadow-slate-200/50
              dark:border-slate-800
              dark:bg-slate-900
              dark:shadow-black/20
              sm:p-8
            "
          >
            <div className="mb-7">
              <h2 className="text-xl font-bold sm:text-2xl">
                Welcome back, Doctor
              </h2>

              <p className="mt-1.5 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Sign in to manage appointments and patient
                consultations.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              {/* Email */}

              <div>
                <label
                  htmlFor="doctor-email"
                  className="
                    mb-2
                    block
                    text-sm
                    font-semibold
                    text-slate-700
                    dark:text-slate-200
                  "
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="
                      pointer-events-none
                      absolute
                      left-3.5
                      top-1/2
                      -translate-y-1/2
                      text-slate-400
                    "
                  />

                  <input
                    id="doctor-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="doctor@example.com"
                    value={form.email}
                    onChange={handleChange}
                    className="
                      h-12
                      w-full
                      rounded-xl
                      border
                      border-slate-200
                      bg-slate-50
                      pl-11
                      pr-4
                      text-sm
                      text-slate-900
                      outline-none
                      transition
                      placeholder:text-slate-400
                      focus:border-green-500
                      focus:ring-4
                      focus:ring-green-500/10
                      dark:border-slate-700
                      dark:bg-slate-950
                      dark:text-white
                      dark:placeholder:text-slate-500
                      dark:focus:border-green-500
                    "
                    required
                  />
                </div>
              </div>

              {/* Password */}

              <div>
                <label
                  htmlFor="doctor-password"
                  className="
                    mb-2
                    block
                    text-sm
                    font-semibold
                    text-slate-700
                    dark:text-slate-200
                  "
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="
                      pointer-events-none
                      absolute
                      left-3.5
                      top-1/2
                      -translate-y-1/2
                      text-slate-400
                    "
                  />

                  <input
                    id="doctor-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    className="
                      h-12
                      w-full
                      rounded-xl
                      border
                      border-slate-200
                      bg-slate-50
                      pl-11
                      pr-12
                      text-sm
                      text-slate-900
                      outline-none
                      transition
                      placeholder:text-slate-400
                      focus:border-green-500
                      focus:ring-4
                      focus:ring-green-500/10
                      dark:border-slate-700
                      dark:bg-slate-950
                      dark:text-white
                      dark:placeholder:text-slate-500
                      dark:focus:border-green-500
                    "
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    className="
                      absolute
                      right-2
                      top-1/2
                      flex
                      h-9
                      w-9
                      -translate-y-1/2
                      items-center
                      justify-center
                      rounded-lg
                      text-slate-400
                      transition
                      hover:bg-slate-200
                      hover:text-slate-700
                      dark:hover:bg-slate-800
                      dark:hover:text-slate-200
                    "
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember / Forgot */}

              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="remember"
                  className="
                    flex
                    cursor-pointer
                    items-center
                    gap-2
                    text-sm
                    text-slate-600
                    dark:text-slate-400
                  "
                >
                  <input
                    id="remember"
                    type="checkbox"
                    name="remember"
                    checked={form.remember}
                    onChange={handleChange}
                    className="
                      h-4
                      w-4
                      cursor-pointer
                      rounded
                      border-slate-300
                      accent-green-600
                    "
                  />

                  Remember me
                </label>

                <button
                  type="button"
                  onClick={() =>
                    alert(
                      "Please contact the clinic administrator to reset your password.",
                    )
                  }
                  className="
                    text-sm
                    font-semibold
                    text-green-600
                    transition
                    hover:text-green-700
                    hover:underline
                    dark:text-green-400
                    dark:hover:text-green-300
                  "
                >
                  Forgot password?
                </button>
              </div>

              {/* Login */}

              <button
                type="submit"
                disabled={loading}
                className="
                  inline-flex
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
                  shadow-green-600/20
                  transition
                  hover:bg-green-500
                  focus:outline-none
                  focus:ring-4
                  focus:ring-green-500/20
                  disabled:cursor-not-allowed
                  disabled:opacity-60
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
                    Signing in...
                  </>
                ) : (
                  <>
                    <Stethoscope size={17} />
                    Sign In
                  </>
                )}
              </button>
            </form>

            {/* Security Note */}

            <div
              className="
                mt-6
                flex
                items-start
                gap-3
                rounded-xl
                border
                border-slate-200
                bg-slate-50
                p-4
                dark:border-slate-700
                dark:bg-slate-950
              "
            >
              <ShieldCheck
                size={19}
                className="
                  mt-0.5
                  shrink-0
                  text-green-600
                  dark:text-green-400
                "
              />

              <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                Your doctor portal is protected. Please keep your
                login credentials private and sign out after using
                a shared device.
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
            © {new Date().getFullYear()} Karna Clinic. Doctor Portal.
          </p>
        </div>
      </div>
    </div>
  );
}
