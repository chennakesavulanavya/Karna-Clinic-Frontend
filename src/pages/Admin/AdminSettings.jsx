import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  Save,
  Settings,
  ShieldCheck,
  User,
  UserCog,
} from "lucide-react";

import AdminLayout from "@/layouts/AdminLayout";
import GoogleCalendarCard from "@/components/admin/GoogleCalendarCard";
import { getAdminAuthHeaders, handleUnauthorizedStatus } from "@/utils/authHeaders";

/**
 * Admin account credentials management page (`/admin/settings`).
 *
 * Loads the current admin username via `GET /api/admin/settings` and saves a new
 * username/password via `PUT /api/admin/settings` after client-side non-empty and
 * password-confirmation checks. Passwords are BCrypt-hashed server-side.
 *
 * Security & config notes (current behavior):
 * - Account settings endpoints and Google Calendar OAuth management endpoints send
 *   admin Bearer headers via `getAdminAuthHeaders()` and clear expired sessions on `401`/`403`.
 * - Requires `VITE_API_BASE_URL` (no `http://localhost:8080` fallback).
 *
 * @returns {JSX.Element} Admin settings form inside `AdminLayout`.
 */
export default function AdminSettings() {
  const navigate = useNavigate();

  const [currentUsername, setCurrentUsername] = useState("");

  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/admin/settings`,
        {
          headers: getAdminAuthHeaders(),
        },
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorizedStatus(response.status, "admin");
        alert("Your admin session has expired. Please sign in again.");
        navigate("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load settings");
      }

      const data = await response.json();

      setCurrentUsername(data.username);
    } catch (error) {
      console.error("Admin settings request failed:", error?.name || "request_error");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!username.trim()) {
      alert("Username is required");
      return;
    }

    if (!password.trim()) {
      alert("Password is required");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/admin/settings`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...getAdminAuthHeaders(),
          },
          body: JSON.stringify({
            username,
            password,
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        handleUnauthorizedStatus(response.status, "admin");
        alert("Your admin session has expired. Please sign in again.");
        navigate("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed");
      }

      alert("Admin settings updated successfully");

      setPassword("");
      setConfirmPassword("");

      loadSettings();
    } catch (error) {
      console.error("Admin settings request failed:", error?.name || "request_error");

      alert("Failed to update settings");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-white">
        <div className="mx-auto w-full max-w-[1200px] p-4 sm:p-6 lg:p-8">

          {/* ================================================================
              HEADER
          ================================================================ */}

          <div className="mb-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
                  <Settings size={18} />
                  Admin Portal
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Admin Settings
                </h1>

                <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400 sm:text-base">
                  Manage your administrator username and login password
                  securely.
                </p>
              </div>

              <button
                onClick={() => navigate("/admin/dashboard")}
                className="
                  inline-flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-slate-200
                  bg-white
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-slate-700
                  shadow-sm
                  transition
                  hover:border-slate-300
                  hover:bg-slate-100
                  dark:border-slate-700
                  dark:bg-slate-900
                  dark:text-white
                  dark:hover:border-slate-600
                  dark:hover:bg-slate-800
                  sm:w-auto
                "
              >
                <ArrowLeft size={18} />
                Back to Dashboard
              </button>
            </div>
          </div>

          {/* ================================================================
              SECURITY SUMMARY
          ================================================================ */}

          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <SecurityCard
              icon={<UserCog size={20} />}
              title="Admin Account"
              description="Manage administrator credentials"
              iconClass="bg-blue-500/10 text-blue-600 dark:text-blue-400"
            />

            <SecurityCard
              icon={<ShieldCheck size={20} />}
              title="Account Security"
              description="Keep your login credentials private"
              iconClass="bg-green-500/10 text-green-600 dark:text-green-400"
            />

            <SecurityCard
              icon={<LockKeyhole size={20} />}
              title="Password"
              description="Update your password regularly"
              iconClass="bg-purple-500/10 text-purple-600 dark:text-purple-400"
            />
          </div>

          {/* ================================================================
              SETTINGS CARD
          ================================================================ */}

          <div
            className="
              overflow-hidden
              rounded-2xl
              border
              border-slate-200
              bg-white
              shadow-sm
              transition-colors
              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            {/* Card Header */}

            <div
              className="
                border-b
                border-slate-200
                bg-slate-50/80
                p-5
                sm:p-6
                dark:border-slate-800
                dark:bg-slate-900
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
                    bg-green-500/10
                    text-green-600
                    dark:text-green-400
                  "
                >
                  <Settings size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold sm:text-2xl">
                    Account Settings
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Update the credentials used to access the admin portal.
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}

            <div className="p-5 sm:p-6 lg:p-8">
              {/* Current Username */}

              <div className="mb-7">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Current Username
                  </label>

                  <span
                    className="
                      inline-flex
                      items-center
                      gap-1.5
                      rounded-full
                      border
                      border-green-200
                      bg-green-50
                      px-2.5
                      py-1
                      text-[11px]
                      font-semibold
                      text-green-700
                      dark:border-green-500/20
                      dark:bg-green-500/10
                      dark:text-green-400
                    "
                  >
                    <CheckCircle2 size={13} />
                    Active
                  </span>
                </div>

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
                    value={currentUsername}
                    readOnly
                    className="
                      h-12
                      w-full
                      rounded-xl
                      border
                      border-slate-200
                      bg-slate-100
                      pl-11
                      pr-4
                      text-sm
                      font-medium
                      text-slate-600
                      outline-none
                      dark:border-slate-700
                      dark:bg-slate-950
                      dark:text-slate-400
                    "
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">
                  This is the username currently associated with the admin
                  account.
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                {/* ==========================================================
                    LOGIN INFORMATION
                ========================================================== */}

                <div className="mb-7">
                  <div className="mb-5 flex items-start gap-3">
                    <div
                      className="
                        flex
                        h-10
                        w-10
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        bg-blue-500/10
                        text-blue-600
                        dark:text-blue-400
                      "
                    >
                      <KeyRound size={19} />
                    </div>

                    <div>
                      <h3 className="font-semibold">
                        Login Information
                      </h3>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">
                        Enter the new credentials for the admin account.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {/* New Username */}

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                        New Username
                        <span className="ml-1 text-red-500">*</span>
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
                          type="text"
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
                          placeholder="Enter new username"
                        />
                      </div>
                    </div>

                    {/* New Password */}

                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                        New Password
                        <span className="ml-1 text-red-500">*</span>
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
                          type="password"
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
                          placeholder="Enter new password"
                        />
                      </div>
                    </div>

                    {/* Confirm Password */}

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Confirm Password
                        <span className="ml-1 text-red-500">*</span>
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
                          type="password"
                          value={confirmPassword}
                          onChange={(e) =>
                            setConfirmPassword(e.target.value)
                          }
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
                          placeholder="Confirm your new password"
                        />
                      </div>

                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">
                        Make sure both password fields contain the same
                        password.
                      </p>
                    </div>
                  </div>
                </div>

                {/* ==========================================================
                    SECURITY NOTICE
                ========================================================== */}

                <div
                  className="
                    mb-7
                    flex
                    gap-3
                    rounded-xl
                    border
                    border-blue-200
                    bg-blue-50
                    p-4
                    dark:border-blue-500/20
                    dark:bg-blue-500/10
                  "
                >
                  <ShieldCheck
                    size={20}
                    className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
                  />

                  <div>
                    <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
                      Keep your credentials secure
                    </p>

                    <p className="mt-1 text-xs leading-5 text-blue-700/80 dark:text-blue-300/70">
                      Do not share your administrator username or password
                      with anyone. Use a strong password that is difficult to
                      guess.
                    </p>
                  </div>
                </div>

                {/* ==========================================================
                    ACTIONS
                ========================================================== */}

                <div
                  className="
                    flex
                    flex-col-reverse
                    gap-3
                    border-t
                    border-slate-200
                    pt-6
                    sm:flex-row
                    sm:justify-end
                    dark:border-slate-800
                  "
                >
                  <button
                    type="button"
                    onClick={() => navigate("/admin/dashboard")}
                    className="
                      inline-flex
                      h-12
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-slate-200
                      bg-white
                      px-6
                      text-sm
                      font-semibold
                      text-slate-700
                      transition
                      hover:bg-slate-100
                      dark:border-slate-700
                      dark:bg-transparent
                      dark:text-slate-200
                      dark:hover:bg-slate-800
                    "
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="
                      inline-flex
                      h-12
                      items-center
                      justify-center
                      rounded-xl
                      bg-green-600
                      px-7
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
                            mr-2
                            h-4
                            w-4
                            animate-spin
                            rounded-full
                            border-2
                            border-white/30
                            border-t-white
                          "
                        />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={17} className="mr-2" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* ================================================================
              GOOGLE CALENDAR & MEET INTEGRATION (Phase 3.5.42)
          ================================================================ */}

          <GoogleCalendarCard />

          {/* ================================================================
              FOOTER NOTE
          ================================================================ */}

          <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-slate-400 dark:text-slate-600">
            <ShieldCheck size={14} />
            <span>Admin account settings</span>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

/* ==========================================================================
   SECURITY CARD
========================================================================== */

function SecurityCard({
  icon,
  title,
  description,
  iconClass,
}) {
  return (
    <div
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
      "
    >
      <div className="flex items-center gap-4">
        <div
          className={`
            flex
            h-11
            w-11
            shrink-0
            items-center
            justify-center
            rounded-xl
            ${iconClass}
          `}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p className="font-semibold">{title}</p>

          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-500">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
