import PageCloseButton from "@/components/common/PageCloseButton";
export default function TermsAndConditions() {
  return (
    <>
      <PageCloseButton />

      <div className="container mx-auto max-w-4xl px-6 py-16">
        {/* existing content */}
      </div>
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold mb-8">Terms & Conditions</h1>

        <div className="space-y-6">
          <p>
            By using Karna Clinic services, you agree to the following terms.
          </p>

          <h2 className="text-2xl font-semibold">Appointment Booking</h2>

          <p>
            Users must provide accurate information while booking appointments.
          </p>

          <h2 className="text-2xl font-semibold">Consultation Services</h2>

          <p>
            Medical advice is provided by healthcare professionals and should
            not replace emergency medical treatment.
          </p>

          <h2 className="text-2xl font-semibold">Payments</h2>

          <p>
            All consultation fees are displayed in Indian Rupees (INR) and are
            payable before confirmation.
          </p>

          <h2 className="text-2xl font-semibold">User Responsibility</h2>

          <p>
            Users are responsible for maintaining the confidentiality of their
            personal information.
          </p>
        </div>
      </div>
    </>
  );
}
