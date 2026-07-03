// Dados de exemplo usados enquanto o backend não está conectado.
// Quando o Django estiver no ar, basta usar os services reais (events.js / auth.js).
export const MOCK_EVENTS = [
  { id: 1, titulo: "Sextou no Terraço — Open Bar & DJ", categoria: "festa", descricao: "A sexta mais esperada do mês volta ao rooftop com vista pra cidade. DJ residente do pôr do sol à meia-noite, open bar de caipirinha na primeira hora e a melhor pista da Zona Sul.", dataHora: "2026-06-12T19:00", local: "Rooftop Aurora, Botafogo — Rio de Janeiro", capacidadeMaxima: 200, inscritos: 173, organizador: "Marina Costa", status: "publicado" },
  { id: 2, titulo: "Workshop: React do Zero ao Deploy", categoria: "workshop", descricao: "Mão na massa: monte uma SPA completa em React e publique na nuvem no mesmo dia. Traga seu notebook. Vagas limitadas.", dataHora: "2026-06-13T14:00", local: "Hub de Inovação, Centro — Rio de Janeiro", capacidadeMaxima: 40, inscritos: 40, organizador: "Diego Almeida", status: "publicado" },
  { id: 3, titulo: "Samba de Quintal com Roda Aberta", categoria: "show", descricao: "Roda de samba pé no chão, cerveja gelada e petiscos da casa. Músicos convidados sobem pra cantar.", dataHora: "2026-06-14T16:00", local: "Quintal do Beco, Santa Teresa — Rio de Janeiro", capacidadeMaxima: 120, inscritos: 58, organizador: "Beatriz Lima", status: "publicado" },
  { id: 4, titulo: "Corrida Noturna 5K — Orla", categoria: "esporte", descricao: "Percurso plano de 5km pela orla com hidratação e foto na chegada. Todos os ritmos são bem-vindos.", dataHora: "2026-06-12T20:00", local: "Praia de Copacabana, Posto 4 — Rio de Janeiro", capacidadeMaxima: 300, inscritos: 142, organizador: "Rafael Souza", status: "publicado" },
  { id: 5, titulo: "Noite do Hambúrguer Artesanal", categoria: "gastronomia", descricao: "Seis hamburguerias da cidade num só lugar. Edição limitada de burgers, chope artesanal e música ao vivo.", dataHora: "2026-06-15T18:00", local: "Galpão Gastrô, Gávea — Rio de Janeiro", capacidadeMaxima: 150, inscritos: 91, organizador: "Marina Costa", status: "publicado" },
  { id: 6, titulo: "Talk: Carreira em Produto Digital", categoria: "tech", descricao: "Bate-papo aberto com líderes de produto sobre como entrar e crescer na área. Networking com pizza no final.", dataHora: "2026-06-13T19:30", local: "Auditório Tech Valley, Botafogo — Rio de Janeiro", capacidadeMaxima: 80, inscritos: 47, organizador: "Diego Almeida", status: "publicado" },
];

export const MOCK_COMMENTS = {
  1: [
    { id: 1, autor: "Lucas P.", texto: "Fui no mês passado, foi surreal. Já garanti meu lugar!", data: "2026-06-05T10:12" },
    { id: 2, autor: "Carla M.", texto: "O DJ é muito bom mesmo. Recomendo chegar antes das 20h.", data: "2026-06-06T22:40" },
  ],
  3: [{ id: 3, autor: "Pedro H.", texto: "Melhor roda de samba da cidade, sem exagero.", data: "2026-06-07T15:00" }],
};
