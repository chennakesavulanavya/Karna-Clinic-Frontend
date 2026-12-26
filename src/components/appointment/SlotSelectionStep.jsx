import { useEffect, useMemo, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

import { getAvailableSlots } from "@/services/appointmentService";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useAppointment } from "@/hooks/useAppointment";

/*
|--------------------------------------------------------------------------
| DEFAULT CLINIC ADMIN
|--------------------------------------------------------------------------
|
| The admin is a permanent booking option.
|
| It does NOT need to exist in the doctors table.
|
| Existing appointment records use doctor ID 16 for the admin,
| so we continue using that ID.
|
|--------------------------------------------------------------------------
*/

const DEFAULT_ADMIN_DOCTOR = {
  id: 16,
  fullName: "Sravanthi Niveditha Reddy",
  specialization: "General Consultation",
  qualification: "Medical Consultant",
  experience: "8 years",
  bio: "Karna Clinic's primary consultation provider.",
  imageUrl: "",
  consultationFee: 400,
  available: true,
  isAdmin: true,
};

/**
 * Booking Wizard — Step 4: Date, Doctor & Time Slot Selection.
 *
 * Key responsibilities:
 * - Always prepends the hardcoded `DEFAULT_ADMIN_DOCTOR` (id `16`, fee `₹400`) ahead
 *   of available doctors fetched from `/api/doctors/public` so booking never has
 *   an empty doctor list even if no additional specialists are configured.
 * - Uses `react-calendar` to select today or future dates (past days disabled).
 * - Fetches unbooked slots from `GET /api/appointments/available-slots` whenever
 *   `selectedDoctorId` or `selectedDate` changes, then filters out already-elapsed
 *   times if the chosen date is today (`generateSlots`).
 * - Clears any previously picked slot whenever the user changes date or doctor so
 *   stale slot selections can never be booked for the wrong doctor/day.
 * - Uses controlled Radix `Select` menus (`doctorOpen`, `slotOpen`) paired with a
 *   blurred modal backdrop (`fixed inset-0 z-40`) to improve focus on mobile/desktop.
 *
 * @param {{
 *   doctors?: Array<Object>,
 *   loadingDoctors: boolean,
 *   nextStep: Function,
 *   prevStep: Function
 * }} props
 * @returns {JSX.Element} Date picker, doctor selector, slot selector, and summary card.
 */
