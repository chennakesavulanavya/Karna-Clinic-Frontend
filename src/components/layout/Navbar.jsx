import { useState } from "react";

import { Link, NavLink } from "react-router-dom";

import { Menu, X } from "lucide-react";

import Container from "./Container";

import ThemeToggle from "./ThemeToggle";

import { Button } from "@/components/ui/button";

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className="
      border-b
      sticky
      top-0
      z-50
      bg-background/90
      backdrop-blur-md
      shadow-sm
      "
    >
      <Container>
        <div
          className="
          flex
          h-20
          items-center
          justify-between
          "
        >
          {/* LOGO */}

          <Link
            to="/"
            className="
            flex
            items-center
            gap-3
            "
          >
            <img
              src="/logo.png"
              alt="Karna Clinic"
              className="
              w-12
              h-12
              rounded-full
              object-cover
              border
              shadow-md
              "
            />

            <div>
              <h1
                className="
                text-xl
                md:text-2xl
                font-bold
                "
              >
                Karna Clinic
              </h1>

              <p
                className="
                text-xs
                text-muted-foreground
                "
              >
                Online Consultation
              </p>
            </div>
          </Link>

          {/* DESKTOP MENU */}

          <nav
            className="
            hidden
            md:flex
            items-center
            gap-8
            "
          >
            <NavItem to="/">Home</NavItem>

            <NavItem to="/about">About</NavItem>

            <NavItem to="/find-prescription">Prescription</NavItem>
          </nav>

          {/* RIGHT SIDE */}

          <div
            className="
            flex
            items-center
            gap-3
            "
          >
            <ThemeToggle />

            {/* DESKTOP BUTTON */}

            <Button
              asChild
              className="
              hidden
              md:flex

              bg-black
              text-white

              dark:bg-white
              dark:text-black

              rounded-xl
              px-6

              font-semibold
              "
            >
              <Link to="/appointment">Book Appointment</Link>
            </Button>

            {/* MOBILE TOGGLE */}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="
              md:hidden

              p-2

              rounded-xl

              border

              hover:bg-muted
              "
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}

        {mobileMenuOpen && (
          <div
            className="
            md:hidden

            border-t

            py-6

            space-y-4
            "
          >
            <MobileItem to="/" close={() => setMobileMenuOpen(false)}>
              Home
            </MobileItem>

            <MobileItem to="/about" close={() => setMobileMenuOpen(false)}>
              About
            </MobileItem>

            <MobileItem
              to="/find-prescription"
              close={() => setMobileMenuOpen(false)}
            >
              Prescription
            </MobileItem>

            <Button
              asChild
              className="
              w-full

              bg-black
              text-white

              dark:bg-white
              dark:text-black

              rounded-xl

              py-6
              "
            >
              <Link to="/appointment" onClick={() => setMobileMenuOpen(false)}>
                Book Appointment
              </Link>
            </Button>
          </div>
        )}
      </Container>
    </header>
  );
}

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `

text-sm

font-semibold

transition


${isActive ? "text-primary" : "text-muted-foreground hover:text-primary"}


`}
    >
      {children}
    </NavLink>
  );
}

function MobileItem({ to, children, close }) {
  return (
    <NavLink
      to={to}
      onClick={close}
      className={({ isActive }) => `

block

px-4

py-3

rounded-xl

font-semibold


${isActive ? "bg-primary/10 text-primary" : "hover:bg-muted"}


`}
    >
      {children}
    </NavLink>
  );
}

export default Navbar;
