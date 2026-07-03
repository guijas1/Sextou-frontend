import api from "./api";

// Mapeamento completo dos endpoints da API de eventos gerados pelo DefaultRouter e pelo EventViewSet no Django
export const eventService = {
  // Operações CRUD padrão (List, Retrieve, Create, Update, Destroy)
  list: (params) => api.get("/api/events/", { params }).then((r) => r.data),
  get: (id) => api.get(`/api/events/${id}/`).then((r) => r.data),
  create: (data) => api.post("/api/events/", data).then((r) => r.data),
  update: (id, data) => api.put(`/api/events/${id}/`, data).then((r) => r.data),
  remove: (id) => api.delete(`/api/events/${id}/`),
  
  // Rotas customizadas construídas com o decorador @action no ModelViewSet do backend
  register: (id) => api.post(`/api/events/${id}/register/`).then((r) => r.data),
  cancel: (id) => api.delete(`/api/events/${id}/cancel/`),
  
  // Endpoints complementares para lidar com vagas e listagem de comentários
  vacancies: (id) => api.get(`/api/events/${id}/vacancies/`).then((r) => r.data),
  comments: (id) => api.get(`/api/events/${id}/comments/`).then((r) => r.data),
  
  // Envia o payload do formulário de comentários para a @action correspondente gravar no banco
  addComment: (id, texto) =>
    api.post(`/api/events/${id}/comments/`, { texto }).then((res) => res.data),
};