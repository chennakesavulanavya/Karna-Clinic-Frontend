import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Stethoscope,
  User,
} from "lucide-react";

import { doctorLogin } from "@/services/doctorAuthService";
import {
  clearAdminAuth,
  isDesignatedAdminDoctorResponse,
  isTokenExpired,
  parseTokenPayload,
} from "@/utils/authHeaders";

/**
 * Admin Portal sign-in page (`/admin/login`).
 *
 * Primary authentication flow (Phase 3.5.43):
 * - Designated admin doctor signs in with email + password via `POST /api/doctor/login`.
 * - Strictly requires server-returned `role === "ADMIN"`, `isAdmin === true`, and a
 *   valid unexpired numeric doctor-ID `ADMIN` token (`isDesignatedAdminDoctorResponse`).
 * - Ordinary doctors (`role === "DOCTOR"`) are rejected immediately with zero session stored.
 * - Stores `adminToken` and `adminLoggedIn` strictly isolated from `localStorage["doctor"]`.
 *
 * Transitional legacy fallback (non-default, collapsed):
 * - Retained solely so operators can still access legacy settings prior to `DEC-03`
 *   admin-doctor designation in production. Legacy `admin:<stamp>` tokens cannot manage
 *   Google Calendar OAuth (`MED-01` HTTP `403`).
 *
 * @returns {JSX.Element} Admin login form screen.
 */
