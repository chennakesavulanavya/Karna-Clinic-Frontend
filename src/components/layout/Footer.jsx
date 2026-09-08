import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-white mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-bold mb-4">Karna Clinic</h3>

          <p className="text-slate-300">
            Trusted online healthcare consultations with secure online
            appointment booking and payment.
          </p>
        </div>

        <div>
          <h3 className="font-semibold mb-4">Consultation Services</h3>

          <ul className="space-y-2 text-slate-300">
            <li>Online Consultation </li>
            <li>Follow-up Consultation </li>
            <li>Appointment Booking</li>
            <li>Consultation Fees Starting From ₹400</li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold mb-4">Legal</h3>

          <ul className="space-y-2">
            <li>
              <Link
                to="/privacy-policy"
                className="text-slate-300 hover:text-white"
              >
                Privacy Policy
              </Link>
            </li>

            <li>
              <Link
                to="/terms-and-conditions"
                className="text-slate-300 hover:text-white"
              >
                Terms & Conditions
              </Link>
            </li>

            <li>
              <Link
                to="/refund-policy"
                className="text-slate-300 hover:text-white"
              >
                Refund & Cancellation
              </Link>
            </li>

            <li>
              <Link
                to="/contact-us"
                className="text-slate-300 hover:text-white"
              >
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold mb-4">Contact Information</h3>

          <div className="space-y-2 text-slate-300">
            <p>Email: sravsvr2023@gmail.com</p>

            <a
              href="https://www.instagram.com/karna_clinic?igsh=ZWh1M2lqeHVsMW1m"
              target="_blank"
              rel="noopener noreferrer"
              className="
        text-slate-300
        hover:text-primary
        transition-colors
        font-medium
      "
            >
              Follow us on Instagram
            </a>

            <p>Ananthapur, Andhra Pradesh, India</p>

            <p className="pt-3 text-sm">
              Legal Entity:
              <br />
              Jammimanu Sravanthi Niveditha Reddy
            </p>
          </div>
        </div>
      </div>

      <div
        className="
    border-t
    border-slate-800
    py-5
    text-center
    text-sm
    text-slate-400
  "
      >
        <p className="flex flex-wrap items-center justify-center gap-2">
          <span>
            © {new Date().getFullYear()} Karna Clinic. All Rights Reserved.
          </span>

          <span className="text-slate-600">•</span>

          <a
            href="https://www.instagram.com/karna_clinic?igsh=ZWh1M2lqeHVsMW1m"
            target="_blank"
            rel="noopener noreferrer"
            className="
        text-slate-300
        hover:text-primary
        transition-colors
        font-medium
      "
          >
            Follow us on Instagram
          </a>
        </p>
      </div>
    </footer>
  );
}
