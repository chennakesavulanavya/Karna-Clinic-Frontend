import PageCloseButton from "@/components/common/PageCloseButton";

export default function ContactUs() {
  return (
    <>
      <PageCloseButton />

      <div className="container mx-auto max-w-4xl px-6 py-16">
        {/* existing content */}
      </div>
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold mb-8">Contact Us</h1>

        <div className="space-y-5 text-lg">
          <p>
            <strong>Clinic:</strong> Karna Clinic
          </p>

          <p>
            <strong>Legal Entity:</strong> Jammimanu Sravanthi Niveditha Reddy
          </p>

          <p>
            <strong>Email:</strong> sravsvr2023@gmail.com
          </p>

          <p>
            <strong>Phone:</strong> +91 8555866631
          </p>

          <p>
            <strong>Location:</strong> Ananthapur, Andhra Pradesh, India
          </p>

          <p>
            For appointment support and healthcare enquiries, please contact us
            using the above details.
          </p>
        </div>
      </div>
    </>
  );
}
