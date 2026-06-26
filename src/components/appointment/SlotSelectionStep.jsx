import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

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

  const adminDoctor = {
    id: "admin-doctor",
    fullName: "Dr. Sravanthi Niveditha",
    specialization: "General Consultation",
    consultationFee: 350,
    available: true,
    imageUrl: "",
  };

  const availableDoctors = [
    adminDoctor,
    ...doctors.filter(
      (doctor) => doctor.available && doctor.id !== "admin-doctor",
    ),
  ];

  const [selectedDate, setSelectedDate] = useState(
    appointmentData?.appointmentDate
      ? new Date(appointmentData.appointmentDate)
      : new Date(),
  );

  const slots = [];

  for (let hour = 9; hour <= 16; hour++) {
    slots.push(
      `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? "PM" : "AM"}`,
    );

    if (hour !== 16) {
      slots.push(
        `${hour > 12 ? hour - 12 : hour}:30 ${hour >= 12 ? "PM" : "AM"}`,
      );
    }
  }

  const handleDoctorSelect = (doctorId) => {
    const doctor = availableDoctors.find(
      (item) => String(item.id) === String(doctorId),
    );

    if (!doctor) return;

    setAppointmentData((prev) => ({
      ...prev,

      selectedDoctorId: doctor.id,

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
              onChange={setSelectedDate}
              value={selectedDate}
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
              {slots.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot}
                </SelectItem>
              ))}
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
