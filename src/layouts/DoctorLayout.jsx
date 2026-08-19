import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarDays,
  Clock3,
  FileText,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import {
  clearDoctorSession,
  getCurrentDoctor,
} from "@/services/doctorAuthService";

import ThemeToggle from "@/components/layout/ThemeToggle";

export default function DoctorLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const doctor = getCurrentDoctor();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menus = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/doctor/dashboard",
    },
    {
      name: "Today's Appointments",
      icon: CalendarDays,
      path: "/doctor/today",
    },
    {
      name: "Upcoming",
      icon: Clock3,
      path: "/doctor/upcoming",
    },
    {
      name: "Prescriptions",
      icon: FileText,
      path: "/doctor/prescription",
    },
    {
      name: "Profile",
      icon: User,
      path: "/doctor/profile",
    },
  ];

  function logout() {
    clearDoctorSession();
    navigate("/doctor/login");
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  const isActive = (path) => {
    return location.pathname === path;
  };

  const renderMenu = () => (
    <nav className="space-y-1.5">
      {menus.map((menu) => {
        const Icon = menu.icon;

        return (
          <Link
            key={menu.path}
            to={menu.path}
            onClick={closeMobileMenu}
            className={`
              flex
              items-center
              gap-3
              rounded-xl
              px-4
              py-3
              text-sm
              font-medium
              transition-all
              duration-200

              ${
                isActive(menu.path)
                  ? "bg-green-600 text-white shadow-md shadow-green-600/20"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              }
            `}
          >
            <Icon size={19} />

            <span>{menu.name}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">

      {/* MOBILE TOPBAR */}

      <header
        className="
          sticky
          top-0
          z-40
          flex
          h-16
          items-center
          justify-between
          border-b
          border-slate-200
          bg-white/95
          px-4
          backdrop-blur
          dark:border-slate-800
          dark:bg-slate-900/95
          lg:hidden
        "
      >
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="
            rounded-lg
            p-2
            text-slate-700
            hover:bg-slate-100
            dark:text-slate-200
            dark:hover:bg-slate-800
          "
        >
          <Menu size={24} />
        </button>

        <div className="text-center">
          <h1 className="text-lg font-bold text-green-600">
            Karna Clinic
          </h1>

          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            Doctor Portal
          </p>
        </div>

        <ThemeToggle />
      </header>

      {/* MOBILE OVERLAY */}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* MOBILE SIDEBAR */}

      <aside
        className={`
          fixed
          inset-y-0
          left-0
          z-[60]
          flex
          w-[280px]
          flex-col
          border-r
          border-slate-200
          bg-white
          shadow-2xl
          transition-transform
          duration-300
          dark:border-slate-800
          dark:bg-slate-900
          lg:hidden

          ${
            mobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-slate-200
            px-5
            py-5
            dark:border-slate-800
          "
        >
          <div>
            <h1 className="text-xl font-bold text-green-600">
              Karna Clinic
            </h1>

            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Doctor Portal
            </p>
          </div>

          <button
            onClick={closeMobileMenu}
            className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={21} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {renderMenu()}
        </div>

        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <button
            onClick={logout}
            className="
              flex
              w-full
              items-center
              gap-3
              rounded-xl
              px-4
              py-3
              text-sm
              font-medium
              text-red-600
              transition
              hover:bg-red-50
              dark:text-red-400
              dark:hover:bg-red-950/30
            "
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* DESKTOP SIDEBAR */}

      <aside
        className="
          fixed
          inset-y-0
          left-0
          z-40
          hidden
          w-64
          flex-col
          border-r
          border-slate-200
          bg-white
          dark:border-slate-800
          dark:bg-slate-900
          lg:flex
        "
      >
        <div
          className="
            border-b
            border-slate-200
            px-6
            py-5
            dark:border-slate-800
          "
        >
          <h1 className="text-xl font-bold text-green-600">
            Karna Clinic
          </h1>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Doctor Portal
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {renderMenu()}
        </div>

        <div className="border-t border-slate-200 p-4 dark:border-slate-800">

          <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
            <span className="text-sm text-slate-600 dark:text-slate-300">
              Theme
            </span>

            <ThemeToggle />
          </div>

          <button
            onClick={logout}
            className="
              flex
              w-full
              items-center
              gap-3
              rounded-xl
              px-4
              py-3
              text-sm
              font-medium
              text-red-600
              transition
              hover:bg-red-50
              dark:text-red-400
              dark:hover:bg-red-950/30
            "
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}

      <div className="min-h-screen lg:pl-64">

        {/* DESKTOP HEADER */}

        <header
          className="
            hidden
            h-20
            items-center
            justify-between
            border-b
            border-slate-200
            bg-white
            px-8
            dark:border-slate-800
            dark:bg-slate-900
            lg:flex
          "
        >
          <div>
            <h1 className="text-xl font-bold">
              Welcome back,
            </h1>

            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Dr. {doctor?.fullName || "Doctor"}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />

            <img
              src={doctor?.imageUrl || "/logo.png"}
              alt="Doctor"
              className="
                h-11
                w-11
                rounded-full
                border
                border-slate-200
                object-cover
                dark:border-slate-700
              "
            />
          </div>
        </header>

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>
    </div>
  );
}