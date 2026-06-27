export default function DoctorCard({ doctor }) {
  return (
    <div
      className="
      grid
      grid-cols-1
      lg:grid-cols-2
      gap-14
      items-center
      bg-card
      border
      rounded-3xl
      p-8
      md:p-12
      shadow-lg
      hover:shadow-xl
      transition-all
      "
    >
      {/* IMAGE */}
      <div className="flex justify-center">
        <div className="relative">
          <div
            className="
            absolute
            inset-0
            rounded-3xl
            bg-primary/10
            blur-2xl
            "
          />

          <img
            src={
              doctor.imageUrl ||
              "https://placehold.co/600x800?text=Doctor"
            }
            alt={doctor.fullName}
            className="
            relative
            w-full
            max-w-md
            rounded-3xl
            shadow-2xl
            object-cover
            border
            border-primary/10
            "
            onError={(e) => {
              e.target.src =
                "https://placehold.co/600x800?text=Doctor";
            }}
          />
        </div>
      </div>

      {/* DETAILS */}
      <div>
        <div
          className="
          inline-flex
          items-center
          rounded-full
          bg-green-100
          text-green-700
          px-4
          py-2
          text-sm
          font-semibold
          mb-6
          "
        >
          Available Specialist
        </div>

        <h2
          className="
          text-4xl
          font-bold
          leading-tight
          "
        >
          {doctor.fullName}
        </h2>

        <div className="mt-6 space-y-3">
          <p className="text-lg font-medium">
            {doctor.qualification}
          </p>

          <p className="text-lg font-medium">
            {doctor.specialization}
          </p>
        </div>

        <p
          className="
          mt-8
          text-muted-foreground
          leading-8
          text-lg
          "
        >
          {doctor.bio}
        </p>

        <div
          className="
          mt-10
          grid
          grid-cols-2
          sm:grid-cols-3
          gap-4
          "
        >
          <div
            className="
            rounded-2xl
            border
            p-5
            text-center
            bg-background
            "
          >
            <h3 className="text-2xl font-bold text-primary">
              {doctor.experience}
            </h3>

            <p className="text-sm text-muted-foreground mt-2">
              Years Experience
            </p>
          </div>

          <div
            className="
            rounded-2xl
            border
            p-5
            text-center
            bg-background
            "
          >
            <h3 className="text-2xl font-bold text-primary">
              ₹{doctor.consultationFee}
            </h3>

            <p className="text-sm text-muted-foreground mt-2">
              Consultation Fee
            </p>
          </div>

          <div
            className="
            rounded-2xl
            border
            p-5
            text-center
            bg-background
            "
          >
            <h3 className="text-2xl font-bold text-primary">
              ✔
            </h3>

            <p className="text-sm text-muted-foreground mt-2">
              Available
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}