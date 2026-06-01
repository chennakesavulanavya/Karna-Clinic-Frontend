import Container from "./Container";

function Footer() {
  return (
    <footer className="border-t py-6 mt-20">
      <Container>
        <div
          className="
          flex
          flex-col
          md:flex-row
          items-center
          justify-between
          gap-3
          text-sm
          text-muted-foreground
          "
        >
          <p>
            © 2026 Karna Clinic. All rights reserved.
          </p>

          <a
            href="https://www.instagram.com/karna_clinic?igsh=ZWh1M2lqeHVsMW1m"
            target="_blank"
            rel="noopener noreferrer"
            className="
            hover:text-primary
            transition-colors
            "
          >
            Instagram
          </a>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;