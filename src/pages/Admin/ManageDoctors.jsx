import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Edit3,
  Mail,
  Phone,
  Plus,
  Save,
  Stethoscope,
  Trash2,
  User,
  Users,
  X,
  XCircle,
} from "lucide-react";

import {
  getAllDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  toggleDoctorStatus,
  setDoctorActive,
  getDoctorUpcomingAppointments,
  reassignAppointment,
  extractApiErrorMessage,
  uploadDoctorImage,
} from "@/services/doctorService";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import AdminLayout from "@/layouts/AdminLayout";

/**
 * Admin doctor management page (`/admin/doctors`).
 *
 * Supports full CRUD (`getAllDoctors`, `createDoctor`, `updateDoctor`, `deleteDoctor`),
 * availability toggling (`toggleDoctorStatus`), and profile photo uploads directly
 * to Supabase Storage (`uploadDoctorImage` → `doctor-images` bucket) so images persist
 * across backend container restarts.
 *
 * Uses Radix `Dialog` modals to confirm doctor updates (`showEditConfirm`) and
 * deletions (`deleteDoctorId`).
 *
 * Documented implementation notes:
 * - `startEditing` normalizes missing `phone` to `""` (fixed in Phase 3.5.14 / P3513-LOW-03).
 * - `confirmUpdateDoctor` invokes `handleSubmit(new Event("submit"))` directly.
 *
 * @returns {JSX.Element} Doctor management page inside `AdminLayout`.
 */
