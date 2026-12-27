# Karna Clinic — Frontend

Modern React single-page application for **Karna Clinic**, a production online healthcare consultation platform connecting patients, doctors, and clinic administrators for appointment booking, Razorpay payments, Google Meet video consultations, private medical report sharing, and digital prescriptions.

- **Live Application:** [https://www.karnaclinic.com/](https://www.karnaclinic.com/)
- **Backend Repository:** [Karna-Clinic-Backend](https://github.com/chennakesavulanavya/Karna-Clinic-Backend)
- **Author:** [chennakesavulanavya](https://github.com/chennakesavulanavya)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Implemented Features](#key-implemented-features)
- [Technology Stack & Verified Versions](#technology-stack--verified-versions)
- [Frontend Architecture](#frontend-architecture)
- [Folder Structure](#folder-structure)
- [Main Pages, Components & Services](#main-pages-components--services)
- [Appointment Booking Workflow](#appointment-booking-workflow)
- [Authentication & Role-Based UI Behavior](#authentication--role-based-ui-behavior)
- [Google Calendar & Google Meet Integration](#google-calendar--google-meet-integration)
- [Payment Integration & Confirmation Workflow](#payment-integration--confirmation-workflow)
- [Backend API Communication](#backend-api-communication)
- [Environment Variables](#environment-variables)
- [Local Development Setup](#local-development-setup)
- [Production Build & Scripts](#production-build--scripts)
- [Testing & Verification](#testing--verification)
- [Deployment (Vercel)](#deployment-vercel)
- [Screenshots](#screenshots)
- [Security Considerations](#security-considerations)
- [Known Limitations & Future Improvements](#known-limitations--future-improvements)
- [Related Links & Author](#related-links--author)

---

## Project Overview

Patients seeking remote medical consultations often face fragmented booking flows: manual WhatsApp scheduling, unverified payment screenshots, missing video links, and insecure file sharing. **Karna Clinic Frontend** replaces that manual process with a unified, role-separated web portal:

- **Patients** browse doctors, complete a guided 6-step appointment booking wizard, pay online via Razorpay Checkout, receive confirmation receipts, join Google Meet consultations through authorized API checks, verify their registered email via OTP to upload/view private medical reports, and search/view digital prescriptions.
- **Doctors** sign in to a dedicated portal to view today's and upcoming schedules, review authorized patient details and reports, start/complete consultations, access Google Meet rooms, and write/view prescriptions.
- **Clinic Administrators** manage doctors (activation, availability, reassignment), oversee appointments (including retrying Google Meet link generation and rescheduling), review dashboard KPIs, connect/disconnect the clinic Google Calendar via OAuth 2.0, and manage legacy settings.

> **Feature Status Note:** All capabilities listed under *Key Implemented Features* are implemented in this repository. Features such as self-service forgot-password reset for doctor/admin accounts and automated departing-doctor notification templates are **not implemented** yet (see [Known Limitations & Future Improvements](#known-limitations--future-improvements)).

---

## Key Implemented Features

### Patient Portal (Public)
- **Home & About pages** displaying active, available doctors fetched from the public catalog DTO endpoint.
- **6-step online booking wizard** (`/appointment`) with draft persistence in `localStorage` and cold-start retry handling for sleeping backend instances.
- **Slot availability selection** in the clinic's `Asia/Kolkata` timezone with automatic filtering of elapsed same-day slots.
- **Razorpay Checkout integration** for paid consultations, plus direct server-verified confirmation for zero-fee doctors (`paymentStatus: "NOT_REQUIRED"`).
- **Printable confirmation receipt** (`/success/appointment`) with live Google Meet status refresh, transaction ID copy, and PDF print styling.
- **Email-OTP-gated medical reports modal** (`ReportsViewerModal.jsx`) supporting sequential multi-file uploads (PDF, JPG, JPEG, PNG, WebP; max 5 files, 10 MB each) and short-lived authorized access URLs.
- **Prescription lookup and viewer** (`/find-prescription`, `/search-prescription`, `/prescription/view/:appointmentId`).
- **Compliance & support pages:** Privacy Policy, Terms & Conditions, Refund Policy, and Contact Us.

### Doctor Portal (`/doctor/*`)
- Role-protected login (`/doctor/login`) and route guard (`DoctorProtectedRoute.jsx`) supporting both standard doctors and the designated admin doctor account.
- Dashboard metrics, today's consultations, upcoming appointments, patient details, consultation status workflow (`IN_PROGRESS` / `COMPLETED`), authorized Google Meet join action, private medical reports viewer, and prescription authoring/viewing.

### Admin Portal (`/admin/*`)
- **Designated Admin Doctor Sign In** (`/admin/login`) with a collapsed transitional legacy settings login fallback.
- Dashboard KPIs and recent appointments overview.
- **Appointment Management** (`ManageAppointments.jsx`) with search, status updates, details modal, authorized Google Meet join, **Retry Meeting Link** (including recovery for `FAILED_PERMANENT` bookings), and private medical report inspection.
- **Doctor Management** (`ManageDoctors.jsx`) with profile creation/editing, authenticated backend image upload, availability toggle, account activation/deactivation safeguards, deletion restrictions, and pending reassignment workflow for inactive doctors.
- **Google Calendar Connection Card** (`GoogleCalendarCard.jsx`) inside Admin Settings showing live connection status, UTC-to-local connected timestamp, granted scope display, connect redirect flow, and disconnect/revocation action.

---

## Technology Stack & Verified Versions

Versions verified directly from `package.json`:

| Category | Technology | Version |
| --- | --- | --- |
| Framework | React | `^19.2.6` |
| DOM Renderer | React DOM | `^19.2.6` |
| Build Tool | Vite | `^8.0.12` |
| Routing | React Router DOM | `^7.15.1` |
| Styling | Tailwind CSS / `@tailwindcss/vite` | `^4.3.0` |
| UI Primitives | `radix-ui` / `shadcn` | `^1.4.3` / `^4.7.0` |
| Icons | Lucide React | `^1.17.0` |
| Themes | `next-themes` | `^0.4.6` |
| Forms & Validation | `react-hook-form` / `zod` / `@hookform/resolvers` | `^7.76.0` / `^4.4.3` / `^5.2.2` |
| HTTP Clients | `axios` / native `fetch` | `^1.17.0` / browser |
| Calendar UI | `react-calendar` | `^6.0.1` |
| Carousels | `swiper` | `^12.2.0` |
| Toasts | `sonner` | `^2.0.7` |
| PDF Export | `jspdf` | `^4.2.1` |
| SEO & Analytics | `react-helmet-async` / `react-ga4` | `^3.0.0` / `^3.0.1` |
| Payments | Razorpay Checkout JS (`checkout.js`) & `react-razorpay` | `^3.0.1` (Checkout dynamically injected) |
| Legacy Client SDK | `@supabase/supabase-js` | `^2.108.2` |
| Linting | ESLint | `^10.3.0` |
| Deployment | Vercel (SPA rewrites via `vercel.json`) | — |

---

## Frontend Architecture

```mermaid
flowchart LR
    Browser["Patient / Doctor / Admin Browser"] --> Router["React Router v7 (AppRoutes.jsx)"]
    Router --> Context["AppointmentContext (draft state + in-memory report Files)"]
    Router --> Guards["AdminProtectedRoute / DoctorProtectedRoute"]
    Router --> Services["src/services/* (Axios & Fetch clients)"]
    Services --> Auth["authHeaders.js (isolated adminToken vs doctor token)"]
    Services --> API["Karna Clinic Spring Boot API (VITE_API_BASE_URL)"]
    Browser --> Rzp["Razorpay Checkout SDK (checkout.js)"]
    Browser --> GA4["Google Analytics 4 (Analytics.jsx)"]
    Browser --> Meet["Google Meet (authorized API lookup -> new tab)"]
```

- **Separation of concerns:** Route definitions live in `src/routes/AppRoutes.jsx`, API calls live in `src/services/*`, session token isolation lives in `src/utils/authHeaders.js`, form schemas live in `src/validations/appointmentSchema.js`, and reusable UI primitives live in `src/components/ui/*`.
- **No direct secret exposure:** Razorpay secret keys, Google OAuth secrets, database credentials, and Supabase service-role keys never exist in frontend code or `VITE_*` variables.
- **No raw meeting URLs cached:** Patient confirmation receipts delete any raw `meetingLink` and `reportAccessToken` before writing to `localStorage`, retrieving live Google Meet URLs only through `GET /api/appointments/{id}/meeting`.

---

## Folder Structure

```text
Karna-Clinic-Frontend/
├── index.html                           # SPA HTML entry point
├── package.json                         # Dependencies and npm scripts
├── vite.config.js                       # Vite config, @ alias -> ./src, /api dev proxy
├── vercel.json                          # SPA fallback rewrite to /
├── eslint.config.js                     # ESLint flat configuration
├── jsconfig.json                        # Path alias editor configuration
├── components.json                      # shadcn/ui configuration
├── src/
│   ├── main.jsx                         # React root, ThemeProvider, AppointmentProvider
│   ├── App.jsx                          # Top-level app wrapper
│   ├── index.css                        # Tailwind CSS v4 styles & print isolation rules
│   ├── routes/
│   │   └── AppRoutes.jsx                # Public, legal, admin, and doctor routes
│   ├── context/
│   │   ├── appointment-context.js       # React Context definition
│   │   └── AppointmentContext.jsx       # Booking draft state + in-memory pending File queue
│   ├── hooks/
│   │   └── useAppointment.js            # Context consumer hook
│   ├── layouts/
│   │   ├── MainLayout.jsx               # Public header/footer layout
│   │   ├── AdminLayout.jsx              # Admin portal sidebar layout
│   │   └── DoctorLayout.jsx             # Doctor portal sidebar layout
│   ├── components/
│   │   ├── Analytics.jsx                # GA4 route-change pageview dispatcher
│   │   ├── admin/
│   │   │   └── GoogleCalendarCard.jsx   # Admin Google Calendar OAuth status & controls
│   │   ├── appointment/                 # 6-step booking wizard components
│   │   ├── common/                      # PageCloseButton, theme-provider
│   │   ├── layout/                      # Container, Footer, Navbar, ThemeToggle
│   │   ├── meeting/
│   │   │   └── MeetingStatusAction.jsx  # Shared Google Meet status badge, Join & Retry
│   │   ├── reports/
│   │   │   └── ReportsViewerModal.jsx   # Email-OTP verification, upload, and report viewer
│   │   └── ui/                          # Reusable Radix/shadcn UI primitives
│   ├── pages/
│   │   ├── Home/                        # Landing page & featured doctors
│   │   ├── About/                       # Doctor directory, cards & detail modal
│   │   ├── Appointment/                 # /appointment wrapper page
│   │   ├── Success/                     # Printable booking confirmation receipt
│   │   ├── Prescription/                # Prescription search & public capability viewer
│   │   ├── Admin/                       # Admin login, guard, dashboard, doctors, settings
│   │   ├── Doctor/                      # Doctor login, guard, schedules, consultation, Rx
│   │   └── PrivacyPolicy/, TermsAndConditions/, RefundPolicy/, ContactUs/
│   ├── services/                        # Dedicated API client modules (11 services)
│   ├── utils/                           # authHeaders, safeLog, analytics, slotGenerator
│   ├── validations/
│   │   └── appointmentSchema.js         # Zod schemas for booking steps
│   └── lib/
│       ├── supabase.js                  # Legacy Supabase client initialization
│       └── utils.js                     # Tailwind class-merging helper (cn)
└── tests/                               # Node native test runner contract & guard suites (7 files)
```

---

## Main Pages, Components & Services

### Service Layer (`src/services/`)
| Module | Responsibility |
| --- | --- |
| `appointmentService.js` | `POST /api/appointments` and `GET /api/appointments/available-slots`. |
| `paymentService.js` | `POST /api/payment/create-order` and `POST /api/payment/verify`. |
| `meetingService.js` | Google Meet URL validation, lifecycle metadata mapping, `fetchMeetingStatus()`, `getAuthorizedMeetingLink()`, admin retry, and reschedule calls. |
| `googleCalendarService.js` | Admin-only Google Calendar OAuth status, authorization URL validation, callback param sanitization, UTC timestamp formatting, and disconnect. |
| `reportService.js` | Patient email OTP request/verify, sequential single-file report uploads (`X-Report-Token`), listing, access URLs, and admin deletion. |
| `doctorService.js` | Public doctor catalog (`api`), admin doctor CRUD, active/availability toggles, reassignment endpoints, and authenticated doctor image upload (`adminApi`). |
| `doctorAuthService.js` | Doctor/admin email-password login (`POST /api/doctor/login`). |
| `dashboardService.js` | Admin appointment listing, dashboard stats, recent bookings, and status updates. |
| `doctorDashboardService.js` | Doctor KPI counts, today's/upcoming schedules, patient details, consultation start/complete. |
| `adminConsultationService.js` | Admin consultation views (`today`, `completed`, `patient`, `complete`). |
| `prescriptionService.js` | Prescription creation, lookup, doctor history, and authenticated/tokenized PDF access. |

### Utility Layer (`src/utils/`)
| Module | Responsibility |
| --- | --- |
| `authHeaders.js` | Role-isolated `localStorage` Bearer token management (`adminToken` vs `doctor.token`), token expiry parsing, designated-admin validation, and scoped `401` cleanup. |
| `safeLog.js` | Sanitizes error summaries (never logs request bodies, headers, or tokens) and formats structured `{ error, message, fields }` responses. |
| `analytics.js` | GA4 initialization and SPA pageview helpers. |
| `slotGenerator.js` / `generateAppointmentId.js` | Legacy client utilities retained alongside server-authoritative scheduling and ID generation. |

---

## Appointment Booking Workflow

```mermaid
sequenceDiagram
    actor Patient
    participant Wizard as AppointmentWizard (Steps 1-6)
    participant BE as Spring Boot Backend
    participant RZP as Razorpay Checkout
    participant Success as AppointmentSuccess (/success/appointment)

    Patient->>Wizard: Step 1 Patient Details (Zod validated)
    Patient->>Wizard: Step 2 Medical Info & optional report Files (in-memory)
    Patient->>Wizard: Step 3 Consent Agreement
    Wizard->>BE: GET /api/appointments/available-slots?doctorId&date
    BE-->>Wizard: Open IST slots
    Patient->>Wizard: Step 4 Date, Doctor & Slot Selection
    Patient->>Wizard: Step 5 Review Appointment
    Patient->>Wizard: Step 6 Click Pay & Book
    Wizard->>BE: POST /api/appointments
    BE-->>Wizard: Pending booking (server appointmentId, authoritative fee, meetingAccessToken)
    alt Zero-fee doctor (paymentStatus == NOT_REQUIRED)
        Wizard->>Success: Store safe receipt (no raw Meet URL), navigate
    else Paid consultation
        Wizard->>BE: POST /api/payment/create-order
        BE-->>Wizard: orderId, amount, currency, publishable razorpayKey
        Wizard->>RZP: Open Checkout modal
        RZP-->>Wizard: order_id, payment_id, signature
        Wizard->>BE: POST /api/payment/verify
        BE-->>Wizard: "PAYMENT_VERIFIED"
        Wizard->>Success: Save safe receipt (pending report Files kept in React memory)
    end
    Success->>BE: GET /api/appointments/{id}/meeting?token=...
    BE-->>Success: Live meetingStatus & validated Google Meet readiness
```

- Draft text inputs persist in `localStorage["appointmentData"]` and step index in `localStorage["appointmentStep"]`.
- Pending medical report `File` objects stay **strictly in React memory** (`AppointmentContext.pendingReportFiles`) so patients can upload them immediately after email OTP verification on `/success/appointment` without re-selecting.
- Refreshing the tab before uploading clears binary `File` objects safely without storing files in `localStorage`.

---

## Authentication & Role-Based UI Behavior

- **Admin Portal (`/admin/login`):**
  - Primary login uses `POST /api/doctor/login` and enforces `isDesignatedAdminDoctorResponse()` (`role === "ADMIN"`, `isAdmin === true`, numeric doctor-ID subject matching response ID, unexpired token).
  - Ordinary `DOCTOR` accounts are rejected immediately with zero session stored.
  - A collapsed **Pre-cutover legacy settings login** (`POST /api/admin/settings/login`) remains accessible for transitional settings administration; legacy tokens cannot manage Google Calendar OAuth.
  - Sessions are stored under `localStorage["adminToken"]` and `localStorage["adminLoggedIn"]`.
- **Doctor Portal (`/doctor/login`):**
  - Accepts both ordinary `DOCTOR` accounts and the designated `ADMIN` doctor account (`DoctorProtectedRoute.jsx`).
  - Sessions are stored separately under `localStorage["doctor"]` so admin and doctor sessions never cross-contaminate (`authHeaders.js`).
- **Patient Capability Access:**
  - Meeting access uses `meetingAccessToken` (`?token=...`) and **omits** any admin/doctor Bearer header.
  - Medical reports require **independent email OTP verification** (`X-Report-Token`); payment alone does not grant report access.
- **Note:** Client-side route guards improve UX only; all authorization is enforced server-side by the Spring Security backend.

---

## Google Calendar & Google Meet Integration

- **Admin Connection (`GoogleCalendarCard.jsx` & `googleCalendarService.js`):**
  - Loads safe status from `GET /api/admin/google/oauth/status` (`connected`, `status`, `scopes`, UTC `connectedAt`, `lastError` — never tokens or secrets).
  - Initiates OAuth via `GET /api/admin/google/oauth/authorize`, strictly validates that the returned URL uses `https://accounts.google.com/o/oauth2/v2/auth` before redirecting, parses callback query params against an allowlist, and converts UTC timestamps accurately to the viewer's local timezone.
  - Supports disconnect via `POST /api/admin/google/oauth/disconnect`.
- **Google Meet Access (`MeetingStatusAction.jsx` & `meetingService.js`):**
  - Validates every returned link strictly starts with `https://meet.google.com/`.
  - Maps `READY`, `PENDING`, `IN_PROGRESS`, `FAILED`, `FAILED_PERMANENT`, `CANCEL_PENDING`, `CANCEL_FAILED`, `CANCELLED`, and `NOT_REQUIRED` to consistent status badges across patient receipts, doctor views, and admin modals.
  - Fetches the live join link on demand via `GET /api/appointments/{id}/meeting` instead of trusting cached client state.
  - Exposes **Retry Meeting Link** strictly on admin modals (`allowRetry`) for `PENDING`, `FAILED`, and `FAILED_PERMANENT` states.
- **Patient Confirmation Refresh (`AppointmentSuccess.jsx`):**
  - Automatically refreshes live meeting status via `fetchMeetingStatus(id, meetingAccessToken)` when the receipt snapshot is not yet `READY`.
- **Jitsi has been completely removed** and verified absent from `src/` by automated contract tests.

---

## Payment Integration & Confirmation Workflow

1. Step 6 (`PaymentStep.jsx`) trims patient fields, validates `selectedDoctorId`, `selectedDate`, `slot`, and whole-number `age` (`0..120`), and calls `POST /api/appointments` first.
2. For paid bookings, `loadRazorpayScript()` dynamically loads `https://checkout.razorpay.com/v1/checkout.js` once per page session (`#razorpay-sdk`).
3. `createOrder()` requests a server-created Razorpay order (`orderId`, `amount`, `currency`, publishable `razorpayKey`).
4. Inside Razorpay Checkout's `handler`, the frontend **never** trusts the callback alone — it sends `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`, and `appointmentId` to `POST /api/payment/verify`.
5. Only when the backend returns `"PAYMENT_VERIFIED"` does the UI store the safe confirmation snapshot and navigate to `/success/appointment`.
6. Payment failures, `401`, `400`, `409`, and `502`/`503` errors are normalized via `buildPaymentError()` (preserving HTTP status and readable messages without logging request bodies or PII).

---

## Backend API Communication

- **Base URL:** Configured via `VITE_API_BASE_URL` (no trailing slash). During local development, `vite.config.js` also proxies `/api` requests to `http://localhost:8080`.
- **Public Axios instances** never attach `Authorization` headers so privileged tokens are never sent to public routes (`/api/doctors/public`, `/api/payment/*`).
- **Admin / Doctor Axios instances** attach only their scoped Bearer token and handle HTTP `401` by clearing only that scope's session.
- **CORS exposed headers:** Expects `Authorization` and `X-Report-Token` to be allowed by backend CORS configuration.

---

## Environment Variables

Create a local `.env` file in the repository root (never commit `.env` to Git):

```env
# Required — Base URL of the Spring Boot backend (no trailing slash)
VITE_API_BASE_URL=http://localhost:8080

# Optional / Legacy — Used only by src/lib/supabase.js (doctor image uploads now go through the backend)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> **Security Reminder:** Never place Razorpay secret keys, Google OAuth client secrets, Supabase service-role keys, or database credentials in any `VITE_*` variable — Vite embeds all `VITE_*` variables into the public browser bundle.

---

## Local Development Setup

### Prerequisites
- Node.js 20+ (LTS recommended) and `npm`
- Running instance of [Karna-Clinic-Backend](https://github.com/chennakesavulanavya/Karna-Clinic-Backend) on `http://localhost:8080` (or point `VITE_API_BASE_URL` to your test backend)

### Steps
```bash
git clone https://github.com/chennakesavulanavya/Karna-Clinic-Frontend.git
cd Karna-Clinic-Frontend
npm install
# Create .env using the placeholder variables above
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

---

## Production Build & Scripts

Exact scripts from `package.json`:

| Command | Script | Description |
| --- | --- | --- |
| `npm run dev` | `vite` | Starts local development server with HMR and `/api` proxy. |
| `npm run build` | `vite build` | Creates optimized production bundle in `dist/`. |
| `npm run lint` | `eslint .` | Runs ESLint across the repository. |
| `npm run preview` | `vite preview` | Serves the built `dist/` bundle locally for verification. |

---

## Testing & Verification

Automated tests live in `tests/` and run with Node's built-in test runner (`node --test`):

```bash
node --test tests/*.test.mjs
```

| Test File | Coverage |
| --- | --- |
| `frontendAuth.test.mjs` | Role-isolated `adminToken` vs `doctor.token`, v1/v2 parsing, expiry, `401` cleanup. |
| `phase3543AuthGuards.test.mjs` | Designated-admin login validation, route guards, isolated logout. |
| `googleCalendarService.test.mjs` | OAuth URL allowlist, callback param sanitization, UTC-to-local formatting, fail-closed card checks. |
| `meetingService.test.mjs` | Google Meet URL validation, `fetchMeetingStatus` (`200`/`409`), admin retry on `FAILED_PERMANENT`, `AppointmentSuccess` refresh, zero Jitsi references. |
| `doctorLifecycle.test.mjs` | Doctor active/available lifecycle UI, reassignment calls, error formatting. |
| `reportService.test.mjs` | Sequential single-file uploads with `X-Report-Token`, size/extension/count validation, `413` handling. |
| `paymentBookingFlow.test.mjs` | Payment error status preservation (`401`, `400`, `409`, `502`/`503`), input trimming, and schema guards *(on local branch)*. |

---

## Deployment (Vercel)

- **Hosting:** Vercel connected to `main` branch of `Karna-Clinic-Frontend`.
- **Production URL:** [https://www.karnaclinic.com/](https://www.karnaclinic.com/)
- **SPA Routing:** `vercel.json` rewrites `/(.*)` to `/` so deep links such as `/appointment`, `/admin/login`, `/doctor/login`, and `/prescription/view/:appointmentId` resolve cleanly in React Router.
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** Set `VITE_API_BASE_URL` in Vercel (Production / Preview scopes) to the deployed backend origin without a trailing slash.

---

## Screenshots

Screenshots are not stored in this repository yet. Add redacted screenshots (using synthetic test data only — never real patient records) under `docs/screenshots/` and link them here:

- `![Home Page](docs/screenshots/home.png)` — *Placeholder*
- `![Appointment Booking Wizard](docs/screenshots/booking-wizard.png)` — *Placeholder*
- `![Admin Dashboard & Google Calendar](docs/screenshots/admin-google-calendar.png)` — *Placeholder*
- `![Doctor Dashboard & Meet Status](docs/screenshots/doctor-dashboard.png)` — *Placeholder*

---

## Security Considerations

- **No client-side secrets:** All sensitive tokens, HMAC keys, and external API calls stay on the backend.
- **Sanitized logging:** `safeLog.js` prevents Axios error objects (which may include headers or request payloads) from leaking credentials or patient info into DevTools.
- **Capability token isolation:** Patient meeting/report tokens never transmit alongside admin/doctor Bearer tokens.
- **Strict URL validation:** Google OAuth consent redirects and Google Meet join URLs are strictly allowlist-validated before navigating or opening a new tab.
- **XSS/JSON hygiene:** Untrusted OAuth callback reasons are mapped through an allowlist; raw backend error payloads are safely formatted as text.
- **Zero `.env` commits:** `.env` files are gitignored; rotate keys immediately if ever accidentally exposed.

---

## Known Limitations & Future Improvements

- **Self-service password reset:** There is no forgot-password/reset UI for doctors or admins yet.
- **Admin prescription route:** `/admin/prescription/:appointmentId` in `AppRoutes.jsx` currently mounts `Doctor/Prescription.jsx` (history list) rather than `Doctor/WritePrescription.jsx`.
- **Bundle splitting:** Vite production build currently produces a single JS chunk above 500 kB; route-level `React.lazy` code splitting is a straightforward optimization.
- **Legacy `src/lib/supabase.js`:** Retained for compatibility even though doctor photo uploads and private medical reports now flow through the authenticated backend.
- **Local booking UX enhancements:** Some local changes (`paymentService.js` status preservation, `PaymentStep.jsx`/`appointmentSchema.js` trimming) exist locally pending release.
- **Full-repo lint baseline:** Targeted ESLint passes cleanly on newly updated files; legacy pages contain pre-existing lint warnings that can be cleaned up incrementally.
- **Departing-doctor notification templates:** Business requirement approved for a separate future implementation phase.

---

## Related Links & Author

- **Live Website:** [https://www.karnaclinic.com/](https://www.karnaclinic.com/)
- **Backend Repository:** [https://github.com/chennakesavulanavya/Karna-Clinic-Backend](https://github.com/chennakesavulanavya/Karna-Clinic-Backend)
- **Author:** **Navya Chennakesavula** — [@chennakesavulanavya](https://github.com/chennakesavulanavya)
