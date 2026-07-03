const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function formatData(iso) {
  const d = new Date(iso);
  const dia = String(d.getDate()).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${DIAS[d.getDay()]}, ${dia} de ${MESES[d.getMonth()]} · ${h}h${m}`;
}

export function weekdayBadge(iso) {
  const day = new Date(iso).getDay();
  if (day === 5) return { text: "SEXTOU!", neon: true };
  if (day === 6 || day === 0) return { text: "FIM DE SEMANA", neon: false };
  return { text: DIAS[day].toUpperCase(), neon: false };
}

export function vagasInfo(ev) {
  const restantes = Math.max(0, ev.capacidadeMaxima - ev.inscritos);
  const pct = Math.round((ev.inscritos / ev.capacidadeMaxima) * 100);
  return { restantes, pct, lotado: restantes === 0 };
}
