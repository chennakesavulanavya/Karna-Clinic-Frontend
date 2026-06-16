import PageCloseButton from "@/components/common/PageCloseButton";

export default function RefundPolicy() {
  return (
    <>
      <PageCloseButton />

      <div className="container mx-auto max-w-4xl px-6 py-16">
        {/* existing content */}
      </div>
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold mb-8">
          Refund & Cancellation Policy
        </h1>

        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Cancellation</h2>

          <p>Appointments may be cancelled prior to consultation.</p>

          <h2 className="text-2xl font-semibold">Refund Eligibility</h2>

          <p>
            Refunds are processed only when the consultation has not been
            completed or if payment was deducted multiple times.
          </p>

          <h2 className="text-2xl font-semibold">Refund Processing Time</h2>

          <p>Approved refunds are processed within 5–7 business days.</p>

          <h2 className="text-2xl font-semibold">Contact</h2>

          <p>Email: sravsvr2023@gmail.com</p>
        </div>
      </div>
    </>
  );
}
