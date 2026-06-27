import { X, Check } from "lucide-react";

export default function DoctorModal({
  doctor,
  onClose,
}) {
  if (!doctor) return null;

  return (
    <div
      className="
        fixed
        inset-0
        z-[9999]
        bg-black/80
        backdrop-blur-sm
        overflow-y-auto
        p-4
      "
    >
      <div
        className="
          relative
          w-full
          max-w-6xl
          mx-auto
          my-8
          bg-black
          border
          border-white/20
          rounded-3xl
          overflow-visible
        "
      >
        {/* CLOSE BUTTON */}

        <button
          onClick={onClose}
          className="
            fixed
            top-4
            right-4
            z-[10000]
            w-12
            h-12
            rounded-full
            bg-red-600
            text-white
            shadow-xl
            flex
            items-center
            justify-center
            hover:bg-red-700
          "
        >
          <X size={24} />
        </button>

        <div
          className="
            grid
            grid-cols-1
            lg:grid-cols-2
            gap-8
            p-5
            md:p-8
          "
        >
          {/* IMAGE */}

          <div>
            <img
              src={
                doctor.imageUrl ||
                "https://placehold.co/800x1000?text=Doctor"
              }
              alt={doctor.fullName}
              className="
                w-full
                h-[280px]
                sm:h-[400px]
                lg:h-[500px]
                object-cover
                rounded-3xl
              "
              onError={(e) => {
                e.target.src =
                  "https://placehold.co/800x1000?text=Doctor";
              }}
            />
          </div>

          {/* CONTENT */}

          <div className="flex flex-col justify-center">
            <span
              className="
                inline-flex
                w-fit
                px-4
                py-2
                rounded-full
                bg-green-100
                text-green-700
                text-sm
                font-semibold
                mb-5
              "
            >
              Available Specialist
            </span>

            <h2
              className="
                text-4xl
                font-bold
                mb-4
              "
            >
              {doctor.fullName}
            </h2>

            <p className="text-xl mb-2">
              {doctor.qualification}
            </p>

            <p className="text-lg mb-6 text-gray-400">
              {doctor.specialization}
            </p>

            <p
              className="
                leading-8
                text-gray-300
                mb-8
              "
            >
              {doctor.bio}
            </p>

            <div
              className="
                grid
                grid-cols-3
                gap-4
              "
            >
              <div
                className="
                  border
                  border-white/20
                  rounded-2xl
                  p-5
                  text-center
                "
              >
                <h3 className="text-3xl font-bold">
                  {doctor.experience}
                </h3>

                <p className="text-sm text-gray-400">
                  Years Experience
                </p>
              </div>

              <div
                className="
                  border
                  border-white/20
                  rounded-2xl
                  p-5
                  text-center
                "
              >
                <h3 className="text-3xl font-bold">
                  ₹{doctor.consultationFee}
                </h3>

                <p className="text-sm text-gray-400">
                  Consultation Fee
                </p>
              </div>

              <div
                className="
                  border
                  border-white/20
                  rounded-2xl
                  p-5
                  text-center
                "
              >
                <Check
                  size={30}
                  className="
                    mx-auto
                    text-green-500
                  "
                />

                <p className="text-sm text-gray-400">
                  Available
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}