export default function AdminLogin() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("doctor-admin"); // "doctor-admin" | "legacy"
  const [showLegacyOption, setShowLegacyOption] = useState(false);

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setPassword("");
    setErrorMessage("");
  }

  async function handleAdminDoctorLogin(e) {
    e.preventDefault();
    setErrorMessage("");

    try {
      setLoading(true);
      const data = await doctorLogin(email.trim(), password);

      if (!isDesignatedAdminDoctorResponse(data)) {
        clearAdminAuth();
        setErrorMessage(
          "This account does not have designated administrator access.",
        );
        return;
      }

      localStorage.setItem("adminToken", data.token.trim());
      localStorage.setItem("adminLoggedIn", "true");
      navigate("/admin/dashboard");
    } catch (error) {
      clearAdminAuth();
      console.error(
        "Admin doctor login failed:",
        error?.response?.status || "request_error",
      );
      setErrorMessage("Invalid administrator email or password.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLegacyLogin(e) {
    e.preventDefault();
    setErrorMessage("");

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/admin/settings/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: username.trim(),
            password,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Invalid credentials");
      }

      const data = await response.json().catch(() => ({}));
      const token = typeof data?.token === "string" ? data.token.trim() : "";
      const payload = parseTokenPayload(token);

      if (
        !token ||
        isTokenExpired(token) ||
        !payload ||
        payload.role !== "ADMIN"
      ) {
        clearAdminAuth();
        throw new Error("Invalid admin session token");
      }

      localStorage.setItem("adminToken", token);
      localStorage.setItem("adminLoggedIn", "true");

      navigate("/admin/dashboard");
    } catch (error) {
      clearAdminAuth();
      console.error(
        "Legacy admin login failed:",
        error?.name || "request_error",
      );
      setErrorMessage("Invalid legacy username or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="
        min-h-screen
        bg-slate-50
        text-slate-900
        transition-colors
        duration-200
        dark:bg-slate-950
        dark:text-white
      "
    >
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 sm:px-6">
        {/* Decorative background */}

        <div
          className="
            pointer-events-none
            absolute
            -left-24
            -top-24
            h-72
            w-72
            rounded-full
            bg-green-500/10
            blur-3xl
            dark:bg-green-500/10
          "
        />

        <div
          className="
            pointer-events-none
            absolute
            -bottom-32
            -right-24
            h-80
            w-80
            rounded-full
            bg-blue-500/10
            blur-3xl
            dark:bg-blue-500/10
          "
        />

        <div className="relative z-10 w-full max-w-md">
          {/* Brand */}

          <div className="mb-7 text-center">
            <div
              className="
                mx-auto
                mb-4
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-green-600
                text-white
                shadow-lg
                shadow-green-600/20
              "
            >
              <Stethoscope size={28} />
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Karna Clinic
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Admin Portal
            </p>
          </div>

          {/* Login Card */}

          <div
            className="
              overflow-hidden
              rounded-2xl
              border
              border-slate-200
              bg-white
              shadow-xl
              shadow-slate-200/60
              dark:border-slate-800
              dark:bg-slate-900
              dark:shadow-black/20
            "
          >
            {/* Card Header */}

            <div
              className="
                border-b
                border-slate-200
                bg-slate-50/80
                px-6
                py-6
                sm:px-8
                dark:border-slate-800
                dark:bg-slate-900
              "
            >
              <div className="flex items-start gap-4">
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
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h2 className="text-xl font-bold">
                    {mode === "doctor-admin"
                      ? "Designated Admin Sign In"
                      : "Legacy Admin Sign In"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {mode === "doctor-admin"
                      ? "Sign in with your designated admin doctor account."
                      : "Transitional settings login. Cannot manage Google Calendar."}
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}

            <div className="p-6 sm:p-8">
              {errorMessage && (
                <div
                  role="alert"
                  className="
                    mb-5
                    flex
                    items-start
                    gap-2.5
                    rounded-xl
                    border
                    border-red-200
                    bg-red-50
                    p-3.5
                    text-sm
                    text-red-700
                    dark:border-red-900/60
                    dark:bg-red-950/30
                    dark:text-red-300
                  "
                >
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {mode === "doctor-admin" ? (
                <form onSubmit={handleAdminDoctorLogin} className="space-y-5">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="
                        mb-2
                        block
                        text-sm
                        font-semibold
                        text-slate-700
                        dark:text-slate-200
                      "
                    >
                      Admin Doctor Email
                    </label>

                    <div className="relative">
                      <Mail
                        size={18}
                        className="
                          pointer-events-none
                          absolute
                          left-4
                          top-1/2
                          -translate-y-1/2
                          text-slate-400
                          dark:text-slate-500
                        "
                      />

                      <input
                        id="admin-email"
                        type="email"
                        placeholder="Enter administrator email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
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
                          dark:bg-slate-950
                          dark:text-white
                          dark:placeholder:text-slate-600
                        "
                        autoComplete="username"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-doctor-password"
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
                          left-4
                          top-1/2
                          -translate-y-1/2
                          text-slate-400
                          dark:text-slate-500
                        "
                      />

                      <input
                        id="admin-doctor-password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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
                          dark:bg-slate-950
                          dark:text-white
                          dark:placeholder:text-slate-600
                        "
                        autoComplete="current-password"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="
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
                      hover:bg-green-500
                      focus:outline-none
                      focus:ring-2
                      focus:ring-green-500/30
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
                            border-white/30
                            border-t-white
                          "
                        />
                        Signing in...
                      </>
                    ) : (
                      <>
                        <KeyRound size={17} />
                        Login to Admin Portal
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLegacyLogin} className="space-y-5">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                    Legacy pre-cutover sign-in. Google Calendar connect and disconnect
                    require the designated admin doctor account.
                  </div>

                  <div>
                    <label
                      htmlFor="admin-username"
                      className="
                        mb-2
                        block
                        text-sm
                        font-semibold
                        text-slate-700
                        dark:text-slate-200
                      "
                    >
                      Legacy Username
                    </label>

                    <div className="relative">
                      <User
                        size={18}
                        className="
                          pointer-events-none
                          absolute
                          left-4
                          top-1/2
                          -translate-y-1/2
                          text-slate-400
                          dark:text-slate-500
                        "
                      />

                      <input
                        id="admin-username"
                        type="text"
                        placeholder="Enter legacy username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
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
                          dark:bg-slate-950
                          dark:text-white
                          dark:placeholder:text-slate-600
                        "
                        autoComplete="username"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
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
                          left-4
                          top-1/2
                          -translate-y-1/2
                          text-slate-400
                          dark:text-slate-500
                        "
                      />

                      <input
                        id="admin-password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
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
                          dark:bg-slate-950
                          dark:text-white
                          dark:placeholder:text-slate-600
                        "
                        autoComplete="current-password"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="
                      flex
                      h-12
                      w-full
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-slate-800
                      px-5
                      text-sm
                      font-semibold
                      text-white
                      shadow-sm
                      transition
                      hover:bg-slate-700
                      focus:outline-none
                      focus:ring-2
                      focus:ring-slate-500/30
                      disabled:cursor-not-allowed
                      disabled:opacity-60
                      dark:bg-slate-700
                      dark:hover:bg-slate-600
                    "
                  >
                    {loading ? "Signing in..." : "Login with Legacy Credentials"}
                  </button>
                </form>
              )}

              {/* Transitional Legacy Toggle */}
              <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                {mode === "doctor-admin" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowLegacyOption((prev) => !prev)}
                      className="flex w-full items-center justify-between text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      <span>Pre-cutover legacy settings login</span>
                      {showLegacyOption ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                    {showLegacyOption && (
                      <button
                        type="button"
                        onClick={() => switchMode("legacy")}
                        className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Use Legacy Admin Settings Account (Limited)
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => switchMode("doctor-admin")}
                    className="w-full rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100 dark:border-green-900/50 dark:bg-green-950/30 dark:text-green-300"
                  >
                    Back to Designated Admin Doctor Sign In
                  </button>
                )}
              </div>

              {/* Security Note */}

              <div
                className="
                  mt-6
                  flex
                  gap-3
                  rounded-xl
                  border
                  border-slate-200
                  bg-slate-50
                  p-4
                  dark:border-slate-800
                  dark:bg-slate-950
                "
              >
                <ShieldCheck
                  size={18}
                  className="
                    mt-0.5
                    shrink-0
                    text-green-600
                    dark:text-green-400
                  "
                />

                <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Your administrator credentials are securely handled by
                  Karna Clinic. Access is verified server-side on every request.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}

          <p className="mt-6 text-center text-xs text-slate-400 dark:text-slate-600">
            Karna Clinic • Admin Portal
          </p>
        </div>
      </div>
    </div>
  );
}
