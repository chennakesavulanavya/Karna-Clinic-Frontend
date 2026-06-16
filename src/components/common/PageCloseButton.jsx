import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PageCloseButton() {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate("/")}
      className="
        fixed
        top-6
        right-6
        z-50
        h-10
        w-10
        rounded-full
        border
        bg-background
        shadow-md
        flex
        items-center
        justify-center
        hover:bg-muted
        transition
      "
      aria-label="Close"
    >
      <X className="h-5 w-5" />
    </button>
  );
}
