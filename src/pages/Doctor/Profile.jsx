import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  BadgeIndianRupee,
  BriefcaseMedical,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  Phone,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

import DoctorLayout from "@/layouts/DoctorLayout";

import { getCurrentDoctor } from "@/services/doctorAuthService";

export default function Profile() {
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);

  useEffect(() => {
    const currentDoctor = getCurrentDoctor();

    setDoctor(currentDoctor);
  }, []);

  if (!doctor) {
    return (
      <DoctorLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div
              className="
                h-10
                w-10
                animate-spin
                rounded-full
                border-4
                border-slate-200
                border-t-green-600
                dark:border-slate-700
                dark:border-t-green-500
              "
            />

            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Loading profile...
            </p>
          </div>
        </div>
      </DoctorLayout>
    );
  }

  return (
    <DoctorLayout>
      <div className="mx-auto w-full max-w-6xl">
        {/* PAGE HEADER */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-600 dark:text-green-400">
              <Stethoscope size={17} />
              Doctor Portal
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              My Profile
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              View your professional and account information.
            </p>
          </div>

          <button
            onClick={() => navigate("/doctor/dashboard")}
            className="
              inline-flex
              w-fit
              items-center
              gap-2
              rounded-xl
              border
              border-slate-200
              bg-white
              px-4
              py-2.5
              text-sm
              font-semibold
              text-slate-700
              shadow-sm
              transition
              hover:bg-slate-50
              dark:border-slate-700
              dark:bg-slate-900
              dark:text-slate-200
              dark:hover:bg-slate-800
            "
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>
        </div>

        {/* PROFILE HERO */}

        <section
          className="
            overflow-hidden
            rounded-2xl
            border
            border-slate-200
            bg-white
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <div
            className="
              h-28
              bg-gradient-to-r
              from-green-600
              to-emerald-500
              dark:from-green-700
              dark:to-emerald-700
              sm:h-36
            "
          />

          <div className="px-5 pb-6 sm:px-7">
            <div className="-mt-12 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end">
              <div
                className="
                  h-24
                  w-24
                  shrink-0
                  overflow-hidden
                  rounded-2xl
                  border-4
                  border-white
                  bg-slate-100
                  shadow-lg
                  dark:border-slate-900
                  dark:bg-slate-800
                  sm:h-32
                  sm:w-32
                "
              >
                <img
                  src={doctor.imageUrl || "/logo.png"}
                  alt={doctor.fullName || "Doctor"}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.src = "/logo.png";
                  }}
                />
              </div>

              <div className="min-w-0 flex-1 sm:pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {doctor.fullName || "Doctor"}
                  </h2>

                  <span
                    className="
                      inline-flex
                      items-center
                      gap-1.5
                      rounded-full
                      bg-green-100
                      px-2.5
                      py-1
                      text-xs
                      font-semibold
                      text-green-700
                      dark:bg-green-900/30
                      dark:text-green-400
                    "
                  >
                    <CheckCircle2 size={13} />
                    Active
                  </span>
                </div>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {doctor.specialization || "Medical Professional"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PROFESSIONAL INFORMATION */}

        <section
          className="
            mt-6
            overflow-hidden
            rounded-2xl
            border
            border-slate-200
            bg-white
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <SectionHeader
            icon={<BriefcaseMedical size={20} />}
            title="Professional Information"
            description="Your professional details used within the Karna Clinic portal."
          />

          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoCard
              icon={<UserRound size={18} />}
              title="Full Name"
              value={doctor.fullName}
            />

            <InfoCard
              icon={<Stethoscope size={18} />}
              title="Specialization"
              value={doctor.specialization}
            />

            <InfoCard
              icon={<BadgeIndianRupee size={18} />}
              title="Consultation Fee"
              value={
                doctor.consultationFee !== null &&
                doctor.consultationFee !== undefined &&
                doctor.consultationFee !== ""
                  ? `₹${doctor.consultationFee}`
                  : "-"
              }
            />

            <InfoCard
              icon={<CalendarDays size={18} />}
              title="Doctor ID"
              value={doctor.doctorId}
            />

            <InfoCard
              icon={<Clock3 size={18} />}
              title="Portal"
              value="Doctor Portal"
            />

            <InfoCard
              icon={<ShieldCheck size={18} />}
              title="Account Status"
              value="Active"
              success
            />
          </div>
        </section>

        {/* CONTACT INFORMATION */}

        <section
          className="
            mt-6
            overflow-hidden
            rounded-2xl
            border
            border-slate-200
            bg-white
            shadow-sm
            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <SectionHeader
            icon={<UserRound size={20} />}
            title="Contact Information"
            description="Contact details associated with your doctor account."
          />

          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <InfoCard
              icon={<Mail size={18} />}
              title="Email Address"
              value={doctor.email}
            />

            <InfoCard
              icon={<Phone size={18} />}
              title="Phone Number"
              value={doctor.phone}
            />
          </div>
        </section>

        {/* ABOUT / BIO */}

        {(doctor.bio || doctor.description) && (
          <section
            className="
              mt-6
              overflow-hidden
              rounded-2xl
              border
              border-slate-200
              bg-white
              shadow-sm
              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <SectionHeader
              icon={<Stethoscope size={20} />}
              title="About"
              description="Professional information about you."
            />

            <div className="p-5">
              <div
                className="
                  rounded-xl
                  border
                  border-slate-200
                  bg-slate-50
                  p-5
                  text-sm
                  leading-7
                  text-slate-700
                  dark:border-slate-700
                  dark:bg-slate-950
                  dark:text-slate-300
                "
              >
                {doctor.bio || doctor.description}
              </div>
            </div>
          </section>
        )}

        {/* SECURITY NOTE */}

        <div
          className="
            mt-6
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-green-200
            bg-green-50
            p-5
            dark:border-green-900/50
            dark:bg-green-950/20
          "
        >
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-green-100
              text-green-600
              dark:bg-green-900/30
              dark:text-green-400
            "
          >
            <ShieldCheck size={19} />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Profile information
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Your profile information is displayed from your current
              doctor account session. Contact the clinic administrator
              if any professional or contact information needs to be
              changed.
            </p>
          </div>
        </div>
      </div>
    </DoctorLayout>
  );
}

function SectionHeader({ icon, title, description }) {
  return (
    <div
      className="
        flex
        items-center
        gap-4
        border-b
        border-slate-200
        px-5
        py-5
        dark:border-slate-800
      "
    >
      <div
        className="
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-xl
          bg-green-500/10
          text-green-600
          dark:text-green-400
        "
      >
        {icon}
      </div>

      <div>
        <h2 className="font-bold text-slate-900 dark:text-white">
          {title}
        </h2>

        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
    </div>
  );
}

function InfoCard({ icon, title, value, success = false }) {
  return (
    <div
      className="
        flex
        min-h-[82px]
        items-center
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
      <div
        className="
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-lg
          bg-white
          text-slate-500
          shadow-sm
          dark:bg-slate-900
          dark:text-slate-400
        "
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {title}
        </p>

        <p
          className={`
            mt-1
            break-words
            text-sm
            font-semibold
            ${
              success
                ? "text-green-600 dark:text-green-400"
                : "text-slate-900 dark:text-white"
            }
          `}
        >
          {value || "-"}
        </p>
      </div>
    </div>
  );
}
