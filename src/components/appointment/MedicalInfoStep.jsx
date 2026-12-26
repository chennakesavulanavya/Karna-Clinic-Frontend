import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import { useAppointment } from "@/hooks/useAppointment";
import {
  REPORT_ACCEPT_ATTR,
  REPORT_MAX_COUNT,
  validateReportFiles,
} from "@/services/reportService";

/**
 * Booking Wizard — Step 2: Medical Information & Report Uploads.
 *
 * Captures symptom description (`issue`), previous test/scan notes (`investigations`),
 * and optional multi-file medical reports (`reports`) directly in `AppointmentContext`.
 *
 * Implementation notes:
 * - Unlike Step 1, this step does not use `react-hook-form` or `medicalSchema`
 *   (all fields are optional and controlled directly via `handleChange`).
 * - Files are stored in context as browser `File` objects under `appointmentData.reports`
 *   and uploaded sequentially to `POST /api/appointments/{id}/reports` only **after**
 *   Razorpay payment verification succeeds in `PaymentStep`. Because `AppointmentContext`
 *   persists state via `JSON.stringify`, reloading the browser before payment loses
 *   the underlying binary `File` data.
 *
 * @param {{ nextStep: Function, prevStep: Function }} props Wizard navigation callbacks.
 * @returns {JSX.Element} Medical history and file attachment form.
 */
export default function MedicalInfoStep({ nextStep, prevStep }) {
  const { appointmentData, setAppointmentData } = useAppointment();
  const [uploadError, setUploadError] = useState("");

  /**
   * Unified change handler for textareas and the multi-file `<input type="file">`.
   * Validates allowed extensions, 10 MB size cap, and max 5 files client-side for UX;
   * backend validates magic bytes and limits authoritatively on upload.
   */
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (files?.length) {
      const combined = [...(appointmentData.reports || []), ...Array.from(files)];
      const err = validateReportFiles(combined);
      if (err) {
        setUploadError(err);
        e.target.value = "";
        return;
      }
      setUploadError("");
      setAppointmentData((prev) => ({
        ...prev,
        [name]: combined,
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
            accept={REPORT_ACCEPT_ATTR}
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
            Allowed: PDF, JPG, JPEG, PNG, WebP. Maximum {REPORT_MAX_COUNT} files, 10 MB each.
          </p>

          {uploadError && (
            <p className="mt-2 text-sm font-medium text-red-600 dark:text-red-400">
              {uploadError}
            </p>
          )}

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
