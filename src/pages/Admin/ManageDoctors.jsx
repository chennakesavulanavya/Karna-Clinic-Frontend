import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  getAllDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  toggleDoctorStatus,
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

export default function ManageDoctors() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showEditConfirm, setShowEditConfirm] = useState(false);

  const [deleteDoctorId, setDeleteDoctorId] = useState(null);

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

  const getDoctorImage = (imageUrl) => {
    if (!imageUrl) {
      return "https://placehold.co/300x300?text=Doctor";
    }

    // Supabase image
    if (imageUrl.startsWith("http")) {
      return imageUrl;
    }

    // Old Spring Boot uploads
    return `${API_BASE_URL}${imageUrl}`;
  };

  const [formData, setFormData] = useState({
    fullName: "",
    specialization: "",
    qualification: "",
    experience: "",
    bio: "",
    consultationFee: 350,
    displayOrder: 1,
    available: true,
  });

  async function loadDoctors() {
    try {
      const data = await getAllDoctors();
      setDoctors(data);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    const fetchDoctors = async () => {
      await loadDoctors();
    };
    fetchDoctors();
  }, []);

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  async function handleSubmit(e) {
    e.preventDefault();

    // Photo validation
    if (!editingDoctor && !selectedFile) {
      alert("Doctor photo is required");
      return;
    }

    if (
      !formData.fullName.trim() ||
      !formData.specialization.trim() ||
      !formData.qualification.trim() ||
      !formData.experience.trim() ||
      !formData.bio.trim()
    ) {
      alert("Please fill all required fields");
      return;
    }

    if (formData.consultationFee <= 0) {
      alert("Consultation fee must be greater than 0");
      return;
    }

    try {
      setLoading(true);

      let imageUrl = "";

      // Upload new image if selected
      if (selectedFile) {
        imageUrl = await uploadDoctorImage(selectedFile);
      }

      if (editingDoctor) {
        await updateDoctor(editingDoctor.id, {
          ...formData,
          imageUrl: imageUrl || editingDoctor.imageUrl,
        });

        alert("Doctor Updated Successfully");
      } else {
        await createDoctor({
          ...formData,
          imageUrl,
          available: true,
          displayOrder: doctors.length + 1,
        });

        alert("Doctor Added Successfully");
      }

      setFormData({
        fullName: "",
        specialization: "",
        qualification: "",
        experience: "",
        bio: "",
        consultationFee: 350,
        displayOrder: 1,
        available: true,
      });

      setEditingDoctor(null);
      setSelectedFile(null);
      setImagePreview("");

      await loadDoctors();
    } catch (error) {
      console.error(error);
      alert("Operation Failed");
    } finally {
      setLoading(false);
    }
  }

  const totalDoctors = doctors.length;

  const activeDoctors = doctors.filter((doctor) => doctor.available).length;

  const inactiveDoctors = totalDoctors - activeDoctors;

  const handleDeleteDoctor = async () => {
    try {
      await deleteDoctor(deleteDoctorId);

      setDeleteDoctorId(null);

      await loadDoctors();
    } catch (error) {
      console.error(error);
    }
  };

  const confirmUpdateDoctor = async () => {
    setShowEditConfirm(false);

    await handleSubmit(new Event("submit"));
  };

  return (
    <AdminLayout>
      <div className="px-6 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* HEADER */}

          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-foreground">
                Manage Doctors
              </h1>

              <p className="text-muted-foreground mt-2">
                Manage doctor profiles, availability and clinic team.
              </p>
            </div>
            <button
              onClick={() => navigate("/admin/dashboard")}
              className="
    flex
    items-center
    gap-2
    px-5
    py-3
    rounded-xl
    bg-blue-600
    hover:bg-blue-700
    text-white
    font-medium
    transition-all
  "
            >
              <ArrowLeft size={18} />
              Dashboard
            </button>
          </div>

          {/* STATS */}

          <div className="grid md:grid-cols-3 gap-5">
            <div
              className="bg-card 
          rounded-3xl 
          shadow-sm border 
          p-6 
          hover:shadow-xl
          hover:-translate-y-1
          transition-all
          duration-300
          "
            >
              <p className="text-muted-foreground">Total Doctors</p>

              <h2 className="text-5xl font-bold mt-3 text-foreground">
                {totalDoctors}
              </h2>
            </div>

            <div
              className="bg-card 
          rounded-3xl 
          shadow-sm border 
          p-6 
          hover:shadow-xl
          hover:-translate-y-1
          transition-all
          duration-300
          "
            >
              <p className="text-muted-foreground">Available Doctors</p>

              <h2 className="text-5xl font-bold mt-3 text-green-600">
                {activeDoctors}
              </h2>
            </div>

            <div className="bg-card rounded-3xl shadow-sm border p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <p className="text-muted-foreground">Unavailable Doctors</p>

              <h2 className="text-5xl font-bold mt-3 text-red-500">
                {inactiveDoctors}
              </h2>
            </div>
          </div>

          {/* FORM */}

          <form
            onSubmit={(e) => {
              e.preventDefault();

              if (editingDoctor) {
                setShowEditConfirm(true);
              } else {
                handleSubmit(e);
              }
            }}
            className="bg-card
           shadow-sm 
           rounded-3xl 
           border 
           p-8
           space-y-8
           "
          >
            <div>
              <h2 className="text-3xl font-bold text-foreground">
                {editingDoctor ? "Edit Doctor" : "Add New Doctor"}
              </h2>

              <p className="text-muted-foreground mt-1">
                Add doctor details and profile image.
              </p>
            </div>

            {/* IMAGE UPLOAD */}

            <div>
              <label
                className="
            flex
            flex-col
            items-center
            justify-center
            border-2
            border-dashed
            border-blue-300
            rounded-3xl
            h-52
            cursor-pointer
            bg-background
            hover:bg-blue-50
            transition-all
            "
              >
                <input
                  type="file"
                  accept="image/*"
                  className="h-12 rounded-xl hidden"
                  onChange={handleImageSelect}
                />

                <p className="font-semibold text-lg">
                  Upload Doctor Photo
                  <span className="text-red-500 ml-1">*</span>
                </p>

                <p className="text-sm text-muted-foreground">
                  Click here to browse image
                </p>
                <p className="text-sm text-muted-foreground">
                  Doctor profile image is required
                </p>
              </label>

              {imagePreview && (
                <div className="mt-4 flex justify-center">
                  <img
                    src={imagePreview}
                    alt="Doctor Preview"
                    className="
                w-40
                h-40
                rounded-2xl
                object-cover
                border
                "
                  />
                </div>
              )}
            </div>

            {/* FORM FIELDS */}

            <div className="grid md:grid-cols-2 gap-4">
              <Input
                required
                className="h-12 rounded-xl"
                placeholder="Doctor Name"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fullName: e.target.value,
                  })
                }
              />

              <Input
                required
                className="h-12 rounded-xl"
                placeholder="Specialization"
                value={formData.specialization}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    specialization: e.target.value,
                  })
                }
              />

              <Input
                required
                className="h-12 rounded-xl"
                placeholder="Qualification"
                value={formData.qualification}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    qualification: e.target.value,
                  })
                }
              />

              <Input
                required
                className="h-12 rounded-xl"
                placeholder="Experience"
                value={formData.experience}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    experience: e.target.value,
                  })
                }
              />

              <Input
                required
                className="h-12 rounded-xl"
                type="number"
                placeholder="Consultation Fee"
                value={formData.consultationFee}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    consultationFee: Number(e.target.value),
                  })
                }
              />
            </div>

            <Textarea
              required
              className="rounded-xl min-h-[140px]"
              rows={5}
              placeholder="Doctor Biography"
              value={formData.bio}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  bio: e.target.value,
                })
              }
            />

            {/* Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                disabled={loading}
                className="
      rounded-xl
      px-8
      bg-blue-600
      hover:bg-blue-700
      "
              >
                {loading
                  ? editingDoctor
                    ? "Updating..."
                    : "Adding..."
                  : editingDoctor
                    ? "Update Doctor"
                    : "Add Doctor"}
              </Button>

              {editingDoctor && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingDoctor(null);

                    setFormData({
                      fullName: "",
                      specialization: "",
                      qualification: "",
                      experience: "",
                      bio: "",
                      consultationFee: 350,
                      displayOrder: 1,
                      available: true,
                    });

                    setSelectedFile(null);
                    setImagePreview("");
                  }}
                >
                  Cancel Edit
                </Button>
              )}
            </div>
          </form>

          {/* DOCTOR LIST */}

          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold text-foreground">
                Doctor Directory
              </h2>

              <p className="text-muted-foreground">
                Manage all doctors registered in the clinic.
              </p>
            </div>

            <div className="px-4 py-2 bg-blue-50 rounded-xl">
              <span className="font-semibold text-blue-700">
                {totalDoctors} Doctors
              </span>
            </div>
          </div>

          <div className="space-y-5">
            {doctors.map((doctor) => (
              <div
                key={doctor.id}
                className="
              bg-card
rounded-3xl
border
shadow-sm
hover:shadow-xl
transition-all
duration-300
p-6
flex
flex-col
md:flex-row
gap-6"
              >
                <img
                  src={getDoctorImage(doctor.imageUrl)}
                  alt={doctor.fullName}
                  className="
              w-full
              max-w-[180px]
              h-auto
              aspect-[3/4]
              rounded-2xl
              object-contain
              border-2
              border-slate-100
              shadow-md
              bg-card
              mx-auto
              md:mx-0
              "
                  onError={(e) => {
                    console.log("Failed Image");
                    e.target.src = "https://placehold.co/300x300?text=Doctor";
                  }}
                />

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row gap-3 mt-6">
                    <h3 className="text-3xl font-bold text-foreground">
                      {doctor.fullName}
                    </h3>

                    <span
                      className={`
                  px-4
                  py-1.5
                  rounded-full
                  text-xs
                  font-semibold
                  tracking-wide
                  ${
                    doctor.available
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }
                  `}
                    >
                      {doctor.available ? "Available" : "Unavailable"}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3 mt-4">
                    <div>
                      <p className="text-xs uppercase text-slate-400">
                        Specialization
                      </p>

                      <p className="font-semibold">{doctor.specialization}</p>
                    </div>

                    <div>
                      <p className="text-xs uppercase text-slate-400">
                        Qualification
                      </p>

                      <p className="font-semibold">{doctor.qualification}</p>
                    </div>

                    <div>
                      <p className="text-xs uppercase text-slate-400">
                        Experience
                      </p>

                      <p className="font-semibold">{doctor.experience}</p>
                    </div>

                    <div>
                      <p className="text-xs uppercase text-slate-400">
                        Consultation Fee
                      </p>

                      <p className="font-semibold text-green-600">
                        ₹{doctor.consultationFee}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 p-4 bg-background rounded-xl">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {doctor.bio}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-6">
                    <Button
                      variant="secondary"
                      className="rounded-xl px-5
                    transition-all duration-300 hover:scale-105
                    hover:shadow-md active:scale-95"
                      onClick={() => {
                        setEditingDoctor(doctor);

                        setFormData({
                          fullName: doctor.fullName,
                          specialization: doctor.specialization,
                          qualification: doctor.qualification,
                          experience: doctor.experience,
                          bio: doctor.bio,
                          consultationFee: doctor.consultationFee,
                          available: doctor.available,
                          displayOrder: doctor.displayOrder,
                        });

                        setSelectedFile(null);
                        setImagePreview(getDoctorImage(doctor.imageUrl));
                      }}
                    >
                      ✏️ Edit
                    </Button>

                    <Button
                      variant="outline"
                      className="rounded-xl px-5
                    transition-all duration-300
                    hover:bg-slate-900  hover:text-white
                    hover:scale-105 active:scale-95"
                      onClick={async () => {
                        await toggleDoctorStatus(doctor.id);
                        loadDoctors();
                      }}
                    >
                      {doctor.available ? "Disable" : "Enable"}
                    </Button>

                    <Button
                      variant="destructive"
                      className="rounded-xl px-5
                    transition-all duration-300
                    hover:scale-105 hover:shadow-lg
                    active:scale-95"
                      onClick={() => setDeleteDoctorId(doctor.id)}
                    >
                      🗑️ Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Dialog
            open={!!deleteDoctorId}
            onOpenChange={() => setDeleteDoctorId(null)}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Doctor</DialogTitle>

                <DialogDescription>
                  Are you sure you want to delete this doctor? This action
                  cannot be undone.
                </DialogDescription>
              </DialogHeader>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setDeleteDoctorId(null)}
                >
                  Cancel
                </Button>

                <Button variant="destructive" onClick={handleDeleteDoctor}>
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={showEditConfirm} onOpenChange={setShowEditConfirm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Update Doctor</DialogTitle>

                <DialogDescription>
                  Save the changes made to this doctor's profile?
                </DialogDescription>
              </DialogHeader>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowEditConfirm(false)}
                >
                  Cancel
                </Button>

                <Button onClick={confirmUpdateDoctor}>Update</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </AdminLayout>
  );
}
