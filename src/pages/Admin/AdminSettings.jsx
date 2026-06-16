import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "@/layouts/AdminLayout";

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
        `${import.meta.env.VITE_API_BASE_URL}/api/admin/settings`
      );

      const data = await response.json();

      setCurrentUsername(data.username);
    } catch (error) {
      console.error(error);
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
          },
          body: JSON.stringify({
            username,
            password,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed");
      }

      alert("Admin settings updated successfully");

      setPassword("");
      setConfirmPassword("");

      loadSettings();
    } catch (error) {
      console.error(error);

      alert("Failed to update settings");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminLayout>
      <div
        className="
        min-h-screen
        bg-white
        dark:bg-black
        text-black
      dark:text-white
      p-8
      "
    >
      <div
        className="
        max-w-2xl
        mx-auto
        "
      >
        <div
          className="
          flex
          justify-between
          items-center
          mb-8
          "
        >
          <h1
            className="
            text-4xl
            font-bold
            "
          >
            Admin Settings
          </h1>

          <button
            onClick={() => navigate("/admin/dashboard")}
            className="
            px-5
            py-2
            rounded-lg
            bg-gray-600
            text-white
            hover:bg-gray-700
            "
          >
            Back
          </button>
        </div>

        <div
          className="
          bg-white
          dark:bg-zinc-900
          border
          rounded-2xl
          shadow-lg
          p-8
          "
        >
          <div className="mb-6">
            <label className="font-semibold">
              Current Username
            </label>

            <input
              value={currentUsername}
              readOnly
              className="
              w-full
              mt-2
              p-3
              rounded-lg
              border
              bg-gray-100
              dark:bg-zinc-800
              "
            />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="font-semibold">
                New Username
              </label>

              <input
                type="text"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value)
                }
                className="
                w-full
                mt-2
                p-3
                rounded-lg
                border
                bg-white
                dark:bg-zinc-800
                "
                placeholder="Enter new username"
              />
            </div>

            <div className="mb-6">
              <label className="font-semibold">
                New Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                className="
                w-full
                mt-2
                p-3
                rounded-lg
                border
                bg-white
                dark:bg-zinc-800
                "
                placeholder="Enter new password"
              />
            </div>

            <div className="mb-8">
              <label className="font-semibold">
                Confirm Password
              </label>

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                className="
                w-full
                mt-2
                p-3
                rounded-lg
                border
                bg-white
                dark:bg-zinc-800
                "
                placeholder="Confirm password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="
              w-full
              py-3
              rounded-lg
              bg-blue-600
              hover:bg-blue-700
              text-white
              font-semibold
              "
            >
              {loading
                ? "Saving..."
                : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  </AdminLayout>
  );
}