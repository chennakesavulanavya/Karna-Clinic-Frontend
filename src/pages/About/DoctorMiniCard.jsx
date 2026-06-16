export default function DoctorMiniCard({ doctor, onMoreAbout }) {
  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

  return (
    <div className="text-center p-6">
      <img
        src={`${API_BASE_URL}${doctor.imageUrl}`}
        alt={doctor.fullName}
        className="
          w-40
          h-40
          mx-auto
          rounded-full
          object-cover
          border-4
          border-primary
        "
      />

      <h3 className="mt-4 text-xl font-bold">
        {doctor.fullName}
      </h3>

      <p className="text-muted-foreground">
        {doctor.specialization}
      </p>

      <p className="text-sm text-muted-foreground">
        {doctor.experience} Years Experience
      </p>

      <button
        onClick={onMoreAbout}
        className="
          mt-5
          px-6
          py-3
          rounded-xl
          bg-primary
          text-primary-foreground
          font-semibold
          shadow-lg
          hover:scale-105
          hover:shadow-xl
          transition-all
          duration-300

        "
      >
        More About
      </button>
    </div>
  );
}