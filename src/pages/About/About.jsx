import MainLayout from "@/layouts/MainLayout";
import { useEffect, useState } from "react";
import { getPublicDoctors } from "@/services/doctorService";
import DoctorCard from "@/pages/About/DoctorCard";
import DoctorMiniCard from "@/pages/About/DoctorMiniCard";
import DoctorModal from "@/pages/About/DoctorModal";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import { Helmet } from "react-helmet-async";

import "swiper/css";
import "swiper/css/navigation";

/**
 * Public "About Karna Clinic" page (`/about`).
 *
 * Displays the hardcoded founder/chief consultant profile alongside additional
 * doctors fetched from `GET /api/doctors/public`:
 * - Renders stacked full-width `DoctorCard` items when `doctors.length <= 3`.
 * - Switches to a responsive `Swiper` carousel of `DoctorMiniCard` items when
 *   more than 3 doctors are returned, opening `DoctorModal` on "More About".
 * - Locks `document.body.style.overflow` while `DoctorModal` is open (cleaned up on unmount).
 * - `getDoctorImage` supports both absolute Supabase Storage URLs (`http*`) and
 *   legacy backend-relative `/uploads/...` paths.
 *
 * Note: `selectedDoctor` already receives a processed `imageUrl` when set, so
 * passing it through `getDoctorImage` again on modal render is idempotent for `http*` URLs.
 *
 * @returns {JSX.Element} Clinic overview and consulting team page.
 */
function About() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080";

