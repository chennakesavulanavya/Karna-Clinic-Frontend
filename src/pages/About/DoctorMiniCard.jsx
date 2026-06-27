export default function DoctorMiniCard({
  doctor,
  onMoreAbout,
}) {
  return (
    <div className="text-center p-6">
      <img
        src={
          doctor.imageUrl ||
          "https://placehold.co/300x300?text=Doctor"
        }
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
        onError={(e) => {
          e.target.src =
            "https://placehold.co/300x300?text=Doctor";
        }}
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