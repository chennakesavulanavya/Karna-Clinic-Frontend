import { useState } from "react";
import Calendar from "react-calendar";

import "react-calendar/dist/Calendar.css";

import { Button } from "@/components/ui/button";
import { useAppointment } from "@/hooks/useAppointment";

export default function SlotSelectionStep({
  nextStep,
  prevStep,
}) {
  const {
    appointmentData,
    setAppointmentData,
  } = useAppointment();

  /*
    IMPORTANT FIX:
    Use appointmentDate consistently
  */
  const [selectedDate, setSelectedDate] =
    useState(
      appointmentData?.appointmentDate
        ? new Date(
            appointmentData.appointmentDate
          )
        : new Date()
    );

  const slots = [];

  for (let hour = 9; hour <= 16; hour++) {
    slots.push(
      `${hour > 12 ? hour - 12 : hour}:00 ${
        hour >= 12 ? "PM" : "AM"
      }`
    );

    if (hour !== 16) {
      slots.push(
        `${hour > 12 ? hour - 12 : hour}:30 ${
          hour >= 12 ? "PM" : "AM"
        }`
      );
    }
  }

  /*
    FINAL FIX:
    Save appointmentDate properly
  */
  const handleSlotSelect = (slot) => {
    setAppointmentData((prev) => ({
      ...prev,

      appointmentDate:
        selectedDate
          .toISOString()
          .split("T")[0],

      slot,
    }));
  };

  return (
    <div
      className="
      rounded-3xl
      bg-card
      p-10
      border
      border-white/10
      shadow-lg
      space-y-8
      "
    >
      {/* HEADER */}
      <div>
        <h2
          className="
          text-5xl
          font-bold
          text-white
          "
        >
          Select Appointment Slot
        </h2>

        <p
          className="
          text-gray-400
          mt-3
          "
        >
          Choose date and available
          time.
        </p>
      </div>

      {/* CALENDAR */}
      <div className="flex justify-center">
        <div
          className="
          bg-black
          p-4
          rounded-2xl
          border
          border-white/10
          "
        >
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
          />
        </div>
      </div>

      {/* SLOTS */}
      <div
        className="
        grid
        grid-cols-2
        md:grid-cols-3
        gap-4
        "
      >
        {slots.map((slot) => {
          const active =
            appointmentData.slot === slot;

          return (
            <Button
              key={slot}
              type="button"
              variant="outline"
              onClick={() =>
                handleSlotSelect(slot)
              }
              className={`
h-14
rounded-xl
font-semibold
transition-all

${
  active
    ? `
bg-primary
text-primary-foreground
border-primary
shadow-md
`
    : `
bg-card
text-foreground
border-border
hover:bg-muted
`
}
`}
            >
              {slot}
            </Button>
          );
        })}
      </div>

      {/* SELECTED SLOT */}
      {appointmentData.slot && (
        <div
          className="
          text-green-400
          font-medium
          "
        >
          Selected:{" "}
          {selectedDate.toDateString()}
          {" • "}
          {appointmentData.slot}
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
        <Button
          variant="outline"
          onClick={prevStep}
        >
          Previous
        </Button>

        <Button
          onClick={nextStep}
          disabled={!appointmentData.slot}
        >
          Next
        </Button>
      </div>
    </div>
  );
}