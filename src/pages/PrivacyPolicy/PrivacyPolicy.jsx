import PageCloseButton from "@/components/common/PageCloseButton";

export default function PrivacyPolicy() {
  return (
    <>
      <PageCloseButton />

      <div className="container mx-auto max-w-4xl px-6 py-16">
        {/* existing content */}
      </div>
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>

        <div className="space-y-6">
          <p>
            Karna Clinic respects your privacy and is committed to protecting
            your personal information.
          </p>

          <h2 className="text-2xl font-semibold">Information We Collect</h2>

          <p>
            Name, phone number, email address, appointment details, age,
            consultation records, and uploaded medical reports.
          </p>

          <h2 className="text-2xl font-semibold">Use of Information</h2>

          <p>
            Information is used solely for appointment booking, consultation,
            communication, payment processing, and healthcare services.
          </p>

          <h2 className="text-2xl font-semibold">Data Protection</h2>

          <p>
            We implement reasonable security measures to protect user
            information.
          </p>

          <h2 className="text-2xl font-semibold">Contact</h2>

          <p>Email: sravsvr2023@gmail.com</p>
        </div>
      </div>
    </>
  );
}
