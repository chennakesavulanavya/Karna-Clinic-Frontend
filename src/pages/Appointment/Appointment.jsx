import MainLayout from "@/layouts/MainLayout";

import AppointmentWizard from "@/components/appointment/AppointmentWizard";
import { Helmet } from "react-helmet-async";

function Appointment() {
  return (
    <MainLayout>
      <Helmet>
        <title>
          Book Appointment | Karna Clinic - Online Doctor Consultation
        </title>

        <meta
          name="description"
          content="Book an online doctor appointment with Karna Clinic. Select your preferred doctor, choose an available time slot, make a secure online payment, and receive expert medical consultation from the comfort of your home."
        />

        <meta
          name="keywords"
          content="Book Appointment, Karna Clinic Appointment, Online Doctor Appointment, Doctor Booking, Medical Consultation, Healthcare Appointment, Telemedicine, Online Consultation"
        />

        <meta name="author" content="Karna Clinic" />

        <meta name="robots" content="index,follow" />

        <meta name="theme-color" content="#16a34a" />

        <link rel="canonical" href="https://karnaclinic.com/appointment" />

        {/* Open Graph */}
        <meta property="og:title" content="Book Appointment | Karna Clinic" />

        <meta
          property="og:description"
          content="Schedule your online consultation with experienced doctors at Karna Clinic. Choose your doctor, select a convenient time slot, and confirm your appointment securely."
        />

        <meta property="og:image" content="https://karnaclinic.com/logo.png" />

        <meta property="og:url" content="https://karnaclinic.com/appointment" />

        <meta property="og:type" content="website" />

        <meta property="og:site_name" content="Karna Clinic" />

        <meta property="og:locale" content="en_IN" />
      </Helmet>
      <section className="py-20 px-4">
        <AppointmentWizard />
      </section>
    </MainLayout>
  );
}

export default Appointment;
