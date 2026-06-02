import { useState } from "react";
import { useNavigate } from "react-router-dom";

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

      localStorage.setItem(
        "adminLoggedIn",
        "true"
      );

      navigate("/admin/dashboard");
    } catch (error) {
      console.error(error);

      alert(
        "Invalid Username or Password"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="
      min-h-screen
      flex
      items-center
      justify-center
      bg-background
      px-4
      "
    >
      <div
        className="
        w-full
        max-w-md
        bg-card
        border
        border-border
        rounded-2xl
        p-8
        shadow-lg
        "
      >
        <h1
          className="
          text-3xl
          font-bold
          text-center
          mb-6
          text-foreground
          "
        >
          Admin Login
        </h1>

        <form
          onSubmit={handleLogin}
          className="space-y-4"
        >
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value)
            }
            className="
            w-full
            p-3
            rounded-lg
            border
            border-border
            bg-background
            text-foreground
            "
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            className="
            w-full
            p-3
            rounded-lg
            border
            border-border
            bg-background
            text-foreground
            "
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="
            w-full
            bg-blue-600
            text-white
            py-3
            rounded-lg
            hover:bg-blue-700
            transition
            disabled:opacity-60
            disabled:cursor-not-allowed
            "
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}