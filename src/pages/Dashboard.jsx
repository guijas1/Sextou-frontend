import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import EventCard from "../components/EventCard.jsx";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { events, registrations } = useEvents();

  const meusEventos = events.filter((e) => e.organizador === user.nome);
  const minhasInscricoes = events.filter((e) => registrations.includes(e.id));
  const agora = new Date();
  const futuras = minhasInscricoes.filter((e) => new Date(e.dataHora) >= agora);
  const historico = minhasInscricoes.filter((e) => new Date(e.dataHora) < agora);

  return (
    <section className="sx-section">
      <div className="sx-dash-head">
        <div>
          <span className="sx-eyebrow">Olá, {user.nome.split(" ")[0]} 👋</span>
          <h1 className="sx-page-title">Meu painel</h1>
        </div>
        <button className="sx-btn-solid" onClick={() => navigate("/criar")}><Plus size={16} /> Criar evento</button>
      </div>

      <div className="sx-stats">
        <div className="sx-stat"><strong>{meusEventos.length}</strong><span>Eventos criados</span></div>
        <div className="sx-stat"><strong>{futuras.length}</strong><span>Inscrições ativas</span></div>
        <div className="sx-stat"><strong>{historico.length}</strong><span>Já participei</span></div>
      </div>

      <h2 className="sx-h2">Eventos que criei</h2>
      {meusEventos.length === 0 ? (
        <div className="sx-empty sm"><p>Você ainda não criou eventos. Que tal começar agora?</p></div>
      ) : (
        <div className="sx-grid">{meusEventos.map((ev) => <EventCard key={ev.id} ev={ev} />)}</div>
      )}

      <h2 className="sx-h2">Próximas inscrições</h2>
      {futuras.length === 0 ? (
        <div className="sx-empty sm"><p>Nenhuma inscrição ativa. Bora achar um role na <button className="sx-inline-link" onClick={() => navigate("/")}>página inicial</button>.</p></div>
      ) : (
        <div className="sx-grid">{futuras.map((ev) => <EventCard key={ev.id} ev={ev} />)}</div>
      )}

      {historico.length > 0 && (
        <>
          <h2 className="sx-h2">Histórico</h2>
          <div className="sx-grid">{historico.map((ev) => <EventCard key={ev.id} ev={ev} />)}</div>
        </>
      )}
    </section>
  );
}
