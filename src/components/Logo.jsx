import { CalendarHeart } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Logo() {
  const navigate = useNavigate();
  return (
    <button className="sx-logo" onClick={() => navigate("/")} aria-label="Página inicial">
      <span className="sx-logo-mark"><CalendarHeart size={20} strokeWidth={2.5} /></span>
      <span className="sx-logo-word">Sextou<span className="sx-logo-dot">.</span></span>
    </button>
  );
}
