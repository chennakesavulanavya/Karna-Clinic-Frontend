import { useEffect, useState } from "react";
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

export default function SlotSelectionStep({
  doctors = [],
  loadingDoctors,
  nextStep,
  prevStep,
}) {
  const { appointmentData, setAppointmentData } = useAppointment();

  const [doctorOpen, setDoctorOpen] = useState(false);
  const [slotOpen, setSlotOpen] = useState(false);

  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const availableDoctors = doctors.filter((doctor) => doctor.available);

  const [selectedDate, setSelectedDate] = useState(
    appointmentData?.appointmentDate
      ? new Date(appointmentData.appointmentDate)
      : new Date(),
  );

  const generateSlots = (backendSlots) => {
    const now = new Date();

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const selected = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
    );

    if (selected.getTime() !== today.getTime()) {
      return backendSlots;
    }

    return backendSlots.filter((slot) => {
      const [time, period] = slot.split(" ");

      let [hour, minute] = time.split(":").map(Number);

      if (period === "PM" && hour !== 12) hour += 12;

      if (period === "AM" && hour === 12) hour = 0;

      const slotDate = new Date(selected);

      slotDate.setHours(hour, minute, 0, 0);

      return slotDate > now;
    });
  };

  const handleDoctorSelect = (doctorId) => {
    const doctor = availableDoctors.find(
      (item) => String(item.id) === String(doctorId),
    );

    if (!doctor) return;

    setAppointmentData((prev) => ({
      ...prev,

      selectedDoctorId: Number(doctor.id),

      selectedDoctorName: doctor.fullName,

      selectedDoctorSpecialization: doctor.specialization,

      selectedDoctorPhoto: doctor.imageUrl || "",

      consultationFee: Number(doctor.consultationFee) || 350,
    }));
  };

  const handleSlotSelect = (slot) => {
    setAppointmentData((prev) => ({
      ...prev,

      appointmentDate: selectedDate.toISOString().split("T")[0],

      slot,
    }));
  };

  useEffect(() => {
    async function loadSlots() {
      if (!appointmentData.selectedDoctorId) {
        setAvailableSlots([]);
        return;
      }

      try {
        setLoadingSlots(true);

        const slots = await getAvailableSlots(
          appointmentData.selectedDoctorId,
          selectedDate.toISOString().split("T")[0],
        );

        setAvailableSlots(generateSlots(slots));
      } catch (err) {
        console.error(err);
        setAvailableSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    }

    loadSlots();
  }, [appointmentData.selectedDoctorId, selectedDate]);

  return (
    <>
      {(doctorOpen || slotOpen) && (
        <div
          className="
        fixed
        inset-0
        bg-background/60
        backdrop-blur-sm
        z-40
      "
        />
      )}

      <div
        className="
      rounded-3xl
      bg-card
      p-4
      sm:p-6
      lg:p-10
      border
      border-border
      shadow-lg
      space-y-6
      sm:space-y-8
      "
      >
        {/* HEADER */}

        <div>
          <h2
            className="
          text-3xl
          sm:text-4xl
          lg:text-5xl
          font-bold
          "
          >
            Select Appointment Slot
          </h2>

          <p
            className="
          text-muted-foreground
          mt-3
          "
          >
            Choose date, doctor and available time.
          </p>
        </div>

        {/* DATE SELECTION */}

        <div className="space-y-3">
          <label className="text-lg font-semibold">Select Date</label>

          <div
            className="
    flex
    justify-center
    rounded-2xl
    border
    border-border
    bg-card
    p-2
    sm:p-5
    overflow-x-auto
  "
          >
            <Calendar
              onChange={(date) => {
                setSelectedDate(date);

                setAppointmentData((prev) => ({
                  ...prev,
                  appointmentDate: date.toISOString().split("T")[0],
                  slot: "",
                }));
              }}
              value={selectedDate}
              minDate={new Date()}
              tileDisabled={({ date }) => {
                const today = new Date();

                today.setHours(0, 0, 0, 0);

                return date < today;
              }}
              className="appointment-calendar"
            />
          </div>
        </div>

        {/* DOCTOR SELECTION */}

        <div className="space-y-3">
          <label className="text-lg font-semibold">Select Doctor</label>

          <Select
            open={doctorOpen}
            onOpenChange={setDoctorOpen}
            value={
              appointmentData.selectedDoctorId
                ? String(appointmentData.selectedDoctorId)
                : ""
            }
            onValueChange={handleDoctorSelect}
          >
            <SelectTrigger
              className="
        w-full
        h-14
        rounded-xl
        bg-background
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
        bg-background/95
        backdrop-blur-md
        text-foreground
        shadow-2xl
      "
            >
              {loadingDoctors ? (
                <div className="p-3 text-center text-muted-foreground">
                  Loading doctors...
                </div>
              ) : availableDoctors.length === 0 ? (
                <div className="p-3 text-center text-muted-foreground">
                  No doctors available.
                </div>
              ) : (
                availableDoctors.map((doctor) => (
                  <SelectItem key={doctor.id} value={String(doctor.id)}>
                    {doctor.fullName}
                    {" • "}
                    {doctor.specialization}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        {/*Time SLOT SELECTION*/}
        <div className="space-y-3">
          <label className="text-lg font-semibold">Select Time Slot</label>

          <Select
            open={slotOpen}
            onOpenChange={setSlotOpen}
            value={appointmentData.slot || ""}
            onValueChange={handleSlotSelect}
          >
            <SelectTrigger className="w-full h-14 rounded-xl">
              <SelectValue placeholder="Choose Appointment Time" />
            </SelectTrigger>

            <SelectContent
              position="popper"
              sideOffset={8}
              className="z-[60] max-h-72 rounded-2xl border border-border bg-background/95 text-foreground backdrop-blur-md shadow-2xl"
            >
              {loadingSlots ? (
                <div className="p-3 text-center text-muted-foreground">
                  Loading available slots...
                </div>
              ) : availableSlots.length > 0 ? (
                availableSlots.map((slot) => (
                  <SelectItem key={slot} value={slot}>
                    {slot}
                  </SelectItem>
                ))
              ) : (
                <div className="p-3 text-center text-muted-foreground">
                  No slots available for this doctor.
                </div>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* SUMMARY */}

        {appointmentData.slot && appointmentData.selectedDoctorName && (
          <div
            className="
            rounded-2xl
            border
            border-green-500/20
            bg-green-500/10
            dark:bg-green-500/5
            p-5
            text-green-700
            space-y-2
            dark:text-green-400
            "
          >
            <p>
              <strong>Doctor:</strong> {appointmentData.selectedDoctorName}
            </p>

            <p>
              <strong>Date:</strong> {selectedDate.toDateString()}
            </p>

            <p>
              <strong>Time:</strong> {appointmentData.slot}
            </p>

            <p>
              <strong>Consultation Fee:</strong> ₹
              {appointmentData.consultationFee}
            </p>
          </div>
        )}

        {/* BUTTONS */}

        <div
          className="
        flex
        justify-between
        pt-6
        "
        >
          <Button variant="outline" onClick={prevStep}>
            Previous
          </Button>

          <Button
            onClick={nextStep}
            disabled={
              !appointmentData.slot || !appointmentData.selectedDoctorId
            }
          >
            Next
          </Button>
        </div>
      </div>
    </>
  );
}
