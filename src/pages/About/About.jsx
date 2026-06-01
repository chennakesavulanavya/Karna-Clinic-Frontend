import MainLayout from "@/layouts/MainLayout";

function About() {
  return (
    <MainLayout>
      <section
        className="
        min-h-screen
        bg-background
        py-20
        px-6
        "
      >
        <div
          className="
          max-w-6xl
          mx-auto
          "
        >
          {/* HEADING */}
          <div className="text-center mb-16">
            <p
              className="
              text-primary
              font-semibold
              uppercase
              tracking-widest
              mb-3
              "
            >
              About Karna Clinic
            </p>

            <h1
              className="
              text-4xl
              md:text-5xl
              font-bold
              tracking-tight
              "
            >
              Meet Our Doctor
            </h1>

            <p
              className="
              mt-5
              text-muted-foreground
              max-w-3xl
              mx-auto
              text-lg
              leading-8
              "
            >
              Karna Clinic is dedicated to providing trusted online healthcare
              consultation with compassionate patient care and professional
              medical guidance.
            </p>
          </div>

          {/* ABOUT CARD */}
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
            {/* DOCTOR IMAGE */}
            <div className="flex justify-center">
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

            {/* DOCTOR DETAILS */}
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
                Professional Healthcare Specialist
              </div>

              <h2
                className="
                text-4xl
                font-bold
                leading-tight
                "
              >
                Dr. Sravanthi Niveditha Reddy
              </h2>

              <div
                className="
                mt-6
                space-y-3
                "
              >
                <p
                  className="
                  text-lg
                  font-medium
                  "
                >
                  MBBS, MD (General Medicine)
                </p>

                <p
                  className="
                  text-lg
                  font-medium
                  "
                >
                  Fellowship in Infectious Diseases
                </p>
              </div>

              <p
                className="
                mt-8
                text-muted-foreground
                leading-8
                text-lg
                "
              >
                Dr. Sravanthi Niveditha Reddy is a dedicated healthcare
                professional specializing in General Medicine and Infectious
                Diseases. With a patient-centered approach and strong clinical
                expertise, she is committed to delivering accurate diagnosis,
                compassionate treatment, and trusted medical guidance through
                Karna Clinic’s online consultation platform.
              </p>

              <p
                className="
                mt-5
                text-muted-foreground
                leading-8
                text-lg
                "
              >
                Karna Clinic aims to make healthcare more accessible by helping
                patients connect with professional medical support from the
                comfort of their homes through secure and convenient online
                consultations.
              </p>

              {/* EXPERIENCE CARDS */}
              <div
                className="
                mt-10
                grid
                grid-cols-1
                sm:grid-cols-3
                gap-4
                "
              >
                <div
                  className="
                  rounded-2xl
                  border
                  p-5
                  text-center
                  bg-background
                  "
                >
                  <h3
                    className="
                    text-2xl
                    font-bold
                    text-primary
                    "
                  >
                    MBBS
                  </h3>

                  <p
                    className="
                    text-sm
                    text-muted-foreground
                    mt-2
                    "
                  >
                    Medical Degree
                  </p>
                </div>

                <div
                  className="
                  rounded-2xl
                  border
                  p-5
                  text-center
                  bg-background
                  "
                >
                  <h3
                    className="
                    text-2xl
                    font-bold
                    text-primary
                    "
                  >
                    MD
                  </h3>

                  <p
                    className="
                    text-sm
                    text-muted-foreground
                    mt-2
                    "
                  >
                    General Medicine
                  </p>
                </div>

                <div
                  className="
                  rounded-2xl
                  border
                  p-5
                  text-center
                  bg-background
                  "
                >
                  <h3
                    className="
                    text-2xl
                    font-bold
                    text-primary
                    "
                  >
                    ID
                  </h3>

                  <p
                    className="
                    text-sm
                    text-muted-foreground
                    mt-2
                    "
                  >
                    Infectious Diseases
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

export default About;