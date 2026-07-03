import { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../services/auth"; 

// Contexto responsável por manter o estado global de autenticação em toda a SPA
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // Efeito executado na montagem da aplicação para tentar recuperar a sessão ativa
  useEffect(() => {
    const clearSession = () => {
      localStorage.removeItem("sextou_token");
      setUser(null);
    };

    window.addEventListener("sextou:auth-expired", clearSession);

    const token = localStorage.getItem("sextou_token");
    if (token) {
      authService.me()
        .then(u => {
          // Normaliza o payload do backend (Django) para o formato que a interface React consome
          setUser({
            ...u,
            nome: u.first_name || u.username
          });
        })
        .catch(() => {
          // Limpa resíduos caso o token seja inválido ou tenha expirado no backend
          localStorage.removeItem("sextou_token");
          setUser(null);
        });
    }

    return () => window.removeEventListener("sextou:auth-expired", clearSession);
  }, []);

  // Centraliza a lógica de emissão do JWT e atualização do estado global
  const login = async (email, senha) => {
    const tokens = await authService.login(email, senha);
    
    // Persiste apenas o token de acesso (access) para uso futuro nos interceptors do Axios
    localStorage.setItem("sextou_token", tokens.access);
    
    const u = await authService.me();
    
    const adaptedUser = {
      ...u,
      nome: u.first_name || u.username
    };
    
    setUser(adaptedUser);
    return adaptedUser;
  };

  // Encadeia a requisição de cadastro com o fluxo de login para uma UX mais fluida
  const register = async ({ nome, email, senha }) => {
    try {
      await authService.register({ nome, email, senha });
      return await login(email, senha);
    } catch (error) {
      const message = error?.message || "Não foi possível cadastrar o usuário.";
      const apiError = new Error(message);
      apiError.status = error?.status;
      apiError.details = error?.details;
      throw apiError;
    }
  };

  // Remove as credenciais locais e reseta o estado. 
  // O token perde a validade no front, mas lembre-se que JWTs continuam válidos no backend até expirarem.
  const logout = async () => {
    localStorage.removeItem("sextou_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
