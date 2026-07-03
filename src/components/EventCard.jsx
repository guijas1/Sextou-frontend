import { useNavigate } from "react-router-dom";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { formatData, weekdayBadge, vagasInfo } from "../utils/format";
import CategoryBadge from "./CategoryBadge.jsx";
import EventCover from "./EventCover.jsx";

export default function EventCard({ ev }) {
  const navigate = useNavigate();
  const badge = weekdayBadge(ev.dataHora);
  const { restantes, lotado } = vagasInfo(ev);
  const open = () => navigate(`/eventos/${ev.id}`);

  return (
    <article className="sx-card" onClick={open} tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && open()}>
      <div className="sx-card-cover">
        <EventCover ev={ev} />
        <span className={`sx-wd ${badge.neon ? "neon" : ""}`}>{badge.text}</span>
        {lotado && <span className="sx-soldout">Esgotado</span>}
      </div>
      <div className="sx-card-body">
        <CategoryBadge cat={ev.categoria} />
        <h3 className="sx-card-title">{ev.titulo}</h3>
        <div className="sx-meta"><CalendarDays size={15} /> {formatData(ev.dataHora)}</div>
        <div className="sx-meta"><MapPin size={15} /> {ev.local.split(" — ")[0]}</div>
        <div className="sx-card-foot">
          <span className="sx-vagas"><Users size={14} /> {lotado ? "Sem vagas" : `${restantes} vagas`}</span>
          <span className="sx-go">Ver evento →</span>
        </div>
      </div>
    </article>
  );
}
