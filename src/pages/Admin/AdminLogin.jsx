import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Stethoscope,
  User,
} from "lucide-react";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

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
            username,
            password,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Invalid credentials");
      }

      localStorage.setItem("adminLoggedIn", "true");

      navigate("/admin/dashboard");
    } catch (error) {
      console.error(error);

      alert("Invalid Username or Password");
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
                    Welcome back
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Sign in to manage your clinic administration.
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}

            <div className="p-6 sm:p-8">
              <form onSubmit={handleLogin} className="space-y-5">
                {/* Username */}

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
                    Username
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
                      placeholder="Enter your username"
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

                {/* Password */}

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

                {/* Submit */}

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
                      Logging in...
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
                  Karna Clinic. Do not share your login details with others.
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