const getDoctorImage = (imageUrl) => {
  if (!imageUrl) {
    return "https://placehold.co/300x300?text=Doctor";
  }

  // Supabase Image
  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  // Old Spring Boot image
  return `${API_BASE_URL}${imageUrl}`;
};

  const loadDoctors = async () => {
    try {
      const data = await getPublicDoctors();
      setDoctors(data);
    } catch (error) {
      console.error("Failed to load doctors:", error?.response?.status || "request_error");
    }
  };

  useEffect(() => {
    if (selectedDoctor) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [selectedDoctor]);

  useEffect(() => {
    const fetchDoctors = async () => {
      await loadDoctors();
    };
    fetchDoctors();
  }, []);

  return (
    <MainLayout>
      <Helmet>
        <title>
          About Karna Clinic | Trusted Online Healthcare & Medical Consultation
        </title>

        <meta
          name="description"
          content="Learn about Karna Clinic, our experienced healthcare professionals, online consultation services, patient-centered approach, and commitment to providing accessible, secure, and quality medical care."
        />

        <meta
          name="keywords"
          content="About Karna Clinic, Karna Clinic Doctors, Online Healthcare, Medical Consultation, Healthcare Professionals, Online Clinic, Doctor Consultation, Patient Care"
        />

        <meta name="author" content="Karna Clinic" />

        <meta name="robots" content="index,follow" />

        <meta name="theme-color" content="#16a34a" />

        <link rel="canonical" href="https://karnaclinic.com/about" />

        {/* Open Graph */}
        <meta
          property="og:title"
          content="About Karna Clinic | Trusted Online Healthcare"
        />

        <meta
          property="og:description"
          content="Meet our healthcare professionals and learn how Karna Clinic provides secure, convenient, and patient-focused online medical consultations."
        />

        <meta property="og:image" content="https://karnaclinic.com/logo.png" />

        <meta property="og:url" content="https://karnaclinic.com/about" />

        <meta property="og:type" content="website" />

        <meta property="og:site_name" content="Karna Clinic" />

        <meta property="og:locale" content="en_IN" />
      </Helmet>
      <section className="min-h-screen bg-background py-20 px-6">
        <div className="max-w-6xl mx-auto">
          {/* HEADING */}
          <div className="text-center mb-16">
            <p className="text-primary font-semibold uppercase tracking-widest mb-3">
              About Karna Clinic
            </p>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Meet Our Doctor
            </h1>

            <p className="mt-5 text-muted-foreground max-w-3xl mx-auto text-lg leading-8">
              Karna Clinic is dedicated to providing trusted online healthcare
              consultation with compassionate patient care and professional
              medical guidance.
            </p>
          </div>

          {/* FOUNDER / ADMIN DOCTOR */}
          <div
            className="
            grid
            grid-cols-1
            lg:grid-cols-2
            gap-14
            items-center
            bg-card
            border
            rounded-3xl
            p-8
            md:p-12
            shadow-lg
            "
          >
            {/* IMAGE */}
            <div className="flex justify-center">
              <div className="relative">
                <div
                  className="
                  absolute
                  inset-0
                  rounded-3xl
                  bg-primary/10
                  blur-2xl
                  "
                />

                <img
                  src="/doctor.jpg"
                  alt="Dr. Sravanthi Niveditha Reddy"
                  className="
                  relative
                  w-full
                  max-w-md
                  rounded-3xl
                  shadow-2xl
                  object-cover
                  border
                  border-primary/10
                  "
                />
              </div>
            </div>

            {/* DETAILS */}
            <div>
              <div
                className="
                inline-flex
                items-center
                rounded-full
                bg-primary/10
                text-primary
                px-4
                py-2
                text-sm
                font-semibold
                mb-6
                "
              >
                Founder & Chief Consultant
              </div>

              <h2 className="text-4xl font-bold leading-tight">
                Dr. Sravanthi Niveditha Reddy
              </h2>

              <div className="mt-6 space-y-3">
                <p className="text-lg font-medium">
                  MBBS, MD (General Medicine)
                </p>

                <p className="text-lg font-medium">
                  Fellowship in Infectious Diseases
                </p>
              </div>

              <p className="mt-8 text-muted-foreground leading-8 text-lg">
                Dr. Sravanthi Niveditha Reddy is a dedicated healthcare
                professional specializing in General Medicine and Infectious
                Diseases. With a patient-centered approach and strong clinical
                expertise, she is committed to delivering accurate diagnosis,
                compassionate treatment, and trusted medical guidance through
                Karna Clinic's online consultation platform.
              </p>

              <p className="mt-5 text-muted-foreground leading-8 text-lg">
                Karna Clinic aims to make healthcare more accessible by helping
                patients connect with professional medical support from the
                comfort of their homes through secure and convenient online
                consultations.
              </p>

              {/* QUALIFICATIONS */}
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border p-5 text-center bg-background">
                  <h3 className="text-2xl font-bold text-primary">MBBS</h3>

                  <p className="text-sm text-muted-foreground mt-2">
                    Medical Degree
                  </p>
                </div>

                <div className="rounded-2xl border p-5 text-center bg-background">
                  <h3 className="text-2xl font-bold text-primary">MD</h3>

                  <p className="text-sm text-muted-foreground mt-2">
                    General Medicine
                  </p>
                </div>

                <div className="rounded-2xl border p-5 text-center bg-background">
                  <h3 className="text-2xl font-bold text-primary">ID</h3>

                  <p className="text-sm text-muted-foreground mt-2">
                    Infectious Diseases
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CONSULTING DOCTORS */}
          {doctors.length > 0 && (
            <div className="mt-24">
              <div className="text-center mb-16">
                <p className="text-primary font-semibold uppercase tracking-widest mb-3">
                  Specialist Team
                </p>

                <h2 className="text-4xl md:text-5xl font-bold">
                  Our Consulting Doctors
                </h2>

                <p className="mt-5 text-muted-foreground max-w-3xl mx-auto text-lg">
                  Additional healthcare specialists available through Karna
                  Clinic.
                </p>
              </div>

              {doctors.length <= 3 ? (
                <div className="space-y-12">
                  {doctors.map((doctor) => (
                    <DoctorCard key={doctor.id}
                      doctor={{
                        ...doctor,
                        imageUrl: getDoctorImage(doctor.imageUrl),
                      }} />
                  ))}
                </div>
              ) : (
                <Swiper
                  slidesPerView={3}
                  spaceBetween={30}
                  navigation
                  autoplay={{
                    delay: 4000,
                    disableOnInteraction: false,
                  }}
                  modules={[Navigation, Autoplay]}
                  breakpoints={{
                    320: {
                      slidesPerView: 1,
                    },
                    768: {
                      slidesPerView: 2,
                    },
                    1024: {
                      slidesPerView: 3,
                    },
                  }}
                >
                  {doctors.map((doctor) => (
                    <SwiperSlide key={doctor.id}>
                      <DoctorMiniCard
                        doctor={{
                          ...doctor,
                          imageUrl:getDoctorImage(doctor.imageUrl),
                        }}
                        onMoreAbout={() => setSelectedDoctor({
                          ...doctor,
                          imageUrl:getDoctorImage(doctor.imageUrl),
                        })}
                      />
                    </SwiperSlide>
                  ))}
                </Swiper>
              )}
            </div>
          )}
        </div>
        <DoctorModal
          doctor={selectedDoctor && {
            ...selectedDoctor,
            imageUrl:getDoctorImage(selectedDoctor.imageUrl),
          }}
          onClose={() => setSelectedDoctor(null)}
        />
      </section>
    </MainLayout>
  );
}

export default About;
