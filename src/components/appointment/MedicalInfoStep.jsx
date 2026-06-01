import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import { useAppointment } from "@/hooks/useAppointment";

export default function MedicalInfoStep({ nextStep, prevStep }) {
  const { appointmentData, setAppointmentData } = useAppointment();

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (files?.length) {
      setAppointmentData((prev) => ({
        ...prev,
        [name]: [...(prev[name] || []), ...Array.from(files)],
      }));
    } else {
      setAppointmentData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleNext = () => {
    nextStep();
  };

  return (
    <div
      className="
      rounded-3xl
      border
      border-border
      bg-card
      p-10
      shadow-lg
      space-y-8
      transition-colors
      "
    >
      {/* HEADER */}
      <div>
        <h2 className="text-5xl font-bold text-foreground">
          Medical Information
        </h2>

        <p className="text-muted-foreground mt-3 text-lg">
          Provide your symptoms and previous reports.
        </p>
      </div>

      {/* ISSUE */}
      <div className="space-y-3">
        <Label className="text-foreground">Describe Your Issue</Label>

        <Textarea
          name="issue"
          rows={4}
          placeholder="Describe symptoms or concerns"
          value={appointmentData.issue || ""}
          onChange={handleChange}
          className="
          bg-background
          border-border
          text-foreground
          placeholder:text-muted-foreground
          rounded-xl
          "
        />
      </div>

      {/* INVESTIGATIONS */}
      <div className="space-y-3">
        <Label className="text-foreground">Previous Investigations</Label>

        <Textarea
          name="investigations"
          rows={4}
          placeholder="Mention scans, tests, reports, etc."
          value={appointmentData.investigations || ""}
          onChange={handleChange}
          className="
          bg-background
          border-border
          text-foreground
          placeholder:text-muted-foreground
          rounded-xl
          "
        />
      </div>

      {/* FILE UPLOAD */}
      <div className="space-y-3">
        <Label className="text-foreground">
          Upload Reports / Prescriptions
        </Label>

        <div
          className="
          border
          border-dashed
          border-border
          rounded-2xl
          p-6
          bg-background
          "
        >
          <input
            type="file"
            multiple
            name="reports"
            onChange={handleChange}
            className="
            block
            w-full
            text-sm
            text-foreground
            file:mr-4
            file:px-4
            file:py-2
            file:rounded-lg
            file:border-0
            file:bg-primary
            file:text-primary-foreground
            cursor-pointer
            "
          />

          <p className="text-muted-foreground text-sm mt-4">
            Upload scans, prescriptions, reports or medical images.
          </p>

          {appointmentData.reports?.length > 0 && (
            <div className="mt-4 space-y-1">
              {appointmentData.reports?.map((file, index) => (
                <div
                  key={index}
                  className="
      flex
      items-center
      justify-between
      text-sm
      "
                >
                  <span>✓ {file.name}</span>

                  <button
                    type="button"
                    onClick={() => {
                      setAppointmentData((prev) => ({
                        ...prev,
                        reports: prev.reports.filter((_, i) => i !== index),
                      }));
                    }}
                    className="
        text-red-500
        hover:text-red-700
        "
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* BUTTONS */}
      <div
        className="
        flex
        justify-between
        pt-6
        "
      >
        <Button type="button" variant="outline" onClick={prevStep}>
          Previous
        </Button>

        <Button type="button" onClick={handleNext}>
          Next
        </Button>
      </div>
    </div>
  );
}
