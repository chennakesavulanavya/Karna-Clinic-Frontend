import { useState } from "react";

import {
  Link,
  NavLink,
} from "react-router-dom";

import {
  Menu,
  X,
} from "lucide-react";

import Container from "./Container";
import ThemeToggle from "./ThemeToggle";

import { Button } from "@/components/ui/button";

function Navbar() {

  const [
    mobileMenuOpen,
    setMobileMenuOpen,
  ] = useState(false);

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
              alt="Karna Clinic Logo"
              className="
              w-12
              h-12
              rounded-full
              object-cover
              shadow-md
              border
              "
            />

            <div>

              <h1
                className="
                text-xl
                md:text-2xl
                font-bold
                tracking-tight
                text-foreground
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

          {/* DESKTOP NAVIGATION */}

          <nav
            className="
            hidden
            md:flex
            items-center
            gap-8
            "
          >

            <NavLink
              to="/"
              className={({ isActive }) =>
                `
                relative
                text-sm
                font-semibold
                transition-all
                duration-300

                hover:text-primary

                ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                }
                `
              }
            >

              Home

            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) =>
                `
                relative
                text-sm
                font-semibold
                transition-all
                duration-300

                hover:text-primary

                ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                }
                `
              }
            >

              About

            </NavLink>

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

            {/* DESKTOP BOOK BUTTON */}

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
              py-2

              font-semibold

              shadow-lg

              hover:scale-105
              hover:shadow-xl

              active:scale-95

              transition-all
              duration-300
              "
            >

              <Link to="/appointment">

                Book Appointment

              </Link>

            </Button>

            {/* MOBILE MENU BUTTON */}

            <button
              onClick={() =>
                setMobileMenuOpen(
                  !mobileMenuOpen
                )
              }
              className="
              md:hidden

              p-2
              rounded-xl
              border

              hover:bg-muted

              active:scale-95

              transition-all
              duration-300
              "
            >

              {

                mobileMenuOpen

                ?

                <X className="h-5 w-5" />

                :

                <Menu className="h-5 w-5" />

              }

            </button>

          </div>

        </div>

        {/* MOBILE MENU */}

        {

          mobileMenuOpen && (

            <div
              className="
              md:hidden
              border-t
              py-6
              space-y-4
              "
            >

              {/* HOME */}

              <NavLink
                to="/"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className={({ isActive }) =>
                  `
                  block

                  rounded-xl
                  px-4
                  py-3

                  text-sm
                  font-semibold

                  transition-all
                  duration-300

                  active:scale-95

                  ${
                    isActive
                      ? `
                        bg-primary/10
                        text-primary
                        `
                      : `
                        hover:bg-muted
                        hover:text-primary
                        `
                  }
                  `
                }
              >

                Home

              </NavLink>

              {/* ABOUT */}

              <NavLink
                to="/about"
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className={({ isActive }) =>
                  `
                  block

                  rounded-xl
                  px-4
                  py-3

                  text-sm
                  font-semibold

                  transition-all
                  duration-300

                  active:scale-95

                  ${
                    isActive
                      ? `
                        bg-primary/10
                        text-primary
                        `
                      : `
                        hover:bg-muted
                        hover:text-primary
                        `
                  }
                  `
                }
              >

                About

              </NavLink>

              {/* MOBILE BUTTON */}

              <Button
                asChild
                className="
                w-full
                mt-4

                bg-black
                text-white

                dark:bg-white
                dark:text-black

                rounded-xl
                py-6

                font-semibold

                shadow-lg

                hover:scale-[1.02]
                hover:shadow-xl

                active:scale-95

                transition-all
                duration-300
                "
              >

                <Link
                  to="/appointment"
                  onClick={() =>
                    setMobileMenuOpen(false)
                  }
                >

                  Book Appointment

                </Link>

              </Button>

            </div>

          )

        }

      </Container>

    </header>

  );

}

export default Navbar;