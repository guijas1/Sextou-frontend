import axios from "axios";

// Instância central do axios. Em dev, o proxy do Vite encaminha /api ao Django.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // envia cookies de sessão do Django
});

const extractErrorMessage = (error) => {
  const data = error?.response?.data;

  const flattenMessages = (value) => {
    if (typeof value === "string") return [value];
    if (Array.isArray(value)) {
      return value.flatMap((item) => flattenMessages(item));
    }
    if (value && typeof value === "object") {
      return Object.values(value).flatMap((item) => flattenMessages(item));
    }
    return [];
  };

  if (typeof data === "string") return data;
  if (data?.detail) return data.detail;
  if (data?.message) return data.message;
  if (data?.error) return data.error;

  const messages = flattenMessages(data);
  if (messages.length > 0) return messages[0];

  if (error?.message) return error.message;
  return "Ocorreu um erro inesperado. Tente novamente.";
};

// Anexa o token JWT (se você optar por auth via token) automaticamente.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sextou_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("sextou_token");
      window.dispatchEvent(new CustomEvent("sextou:auth-expired"));
    }

    const apiError = new Error(extractErrorMessage(error));
    apiError.status = error?.response?.status;
    apiError.details = error?.response?.data;
    return Promise.reject(apiError);
  }
);

export { extractErrorMessage };
export default api;
