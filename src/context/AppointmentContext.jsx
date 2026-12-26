import { useEffect, useState } from "react";

import { AppointmentContext } from "./appointment-context";

/** `localStorage` key used to persist draft booking data across page refreshes. */
const STORAGE_KEY = "appointmentData";

/**
 * Baseline shape for an appointment draft before the patient fills any step.
 *
 * Note: `consultationFee` defaults to `350` here, while `SlotSelectionStep`
 * defaults the hardcoded admin doctor to `400`. `files` is initialized here,
 * whereas `MedicalInfoStep` currently appends uploads under `reports`.
 */
const defaultAppointmentData = {
  // Patient Details
  fullName: "",
  age: "",
  gender: "",
  phone: "",
  email: "",

  // Medical Information
  issue: "",
  investigations: "",

  // Consent
  consent: false,

  // Slot Selection
  selectedDate: null,
  appointmentDate: "",
  slot: "",

  // Doctor Selection
  selectedDoctorId: "",
  selectedDoctorName: "",
  selectedDoctorSpecialization: "",
  selectedDoctorPhoto: "",
  consultationFee: 350,

  // Files
  files: [],
};

/**
 * Context provider that manages multi-step appointment booking state globally.
 *
 * Mounted in `src/main.jsx` so every step inside `AppointmentWizard` can read
 * and update shared booking data without prop drilling, while surviving browser
 * refreshes via `localStorage`.
 *
 * Important behavior note:
 * - Persists patient details (name, phone, email, issue, investigations) in
 *   browser `localStorage` until `clearAppointmentData` is called.
 * - Because `JSON.stringify` cannot serialize browser `File` objects, any
 *   attached files stored in state become plain `{}` objects after a reload.
 *
 * @param {{ children: React.ReactNode }} props React subtree consuming the booking context.
 * @returns {JSX.Element} Provider exposing `{ appointmentData, setAppointmentData, clearAppointmentData }`.
 */
export function AppointmentProvider({
  children,
}) {
  // Lazy initializer reads `localStorage` only once on mount instead of on every re-render.
  // Merging onto `defaultAppointmentData` preserves newly added default keys for older saved drafts.
  const [appointmentData, setAppointmentData] =
    useState(() => {
      try {
        const savedData =
          localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
          return defaultAppointmentData;
        }

        return {
          ...defaultAppointmentData,
          ...JSON.parse(savedData),
        };
      } catch (error) {
        // Recover cleanly from corrupted JSON or blocked storage by resetting to defaults.
        console.error(
          "Unable to restore appointment data:",
          error?.name || "storage_error"
        );

        localStorage.removeItem(STORAGE_KEY);

        return defaultAppointmentData;
      }
    });

  /* ----------------------------
      Persist Appointment Data
  -----------------------------*/

  // Synchronize every state change back to `localStorage` so step navigation or refresh keeps user input.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(appointmentData)
      );
    } catch (error) {
      // Storage quota or privacy-mode errors are logged without crashing the booking flow.
      console.error(
        "Unable to save appointment data:",
        error?.name || "storage_error"
      );
    }
  }, [appointmentData]);

  /* ----------------------------
      Clear Appointment
  -----------------------------*/

  /**
   * Clears both draft booking data and the saved wizard step index.
   *
   * Called by `PaymentStep` immediately after a booking succeeds so the next
   * appointment starts fresh at Step 1 with empty fields.
   */
  const clearAppointmentData = () => {
    localStorage.removeItem(STORAGE_KEY);

    localStorage.removeItem("appointmentStep");

    setAppointmentData(defaultAppointmentData);
  };

  const [pendingReportFiles, setPendingReportFilesState] = useState([]);

  const setPendingReportFiles = (files) => {
    setPendingReportFilesState(Array.isArray(files) ? files : []);
  };

  const clearPendingReportFiles = () => {
    setPendingReportFilesState([]);
  };

  return (
    <AppointmentContext.Provider
      value={{
        appointmentData,
        setAppointmentData,
        clearAppointmentData,
        pendingReportFiles,
        setPendingReportFiles,
        clearPendingReportFiles,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
}