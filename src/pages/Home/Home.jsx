import MainLayout from "@/layouts/MainLayout";

import { Button } from "@/components/ui/button";

import { Link } from "react-router-dom";

import { Helmet } from "react-helmet-async";

function Home() {
  return (
    <MainLayout>
      <Helmet>
        <title>
          Karna Clinic | Online Doctor Consultation & Appointment Booking
        </title>

        <meta
          name="description"
          content="Book online doctor consultations, schedule appointments, and receive quality healthcare services with Karna Clinic."
        />

        <meta
          name="keywords"
          content="Karna Clinic, karna clinic, karnaclinic, online doctor consultation, doctor appointment, medical clinic, healthcare, telemedicine"
        />

        <meta name="author" content="Karna Clinic" />

        <meta name="robots" content="index,follow" />

        <meta name="theme-color" content="#16a34a" />

        <link rel="canonical" href="https://karnaclinic.com/" />

        <meta
          property="og:title"
          content="Karna Clinic | Online Doctor Consultation"
        />

        <meta
          property="og:description"
          content="Book appointments online with experienced doctors at Karna Clinic."
        />

        <meta property="og:image" content="https://karnaclinic.com/logo.png" />

        <meta property="og:url" content="https://karnaclinic.com/" />

        <meta property="og:type" content="website" />

        <meta property="og:site_name" content="Karna Clinic" />

        <meta property="og:locale" content="en_IN" />
      </Helmet>
      <section
        className="
        relative
        overflow-hidden
        min-h-screen
        flex
        items-center
        justify-center
        py-24
        "
      >
        {/* BACKGROUND */}
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-background via-background to-primary/5" />

        {/* GLOW EFFECTS */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div
            className="
            absolute
            top-10
            left-1/2
            -translate-x-1/2
            h-[450px]
            w-[450px]
            rounded-full
            bg-primary/10
            blur-3xl
            "
          />

          <div
            className="
            absolute
            bottom-0
            right-0
            h-[300px]
            w-[300px]
            rounded-full
            bg-blue-500/10
            blur-3xl
            "
          />
        </div>

        <div
          className="
          max-w-7xl
          mx-auto
          px-6
          lg:px-10
          grid
          lg:grid-cols-2
          gap-16
          items-center
          "
        >
          {/* LEFT CONTENT */}
          <div
            className="
            text-center
            lg:text-left
            "
          >
            {/* BADGE */}
            <div
              className="
              inline-flex
              items-center
              rounded-full
              border
              border-primary/20
              bg-background/70
              backdrop-blur-md
              px-5
              py-2
              text-sm
              font-medium
              text-primary
              mb-8
              shadow-sm
              "
            >
              Professional Online Consultation Platform
            </div>

            {/* HEADING */}
            <h1
              className="
              text-5xl
              md:text-6xl
              lg:text-7xl
              font-extrabold
              tracking-tight
              leading-tight
              "
            >
              Your Health,
              <br />
              <span className="text-primary">Our Priority</span>
            </h1>

            {/* DESCRIPTION */}
            <p
              className="
              mt-8
              text-lg
              md:text-xl
              text-muted-foreground
              leading-8
              max-w-2xl
              "
            >
              Karna Clinic provides professional online healthcare consultation
              with a seamless appointment booking experience. Connect with
              trusted medical professional, receive expert guidance, and manage
              your healthcare journey from the comfort of your home.
            </p>

            {/* FEATURES */}
            <div
              className="
              mt-8
              flex
              flex-wrap
              gap-4
              justify-center
              lg:justify-start
              "
            >
              <div
                className="
                px-4
                py-2
                rounded-full
                bg-primary/10
                text-primary
                text-sm
                font-medium
                "
              >
                ✓ Online Consultation
              </div>

              <div
                className="
                px-4
                py-2
                rounded-full
                bg-primary/10
                text-primary
                text-sm
                font-medium
                "
              >
                ✓ Easy Appointment Booking
              </div>

              <div
                className="
                px-4
                py-2
                rounded-full
                bg-primary/10
                text-primary
                text-sm
                font-medium
                "
              >
                ✓ Secure Healthcare Support
              </div>
            </div>

            {/* BUTTONS */}
            <div
              className="
              mt-12
              flex
              flex-col
              sm:flex-row
              gap-5
              justify-center
              lg:justify-start
              "
            >
              <Button
                asChild
                size="lg"
                className="
                h-14
                px-8
                text-base
                rounded-xl
                font-semibold
                shadow-lg
                hover:scale-105
                transition-all
                duration-300
                "
              >
                <Link to="/appointment">Book Appointment</Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="
                h-14
                px-8
                text-base
                rounded-xl
                font-semibold
                border-2
                hover:scale-105
                transition-all
                duration-300
                "
              >
                <Link to="/about">Learn More</Link>
              </Button>
            </div>
          </div>

          {/* RIGHT IMAGE */}
          <div
            className="
            flex
            justify-center
            "
          >
            <div
              className="
              relative
              "
            >
              {/* GLOW */}
              <div
                className="
                absolute
                inset-0
                rounded-[40px]
                bg-primary/20
                blur-3xl
                "
              />

              {/* IMAGE */}
              <img
                src="/logo.png"
                alt="Karna Clinic"
                className="
                w-full
                max-w-[500px]
                h-auto
                object-contain
                rounded-3xl
                shadow-xl
                "
                loading="eager"
              />
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export default Home;
