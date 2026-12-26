import { useEffect, useState } from "react";

import MainLayout from "@/layouts/MainLayout";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { getPublicDoctors } from "@/services/doctorService";

import {
  ArrowRight,
  CalendarCheck,
  Clock3,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  Video,
  Award,
  GraduationCap,
  UserRound,
  ClipboardList,
  FileCheck,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
} from "lucide-react";

/**
 * Public landing page for Karna Clinic (`/`).
 *
 * Sections rendered inside `MainLayout`:
 * - SEO `<Helmet>` metadata for search engines and Open Graph previews.
 * - Inline `<style>` block defining hero reveal, fade-up, hover transitions, and
 *   `prefers-reduced-motion` overrides.
 * - Hero banner with primary CTA linking to `/appointment`.
 * - Clinic introduction & 3-column value propositions.
 * - Founder profile card (hardcoded `founderDoctor`) + dynamically loaded
 *   additional doctors from `GET /api/doctors/public` (filtering out the founder
 *   by normalized name and ID to prevent duplicate display).
 * - 6-step appointment process overview mirroring `AppointmentWizard`.
 *
 * @returns {JSX.Element} Complete public homepage.
 */
function Home() {
  /* ---------------------------------------------------------------------- */
  /* STATE                                                                  */
  /* ---------------------------------------------------------------------- */

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  /* ---------------------------------------------------------------------- */
  /* API BASE URL                                                           */
  /* ---------------------------------------------------------------------- */

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080";

  /* ---------------------------------------------------------------------- */
  /* DOCTOR IMAGE HANDLER                                                   */
  /* ---------------------------------------------------------------------- */

  /**
   * Resolves a doctor photo URL to support both absolute Supabase Storage URLs
   * and legacy backend-relative `/uploads/...` paths, with a placeholder fallback.
   */
  const getDoctorImage = (imageUrl) => {
    if (!imageUrl) {
      return "https://placehold.co/600x700?text=Doctor";
    }

    if (imageUrl.startsWith("http")) {
      return imageUrl;
    }

    return `${API_BASE_URL}${imageUrl}`;
  };

  /* ---------------------------------------------------------------------- */
  /* FOUNDER DOCTOR                                                         */
  /* ---------------------------------------------------------------------- */

  /**
   * Static profile for the clinic founder, always rendered prominently on the
   * landing page regardless of whether the backend database includes a matching row.
   */
  const founderDoctor = {
    id: "karna-founder",

    fullName: "Dr. Sravanthi Niveditha Reddy",

    specialization:
      "General Medicine & Infectious Diseases",

    qualification:
      "MBBS, MD (General Medicine)",

    fellowship:
      "Fellowship in Infectious Diseases",

    experience:
      "Experienced healthcare professional",

    imageUrl: "/doctor.jpg",

    isFounder: true,

    available: true,

    bio:
      "Dr. Sravanthi Niveditha Reddy is a dedicated healthcare professional specializing in General Medicine and Infectious Diseases. With a patient-centered approach and strong clinical expertise, she is committed to delivering accurate diagnosis, compassionate treatment, and trusted medical guidance through Karna Clinic's online consultation platform.",
  };

  /* ---------------------------------------------------------------------- */
  /* LOAD PUBLIC DOCTORS                                                    */
  /* ---------------------------------------------------------------------- */

  // Loads public doctors once on mount; accepts either a raw array or `{ data: [...] }`
  // wrapper defensively and uses a `mounted` flag to avoid state updates after unmount.
  useEffect(() => {
    let mounted = true;

    const loadDoctors = async () => {
      try {
        setLoadingDoctors(true);

        const data = await getPublicDoctors();

        if (!mounted) return;

        const doctorList = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];

        const availableDoctors = doctorList.filter(
          (doctor) =>
            doctor &&
            doctor.available !== false
        );

        setDoctors(availableDoctors);
      } catch (error) {
        console.error(
          "Failed to load public doctors:",
          error?.response?.status || "request_error"
        );

        if (mounted) {
          setDoctors([]);
        }
      } finally {
        if (mounted) {
          setLoadingDoctors(false);
        }
      }
    };

    loadDoctors();

    return () => {
      mounted = false;
    };
  }, []);

  /* ---------------------------------------------------------------------- */
  /* ADDITIONAL DOCTORS                                                     */
  /* ---------------------------------------------------------------------- */

  // Excludes the founder from the secondary "additional doctors" list by normalized
  // name and ID so the founder is never displayed twice if also stored in the DB.
  const additionalDoctors = doctors.filter(
    (doctor) => {
      const doctorName =
        doctor?.fullName?.trim()?.toLowerCase();

      const founderName =
        founderDoctor.fullName
          .trim()
          .toLowerCase();

      return (
        doctorName !== founderName &&
        doctor.id !== founderDoctor.id
      );
    }
  );

  /* ---------------------------------------------------------------------- */
  /* APPOINTMENT STEPS                                                      */
  /* ---------------------------------------------------------------------- */

  const appointmentSteps = [
    {
      number: "01",
      title: "Patient Details",
      shortTitle: "Patient",
      description:
        "Enter your basic personal information such as name, age, phone number and email address.",
      icon: UserRound,
    },
    {
      number: "02",
      title: "Medical Information",
      shortTitle: "Medical",
      description:
        "Provide relevant health information and details that help the doctor understand your consultation needs.",
      icon: ClipboardList,
    },
    {
      number: "03",
      title: "Consent",
      shortTitle: "Consent",
      description:
        "Review the consultation terms and provide the required consent before continuing with your appointment.",
      icon: FileCheck,
    },
    {
      number: "04",
      title: "Select Slot",
      shortTitle: "Slot",
      description:
        "Choose your preferred appointment date and an available consultation time.",
      icon: CalendarDays,
    },
    {
      number: "05",
      title: "Review Appointment",
      shortTitle: "Review",
      description:
        "Review your patient details, medical information, selected doctor and appointment slot before payment.",
      icon: ClipboardCheck,
    },
    {
      number: "06",
      title: "Payment",
      shortTitle: "Payment",
      description:
        "Complete the consultation payment securely to confirm and finalize your appointment.",
      icon: CreditCard,
    },
  ];

  return (
    <MainLayout>
      {/* ================================================================== */}
      {/* SEO                                                                */}
      {/* ================================================================== */}

      <Helmet>
        <title>
          Karna Clinic | Online Doctor Consultation & Appointment Booking
        </title>

        <meta
          name="description"
          content="Karna Clinic provides professional online healthcare consultation with trusted doctors, convenient six-step appointment booking, and patient-focused medical support."
        />

        <meta
          name="keywords"
          content="Karna Clinic, online doctor consultation, doctor appointment, General Medicine, Infectious Diseases, healthcare, medical consultation, online healthcare, telemedicine"
        />

        <meta
          name="author"
          content="Karna Clinic"
        />

        <meta
          name="robots"
          content="index,follow"
        />

        <meta
          name="theme-color"
          content="#16a34a"
        />

        <link
          rel="canonical"
          href="https://karnaclinic.com/"
        />

        <meta
          property="og:title"
          content="Karna Clinic | Online Doctor Consultation"
        />

        <meta
          property="og:description"
          content="Connect with trusted healthcare professionals and book convenient online consultations with Karna Clinic."
        />

        <meta
          property="og:image"
          content="https://karnaclinic.com/karna_Clinic_H_Logo.jpeg"
        />

        <meta
          property="og:url"
          content="https://karnaclinic.com/"
        />

        <meta
          property="og:type"
          content="website"
        />

        <meta
          property="og:site_name"
          content="Karna Clinic"
        />

        <meta
          property="og:locale"
          content="en_IN"
        />
      </Helmet>

      {/* ================================================================== */}
      {/* ANIMATIONS                                                         */}
      {/* ================================================================== */}

      <style>{`
        @keyframes karnaHeroReveal {
          from {
            opacity: 0;
            transform: scale(1.025);
          }

          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes karnaFadeUp {
          from {
            opacity: 0;
            transform: translateY(25px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes karnaImageReveal {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes karnaContentReveal {
          from {
            opacity: 0;
            transform: translateX(30px);
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .karna-hero-reveal {
          animation: karnaHeroReveal 1s ease-out both;
        }

        .karna-fade-up {
          animation: karnaFadeUp 0.75s ease-out both;
        }

        .karna-founder-image {
          animation: karnaImageReveal 0.9s ease-out both;
        }

        .karna-founder-content {
          animation: karnaContentReveal 0.9s ease-out both;
        }

        .karna-doctor-card {
          transition:
            transform 0.35s ease,
            box-shadow 0.35s ease,
            border-color 0.35s ease;
        }

        .karna-doctor-card:hover {
          transform: translateY(-7px);
          border-color: hsl(var(--primary) / 0.35);
          box-shadow:
            0 25px 60px -25px
            hsl(var(--primary) / 0.25);
        }

        .karna-doctor-image {
          transition: transform 0.6s ease;
        }

        .karna-doctor-card:hover
        .karna-doctor-image {
          transform: scale(1.05);
        }

        .karna-founder-photo {
          transition: transform 0.6s ease;
        }

        .karna-founder-photo:hover {
          transform: scale(1.015);
        }

        .karna-step-card {
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease,
            border-color 0.3s ease;
        }

        .karna-step-card:hover {
          transform: translateY(-6px);
          border-color: hsl(var(--primary) / 0.35);
          box-shadow:
            0 20px 45px -20px
            hsl(var(--primary) / 0.22);
        }

        .karna-step-number {
          transition:
            transform 0.3s ease,
            background-color 0.3s ease;
        }

        .karna-step-card:hover
        .karna-step-number {
          transform: scale(1.08);
        }

        @media (
          prefers-reduced-motion: reduce
        ) {
          .karna-hero-reveal,
          .karna-fade-up,
          .karna-founder-image,
          .karna-founder-content {
            animation: none !important;
          }

          .karna-doctor-card,
          .karna-doctor-image,
          .karna-founder-photo,
          .karna-step-card,
          .karna-step-number {
            transition: none !important;
          }
        }
      `}</style>

      {/* ================================================================== */}
      {/* HERO                                                               */}
      {/* ================================================================== */}

      <section
        className="
          relative
          overflow-hidden
          bg-black
        "
      >
        <div
          className="
            relative
            mx-auto
            w-full
            max-w-[1500px]
            overflow-hidden
          "
        >
          <img
            src="/karna_Clinic_H_Logo.jpeg"
            alt="Karna Clinic - Your Health, Our Priority"
            className="
              karna-hero-reveal
              block
              h-auto
              w-full
              object-cover
            "
            loading="eager"
          />

          <div
            className="
              pointer-events-none
              absolute
              inset-0
              bg-gradient-to-t
              from-black/40
              via-transparent
              to-black/10
            "
          />

          <div
            className="
              absolute
              bottom-5
              left-1/2
              -translate-x-1/2
              sm:bottom-8
            "
          >
            <Button
              asChild
              size="lg"
              className="
                group
                h-11
                rounded-full
                bg-white
                px-6
                font-semibold
                text-black
                shadow-2xl
                transition-all
                duration-300
                hover:-translate-y-1
                hover:bg-white
                hover:text-black
                sm:h-12
                sm:px-8
              "
            >
              <Link to="/appointment">
                Book Appointment

                <ArrowRight
                  className="
                    ml-2
                    h-4
                    w-4
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* INTRODUCTION                                                       */}
      {/* ================================================================== */}

      <section
        className="
          relative
          overflow-hidden
          bg-background
          py-20
          sm:py-24
          lg:py-28
        "
      >
        <div
          className="
            absolute
            right-[-180px]
            top-10
            h-[400px]
            w-[400px]
            rounded-full
            bg-primary/5
            blur-[100px]
          "
        />

        <div
          className="
            relative
            mx-auto
            max-w-6xl
            px-5
            sm:px-8
          "
        >
          <div className="text-center">
            <div
              className="
                karna-fade-up
                flex
                items-center
                justify-center
                gap-3
              "
            >
              <span
                className="
                  h-[2px]
                  w-[65px]
                  bg-primary
                "
              />

              <span
                className="
                  text-sm
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                  text-primary
                "
              >
                Professional Online Consultation Platform
              </span>

              <span
                className="
                  h-[2px]
                  w-[65px]
                  bg-primary
                "
              />
            </div>

            <h1
              className="
                karna-fade-up
                mt-6
                text-4xl
                font-extrabold
                tracking-tight
                sm:text-5xl
                lg:text-6xl
              "
            >
              Your Health,
              <br />

              <span className="text-primary">
                Our Priority
              </span>
            </h1>

            <p
              className="
                karna-fade-up
                mx-auto
                mt-7
                max-w-3xl
                text-base
                leading-8
                text-muted-foreground
                sm:text-lg
              "
            >
              Karna Clinic provides professional online
              healthcare consultation with a seamless
              appointment booking experience. Connect with
              trusted medical professionals, receive expert
              guidance, and manage your healthcare journey
              from the comfort of your home.
            </p>
          </div>

          {/* FEATURES */}

          <div
            className="
              mt-12
              grid
              gap-5
              sm:grid-cols-3
            "
          >
            <div
              className="
                karna-fade-up
                rounded-2xl
                border
                bg-card
                p-6
                text-center
                shadow-sm
                transition-all
                duration-300
                hover:-translate-y-1
                hover:shadow-lg
              "
            >
              <div
                className="
                  mx-auto
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  bg-primary/10
                  text-primary
                "
              >
                <Video className="h-6 w-6" />
              </div>

              <h3 className="mt-5 font-bold">
                Online Consultation
              </h3>

              <p
                className="
                  mt-2
                  text-sm
                  leading-6
                  text-muted-foreground
                "
              >
                Professional healthcare guidance from
                the comfort of your home.
              </p>
            </div>

            <div
              className="
                karna-fade-up
                rounded-2xl
                border
                bg-card
                p-6
                text-center
                shadow-sm
                transition-all
                duration-300
                hover:-translate-y-1
                hover:shadow-lg
              "
              style={{
                animationDelay: "120ms",
              }}
            >
              <div
                className="
                  mx-auto
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  bg-primary/10
                  text-primary
                "
              >
                <CalendarCheck className="h-6 w-6" />
              </div>

              <h3 className="mt-5 font-bold">
                Easy Appointment Booking
              </h3>

              <p
                className="
                  mt-2
                  text-sm
                  leading-6
                  text-muted-foreground
                "
              >
                Choose your doctor, date and available
                consultation slot.
              </p>
            </div>

            <div
              className="
                karna-fade-up
                rounded-2xl
                border
                bg-card
                p-6
                text-center
                shadow-sm
                transition-all
                duration-300
                hover:-translate-y-1
                hover:shadow-lg
              "
              style={{
                animationDelay: "240ms",
              }}
            >
              <div
                className="
                  mx-auto
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  bg-primary/10
                  text-primary
                "
              >
                <ShieldCheck className="h-6 w-6" />
              </div>

              <h3 className="mt-5 font-bold">
                Patient-Focused Support
              </h3>

              <p
                className="
                  mt-2
                  text-sm
                  leading-6
                  text-muted-foreground
                "
              >
                A simple, convenient and patient-focused
                healthcare experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* FOUNDER SECTION                                                    */}
      {/* ================================================================== */}

      <section
        className="
          relative
          overflow-hidden
          border-y
          border-border/70
          bg-muted/20
          py-20
          sm:py-24
          lg:py-28
        "
      >
        <div
          className="
            absolute
            left-[-200px]
            top-1/2
            h-[500px]
            w-[500px]
            -translate-y-1/2
            rounded-full
            bg-primary/5
            blur-[120px]
          "
        />

        <div
          className="
            relative
            mx-auto
            max-w-6xl
            px-5
            sm:px-8
          "
        >
          <div className="mb-14 text-center">
            <p
              className="
                karna-fade-up
                text-sm
                font-semibold
                uppercase
                tracking-[0.2em]
                text-primary
              "
            >
              The Heart Behind Karna Clinic
            </p>

            <h2
              className="
                karna-fade-up
                mt-4
                text-3xl
                font-bold
                tracking-tight
                sm:text-4xl
                lg:text-5xl
              "
            >
              Meet Our Founder
            </h2>

            <p
              className="
                karna-fade-up
                mx-auto
                mt-5
                max-w-2xl
                text-muted-foreground
                sm:text-lg
              "
            >
              Compassionate care, clinical expertise and
              a vision to make quality healthcare more
              accessible.
            </p>
          </div>

          <div
            className="
              grid
              overflow-hidden
              rounded-[2rem]
              border
              border-border
              bg-card
              shadow-xl
              lg:grid-cols-[0.85fr_1.15fr]
            "
          >
            {/* FOUNDER IMAGE */}

            <div
              className="
                karna-founder-image
                relative
                min-h-[420px]
                overflow-hidden
                bg-muted
                sm:min-h-[520px]
              "
            >
              <img
                src={founderDoctor.imageUrl}
                alt={founderDoctor.fullName}
                className="
                  karna-founder-photo
                  absolute
                  inset-0
                  h-full
                  w-full
                  object-cover
                "
                loading="lazy"
              />

              <div
                className="
                  absolute
                  inset-0
                  bg-gradient-to-t
                  from-black/70
                  via-black/10
                  to-transparent
                "
              />

              <div
                className="
                  absolute
                  bottom-6
                  left-6
                  right-6
                "
              >
                <div
                  className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-full
                    bg-white/90
                    px-4
                    py-2
                    text-sm
                    font-semibold
                    text-black
                    shadow-lg
                    backdrop-blur-md
                  "
                >
                  <Award className="h-4 w-4 text-primary" />

                  Founder & Chief Consultant
                </div>
              </div>
            </div>

            {/* FOUNDER DETAILS */}

            <div
              className="
                karna-founder-content
                flex
                flex-col
                justify-center
                p-7
                sm:p-10
                lg:p-14
              "
            >
              <div
                className="
                  inline-flex
                  w-fit
                  items-center
                  gap-2
                  rounded-full
                  bg-primary/10
                  px-4
                  py-2
                  text-sm
                  font-semibold
                  text-primary
                "
              >
                <HeartPulse className="h-4 w-4" />

                Founder of Karna Clinic
              </div>

              <h3
                className="
                  mt-6
                  text-3xl
                  font-bold
                  leading-tight
                  sm:text-4xl
                "
              >
                {founderDoctor.fullName}
              </h3>

              <p
                className="
                  mt-3
                  text-lg
                  font-semibold
                  text-primary
                "
              >
                {founderDoctor.specialization}
              </p>

              <div
                className="
                  mt-7
                  grid
                  gap-3
                  sm:grid-cols-2
                "
              >
                <div
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    border
                    bg-background
                    p-4
                  "
                >
                  <GraduationCap
                    className="
                      h-5
                      w-5
                      shrink-0
                      text-primary
                    "
                  />

                  <div>
                    <p className="text-sm font-semibold">
                      Qualification
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        text-muted-foreground
                      "
                    >
                      {founderDoctor.qualification}
                    </p>
                  </div>
                </div>

                <div
                  className="
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    border
                    bg-background
                    p-4
                  "
                >
                  <Award
                    className="
                      h-5
                      w-5
                      shrink-0
                      text-primary
                    "
                  />

                  <div>
                    <p className="text-sm font-semibold">
                      Fellowship
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        text-muted-foreground
                      "
                    >
                      {founderDoctor.fellowship}
                    </p>
                  </div>
                </div>
              </div>

              <p
                className="
                  mt-8
                  text-base
                  leading-8
                  text-muted-foreground
                "
              >
                {founderDoctor.bio}
              </p>

              <p
                className="
                  mt-5
                  text-base
                  leading-8
                  text-muted-foreground
                "
              >
                Through Karna Clinic, she aims to make
                healthcare more accessible by helping
                patients connect with professional medical
                support from the comfort of their homes
                through secure and convenient online
                consultations.
              </p>

              <div
                className="
                  mt-8
                  flex
                  flex-col
                  gap-3
                  sm:flex-row
                "
              >
                <Button
                  asChild
                  size="lg"
                  className="
                    group
                    h-12
                    rounded-xl
                    px-6
                    font-semibold
                  "
                >
                  <Link to="/appointment">
                    Consult with Dr. Sravanthi

                    <ArrowRight
                      className="
                        ml-2
                        h-4
                        w-4
                        transition-transform
                        duration-300
                        group-hover:translate-x-1
                      "
                    />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="
                    h-12
                    rounded-xl
                    px-6
                  "
                >
                  <Link to="/about">
                    Learn More About Her
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* ADDITIONAL DOCTORS                                                 */}
      {/* ================================================================== */}

      <section
        className="
          relative
          overflow-hidden
          bg-background
          py-20
          sm:py-24
          lg:py-28
        "
      >
        <div
          className="
            absolute
            right-[-180px]
            top-10
            h-[450px]
            w-[450px]
            rounded-full
            bg-primary/5
            blur-[120px]
          "
        />

        <div
          className="
            relative
            mx-auto
            max-w-6xl
            px-5
            sm:px-8
          "
        >
          <div className="text-center">
            <p
              className="
                text-sm
                font-semibold
                uppercase
                tracking-[0.2em]
                text-primary
              "
            >
              Our Healthcare Team
            </p>

            <h2
              className="
                mt-4
                text-3xl
                font-bold
                tracking-tight
                sm:text-4xl
                lg:text-5xl
              "
            >
              Our Consulting Doctors
            </h2>

            <p
              className="
                mx-auto
                mt-5
                max-w-2xl
                text-muted-foreground
                sm:text-lg
              "
            >
              Additional healthcare specialists available
              through Karna Clinic.
            </p>
          </div>

          {loadingDoctors ? (
            <div
              className="
                mt-14
                grid
                gap-7
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="
                    overflow-hidden
                    rounded-3xl
                    border
                    bg-card
                  "
                >
                  <div
                    className="
                      h-64
                      animate-pulse
                      bg-muted
                    "
                  />

                  <div className="space-y-4 p-6">
                    <div
                      className="
                        h-6
                        w-2/3
                        animate-pulse
                        rounded
                        bg-muted
                      "
                    />

                    <div
                      className="
                        h-4
                        w-1/2
                        animate-pulse
                        rounded
                        bg-muted
                      "
                    />

                    <div
                      className="
                        h-4
                        w-full
                        animate-pulse
                        rounded
                        bg-muted
                      "
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : additionalDoctors.length === 0 ? (
            <div
              className="
                mx-auto
                mt-12
                max-w-2xl
                rounded-2xl
                border
                border-dashed
                border-primary/30
                bg-primary/5
                p-8
                text-center
              "
            >
              <div
                className="
                  mx-auto
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-full
                  bg-primary/10
                  text-primary
                "
              >
                <Stethoscope className="h-6 w-6" />
              </div>

              <h3
                className="
                  mt-5
                  text-xl
                  font-bold
                "
              >
                Your Primary Doctor
              </h3>

              <p
                className="
                  mt-2
                  text-muted-foreground
                "
              >
                Dr. Sravanthi Niveditha Reddy is currently
                available for consultation at Karna Clinic.
              </p>

              <Button
                asChild
                className="
                  mt-6
                  rounded-xl
                "
              >
                <Link to="/appointment">
                  Book Consultation
                </Link>
              </Button>
            </div>
          ) : (
            <div
              className="
                mt-14
                grid
                gap-7
                sm:grid-cols-2
                lg:grid-cols-3
              "
            >
              {additionalDoctors.map(
                (doctor, index) => (
                  <article
                    key={doctor.id}
                    className="
                      karna-doctor-card
                      karna-fade-up
                      overflow-hidden
                      rounded-3xl
                      border
                      border-border
                      bg-card
                      shadow-sm
                    "
                    style={{
                      animationDelay:
                        `${index * 120}ms`,
                    }}
                  >
                    <div
                      className="
                        relative
                        h-64
                        overflow-hidden
                        bg-muted
                      "
                    >
                      <img
                        src={getDoctorImage(
                          doctor.imageUrl
                        )}
                        alt={
                          doctor.fullName ||
                          "Karna Clinic Doctor"
                        }
                        className="
                          karna-doctor-image
                          h-full
                          w-full
                          object-cover
                        "
                        loading="lazy"
                      />

                      <div
                        className="
                          absolute
                          bottom-4
                          left-4
                          inline-flex
                          items-center
                          gap-2
                          rounded-full
                          bg-black/70
                          px-3
                          py-1.5
                          text-xs
                          font-medium
                          text-white
                          backdrop-blur-md
                        "
                      >
                        <span
                          className="
                            h-2
                            w-2
                            rounded-full
                            bg-green-400
                          "
                        />

                        Available for Consultation
                      </div>
                    </div>

                    <div className="p-6">
                      <h3
                        className="
                          text-xl
                          font-bold
                        "
                      >
                        {doctor.fullName}
                      </h3>

                      <p
                        className="
                          mt-1
                          font-semibold
                          text-primary
                        "
                      >
                        {doctor.specialization ||
                          "Medical Consultation"}
                      </p>

                      {doctor.qualification && (
                        <div
                          className="
                            mt-4
                            flex
                            items-start
                            gap-2
                            text-sm
                            text-muted-foreground
                          "
                        >
                          <GraduationCap
                            className="
                              mt-0.5
                              h-4
                              w-4
                              shrink-0
                              text-primary
                            "
                          />

                          <span>
                            {doctor.qualification}
                          </span>
                        </div>
                      )}

                      {doctor.experience && (
                        <div
                          className="
                            mt-3
                            flex
                            items-center
                            gap-2
                            text-sm
                            text-muted-foreground
                          "
                        >
                          <Clock3
                            className="
                              h-4
                              w-4
                              shrink-0
                              text-primary
                            "
                          />

                          {doctor.experience}
                        </div>
                      )}

                      {doctor.bio && (
                        <p
                          className="
                            mt-4
                            line-clamp-3
                            text-sm
                            leading-6
                            text-muted-foreground
                          "
                        >
                          {doctor.bio}
                        </p>
                      )}

                      <Button
                        asChild
                        className="
                          group
                          mt-6
                          h-11
                          w-full
                          rounded-xl
                          font-semibold
                        "
                      >
                        <Link to="/appointment">
                          Book Appointment

                          <ArrowRight
                            className="
                              ml-2
                              h-4
                              w-4
                              transition-transform
                              duration-300
                              group-hover:translate-x-1
                            "
                          />
                        </Link>
                      </Button>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </div>
      </section>

      {/* ================================================================== */}
      {/* SIX-STEP APPOINTMENT PROCESS                                       */}
      {/* ================================================================== */}

      <section
        className="
          relative
          overflow-hidden
          border-y
          border-border/70
          bg-muted/20
          py-20
          sm:py-24
          lg:py-28
        "
      >
        <div
          className="
            absolute
            left-[-200px]
            top-1/2
            h-[450px]
            w-[450px]
            -translate-y-1/2
            rounded-full
            bg-primary/5
            blur-[120px]
          "
        />

        <div
          className="
            absolute
            right-[-200px]
            bottom-0
            h-[400px]
            w-[400px]
            rounded-full
            bg-primary/5
            blur-[120px]
          "
        />

        <div
          className="
            relative
            mx-auto
            max-w-6xl
            px-5
            sm:px-8
          "
        >
          {/* HEADER */}

          <div className="mx-auto max-w-3xl text-center">
            <div
              className="
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-primary/20
                bg-primary/5
                px-4
                py-2
                text-sm
                font-semibold
                text-primary
              "
            >
              <CalendarCheck className="h-4 w-4" />

              Simple Appointment Process
            </div>

            <h2
              className="
                mt-5
                text-3xl
                font-bold
                tracking-tight
                sm:text-4xl
                lg:text-5xl
              "
            >
              How Your Appointment Works
            </h2>

            <p
              className="
                mt-5
                text-base
                leading-8
                text-muted-foreground
                sm:text-lg
              "
            >
              Booking your consultation at Karna Clinic
              is simple. Follow these six steps to complete
              your appointment.
            </p>
          </div>

          {/* SIX STEPS */}

          <div
            className="
              mt-14
              grid
              gap-5
              sm:grid-cols-2
              lg:grid-cols-3
            "
          >
            {appointmentSteps.map(
              (step, index) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.number}
                    className="
                      karna-step-card
                      relative
                      rounded-3xl
                      border
                      border-border
                      bg-card
                      p-6
                      shadow-sm
                    "
                  >
                    {/* STEP NUMBER */}

                    <div className="flex items-start justify-between">
                      <div
                        className="
                          karna-step-number
                          flex
                          h-14
                          w-14
                          items-center
                          justify-center
                          rounded-2xl
                          bg-primary
                          text-lg
                          font-bold
                          text-primary-foreground
                          shadow-md
                          shadow-primary/20
                        "
                      >
                        {step.number}
                      </div>

                      <div
                        className="
                          flex
                          h-11
                          w-11
                          items-center
                          justify-center
                          rounded-xl
                          bg-primary/10
                          text-primary
                        "
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    {/* TITLE */}

                    <p
                      className="
                        mt-6
                        text-xs
                        font-semibold
                        uppercase
                        tracking-[0.15em]
                        text-primary
                      "
                    >
                      Step {index + 1} ·{" "}
                      {step.shortTitle}
                    </p>

                    <h3
                      className="
                        mt-2
                        text-xl
                        font-bold
                      "
                    >
                      {step.title}
                    </h3>

                    {/* DESCRIPTION */}

                    <p
                      className="
                        mt-3
                        text-sm
                        leading-7
                        text-muted-foreground
                      "
                    >
                      {step.description}
                    </p>
                  </div>
                );
              }
            )}
          </div>

          {/* BOOK CTA */}

          <div className="mt-12 text-center">
            <Button
              asChild
              size="lg"
              className="
                group
                h-12
                rounded-xl
                px-7
                font-semibold
                shadow-lg
                shadow-primary/20
              "
            >
              <Link to="/appointment">
                Start Your Appointment

                <ArrowRight
                  className="
                    ml-2
                    h-5
                    w-5
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* FINAL CTA                                                          */}
      {/* ================================================================== */}

      <section
        className="
          relative
          overflow-hidden
          bg-background
          py-20
          sm:py-24
          lg:py-28
        "
      >
        <div
          className="
            absolute
            left-1/2
            top-1/2
            h-[400px]
            w-[600px]
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            bg-primary/5
            blur-[120px]
          "
        />

        <div
          className="
            relative
            mx-auto
            max-w-3xl
            px-5
            text-center
            sm:px-8
          "
        >
          <div
            className="
              mx-auto
              flex
              h-16
              w-16
              items-center
              justify-center
              rounded-2xl
              bg-primary/10
              text-primary
            "
          >
            <HeartPulse className="h-8 w-8" />
          </div>

          <h2
            className="
              mt-6
              text-3xl
              font-bold
              tracking-tight
              sm:text-4xl
              lg:text-5xl
            "
          >
            Ready to Take Care
            <br />

            <span className="text-primary">
              of Your Health?
            </span>
          </h2>

          <p
            className="
              mx-auto
              mt-5
              max-w-2xl
              text-base
              leading-8
              text-muted-foreground
              sm:text-lg
            "
          >
            Connect with Karna Clinic and take the next
            step towards convenient, professional
            healthcare.
          </p>

          <Button
            asChild
            size="lg"
            className="
              group
              mt-8
              h-14
              rounded-xl
              px-8
              text-base
              font-semibold
              shadow-lg
              shadow-primary/20
              transition-all
              duration-300
              hover:-translate-y-1
            "
          >
            <Link to="/appointment">
              Book Your Appointment

              <ArrowRight
                className="
                  ml-2
                  h-5
                  w-5
                  transition-transform
                  duration-300
                  group-hover:translate-x-1
                "
              />
            </Link>
          </Button>
        </div>
      </section>
    </MainLayout>
  );
}

export default Home;