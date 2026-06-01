import MainLayout from "@/layouts/MainLayout";

import AppointmentWizard from "@/components/appointment/AppointmentWizard";

function Appointment() {
  return (
    <MainLayout>
      <section className="py-20 px-4">

        <AppointmentWizard />
      </section>
    </MainLayout>
  );
}

export default Appointment;