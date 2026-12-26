import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarDays,
  UserRoundPlus,
  Settings,
  LogOut,
  Stethoscope,
  ClipboardCheck,
  Menu,
  X,
} from "lucide-react";

import ThemeToggle from "@/components/layout/ThemeToggle";
import { clearAdminAuth } from "@/utils/authHeaders";

/**
 * Responsive application shell for all client-side-guarded Admin Portal pages.
 *
 * Layout strategy:
 * - Below `lg`: Sticky mobile topbar (`lg:hidden`) opens a slide-over sidebar drawer
 *   controlled by `mobileMenuOpen`, backed by a dimmed overlay (`z-50` backdrop, `z-[60]` drawer).
 * - At `lg` and above: Fixed left sidebar (`w-64`, `hidden lg:flex`) paired with
 *   `lg:pl-64` on the main content wrapper so content never scrolls under the sidebar.
 *
 * Uses `NavLink`'s `isActive` render prop to highlight the active admin route.
 * Logout clears client-side `localStorage` keys (`adminLoggedIn` and legacy `adminToken`,
 * which is never written by login) and redirects to `/admin/login`.
 *
 * @param {{ children: React.ReactNode }} props Active admin page component.
 * @returns {JSX.Element} Admin portal layout.
 */
export default function AdminLayout({ children }) {
  const navigate = useNavigate();

  // Controls visibility of the slide-over navigation drawer on viewports < lg.
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sidebar navigation items mapped directly to protected routes in `AppRoutes.jsx`.
  const menu = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Appointments",
      path: "/admin/appointments",
      icon: CalendarDays,
    },
    {
      name: "Doctors",
      path: "/admin/doctors",
      icon: UserRoundPlus,
    },
    {
      name: "Consultations",
      path: "/admin/consultations",
      icon: Stethoscope,
    },
    {
      name: "Completed",
      path: "/admin/completed-consultations",
      icon: ClipboardCheck,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const logout = () => {
    clearAdminAuth();

    navigate("/admin/login");
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const renderMenu = () => (
    <nav className="space-y-1.5">
      {menu.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={closeMobileMenu}
            className={({ isActive }) =>
              `
              group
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
                isActive
                  ? "bg-green-600 text-white shadow-md shadow-green-600/20"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              }
              `
            }
          >
            <Icon
              size={19}
              strokeWidth={2}
              className="shrink-0"
            />

            <span>{item.name}</span>
          </NavLink>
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
          aria-label="Open navigation"
        >
          <Menu size={24} />
        </button>

        <h1 className="text-lg font-bold text-green-600">
          Karna Clinic
        </h1>

        <ThemeToggle />
      </header>

      {/* MOBILE OVERLAY */}

      {mobileMenuOpen && (
        <div
          className="
            fixed
            inset-0
            z-50
            bg-black/50
            lg:hidden
          "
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
              Admin Portal
            </p>
          </div>

          <button
            onClick={closeMobileMenu}
            className="
              rounded-lg
              p-2
              text-slate-500
              hover:bg-slate-100
              dark:hover:bg-slate-800
            "
            aria-label="Close navigation"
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
        {/* BRAND */}

        <div
          className="
            flex
            h-20
            items-center
            border-b
            border-slate-200
            px-6
            dark:border-slate-800
          "
        >
          <div>
            <h1 className="text-xl font-bold text-green-600">
              Karna Clinic
            </h1>

            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Admin Portal
            </p>
          </div>
        </div>

        {/* NAVIGATION */}

        <div className="flex-1 overflow-y-auto p-4">
          {renderMenu()}
        </div>

        {/* THEME + LOGOUT */}

        <div className="border-t border-slate-200 p-4 dark:border-slate-800">

          <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
            <div className="flex items-center gap-3">

              <span className="text-sm text-slate-600 dark:text-slate-300">
                Theme
              </span>
            </div>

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

      {/* MAIN CONTENT */}

      <div className="min-h-screen lg:pl-64">

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>
    </div>
  );
}