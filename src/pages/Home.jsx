import { useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { CATEGORIES } from "../data/categories";
import { useEvents } from "../context/EventsContext.jsx";
import EventCard from "../components/EventCard.jsx";

export default function Home() {
  const { events } = useEvents();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("todos");

  const filtered = events.filter((ev) => {
    const matchQ = ev.titulo.toLowerCase().includes(query.toLowerCase());
    const matchC = cat === "todos" || ev.categoria === cat;
    return matchQ && matchC && ev.status === "publicado";
  });

  return (
    <>
      <section className="sx-hero">
        <div className="sx-hero-glow" />
        <div className="sx-hero-inner">
          <span className="sx-eyebrow">A semana acabou. <strong>Sextou.</strong></span>
          <h1 className="sx-hero-title">O fim de semana<br />começa <em>aqui</em>.</h1>
          <p className="sx-hero-sub">
            Descubra festas, shows, workshops e role da galera perto de você — ou crie o seu próprio evento em minutos.
          </p>
          <div className="sx-search">
            <Search size={18} className="sx-search-icon" />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar evento pelo nome…" aria-label="Buscar evento" />
          </div>
        </div>
      </section>

      <section className="sx-section">
        <div className="sx-filters">
          <button className={`sx-chip ${cat === "todos" ? "active" : ""}`} onClick={() => setCat("todos")}>
            <Sparkles size={14} /> Todos
          </button>
          {Object.entries(CATEGORIES).map(([key, c]) => {
            const { Icon } = c;
            return (
              <button key={key} className={`sx-chip ${cat === key ? "active" : ""}`} onClick={() => setCat(key)}>
                <Icon size={14} /> {c.label}
              </button>
            );
          })}
        </div>

        <div className="sx-results-head">
          <h2>{filtered.length} {filtered.length === 1 ? "evento" : "eventos"} no radar</h2>
        </div>

        {filtered.length === 0 ? (
          <div className="sx-empty">
            <Search size={32} />
            <p>Nada por aqui ainda. Tenta outra busca ou categoria — ou seja o primeiro a criar um role.</p>
          </div>
        ) : (
          <div className="sx-grid">
            {filtered.map((ev) => <EventCard key={ev.id} ev={ev} />)}
          </div>
        )}
      </section>
    </>
  );
}
