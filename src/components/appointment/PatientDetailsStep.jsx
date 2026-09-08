import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { patientSchema } from "@/validations/appointmentSchema";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import { useAppointment } from "@/hooks/useAppointment";

export default function PatientDetailsStep({
  nextStep,
  prevStep,
}) {
  const { appointmentData, setAppointmentData } =
    useAppointment();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(patientSchema),

    defaultValues: {
      fullName: appointmentData.fullName || "",
      age: appointmentData.age || "",
      phone: appointmentData.phone || "",
      email: appointmentData.email || "",
    },
  });

  const onSubmit = (data) => {
    setAppointmentData((prev) => ({
      ...prev,
      ...data,
    }));

    nextStep();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div
        className="
          rounded-3xl
          border
          border-border
          bg-card
          p-10
          shadow-sm
          space-y-8
        "
      >
        {/* HEADER */}
        <div className="mb-10">
          <h2 className="text-5xl font-bold text-foreground">
            Patient Details
          </h2>

          <p className="text-gray-400 mt-3 text-lg">
            Enter your personal information to continue.
          </p>
        </div>

        {/* FORM GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* FULL NAME */}
          <div className="space-y-2">
            <Label className="text-foreground">
              Full Name <span className="text-red-500">*</span>
            </Label>

            <Input
              type="text"
              placeholder="Enter full name"
              {...register("fullName")}
              className="
                bg-background
                border-border
                text-foreground
                placeholder:text-gray-500
              "
            />

            {errors.fullName && (
              <p className="text-red-500 text-sm">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* AGE */}
          <div className="space-y-2">
            <Label className="text-foreground">
              Age <span className="text-red-500">*</span>
            </Label>

            <Input
              type="number"
              placeholder="Enter age"
              {...register("age")}
              className="
                bg-background
                border-border
                text-foreground
                placeholder:text-gray-500
              "
            />

            {errors.age && (
              <p className="text-red-500 text-sm">
                {errors.age.message}
              </p>
            )}
          </div>

          {/* PHONE */}
          <div className="space-y-2">
            <Label className="text-foreground">
              Phone Number <span className="text-red-500">*</span>
            </Label>

            <Input
              type="tel"
              placeholder="Enter phone number"
              maxLength={10}
              {...register("phone")}
              onInput={(e) => {
                e.target.value = e.target.value
                  .replace(/\D/g, "")
                  .slice(0, 10);

                setValue("phone", e.target.value);
              }}
              className="
                bg-background
                border-border
                text-foreground
                placeholder:text-gray-500
              "
            />

            {errors.phone && (
              <p className="text-red-500 text-sm">
                {errors.phone.message}
              </p>
            )}
          </div>

          {/* EMAIL - OPTIONAL */}
          <div className="space-y-2">
            <Label className="text-foreground">
              Email Address{" "}
              <span className="text-gray-400 text-sm font-normal">
                (Optional)
              </span>
            </Label>

            <Input
              type="email"
              placeholder="Enter email address (optional)"
              {...register("email")}
              className="
                bg-background
                border-border
                text-foreground
                placeholder:text-gray-500
              "
            />

            {errors.email && (
              <p className="text-red-500 text-sm">
                {errors.email.message}
              </p>
            )}
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex items-center justify-between mt-12">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled
            className="
              border-white/20
              text-foreground
              bg-transparent
            "
          >
            Previous
          </Button>

          <Button
            type="submit"
            className="
              bg-white
              text-black
              hover:bg-gray-200
            "
          >
            Next
          </Button>
        </div>
      </div>
    </form>
  );
}