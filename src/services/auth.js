import api from "./api";

// Isola a lógica de comunicação dos endpoints de autenticação e gestão de usuários
export const authService = {
  // Dispara a requisição para a view de login (que no backend deve estar conectada ao TokenObtainPairView do SimpleJWT)
  login: (email, senha) =>
    api.post("/accounts/login/", { username: email, password: senha }).then((r) => r.data),
    
  register: (data) => {
    // Tratamento crucial de dados: adapta o formato do formulário React para o padrão nativo esperado pelo modelo User do Django
    const payload = {
      username: data.email,    
      password: data.senha,    
      email: data.email,
      first_name: data.nome    
    };
    // Envia o payload já formatado para a CreateAPIView genérica no backend
    return api.post("/accounts/register/", payload).then((r) => r.data);
  },
  
  // Rota de logout (Atenção: se o backend usar apenas JWT stateless, essa chamada pode ser dispensável)
  logout: () => api.post("/accounts/logout/"),
  
  // Recupera os dados do usuário autenticado validando o token JWT atual
  me: () => api.get("/accounts/me/").then((r) => r.data),
};