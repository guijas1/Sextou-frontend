import { useState } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import {
  CalendarDays, MapPin, User as UserIcon, MessageCircle, ChevronLeft,
  Ticket, Users, Check, LogIn, Pencil, Trash2, AlertCircle,
} from "lucide-react";
import { formatData, weekdayBadge, vagasInfo } from "../utils/format";
import { useAuth } from "../context/AuthContext.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import CategoryBadge from "../components/CategoryBadge.jsx";
import EventCover from "../components/EventCover.jsx";

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const { getEvent, comments, registrations, register, cancelReg, addComment, deleteEvent } = useEvents();
  const [comentario, setComentario] = useState("");

  const ev = getEvent(id);
  if (!ev) return <Navigate to="/" replace />;

  const list = comments[ev.id] || [];
  const isRegistered = registrations.includes(ev.id);
  const isOwner = user && ev.organizador === user.nome;
  const badge = weekdayBadge(ev.dataHora);
  const { restantes, pct, lotado } = vagasInfo(ev);

  const submitComment = () => {
    if (!comentario.trim()) return;
    addComment(ev.id, user.nome, comentario.trim());
    setComentario("");
    notify("Comentário publicado.");
  };
  const onRegister = () => { register(ev.id); notify("Presença confirmada! 🎉"); };
  const onCancel = () => { cancelReg(ev.id); notify("Inscrição cancelada."); };
  const onDelete = () => { deleteEvent(ev.id); notify("Evento excluído."); navigate("/"); };

  return (
    <section className="sx-section sx-detail">
      <button className="sx-back" onClick={() => navigate("/")}>
        <ChevronLeft size={18} /> Voltar aos eventos
      </button>

      <div className="sx-detail-cover">
        <EventCover ev={ev} tall />
        <span className={`sx-wd ${badge.neon ? "neon" : ""}`}>{badge.text}</span>
      </div>

      <div className="sx-detail-grid">
        <div className="sx-detail-main">
          <CategoryBadge cat={ev.categoria} />
          <h1 className="sx-detail-title">{ev.titulo}</h1>

          <div className="sx-detail-meta">
            <span><CalendarDays size={17} /> {formatData(ev.dataHora)}</span>
            <span><MapPin size={17} /> {ev.local}</span>
            <span><UserIcon size={17} /> Organizado por {ev.organizador}</span>
          </div>

          <h2 className="sx-h2">Sobre o evento</h2>
          <p className="sx-prose">{ev.descricao}</p>

          <h2 className="sx-h2"><MessageCircle size={20} /> Comentários</h2>
          {user ? (
            <div className="sx-comment-box">
              <textarea value={comentario} onChange={(e) => setComentario(e.target.value)}
                placeholder="Deixe um comentário sobre o evento…" rows={3} />
              <button className="sx-btn-solid" onClick={submitComment} disabled={!comentario.trim()}>Comentar</button>
            </div>
          ) : (
            <div className="sx-note"><AlertCircle size={16} /> <span>Entre na sua conta para comentar.</span></div>
          )}

          <div className="sx-comments">
            {list.length === 0 && <p className="sx-muted">Seja o primeiro a comentar.</p>}
            {list.map((c) => (
              <div key={c.id} className="sx-comment">
                <span className="sx-avatar sm">{c.autor.charAt(0)}</span>
                <div><strong>{c.autor}</strong><p>{c.texto}</p></div>
              </div>
            ))}
          </div>
        </div>

        <aside className="sx-detail-aside">
          <div className="sx-ticket">
            <div className="sx-ticket-top"><Ticket size={20} /><span>Inscrição</span></div>
            <div className="sx-capacity">
              <div className="sx-cap-row">
                <span><Users size={15} /> Vagas</span>
                <strong>{ev.inscritos}/{ev.capacidadeMaxima}</strong>
              </div>
              <div className="sx-cap-bar"><span style={{ width: `${Math.min(100, pct)}%` }} /></div>
              <span className="sx-cap-note">{lotado ? "Lotado — sem vagas disponíveis" : `${restantes} vagas restantes`}</span>
            </div>

            {!user ? (
              <button className="sx-btn-solid block" onClick={() => navigate("/login")}><LogIn size={16} /> Entre para se inscrever</button>
            ) : isOwner ? (
              <div className="sx-owner-actions">
                <span className="sx-note green"><Check size={16} /> Você é o organizador</span>
                <button className="sx-btn-outline block" onClick={() => navigate(`/eventos/${ev.id}/editar`)}><Pencil size={15} /> Editar evento</button>
                <button className="sx-btn-danger block" onClick={onDelete}><Trash2 size={15} /> Excluir evento</button>
              </div>
            ) : isRegistered ? (
              <>
                <span className="sx-note green"><Check size={16} /> Inscrição confirmada!</span>
                <button className="sx-btn-outline block" onClick={onCancel}>Cancelar inscrição</button>
              </>
            ) : lotado ? (
              <button className="sx-btn-solid block" disabled>Esgotado</button>
            ) : (
              <button className="sx-btn-solid block" onClick={onRegister}><Ticket size={16} /> Confirmar presença</button>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
