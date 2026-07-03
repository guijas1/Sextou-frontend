import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AlertCircle, ChevronLeft, ImageIcon } from "lucide-react";
import { CATEGORIES } from "../data/categories";
import { useEvents } from "../context/EventsContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function EventForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getEvent, saveEvent } = useEvents();
  const { notify } = useToast();

  const existing = id ? getEvent(id) : null;
  const blank = { titulo: "", categoria: "festa", descricao: "", dataHora: "", local: "", capacidadeMaxima: "" };
  const [form, setForm] = useState(existing ? { ...existing } : blank);
  const [errors, setErrors] = useState({});
  const [erro, setErro] = useState("");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.titulo.trim()) e.titulo = "Dê um nome ao evento.";
    if (!form.descricao.trim()) e.descricao = "Conte do que se trata.";
    if (!form.dataHora) e.dataHora = "Informe data e hora.";
    else if (new Date(form.dataHora) < new Date()) e.dataHora = "A data deve ser no futuro.";
    if (!form.local.trim()) e.local = "Informe o local.";
    const cap = Number(form.capacidadeMaxima);
    if (!cap || cap <= 0) e.capacidadeMaxima = "Capacidade deve ser um número positivo.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setErro("");

    try {
      const savedId = await saveEvent({ ...form, capacidadeMaxima: Number(form.capacidadeMaxima) });
      notify(existing ? "Evento atualizado." : "Evento publicado! 🚀");
      navigate(`/eventos/${savedId}`);
    } catch (error) {
      console.error("Erro ao salvar evento:", error);

      const flatten = (v) => {
        if (!v && v !== 0) return "";
        if (typeof v === "string") return v;
        if (Array.isArray(v)) return v.map(flatten).find(Boolean) || "";
        if (typeof v === "object") return Object.values(v).map(flatten).find(Boolean) || "";
        return String(v);
      };

      const source = error?.details?.errors || error?.details || {};
      const mapped = {};

      Object.entries(source).forEach(([key, value]) => {
        let field = key;
        if (key === "data_hora") field = "dataHora";
        if (key === "capacidade_maxima") field = "capacidadeMaxima";
        if (key === "username") field = "organizador";
        if (key === "first_name") field = "local"; // fallback mapping if needed

        const msg = flatten(value);
        if (field && ["titulo", "descricao", "dataHora", "local", "capacidadeMaxima", "categoria"].includes(field)) {
          mapped[field] = msg;
        }
      });

      if (Object.keys(mapped).length) {
        setErrors(mapped);
        setErro("Corrija os campos destacados.");
      } else if (error?.status === 401) {
        const message = error?.message || "Sua sessão expirou. Faça login novamente para publicar eventos.";
        setErro(message);
        notify(message, "err");
        navigate("/login");
      } else {
        setErro(error?.message || "Não foi possível publicar o evento. Tente novamente.");
      }
    }
  };

  return (
    <section className="sx-section sx-form-wrap">
      <button className="sx-back" onClick={() => navigate(existing ? `/eventos/${existing.id}` : "/")}>
        <ChevronLeft size={18} /> Voltar
      </button>
      <h1 className="sx-page-title">{existing ? "Editar evento" : "Criar novo evento"}</h1>
      <p className="sx-page-sub">Preencha os detalhes e bora botar o role no mapa.</p>
      {erro && <div className="sx-alert"><AlertCircle size={16} /> {erro}</div>}

      <div className="sx-form">
        <label className="sx-field">
          <span>Título do evento</span>
          <input value={form.titulo} onChange={(e) => set("titulo", e.target.value)}
            placeholder="Ex.: Sextou no Terraço" className={errors.titulo ? "err" : ""} />
          {errors.titulo && <em>{errors.titulo}</em>}
        </label>

        <label className="sx-field">
          <span>Categoria</span>
          <select value={form.categoria} onChange={(e) => set("categoria", e.target.value)}>
            {Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}
          </select>
        </label>

        <label className="sx-field full">
          <span>Descrição</span>
          <textarea value={form.descricao} onChange={(e) => set("descricao", e.target.value)} rows={4}
            placeholder="Descreva o evento, atrações, o que esperar…" className={errors.descricao ? "err" : ""} />
          {errors.descricao && <em>{errors.descricao}</em>}
        </label>

        <label className="sx-field">
          <span>Data e hora</span>
          <input type="datetime-local" value={form.dataHora} onChange={(e) => set("dataHora", e.target.value)}
            className={errors.dataHora ? "err" : ""} />
          {errors.dataHora && <em>{errors.dataHora}</em>}
        </label>

        <label className="sx-field">
          <span>Capacidade máxima</span>
          <input type="number" min="1" value={form.capacidadeMaxima}
            onChange={(e) => set("capacidadeMaxima", e.target.value)} placeholder="Ex.: 150"
            className={errors.capacidadeMaxima ? "err" : ""} />
          {errors.capacidadeMaxima && <em>{errors.capacidadeMaxima}</em>}
        </label>

        <label className="sx-field full">
          <span>Local</span>
          <input value={form.local} onChange={(e) => set("local", e.target.value)}
            placeholder="Endereço completo — cidade" className={errors.local ? "err" : ""} />
          {errors.local && <em>{errors.local}</em>}
        </label>

        <div className="sx-field full">
          <span>Imagem de capa</span>
          <div className="sx-upload">
            <ImageIcon size={20} />
            <span>Arraste uma imagem ou clique para enviar (a capa é gerada pela categoria por enquanto)</span>
          </div>
        </div>
      </div>

      <div className="sx-form-actions">
        <button className="sx-btn-ghost" onClick={() => navigate("/")}>Cancelar</button>
        <button className="sx-btn-solid" onClick={submit}>{existing ? "Salvar alterações" : "Publicar evento"}</button>
      </div>
    </section>
  );
}
