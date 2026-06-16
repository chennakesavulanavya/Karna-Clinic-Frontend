import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, UserRound, Settings, LogOut } from "lucide-react";
import AdminLayout from "@/layouts/AdminLayout";

import {
  getDashboardStats,
  getRecentAppointments,
} from "../../services/dashboardService";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalAppointments: 0,
    bookedAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
  });

  const [appointments, setAppointments] = useState([]);

  function handleLogout() {
    localStorage.removeItem("adminLoggedIn");

    navigate("/admin/login");
  }

  async function loadDashboard() {
    try {
      const [dashboardData, appointmentData] = await Promise.all([
        getDashboardStats(),
        getRecentAppointments(),
      ]);

      setStats(dashboardData);
      setAppointments(appointmentData);
    } catch (error) {
      console.error("Dashboard load error:", error);
    }
  }

  useEffect(() => {
    const fetchDashboard = async () => {
      await loadDashboard();
    };
    fetchDashboard();
  }, []);

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gray-100 p-6 md:p-8">
        {/* HEADER */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <div>
            <h1
              className="
            text-3xl
            md:text-4xl
            font-bold
            text-gray-900
            "
            >
              🏥 Karna Clinic Dashboard
            </h1>

            <p
              className="
            text-gray-500
            mt-2
            text-sm
            md:text-base
            "
            >
              Monitor appointments and clinic activity
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate("/admin/appointments")}
              className="
      flex
      items-center
      gap-2
      bg-blue-600
      hover:bg-blue-700
      text-white
      px-5
      py-3
      rounded-xl
      font-medium
      transition
    "
            >
              <ClipboardList size={18} />
              Manage Appointments
            </button>

            <button
              onClick={() => navigate("/admin/doctors")}
              className="
      flex
      items-center
      gap-2
      bg-emerald-600
      hover:bg-emerald-700
      text-white
      px-5
      py-3
      rounded-xl
      font-medium
      transition
    "
            >
              <UserRound size={18} />
              Manage Doctors
            </button>

            <button
              onClick={() => navigate("/admin/settings")}
              className="
    flex
    items-center
    gap-2
    bg-purple-600
    hover:bg-purple-700
    text-white
    px-5
    py-3
    rounded-xl
    font-medium
    transition
  "
            >
              <Settings size={18} />
              Settings
            </button>

            <button
              onClick={handleLogout}
              className="
    flex
    items-center
    gap-2
    bg-red-600
    hover:bg-red-700
    text-white
    px-5
    py-3
    rounded-xl
    font-medium
    transition
  "
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>

        {/* STATS CARDS */}

        <div
          className="
        grid
        grid-cols-1
        sm:grid-cols-2
        lg:grid-cols-4
        gap-6
        mb-10
        "
        >
          <Card
            title="Total Appointments"
            value={stats.totalAppointments}
            color="blue"
            icon="📅"
            onClick={() => navigate("/admin/appointments")}
          />

          <Card
            title="Booked"
            value={stats.bookedAppointments}
            color="green"
            icon="✅"
          />

          <Card
            title="Completed"
            value={stats.completedAppointments}
            color="purple"
            icon="🏥"
          />

          <Card
            title="Cancelled"
            value={stats.cancelledAppointments}
            color="red"
            icon="❌"
          />
        </div>

        {/* RECENT APPOINTMENTS */}

        <div
          className="
        bg-white
        rounded-2xl
        shadow-lg
        p-6
        "
        >
          <div
            className="
          flex
          items-center
          justify-between
          mb-6
          "
          >
            <h2
              className="
            text-2xl
            md:text-3xl
            font-bold
            text-gray-900
            "
            >
              Recent Appointments
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table
              className="
            w-full
            min-w-[700px]
            border-collapse
            "
            >
              <thead>
                <tr
                  className="
                bg-gray-50
                border-b
                "
                >
                  <th className="py-4 px-4 text-left font-semibold text-gray-700">
                    Patient
                  </th>

                  <th className="py-4 px-4 text-left font-semibold text-gray-700">
                    Date
                  </th>

                  <th className="py-4 px-4 text-left font-semibold text-gray-700">
                    Time
                  </th>

                  <th className="py-4 px-4 text-left font-semibold text-gray-700">
                    Payment
                  </th>

                  <th className="py-4 px-4 text-center font-semibold text-gray-700">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {appointments.length > 0 ? (
                  appointments.map((item) => (
                    <tr
                      key={item.id}
                      className="
                      border-b
                      hover:bg-gray-50
                      transition-all
                      duration-200
                      "
                    >
                      <td className="py-4 px-4 font-medium text-gray-800">
                        {item.fullName}
                      </td>

                      <td className="py-4 px-4 text-gray-700">
                        {item.appointmentDate}
                      </td>

                      <td className="py-4 px-4 text-gray-700">{item.slot}</td>

                      <td className="py-4 px-4 font-semibold text-gray-800">
                        ₹{item.paymentAmount}
                      </td>

                      <td className="py-4 px-4 text-center">
                        <span
                          className={`
                            inline-flex
                            items-center
                            justify-center
                            px-4
                            py-1.5
                            rounded-full
                            text-sm
                            font-semibold

                            ${
                              item.status === "BOOKED"
                                ? "bg-blue-100 text-blue-700"
                                : item.status === "COMPLETED"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                            }
                          `}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="
                    py-10
                    text-center
                    text-gray-500
                    "
                    >
                      No appointments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function Card({ title, value, color, icon, onClick }) {
  const colors = {
    blue: "border-blue-500 text-blue-600",

    green: "border-green-500 text-green-600",

    purple: "border-purple-500 text-purple-600",

    red: "border-red-500 text-red-600",
  };

  return (
    <div
      onClick={onClick}
      className={`
        bg-white
        p-6
        rounded-2xl
        shadow-md
        border-l-8
        cursor-pointer
        hover:shadow-xl
        hover:scale-[1.02]
        transition-all
        duration-300
        ${colors[color]}
      `}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-gray-500 text-lg">{title}</h3>

        <span className="text-2xl">{icon}</span>
      </div>

      <p className="text-5xl font-bold mt-4">{value}</p>
    </div>
  );
}
