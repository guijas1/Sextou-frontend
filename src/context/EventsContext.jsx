import { createContext, useContext, useState, useEffect } from "react";
import { eventService } from "../services/events";
import { useAuth } from "./AuthContext"; 

// Contexto que gerencia todo o ecossistema de eventos, comentários e inscrições na interface
const EventsContext = createContext(null);

export function EventsProvider({ children }) {
  const [events, setEvents] = useState([]);
  const [comments, setComments] = useState({});
  const [registrations, setRegistrations] = useState([]);

  // Injeta o contexto de autenticação para que as listagens possam reagir ao estado do usuário (logado/deslogado)
  const { user } = useAuth();

  // Utilitário crucial: converte o padrão snake_case (Django REST) para o camelCase (React)
  const formatEventData = (backendEvent) => {
    return {
      ...backendEvent,
      dataHora: backendEvent.data_hora,
      capacidadeMaxima: backendEvent.capacidade_maxima,
      categoria: backendEvent.categoria,
      inscritos: backendEvent.inscritos || 0,
    };
  };

  // O useEffect possui a dependência 'user', forçando um refetch da API toda vez que o estado de autenticação muda.
  // Isso garante que os botões de "Já inscrito" apareçam corretamente após um login.
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await eventService.list();
        // Lida tanto com arrays puros quanto com a estrutura paginada (results) do DRF
        const listaDeEventos = Array.isArray(data) ? data : (data.results || []);
        
        const eventosFormatados = listaDeEventos.map(formatEventData);
        setEvents(eventosFormatados);

        // Separa localmente os IDs dos eventos onde o serializer do backend acusou 'ja_inscrito = True'
        const inscricoesIniciais = listaDeEventos
          .filter(e => e.ja_inscrito)
          .map(e => Number(e.id));
        setRegistrations(inscricoesIniciais);

        // Agrupa os comentários aninhados retornados pela API em um estado separado para fácil acesso
        const todosComentarios = {};
        listaDeEventos.forEach(evento => {
          if (evento.comentarios) {
            todosComentarios[evento.id] = evento.comentarios;
          }
        });
        setComments(todosComentarios);

      } catch (error) {
        setEvents([]); 
      }
    };

    fetchEvents();
  }, [user]);
  
  const getEvent = (id) => events.find((e) => e.id === Number(id));

  // Otimização: atualiza o estado local imediatamente (Optimistic UI) para não depender de um novo GET na API
  const register = async (id) => {
    try {
      await eventService.register(id);
      setRegistrations((r) => [...r, Number(id)]);
      setEvents((evs) => evs.map((e) => (e.id === Number(id) ? { ...e, inscritos: e.inscritos + 1 } : e)));
    } catch (error) {
      throw error;
    }
  };

  const cancelReg = async (id) => {
    try {
      await eventService.cancel(id);
      setRegistrations((r) => r.filter((x) => x !== Number(id)));
      setEvents((evs) => evs.map((e) => (e.id === Number(id) ? { ...e, inscritos: Math.max(0, e.inscritos - 1) } : e)));
    } catch (error) {
      // Falha silenciosa no frontend; ideal seria disparar um toast de erro aqui
    }
  };

  const addComment = async (id, autor, texto) => {
    try {
      const novoComentario = await eventService.addComment(id, texto);
      setComments((c) => ({
        ...c,
        [id]: [...(c[id] || []), novoComentario],
      }));
    } catch (error) {
    }
  };

  // Gerencia tanto a criação quanto a edição, mapeando os dados do formulário de volta para o padrão do Django
  const saveEvent = async (data) => {
    const payload = {
      ...data,
      data_hora: data.dataHora,
      capacidade_maxima: data.capacidadeMaxima,
    };

    try {
      if (data.id) {
        const updated = await eventService.update(data.id, payload);
        setEvents((evs) => evs.map((e) => (e.id === data.id ? formatEventData(updated) : e)));
        return data.id;
      }
      const created = await eventService.create(payload);
      setEvents((evs) => [formatEventData(created), ...evs]);
      return created.id;
    } catch (error) {
      throw error;
    }
  };

  const deleteEvent = async (id) => {
    try {
      await eventService.remove(id);
      setEvents((evs) => evs.filter((e) => e.id !== Number(id)));
    } catch (error) {
    }
  };

  return (
    <EventsContext.Provider value={{
      events, comments, registrations,
      getEvent, register, cancelReg, addComment, saveEvent, deleteEvent,
    }}>
      {children}
    </EventsContext.Provider>
  );
}

export const useEvents = () => useContext(EventsContext);