export default function ManageDoctors() {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [editingDoctor, setEditingDoctor] = useState(null);

  const [showEditConfirm, setShowEditConfirm] = useState(false);

  const [deleteDoctorId, setDeleteDoctorId] = useState(null);
  const [deactivateDoctor, setDeactivateDoctor] = useState(null);
  const [statusError, setStatusError] = useState("");
  const [reassignDoctor, setReassignDoctor] = useState(null);
  const [upcomingItems, setUpcomingItems] = useState([]);
  const [loadingUpcoming, setLoadingUpcoming] = useState(false);
  const [selectedTargets, setSelectedTargets] = useState({});
  const [reassignReasons, setReassignReasons] = useState({});
  const [reassignFeedback, setReassignFeedback] = useState("");
  const [submittingApptId, setSubmittingApptId] = useState(null);

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

  /*
  |--------------------------------------------------------------------------
  | FORM DATA
  |--------------------------------------------------------------------------
  */

  const initialFormData = {
    fullName: "",
    specialization: "",
    qualification: "",
    experience: "",
    bio: "",
    consultationFee: 400,
    displayOrder: 1,
    available: true,
    email: "",
    phone: "",
    password: "",
  };

  const [formData, setFormData] = useState(initialFormData);

  /*
  |--------------------------------------------------------------------------
  | DOCTOR IMAGE
  |--------------------------------------------------------------------------
  */

  /**
   * Resolves doctor photo URLs across both storage eras:
   * - Absolute `http*` URLs served directly from Supabase Storage (`doctor-images`).
   * - Legacy backend-relative `/uploads/...` paths prefixed with `API_BASE_URL`.
   */
  const getDoctorImage = (imageUrl) => {
    if (!imageUrl) {
      return "https://placehold.co/300x300?text=Doctor";
    }

    if (imageUrl.startsWith("http")) {
      return imageUrl;
    }

    return `${API_BASE_URL}${imageUrl}`;
  };

  /*
  |--------------------------------------------------------------------------
  | LOAD DOCTORS
  |--------------------------------------------------------------------------
  */

  // Fetches all doctors (both available and unavailable) so admins can re-enable hidden profiles.
  async function loadDoctors() {
    try {
      const data = await getAllDoctors();

      setDoctors(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load doctors:", error?.response?.status || "request_error");
    }
  }

  useEffect(() => {
    const fetchDoctors = async () => {
      await loadDoctors();
    };

    fetchDoctors();
  }, []);

  /*
  |--------------------------------------------------------------------------
  | IMAGE SELECT
  |--------------------------------------------------------------------------
  */

  /** Captures the chosen file for upload and creates a temporary browser object URL for instant preview. */
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  /*
  |--------------------------------------------------------------------------
  | FORM FIELD HELPER
  |--------------------------------------------------------------------------
  */

  /** Functional state updater merging a single edited field without clobbering sibling form values. */
  const updateFormField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | SUBMIT
  |--------------------------------------------------------------------------
  */

  /**
   * Shared create/update submission handler.
   * Uploads any newly selected photo to Supabase Storage *first* so the backend
   * record receives the persisted public URL rather than binary file data.
   * Preserves `editingDoctor.imageUrl` when updating without selecting a new photo,
   * and omits blank password enforcement on edit so existing BCrypt hashes stay intact.
   */
  async function handleSubmit(e) {
    e.preventDefault();

    if (!editingDoctor && !selectedFile) {
      alert("Doctor photo is required");
      return;
    }

    if (
      !formData.fullName.trim() ||
      !formData.specialization.trim() ||
      !formData.qualification.trim() ||
      !formData.experience.trim() ||
      !formData.bio.trim() ||
      !formData.email.trim()
    ) {
      alert("Please fill all required fields");
      return;
    }

    if (!editingDoctor && !formData.password.trim()) {
      alert("Password is required");
      return;
    }

    if (formData.consultationFee <= 0) {
      alert("Consultation fee must be greater than 0");
      return;
    }

    try {
      setLoading(true);

      let imageUrl = "";

      /*
      |--------------------------------------------------------------------------
      | UPLOAD IMAGE
      |--------------------------------------------------------------------------
      */

      if (selectedFile) {
        imageUrl = await uploadDoctorImage(selectedFile);
      }

      /*
      |--------------------------------------------------------------------------
      | UPDATE
      |--------------------------------------------------------------------------
      */

      if (editingDoctor) {
        const isEditingInactive = editingDoctor.active === false;
        await updateDoctor(editingDoctor.id, {
          fullName: formData.fullName,
          specialization: formData.specialization,
          qualification: formData.qualification,
          experience: formData.experience,
          bio: formData.bio,
          consultationFee: Number(formData.consultationFee),
          imageUrl: imageUrl || editingDoctor.imageUrl,
          available: isEditingInactive ? false : formData.available,
          displayOrder: formData.displayOrder,
          email: formData.email,
          phone: (formData.phone || "").trim() || null,
          password: formData.password,
        });

        alert("Doctor Updated Successfully");
      } else {
        /*
        |--------------------------------------------------------------------------
        | CREATE
        |--------------------------------------------------------------------------
        */

        await createDoctor({
          fullName: formData.fullName,
          specialization: formData.specialization,
          qualification: formData.qualification,
          experience: formData.experience,
          bio: formData.bio,
          consultationFee: Number(formData.consultationFee),
          imageUrl,
          available: true,
          displayOrder: doctors.length + 1,
          email: formData.email,
          phone: (formData.phone || "").trim() || null,
          password: formData.password,
        });

        alert("Doctor Added Successfully");
      }

      resetForm();

      await loadDoctors();
    } catch (error) {
      console.error("Doctor save failed:", error?.response?.status || "request_error");

      alert(extractApiErrorMessage(error, "Operation Failed"));
    } finally {
      setLoading(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | RESET FORM
  |--------------------------------------------------------------------------
  */

  const resetForm = () => {
    setFormData({
      ...initialFormData,
      displayOrder: doctors.length + 1,
    });

    setEditingDoctor(null);
    setSelectedFile(null);
    setImagePreview("");
  };

  /*
  |--------------------------------------------------------------------------
  | EDIT DOCTOR
  |--------------------------------------------------------------------------
  */

  /**
   * Populates the form with an existing doctor's fields, clears `password` so
   * admins only send a new password when explicitly changing it, and scrolls
   * smoothly back to the top form.
   */
  const startEditing = (doctor) => {
    setEditingDoctor(doctor);

    setFormData({
      fullName: doctor.fullName || "",
      specialization: doctor.specialization || "",
      qualification: doctor.qualification || "",
      experience: doctor.experience || "",
      bio: doctor.bio || "",
      consultationFee: doctor.consultationFee || 400,
      available: doctor.available,
      displayOrder: doctor.displayOrder || 1,
      email: doctor.email || "",
      phone: doctor.phone?.trim() || "",
      password: "",
    });

    setSelectedFile(null);
    setImagePreview(getDoctorImage(doctor.imageUrl));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /*
  |--------------------------------------------------------------------------
  | UPDATE CONFIRMATION
  |--------------------------------------------------------------------------
  */

  /** Closes the update confirmation dialog and delegates to `handleSubmit` with a synthetic event. */
  const confirmUpdateDoctor = async () => {
    setShowEditConfirm(false);

    await handleSubmit(new Event("submit"));
  };

  /*
  |--------------------------------------------------------------------------
  | DELETE
  |--------------------------------------------------------------------------
  */

  /** Confirms deletion of `deleteDoctorId`, clears modal state, and refreshes the directory. */
  const handleDeleteDoctor = async () => {
    try {
      setStatusError("");
      await deleteDoctor(deleteDoctorId);

      setDeleteDoctorId(null);

      await loadDoctors();
    } catch (error) {
      console.error("Doctor delete failed:", error?.response?.status || "request_error");
      setDeleteDoctorId(null);
      const msg = extractApiErrorMessage(error, "Failed to delete doctor.");
      setStatusError(msg);
      alert(msg);
    }
  };

  /** Opens confirmation modal before deactivating, or reactivates directly. */
  const handleToggleActive = async (doctor) => {
    const nextActive = doctor.active === false;
    if (!nextActive) {
      if (doctor.isAdmin) {
        setStatusError("The designated admin doctor account cannot be deactivated.");
        return;
      }
      setDeactivateDoctor(doctor);
      return;
    }
    await executeSetDoctorActive(doctor, true);
  };

  const executeSetDoctorActive = async (doctor, nextActive) => {
    try {
      setStatusError("");
      setDeactivateDoctor(null);
      await setDoctorActive(doctor.id, nextActive);
      await loadDoctors();
      if (!nextActive) {
        await openReassignmentReview({ ...doctor, active: false, available: false });
      }
    } catch (error) {
      console.error("Doctor active update failed:", error?.response?.status || "request_error");
      setStatusError(extractApiErrorMessage(error, "Failed to update doctor account status."));
    }
  };

  const openReassignmentReview = async (doctor) => {
    setReassignDoctor(doctor);
    setReassignFeedback("");
    setSelectedTargets({});
    setReassignReasons({});
    setLoadingUpcoming(true);
    try {
      const items = await getDoctorUpcomingAppointments(doctor.id);
      setUpcomingItems(Array.isArray(items) ? items : []);
    } catch (error) {
      setUpcomingItems([]);
      setReassignFeedback(extractApiErrorMessage(error, "Failed to load upcoming appointments."));
    } finally {
      setLoadingUpcoming(false);
    }
  };

  const handleConfirmReassign = async (item, leaveForAdmin = false) => {
    const targetDoctorId = selectedTargets[item.id];
    if (!leaveForAdmin && !targetDoctorId) {
      setReassignFeedback("Select an eligible target doctor before confirming reassignment.");
      return;
    }
    setSubmittingApptId(item.id);
    setReassignFeedback("");
    try {
      const result = await reassignAppointment(item.id, {
        targetDoctorId: leaveForAdmin ? null : Number(targetDoctorId),
        expectedPreviousDoctorId: item.currentDoctorId,
        reason: reassignReasons[item.id] || "",
        leaveForAdmin,
      });
      setReassignFeedback(
        leaveForAdmin
          ? `${item.appointmentId} left intact for admin handling.`
          : `${item.appointmentId} reassigned to ${result.newDoctorName}. Calendar: ${result.calendarSyncStatus}, Patient: ${result.patientNotifyStatus} (Email: ${result.patientEmailNotifyStatus}, WA: ${result.patientWhatsappNotifyStatus}), Doctor: ${result.doctorNotifyStatus} (Email: ${result.doctorEmailNotifyStatus}, WA: ${result.doctorWhatsappNotifyStatus}).`,
      );
      if (reassignDoctor) {
        const refreshed = await getDoctorUpcomingAppointments(reassignDoctor.id);
        setUpcomingItems(Array.isArray(refreshed) ? refreshed : []);
      }
    } catch (error) {
      setReassignFeedback(extractApiErrorMessage(error, "Could not reassign appointment."));
    } finally {
      setSubmittingApptId(null);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | STATS
  |--------------------------------------------------------------------------
  */

  const totalDoctors = doctors.length;

  const accountActiveDoctors = doctors.filter((doctor) => doctor.active !== false).length;

  const acceptingBookingsDoctors = doctors.filter(
    (doctor) => doctor.active !== false && doctor.available,
  ).length;

  const deactivatedDoctors = totalDoctors - accountActiveDoctors;

  /*
  |--------------------------------------------------------------------------
  | RENDER
  |--------------------------------------------------------------------------
  */

  return (
    <AdminLayout>
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-white">
        <div className="mx-auto w-full max-w-[1500px] p-4 sm:p-6 lg:p-8">
          {/* ================================================================
              HEADER
          ================================================================ */}

          <div className="mb-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-400">
                  <Stethoscope size={18} />
                  Admin Portal
                </div>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  Manage Doctors
                </h1>

                <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-600 dark:text-slate-400 sm:text-base">
                  Manage doctor profiles, availability, consultation details and
                  clinic team members.
                </p>
              </div>

              <button
                onClick={() => navigate("/admin/dashboard")}
                className="
                  inline-flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-slate-300 dark:border-slate-700
                  bg-white dark:bg-slate-900
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-slate-900 dark:text-white
                  transition
                  hover:border-slate-400 dark:border-slate-600
                  hover:bg-slate-100 dark:hover:bg-slate-800
                  sm:w-auto
                "
              >
                <ArrowLeft size={18} />
                Back to Dashboard
              </button>
            </div>
          </div>

          {/* ================================================================
              STATS
          ================================================================ */}

          {statusError && (
            <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
              {statusError}
            </div>
          )}

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-4">
            <StatCard
              icon={<Users size={20} />}
              label="Total Doctors"
              value={totalDoctors}
              iconClass="bg-blue-500/10 text-blue-400"
            />

            <StatCard
              icon={<CheckCircle2 size={20} />}
              label="Account Active"
              value={accountActiveDoctors}
              iconClass="bg-emerald-500/10 text-emerald-400"
            />

            <StatCard
              icon={<CheckCircle2 size={20} />}
              label="Accepting Bookings"
              value={acceptingBookingsDoctors}
              iconClass="bg-green-500/10 text-green-400"
            />

            <StatCard
              icon={<XCircle size={20} />}
              label="Deactivated"
              value={deactivatedDoctors}
              iconClass="bg-red-500/10 text-red-400"
            />
          </div>

          {/* ================================================================
              ADD / EDIT DOCTOR
          ================================================================ */}

          <form
            onSubmit={(e) => {
              e.preventDefault();

              if (editingDoctor) {
                setShowEditConfirm(true);
              } else {
                handleSubmit(e);
              }
            }}
            className="
              mb-10
              overflow-hidden
              rounded-2xl
              border
              border-slate-200 dark:border-slate-800
              bg-white dark:bg-slate-900
              shadow-xl
            "
          >
            {/* FORM HEADER */}

            <div className="border-b border-slate-200 dark:border-slate-800 p-5 sm:p-6 lg:p-7">
              <div className="flex items-start gap-4">
                <div
                  className="
                    flex
                    h-12
                    w-12
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-green-500/10
                    text-green-400
                  "
                >
                  {editingDoctor ? <Edit3 size={22} /> : <Plus size={22} />}
                </div>

                <div>
                  <h2 className="text-xl font-bold sm:text-2xl">
                    {editingDoctor ? "Edit Doctor" : "Add New Doctor"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {editingDoctor
                      ? "Update the doctor's profile and account information."
                      : "Add a new doctor to the Karna Clinic team."}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-8 p-5 sm:p-6 lg:p-7">
              {/* ============================================================
                  PROFILE IMAGE
              ============================================================ */}

              <div>
                <div className="mb-4">
                  <h3 className="text-base font-semibold">
                    Doctor Profile Photo
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Upload a professional profile image for the doctor.
                  </p>
                </div>

                <label
                  className="
                    flex
                    min-h-[230px]
                    cursor-pointer
                    flex-col
                    items-center
                    justify-center
                    rounded-2xl
                    border-2
                    border-dashed
                    border-slate-300 dark:border-slate-700
                    bg-slate-50 dark:bg-slate-950
                    px-5
                    py-8
                    text-center
                    transition
                    hover:border-green-500/50
                    hover:bg-slate-100 dark:hover:bg-slate-50 dark:bg-slate-950/80
                  "
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                  />

                  {imagePreview ? (
                    <div className="flex flex-col items-center">
                      <div className="relative">
                        <img
                          src={imagePreview}
                          alt="Doctor Preview"
                          className="
                            h-36
                            w-36
                            rounded-2xl
                            border
                            border-slate-300 dark:border-slate-700
                            object-cover
                            shadow-lg
                          "
                        />

                        <div
                          className="
                            absolute
                            -bottom-2
                            -right-2
                            flex
                            h-9
                            w-9
                            items-center
                            justify-center
                            rounded-full
                            border
                            border-slate-200 dark:border-slate-800
                            bg-green-600
                            text-slate-900 dark:text-white
                            shadow-lg
                          "
                        >
                          <Camera size={16} />
                        </div>
                      </div>

                      <p className="mt-5 text-sm font-semibold text-slate-900 dark:text-white">
                        Change Doctor Photo
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Click to select another image
                      </p>
                    </div>
                  ) : (
                    <>
                      <div
                        className="
                          mb-4
                          flex
                          h-14
                          w-14
                          items-center
                          justify-center
                          rounded-2xl
                          bg-green-500/10
                          text-green-400
                        "
                      >
                        <Camera size={25} />
                      </div>

                      <p className="text-sm font-semibold">
                        Upload Doctor Photo
                        <span className="ml-1 text-red-400">*</span>
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        Click to browse an image from your device
                      </p>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-600">
                        Recommended: professional square/portrait image
                      </p>
                    </>
                  )}
                </label>
              </div>

              {/* ============================================================
                  BASIC INFORMATION
              ============================================================ */}

              <FormSection
                icon={<User size={19} />}
                title="Basic Information"
                description="Enter the doctor's professional information."
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <FormField label="Doctor Name" required>
                    <Input
                      required
                      className="h-12 rounded-xl border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-600 focus-visible:ring-green-500"
                      placeholder="e.g. Dr. Priya Sharma"
                      value={formData.fullName}
                      onChange={(e) =>
                        updateFormField("fullName", e.target.value)
                      }
                    />
                  </FormField>

                  <FormField label="Specialization" required>
                    <Input
                      required
                      className="h-12 rounded-xl border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-600 focus-visible:ring-green-500"
                      placeholder="e.g. Cardiologist"
                      value={formData.specialization}
                      onChange={(e) =>
                        updateFormField("specialization", e.target.value)
                      }
                    />
                  </FormField>

                  <FormField label="Qualification" required>
                    <Input
                      required
                      className="h-12 rounded-xl border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-600 focus-visible:ring-green-500"
                      placeholder="e.g. MBBS, MD"
                      value={formData.qualification}
                      onChange={(e) =>
                        updateFormField("qualification", e.target.value)
                      }
                    />
                  </FormField>

                  <FormField label="Experience" required>
                    <Input
                      required
                      className="h-12 rounded-xl border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-600 focus-visible:ring-green-500"
                      placeholder="e.g. 10 Years"
                      value={formData.experience}
                      onChange={(e) =>
                        updateFormField("experience", e.target.value)
                      }
                    />
                  </FormField>

                  <FormField label="Consultation Fee" required>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                        ₹
                      </span>

                      <Input
                        required
                        type="number"
                        min="1"
                        className="h-12 rounded-xl border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-600 focus-visible:ring-green-500"
                        placeholder="400"
                        value={formData.consultationFee}
                        onChange={(e) =>
                          updateFormField(
                            "consultationFee",
                            Number(e.target.value),
                          )
                        }
                      />
                    </div>
                  </FormField>
                </div>

                <FormField label="Doctor Biography" required className="mt-4">
                  <Textarea
                    required
                    rows={5}
                    className="
                      min-h-[130px]
                      rounded-xl
                      border-slate-300 dark:border-slate-700
                      bg-slate-50 dark:bg-slate-950
                      text-slate-900 dark:text-white
                      placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-600
                      focus-visible:ring-green-500
                    "
                    placeholder="Write a short professional biography..."
                    value={formData.bio}
                    onChange={(e) => updateFormField("bio", e.target.value)}
                  />
                </FormField>
              </FormSection>

              {/* ============================================================
                  CONTACT / LOGIN
              ============================================================ */}

              <FormSection
                icon={<Mail size={19} />}
                title="Contact & Login"
                description="Doctor contact details and login credentials."
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <FormField label="Doctor Email" required>
                    <Input
                      required
                      type="email"
                      className="h-12 rounded-xl border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-600 focus-visible:ring-green-500"
                      placeholder="doctor@example.com"
                      value={formData.email}
                      onChange={(e) => updateFormField("email", e.target.value)}
                    />
                  </FormField>

                  <FormField label="Phone Number" hint="Optional">
                    <Input
                      type="tel"
                      maxLength={10}
                      className="h-12 rounded-xl border-slate-700 bg-slate-950 text-white placeholder:text-slate-600 focus-visible:ring-green-500"
                      placeholder="Doctor phone number (optional)"
                      value={formData.phone}
                      onChange={(e) =>
                        updateFormField(
                          "phone",
                          e.target.value.replace(/\D/g, "").slice(0, 10),
                        )
                      }
                    />
                  </FormField>

                  <FormField
                    label="Doctor Login Password"
                    required={!editingDoctor}
                    hint={
                      editingDoctor
                        ? "Leave blank to keep existing password"
                        : undefined
                    }
                  >
                    <Input
                      type="password"
                      required={!editingDoctor}
                      className="h-12 rounded-xl border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-600 focus-visible:ring-green-500"
                      placeholder={
                        editingDoctor
                          ? "Leave blank to keep existing"
                          : "Create login password"
                      }
                      value={formData.password}
                      onChange={(e) =>
                        updateFormField("password", e.target.value)
                      }
                    />
                  </FormField>
                </div>
              </FormSection>

              {/* ============================================================
                  FORM ACTIONS
              ============================================================ */}

              <div className="flex flex-col gap-3 border-t border-slate-200 dark:border-slate-800 pt-6 sm:flex-row sm:justify-end">
                {editingDoctor && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                    className="
                      h-12
                      rounded-xl
                      border-slate-300 dark:border-slate-700
                      bg-transparent
                      px-6
                      text-slate-900 dark:text-white
                      hover:bg-slate-100 dark:hover:bg-slate-800
                    "
                  >
                    <X size={17} className="mr-2" />
                    Cancel Edit
                  </Button>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="
                    h-12
                    rounded-xl
                    bg-green-600
                    px-7
                    font-semibold
                    text-slate-900 dark:text-white
                    hover:bg-green-500
                    disabled:opacity-60
                  "
                >
                  {loading ? (
                    <>
                      <span
                        className="
                          mr-2
                          h-4
                          w-4
                          animate-spin
                          rounded-full
                          border-2
                          border-white/30
                          border-t-white
                        "
                      />

                      {editingDoctor ? "Updating..." : "Adding..."}
                    </>
                  ) : editingDoctor ? (
                    <>
                      <Save size={17} className="mr-2" />
                      Update Doctor
                    </>
                  ) : (
                    <>
                      <Plus size={17} className="mr-2" />
                      Add Doctor
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>

          {/* ================================================================
              DOCTOR DIRECTORY HEADER
          ================================================================ */}

          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Stethoscope size={22} className="text-green-400" />

                <h2 className="text-2xl font-bold sm:text-3xl">
                  Doctor Directory
                </h2>
              </div>

              <p className="mt-2 text-sm text-slate-500">
                Manage all doctors registered in Karna Clinic.
              </p>
            </div>

            <div
              className="
                inline-flex
                w-fit
                items-center
                gap-2
                rounded-xl
                border
                border-slate-200 dark:border-slate-800
                bg-white dark:bg-slate-900
                px-4
                py-2
              "
            >
              <Users size={16} className="text-green-400" />

              <span className="text-sm font-semibold">
                {totalDoctors} Doctor
                {totalDoctors !== 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {/* ================================================================
              DOCTOR LIST
          ================================================================ */}

          <div className="space-y-5">
            {doctors.length === 0 ? (
              <EmptyDoctors />
            ) : (
              doctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  getDoctorImage={getDoctorImage}
                  onEdit={() => startEditing(doctor)}
                  onToggle={async () => {
                    try {
                      setStatusError("");
                      await toggleDoctorStatus(doctor.id);
                      await loadDoctors();
                    } catch (error) {
                      console.error("Doctor availability toggle failed:", error?.response?.status || "request_error");
                      setStatusError(extractApiErrorMessage(error, "Failed to update booking availability."));
                    }
                  }}
                  onToggleActive={() => handleToggleActive(doctor)}
                  onReviewAppointments={() => openReassignmentReview(doctor)}
                  onDelete={() => setDeleteDoctorId(doctor.id)}
                />
              ))
            )}
          </div>

          {/* ================================================================
              DELETE DIALOG
          ================================================================ */}

          <Dialog
            open={!!deleteDoctorId}
            onOpenChange={() => setDeleteDoctorId(null)}
          >
            <DialogContent
              className="
                border
                border-slate-200 dark:border-slate-800
                bg-white dark:bg-slate-900
                text-slate-900 dark:text-white
              "
            >
              <DialogHeader>
                <DialogTitle className="text-xl">Delete Doctor</DialogTitle>

                <DialogDescription className="text-slate-500 dark:text-slate-600 dark:text-slate-400">
                  Are you sure you want to delete this doctor? This action
                  cannot be undone.
                </DialogDescription>
              </DialogHeader>

              <DialogFooter className="gap-2">
                <Button
                  variant="outline"
                  onClick={() => setDeleteDoctorId(null)}
                  className="
                    border-slate-300 dark:border-slate-700
                    bg-transparent
                    text-slate-900 dark:text-white
                    hover:bg-slate-100 dark:hover:bg-slate-800
                  "
                >
                  Cancel
                </Button>

                <Button variant="destructive" onClick={handleDeleteDoctor}>
                  <Trash2 size={16} className="mr-2" />
                  Delete Doctor
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ================================================================
              DEACTIVATE CONFIRMATION DIALOG (P3513-HIGH-01)
          ================================================================ */}

          <Dialog
            open={!!deactivateDoctor}
            onOpenChange={() => setDeactivateDoctor(null)}
          >
            <DialogContent className="border border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white">
              <DialogHeader>
                <DialogTitle className="text-xl">Deactivate Doctor Account</DialogTitle>
                <DialogDescription className="text-slate-500 dark:text-slate-400">
                  Deactivate {deactivateDoctor?.fullName}? Bookings will be paused immediately and portal access revoked, while all historical records are preserved.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setDeactivateDoctor(null)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => deactivateDoctor && executeSetDoctorActive(deactivateDoctor, false)}
                >
                  Confirm Deactivation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ================================================================
              APPOINTMENT REASSIGNMENT REVIEW DIALOG
          ================================================================ */}

          <Dialog
            open={!!reassignDoctor}
            onOpenChange={() => setReassignDoctor(null)}
          >
            <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto border border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white">
              <DialogHeader>
                <DialogTitle className="text-xl">
                  Upcoming Appointments — {reassignDoctor?.fullName}
                </DialogTitle>
                <DialogDescription className="text-slate-500 dark:text-slate-400">
                  Review each appointment explicitly. Only future BOOKED appointments can be reassigned; all other statuses remain intact.
                </DialogDescription>
              </DialogHeader>

              {reassignFeedback && (
                <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-sm text-blue-700 dark:text-blue-300">
                  {reassignFeedback}
                </div>
              )}

              {loadingUpcoming ? (
                <p className="py-6 text-center text-sm text-slate-500">Loading upcoming appointments...</p>
              ) : upcomingItems.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">No upcoming appointments assigned to this doctor.</p>
              ) : (
                <div className="space-y-4">
                  {upcomingItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold">
                            {item.appointmentId} — {item.appointmentDate} at {item.slot}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Status: {item.status} | Consultation: {item.consultantType || "-"} | Specialty: {item.specialization || "-"}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.eligibleForReassignment
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {item.eligibleForReassignment ? "Eligible" : "Cannot Reassign"}
                        </span>
                      </div>

                      {!item.eligibleForReassignment ? (
                        <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                          {item.ineligibilityReason}
                        </p>
                      ) : (
                        <div className="mt-3 space-y-2">
                          <select
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                            value={selectedTargets[item.id] || ""}
                            onChange={(e) =>
                              setSelectedTargets((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                          >
                            <option value="">Select target doctor...</option>
                            {(item.candidateDoctors || []).map((cand) => (
                              <option key={cand.id} value={cand.id} disabled={!cand.slotFree}>
                                {cand.fullName}
                                {cand.specialization ? ` (${cand.specialization})` : ""}
                                {cand.isAdmin ? " [Designated Admin]" : ""}
                                {!cand.slotFree ? " — Slot occupied" : ""}
                              </option>
                            ))}
                          </select>

                          <Input
                            placeholder="Optional reason for audit trail..."
                            value={reassignReasons[item.id] || ""}
                            onChange={(e) =>
                              setReassignReasons((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                          />

                          <div className="flex flex-wrap gap-2">
                            <Button
                              disabled={submittingApptId === item.id || !selectedTargets[item.id]}
                              onClick={() => handleConfirmReassign(item, false)}
                            >
                              Confirm Reassignment
                            </Button>
                            <Button
                              variant="outline"
                              disabled={submittingApptId === item.id}
                              onClick={() => handleConfirmReassign(item, true)}
                            >
                              Leave for Admin Handling
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <DialogFooter>
                <Button variant="outline" onClick={() => setReassignDoctor(null)}>
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ================================================================
              UPDATE CONFIRMATION
          ================================================================ */}

          <Dialog open={showEditConfirm} onOpenChange={setShowEditConfirm}>
            <DialogContent
              className="
                border
                border-slate-200 dark:border-slate-800
                bg-white dark:bg-slate-900
                text-slate-900 dark:text-white
              "
            >
              <DialogHeader>
                <DialogTitle className="text-xl">Update Doctor</DialogTitle>

                <DialogDescription className="text-slate-500 dark:text-slate-600 dark:text-slate-400">
                  Save the changes made to this doctor's profile?
                </DialogDescription>
              </DialogHeader>

              <DialogFooter className="gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowEditConfirm(false)}
                  className="
                    border-slate-300 dark:border-slate-700
                    bg-transparent
                    text-slate-900 dark:text-white
                    hover:bg-slate-100 dark:hover:bg-slate-800
                  "
                >
                  Cancel
                </Button>

                <Button
                  onClick={confirmUpdateDoctor}
                  className="
                    bg-green-600
                    text-slate-900 dark:text-white
                    hover:bg-green-500
                  "
                >
                  <Save size={16} className="mr-2" />
                  Update Doctor
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </AdminLayout>
  );
}

/* ==========================================================================
   STAT CARD
========================================================================== */

function StatCard({ icon, label, value, iconClass }) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-slate-200 dark:border-slate-800
        bg-white dark:bg-slate-900
        p-5
        shadow-lg
        transition
        hover:border-slate-300 dark:border-slate-700
      "
    >
      <div className="flex items-center gap-4">
        <div
          className={`
            flex
            h-12
            w-12
            shrink-0
            items-center
            justify-center
            rounded-xl
            ${iconClass}
          `}
        >
          {icon}
        </div>

        <div>
          <p className="text-sm text-slate-500">{label}</p>

          <p className="mt-1 text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   FORM SECTION
========================================================================== */

function FormSection({ icon, title, description, children }) {
  return (
    <section>
      <div className="mb-5 flex items-start gap-3">
        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-green-500/10
            text-green-400
          "
        >
          {icon}
        </div>

        <div>
          <h3 className="font-semibold">{title}</h3>

          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>
      </div>

      {children}
    </section>
  );
}

/* ==========================================================================
   FORM FIELD
========================================================================== */

function FormField({
  label,
  required = false,
  hint,
  children,
  className = "",
}) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}

        {required && <span className="ml-1 text-red-400">*</span>}
      </label>

      {children}

      {hint && (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-600">
          {hint}
        </p>
      )}
    </div>
  );
}

/* ==========================================================================
   DOCTOR CARD
========================================================================== */

function DoctorCard({ doctor, getDoctorImage, onEdit, onToggle, onToggleActive, onReviewAppointments, onDelete }) {
  const isAccountActive = doctor.active !== false;
  return (
    <div
      className="
        overflow-hidden
        rounded-2xl
        border
        border-slate-200 dark:border-slate-800
        bg-white dark:bg-slate-900
        shadow-xl
        transition
        hover:border-slate-300 dark:border-slate-700
      "
    >
      <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row">
        {/* ================================================================
            IMAGE
        ================================================================ */}

        <div className="flex shrink-0 justify-center lg:block">
          <div
            className="
              relative
              h-52
              w-44
              overflow-hidden
              rounded-2xl
              border
              border-slate-300 dark:border-slate-700
              bg-slate-50 dark:bg-slate-950
              shadow-lg
              sm:h-56
              sm:w-48
            "
          >
            <img
              src={getDoctorImage(doctor.imageUrl)}
              alt={doctor.fullName}
              className="
                h-full
                w-full
                object-cover
              "
              onError={(e) => {
                e.target.src = "https://placehold.co/300x300?text=Doctor";
              }}
            />

            <div
              className={`
                absolute
                left-3
                top-3
                rounded-full
                border
                px-3
                py-1
                text-xs
                font-semibold
                backdrop-blur-md

                ${
                  !isAccountActive
                    ? "border-slate-500/40 bg-slate-500/20 text-slate-200"
                    : doctor.available
                      ? "border-green-500/30 bg-green-500/15 text-green-400"
                      : "border-red-500/30 bg-red-500/15 text-red-400"
                }
              `}
            >
              {!isAccountActive
                ? "Account Inactive"
                : doctor.available
                  ? "Accepting Bookings"
                  : "Not Accepting"}
            </div>
          </div>
        </div>

        {/* ================================================================
            CONTENT
        ================================================================ */}

        <div className="min-w-0 flex-1">
          {/* Name */}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Stethoscope size={18} className="text-green-400" />

                <h3 className="text-xl font-bold sm:text-2xl">
                  {doctor.fullName}
                </h3>

                {doctor.isAdmin && (
                  <span className="rounded-full border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                    Designated Admin
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm font-medium text-green-400">
                {doctor.specialization}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-600">
                Consultation Fee
              </p>

              <p className="mt-1 text-xl font-bold text-green-400">
                ₹{doctor.consultationFee}
              </p>
            </div>
          </div>

          {/* Details */}

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <DoctorInfo label="Qualification" value={doctor.qualification} />

            <DoctorInfo label="Experience" value={doctor.experience} />

            <DoctorInfo
              label="Email"
              value={doctor.email || "-"}
              icon={<Mail size={14} />}
            />

            <DoctorInfo
              label="Phone"
              value={doctor.phone || "-"}
              icon={<Phone size={14} />}
            />

            <DoctorInfo label="Doctor ID" value={doctor.id} />

            <DoctorInfo
              label="Display Order"
              value={doctor.displayOrder ?? "-"}
            />
          </div>

          {/* Bio */}

          <div
            className="
              mt-5
              rounded-xl
              border
              border-slate-200 dark:border-slate-800
              bg-slate-50 dark:bg-slate-950
              p-4
            "
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-600">
              Biography
            </p>

            <p className="text-sm leading-6 text-slate-500 dark:text-slate-600 dark:text-slate-400">
              {doctor.bio || "No biography available."}
            </p>
          </div>

          {/* Actions */}

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Button
              onClick={onEdit}
              className="
                h-10
                rounded-xl
                bg-blue-600
                px-5
                text-sm
                font-semibold
                text-slate-900 dark:text-white
                hover:bg-blue-500
              "
            >
              <Edit3 size={16} className="mr-2" />
              Edit
            </Button>

            <Button
              variant="outline"
              onClick={onToggle}
              disabled={!isAccountActive && !doctor.available}
              className="
                h-10
                rounded-xl
                border-slate-300 dark:border-slate-700
                bg-transparent
                px-5
                text-sm
                font-semibold
                text-slate-900 dark:text-white
                hover:bg-slate-100 dark:hover:bg-slate-800
              "
            >
              {doctor.available ? (
                <>
                  <XCircle size={16} className="mr-2" />
                  Pause Bookings
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} className="mr-2" />
                  Accept Bookings
                </>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={onToggleActive}
              disabled={isAccountActive && Boolean(doctor.isAdmin)}
              title={
                isAccountActive && doctor.isAdmin
                  ? "The designated admin doctor account cannot be deactivated."
                  : undefined
              }
              className="h-10 rounded-xl border-amber-500/40 bg-transparent px-5 text-sm font-semibold text-amber-600 hover:bg-amber-500/10 disabled:opacity-50 dark:text-amber-300"
            >
              {isAccountActive ? "Deactivate Account" : "Reactivate Account"}
            </Button>

            <Button
              variant="outline"
              onClick={onReviewAppointments}
              className="h-10 rounded-xl border-slate-300 bg-transparent px-5 text-sm font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
            >
              Review Appointments
            </Button>

            <Button
              variant="destructive"
              onClick={onDelete}
              className="
                h-10
                rounded-xl
                px-5
                text-sm
                font-semibold
              "
            >
              <Trash2 size={16} className="mr-2" />
              Delete
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   DOCTOR INFO
========================================================================== */

function DoctorInfo({ label, value, icon }) {
  return (
    <div
      className="
        min-w-0
        rounded-xl
        border
        border-slate-200 dark:border-slate-800
        bg-slate-50 dark:bg-slate-950
        p-3
      "
    >
      <div className="mb-1 flex items-center gap-1.5 text-slate-500 dark:text-slate-600">
        {icon}

        <p className="text-[11px] font-semibold uppercase tracking-wider">
          {label}
        </p>
      </div>

      <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
        {value || "-"}
      </p>
    </div>
  );
}

/* ==========================================================================
   EMPTY STATE
========================================================================== */

function EmptyDoctors() {
  return (
    <div
      className="
        rounded-2xl
        border
        border-slate-200 dark:border-slate-800
        bg-white dark:bg-slate-900
        p-12
        text-center
      "
    >
      <div
        className="
          mx-auto
          mb-4
          flex
          h-14
          w-14
          items-center
          justify-center
          rounded-2xl
          bg-green-500/10
          text-green-400
        "
      >
        <Stethoscope size={25} />
      </div>

      <h3 className="font-semibold">No Doctors Added</h3>

      <p className="mt-1 text-sm text-slate-500">
        Add your first doctor using the form above.
      </p>
    </div>
  );
}