export default function SlotSelectionStep({
  doctors = [],
  loadingDoctors,
  nextStep,
  prevStep,
}) {
  const { appointmentData, setAppointmentData } =
    useAppointment();

  // Controlled open states for Radix Select popovers so a shared backdrop overlay can render behind them.
  const [doctorOpen, setDoctorOpen] = useState(false);
  const [slotOpen, setSlotOpen] = useState(false);

  // Filtered list of selectable 12-hour slot strings returned for the active doctor + date.
  const [availableSlots, setAvailableSlots] =
    useState([]);

  // Loading indicator inside the time-slot dropdown while `/available-slots` is in flight.
  const [loadingSlots, setLoadingSlots] =
    useState(false);

  /*
  |--------------------------------------------------------------------------
  | AVAILABLE EXTRA DOCTORS
  |--------------------------------------------------------------------------
  */

  // Memoized list excluding unavailable doctors and preventing duplication of hardcoded admin id 16.
  const availableDoctors = useMemo(() => {
    return doctors.filter(
      (doctor) =>
        doctor.available !== false &&
        Number(doctor.id) !== DEFAULT_ADMIN_DOCTOR.id,
    );
  }, [doctors]);

  /*
  |--------------------------------------------------------------------------
  | FINAL BOOKING DOCTOR LIST
  |--------------------------------------------------------------------------
  |
  | ADMIN IS ALWAYS INCLUDED.
  |
  | If there are no doctors:
  |
  |     Admin
  |
  | If there are extra doctors:
  |
  |     Admin
  |     Dr. Lakshmi
  |     Dr. X
  |     Dr. Y
  |
  |--------------------------------------------------------------------------
  */

  const doctorsForBooking = useMemo(() => {
    return [
      DEFAULT_ADMIN_DOCTOR,
      ...availableDoctors,
    ];
  }, [availableDoctors]);

  /*
  |--------------------------------------------------------------------------
  | DATE
  |--------------------------------------------------------------------------
  */

  const [selectedDate, setSelectedDate] = useState(() => {
    if (appointmentData?.appointmentDate) {
      const [year, month, day] =
        appointmentData.appointmentDate
          .split("-")
          .map(Number);

      return new Date(year, month - 1, day);
    }

    return new Date();
  });

  /*
  |--------------------------------------------------------------------------
  | LOCAL DATE FORMAT
  |--------------------------------------------------------------------------
  */

  // Formats a JS Date into local `YYYY-MM-DD` (avoids UTC off-by-one shifts caused by `toISOString()`).
  const formatLocalDate = (date) => {
    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1,
    ).padStart(2, "0");

    const day = String(
      date.getDate(),
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  /*
  |--------------------------------------------------------------------------
  | FILTER PAST SLOTS
  |--------------------------------------------------------------------------
  */

  // Parses 12-hour slot labels returned by the backend and strips past slots when viewing today.
  // Filters same-day slots strictly against the clinic's Asia/Kolkata timezone (P26R-MED-01).
  const generateSlots = (backendSlots) => {
    const now = new Date();
    const istParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const part = (type) =>
      Number(istParts.find((p) => p.type === type)?.value ?? 0);
    const todayIstKey = `${part("year")}-${String(part("month")).padStart(2, "0")}-${String(part("day")).padStart(2, "0")}`;
    const nowIstMinutes = (part("hour") % 24) * 60 + part("minute");

    const selectedKey = formatLocalDate(selectedDate);
    if (selectedKey < todayIstKey) {
      return [];
    }
    if (selectedKey !== todayIstKey) {
      return backendSlots;
    }

    return backendSlots.filter((slot) => {
      const [time, period] = slot.split(" ");
      let [hour, minute] = time.split(":").map(Number);
      if (period === "PM" && hour !== 12) {
        hour += 12;
      }
      if (period === "AM" && hour === 12) {
        hour = 0;
      }
      const slotMinutes = hour * 60 + minute;
      return slotMinutes > nowIstMinutes;
    });
  };

  /*
  |--------------------------------------------------------------------------
  | AUTOMATICALLY SELECT ADMIN
  |--------------------------------------------------------------------------
  |
  | If there is no selected doctor yet, select admin.
  |
  | This means the booking flow will never start with an
  | empty doctor selection.
  |--------------------------------------------------------------------------
  */

  // Auto-selects the default admin doctor once loading completes if no doctor is saved in context.
  useEffect(() => {
    if (
      !loadingDoctors &&
      !appointmentData.selectedDoctorId
    ) {
      setAppointmentData((prev) => ({
        ...prev,

        selectedDoctorId:
          DEFAULT_ADMIN_DOCTOR.id,

        selectedDoctorName:
          DEFAULT_ADMIN_DOCTOR.fullName,

        selectedDoctorSpecialization:
          DEFAULT_ADMIN_DOCTOR.specialization,

        selectedDoctorPhoto:
          DEFAULT_ADMIN_DOCTOR.imageUrl,

        consultationFee:
          DEFAULT_ADMIN_DOCTOR.consultationFee,
      }));
    }
  }, [
    loadingDoctors,
    appointmentData.selectedDoctorId,
    setAppointmentData,
  ]);

  /*
  |--------------------------------------------------------------------------
  | DOCTOR SELECTION
  |--------------------------------------------------------------------------
  */

  const handleDoctorSelect = (doctorId) => {
    const doctor =
      doctorsForBooking.find(
        (item) =>
          String(item.id) ===
          String(doctorId),
      );

    if (!doctor) return;

    /*
     * Clear previously selected slot
     * when doctor changes.
     */

    setAvailableSlots([]);

    setAppointmentData((prev) => ({
      ...prev,

      selectedDoctorId:
        Number(doctor.id),

      selectedDoctorName:
        doctor.fullName,

      selectedDoctorSpecialization:
        doctor.specialization ||
        "General Consultation",

      selectedDoctorPhoto:
        doctor.imageUrl || "",

      consultationFee:
        Number(doctor.consultationFee) ||
        400,

      slot: "",
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | SLOT SELECTION
  |--------------------------------------------------------------------------
  */

  const handleSlotSelect = (slot) => {
    setAppointmentData((prev) => ({
      ...prev,

      appointmentDate:
        formatLocalDate(selectedDate),

      slot,
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | DATE CHANGE
  |--------------------------------------------------------------------------
  */

  const handleDateChange = (date) => {
    setSelectedDate(date);

    setAvailableSlots([]);

    setAppointmentData((prev) => ({
      ...prev,

      appointmentDate:
        formatLocalDate(date),

      slot: "",
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | LOAD SLOTS
  |--------------------------------------------------------------------------
  */

  // Queries backend slot availability whenever either the selected doctor or date changes.
  useEffect(() => {
    async function loadSlots() {
      if (
        !appointmentData.selectedDoctorId
      ) {
        setAvailableSlots([]);
        return;
      }

      try {
        setLoadingSlots(true);

        const date =
          formatLocalDate(selectedDate);

        const slots =
          await getAvailableSlots(
            appointmentData.selectedDoctorId,
            date,
          );

        setAvailableSlots(
          generateSlots(slots || []),
        );
      } catch (err) {
        console.error(
          "Failed to load appointment slots:",
          err?.response?.status || "request_error",
        );

        setAvailableSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    }

    loadSlots();
  }, [
    appointmentData.selectedDoctorId,
    selectedDate,
  ]);

  /*
  |--------------------------------------------------------------------------
  | CURRENT SELECTED DOCTOR
  |--------------------------------------------------------------------------
  */

  const selectedDoctor =
    doctorsForBooking.find(
      (doctor) =>
        String(doctor.id) ===
        String(
          appointmentData.selectedDoctorId,
        ),
    );

  /*
  |--------------------------------------------------------------------------
  | UI
  |--------------------------------------------------------------------------
  */

  return (
    <>
      {(doctorOpen || slotOpen) && (
        <div
          className="
            fixed
            inset-0
            z-40
            bg-black/40
            backdrop-blur-sm
          "
        />
      )}

      <div
        className="
          w-full
          rounded-3xl
          border
          border-border
          bg-card
          p-4
          shadow-xl
          sm:p-6
          lg:p-8
        "
      >
        {/* ============================================================ */}
        {/* HEADER */}
        {/* ============================================================ */}

        <div className="mb-8">
          <div
            className="
              mb-3
              inline-flex
              items-center
              rounded-full
              border
              border-green-500/20
              bg-green-500/10
              px-3
              py-1
              text-sm
              font-medium
              text-green-600
              dark:text-green-400
            "
          >
            Appointment Details
          </div>

          <h2
            className="
              text-2xl
              font-bold
              tracking-tight
              text-foreground
              sm:text-3xl
              lg:text-4xl
            "
          >
            Select Your Appointment
          </h2>

          <p
            className="
              mt-2
              max-w-2xl
              text-sm
              leading-6
              text-muted-foreground
              sm:text-base
            "
          >
            Choose your preferred date,
            doctor and consultation time.
          </p>
        </div>

        {/* ============================================================ */}
        {/* ADMIN INFORMATION */}
        {/* ============================================================ */}

        <div
          className="
            mb-8
            flex
            items-start
            gap-4
            rounded-2xl
            border
            border-blue-500/20
            bg-blue-500/5
            p-4
          "
        >
          <div
            className="
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-blue-500/10
              text-xl
            "
          >
            👨‍⚕️
          </div>

          <div>
            <p
              className="
                font-semibold
                text-foreground
              "
            >
              Karna Clinic Admin
            </p>

            <p
              className="
                mt-1
                text-sm
                leading-5
                text-muted-foreground
              "
            >
              The clinic admin is available
              for consultations and can be
              selected along with the clinic's
              doctors.
            </p>
          </div>
        </div>

        {/* ============================================================ */}
        {/* DATE + DOCTOR */}
        {/* ============================================================ */}

        <div
          className="
            grid
            gap-6
            lg:grid-cols-[1.1fr_0.9fr]
          "
        >
          {/* ========================================================== */}
          {/* DATE */}
          {/* ========================================================== */}

          <div
            className="
              rounded-2xl
              border
              border-border
              bg-background
              p-4
              sm:p-6
            "
          >
            <div className="mb-4">
              <h3
                className="
                  text-lg
                  font-semibold
                  text-foreground
                "
              >
                Select Date
              </h3>

              <p
                className="
                  mt-1
                  text-sm
                  text-muted-foreground
                "
              >
                Choose the day for your
                consultation.
              </p>
            </div>

            <div
              className="
                flex
                justify-center
                overflow-x-auto
                rounded-2xl
                border
                border-border
                bg-card
                p-2
                sm:p-4
              "
            >
              <Calendar
                onChange={handleDateChange}
                value={selectedDate}
                minDate={new Date()}
                tileDisabled={({ date }) => {
                  const today =
                    new Date();

                  today.setHours(
                    0,
                    0,
                    0,
                    0,
                  );

                  return date < today;
                }}
                className="appointment-calendar"
              />
            </div>
          </div>

          {/* ========================================================== */}
          {/* DOCTOR */}
          {/* ========================================================== */}

          <div
            className="
              rounded-2xl
              border
              border-border
              bg-background
              p-4
              sm:p-6
            "
          >
            <div className="mb-4">
              <h3
                className="
                  text-lg
                  font-semibold
                  text-foreground
                "
              >
                Select Doctor
              </h3>

              <p
                className="
                  mt-1
                  text-sm
                  text-muted-foreground
                "
              >
                Select the doctor for your
                consultation.
              </p>
            </div>

            {loadingDoctors ? (
              <div
                className="
                  flex
                  h-14
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-border
                  bg-card
                  text-sm
                  text-muted-foreground
                "
              >
                Loading doctors...
              </div>
            ) : (
              <>
                <Select
                  open={doctorOpen}
                  onOpenChange={setDoctorOpen}
                  value={
                    appointmentData.selectedDoctorId
                      ? String(
                          appointmentData.selectedDoctorId,
                        )
                      : ""
                  }
                  onValueChange={
                    handleDoctorSelect
                  }
                >
                  <SelectTrigger
                    className="
                      h-14
                      w-full
                      rounded-xl
                      border-border
                      bg-card
                    "
                  >
                    <SelectValue placeholder="Choose Doctor" />
                  </SelectTrigger>

                  <SelectContent
                    position="popper"
                    sideOffset={8}
                    className="
                      z-[60]
                      max-h-72
                      overflow-y-auto
                      rounded-2xl
                      border
                      border-border
                      bg-background
                      text-foreground
                      shadow-2xl
                    "
                  >
                    {doctorsForBooking.map(
                      (doctor) => (
                        <SelectItem
                          key={doctor.id}
                          value={String(
                            doctor.id,
                          )}
                        >
                          <div className="flex flex-col">
                            <span
                              className="
                                font-medium
                              "
                            >
                              {doctor.fullName}
                            </span>

                            <span
                              className="
                                text-xs
                                text-muted-foreground
                              "
                            >
                              {doctor.specialization ||
                                "General Consultation"}
                            </span>
                          </div>
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>

                {/* SELECTED DOCTOR */}

                {selectedDoctor && (
                  <div
                    className="
                      mt-4
                      rounded-2xl
                      border
                      border-green-500/20
                      bg-green-500/5
                      p-4
                    "
                  >
                    <div
                      className="
                        flex
                        items-center
                        gap-3
                      "
                    >
                      <div
                        className="
                          flex
                          h-12
                          w-12
                          shrink-0
                          items-center
                          justify-center
                          overflow-hidden
                          rounded-full
                          bg-green-500/10
                          text-xl
                        "
                      >
                        {selectedDoctor.imageUrl ? (
                          <img
                            src={
                              selectedDoctor.imageUrl
                            }
                            alt={
                              selectedDoctor.fullName
                            }
                            className="
                              h-full
                              w-full
                              object-cover
                            "
                          />
                        ) : (
                          "👨‍⚕️"
                        )}
                      </div>

                      <div className="min-w-0">
                        <div
                          className="
                            flex
                            items-center
                            gap-2
                          "
                        >
                          <p
                            className="
                              truncate
                              font-semibold
                              text-foreground
                            "
                          >
                            {
                              selectedDoctor.fullName
                            }
                          </p>

                          {selectedDoctor.isAdmin && (
                            <span
                              className="
                                rounded-full
                                bg-blue-500/10
                                px-2
                                py-0.5
                                text-[10px]
                                font-semibold
                                text-blue-600
                                dark:text-blue-400
                              "
                            >
                              ADMIN
                            </span>
                          )}
                        </div>

                        <p
                          className="
                            text-sm
                            text-muted-foreground
                          "
                        >
                          {
                            selectedDoctor.specialization
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* TIME SLOT */}
        {/* ============================================================ */}

        <div
          className="
            mt-6
            rounded-2xl
            border
            border-border
            bg-background
            p-4
            sm:p-6
          "
        >
          <div className="mb-4">
            <h3
              className="
                text-lg
                font-semibold
                text-foreground
              "
            >
              Select Time Slot
            </h3>

            <p
              className="
                mt-1
                text-sm
                text-muted-foreground
              "
            >
              Available consultation times for{" "}
              <span
                className="
                  font-medium
                  text-foreground
                "
              >
                {selectedDate.toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  },
                )}
              </span>
            </p>
          </div>

          {!appointmentData.selectedDoctorId ? (
            <div
              className="
                rounded-xl
                border
                border-dashed
                border-border
                p-5
                text-center
                text-sm
                text-muted-foreground
              "
            >
              Please select a doctor first.
            </div>
          ) : (
            <Select
              open={slotOpen}
              onOpenChange={setSlotOpen}
              value={
                appointmentData.slot || ""
              }
              onValueChange={
                handleSlotSelect
              }
            >
              <SelectTrigger
                className="
                  h-14
                  w-full
                  rounded-xl
                  border-border
                  bg-card
                "
              >
                <SelectValue placeholder="Choose Appointment Time" />
              </SelectTrigger>

              <SelectContent
                position="popper"
                sideOffset={8}
                className="
                  z-[60]
                  max-h-72
                  rounded-2xl
                  border
                  border-border
                  bg-background
                  text-foreground
                  shadow-2xl
                "
              >
                {loadingSlots ? (
                  <div
                    className="
                      p-4
                      text-center
                      text-sm
                      text-muted-foreground
                    "
                  >
                    Loading available slots...
                  </div>
                ) : availableSlots.length >
                  0 ? (
                  availableSlots.map(
                    (slot) => (
                      <SelectItem
                        key={slot}
                        value={slot}
                      >
                        {slot}
                      </SelectItem>
                    ),
                  )
                ) : (
                  <div
                    className="
                      p-4
                      text-center
                      text-sm
                      text-muted-foreground
                    "
                  >
                    No slots available for
                    this doctor on the selected
                    date.
                  </div>
                )}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* ============================================================ */}
        {/* SUMMARY */}
        {/* ============================================================ */}

        {appointmentData.slot &&
          appointmentData.selectedDoctorName && (
            <div
              className="
                mt-6
                overflow-hidden
                rounded-2xl
                border
                border-green-500/20
                bg-green-500/5
              "
            >
              <div
                className="
                  border-b
                  border-green-500/10
                  px-5
                  py-4
                "
              >
                <h3
                  className="
                    font-semibold
                    text-foreground
                  "
                >
                  Appointment Summary
                </h3>
              </div>

              <div
                className="
                  grid
                  gap-4
                  p-5
                  sm:grid-cols-2
                "
              >
                <div>
                  <p
                    className="
                      text-xs
                      text-muted-foreground
                    "
                  >
                    Doctor
                  </p>

                  <p
                    className="
                      mt-1
                      font-medium
                      text-foreground
                    "
                  >
                    {
                      appointmentData.selectedDoctorName
                    }
                  </p>
                </div>

                <div>
                  <p
                    className="
                      text-xs
                      text-muted-foreground
                    "
                  >
                    Specialization
                  </p>

                  <p
                    className="
                      mt-1
                      font-medium
                      text-foreground
                    "
                  >
                    {appointmentData.selectedDoctorSpecialization ||
                      "General Consultation"}
                  </p>
                </div>

                <div>
                  <p
                    className="
                      text-xs
                      text-muted-foreground
                    "
                  >
                    Date
                  </p>

                  <p
                    className="
                      mt-1
                      font-medium
                      text-foreground
                    "
                  >
                    {selectedDate.toLocaleDateString(
                      "en-IN",
                      {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      },
                    )}
                  </p>
                </div>

                <div>
                  <p
                    className="
                      text-xs
                      text-muted-foreground
                    "
                  >
                    Time
                  </p>

                  <p
                    className="
                      mt-1
                      font-medium
                      text-foreground
                    "
                  >
                    {appointmentData.slot}
                  </p>
                </div>

                <div
                  className="
                    sm:col-span-2
                  "
                >
                  <p
                    className="
                      text-xs
                      text-muted-foreground
                    "
                  >
                    Consultation Fee
                  </p>

                  <p
                    className="
                      mt-1
                      text-lg
                      font-bold
                      text-green-600
                      dark:text-green-400
                    "
                  >
                    ₹
                    {appointmentData.consultationFee ||
                      400}
                  </p>
                </div>
              </div>
            </div>
          )}

        {/* ============================================================ */}
        {/* BUTTONS */}
        {/* ============================================================ */}

        <div
          className="
            mt-8
            flex
            flex-col-reverse
            gap-3
            border-t
            border-border
            pt-6
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <Button
            variant="outline"
            onClick={prevStep}
            className="
              h-12
              rounded-xl
              px-6
            "
          >
            ← Previous
          </Button>

          <Button
            onClick={nextStep}
            disabled={
              !appointmentData.slot ||
              !appointmentData.selectedDoctorId
            }
            className="
              h-12
              rounded-xl
              px-8
            "
          >
            Continue →
          </Button>
        </div>
      </div>
    </>
  );
}