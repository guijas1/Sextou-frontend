# Sextou - Frontend (React + Vite)

Frontend da plataforma **Sextou**, uma SPA em React que consome a API do backend Django para listar eventos, autenticar usuários, gerenciar inscrições e comentários.

> README escrito a partir da leitura completa do código-fonte atual (`src/components`, `src/context`, `src/pages`, `src/routes`, `src/services`, `src/data`, `src/utils`). Documenta o comportamento real da aplicação, incluindo pontos onde o frontend ainda não está 100% alinhado com o backend (ver seção [Pontos de atenção conhecidos](#pontos-de-atenção-conhecidos)).

## Stack tecnológica

| Componente | Versão | Uso |
| --- | --- | --- |
| React | 18.3 | biblioteca de UI |
| Vite | 5.2 | bundler e dev server |
| react-router-dom | 6.23 | roteamento SPA |
| axios | 1.7 | cliente HTTP |
| lucide-react | 0.383 | ícones |

Não há TypeScript, gerenciador de estado externo (Redux/Zustand) nem biblioteca de formulários — tudo é feito com Context API e `useState`.

## Estrutura do projeto

```text
src/
  components/   Peças de UI reutilizáveis (Navbar, Footer, cards, badges, etc.).
  context/      Estado global via Context API (Auth, Events, Toast).
  data/         Constantes estáticas (mapa de categorias com ícone/gradiente).
  pages/        Uma página por rota.
  routes/       Definição das rotas e proteção de rotas autenticadas.
  services/     Camada de acesso à API (axios) e dados mockados legados.
  utils/        Funções auxiliares de formatação de data/vagas.
  styles/       CSS global (classes prefixadas com `sx-`).
  main.jsx      Ponto de entrada: monta os providers e o router.
```

## Como rodar o projeto

1. Instale as dependências:

```bash
npm install
```

2. Configure a variável de ambiente (copie o exemplo):

```bash
cp .env.example .env
```

`.env`:

```text
VITE_API_URL=http://localhost:8000
```

3. Rode o backend Django em paralelo (`http://localhost:8000`) — veja o README da pasta `backend/`.

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

A aplicação sobe em `http://localhost:5173`.

Outros scripts (`package.json`):

```bash
npm run build     # gera build de produção em dist/
npm run preview   # serve o build de produção localmente
```

## Configuração do Vite (`vite.config.js`)

O dev server roda na porta `5173` e tem um proxy configurado para `/api` e `/accounts` apontando para `http://localhost:8000`. **Atenção:** como `VITE_API_URL` já vem preenchido no `.env`, o axios (`src/services/api.js`) monta a `baseURL` diretamente para `http://localhost:8000` e as chamadas não passam pelo proxy do Vite — o proxy fica configurado mas não é o caminho realmente usado enquanto essa env var existir. Para usar o proxy (por exemplo, para evitar lidar com CORS), bastaria deixar `VITE_API_URL` vazio.

## Roteamento (`src/routes/AppRoutes.jsx`)

| Rota | Página | Proteção |
| --- | --- | --- |
| `/` | `Home` | pública |
| `/eventos/:id` | `EventDetail` | pública |
| `/login` | `Login` | pública |
| `/cadastro` | `Register` | pública |
| `/criar` | `EventForm` (modo criação) | exige login |
| `/eventos/:id/editar` | `EventForm` (modo edição) | exige login |
| `/painel` | `Dashboard` | exige login |
| `*` (qualquer outra) | redireciona para `/` | - |

Rotas protegidas usam o componente `Protected`, que verifica `user` no `AuthContext` e redireciona para `/login` se não houver usuário autenticado — **a proteção é só de UI**: não impede chamadas diretas à API, que dependem das permissões do backend.

`Navbar` e `Footer` ficam ocultos nas rotas `/login` e `/cadastro` (tela cheia de autenticação via `AuthShell`).

## Autenticação

O fluxo segue o backend JWT (`djangorestframework-simplejwt`):

1. `Login`/`Register` chamam `useAuth().login()` / `useAuth().register()` (`src/context/AuthContext.jsx`).
2. `authService.login` (`src/services/auth.js`) faz `POST /accounts/login/` enviando `{ username: email, password: senha }` — ou seja, o campo "E-mail" do formulário é enviado como `username` para o backend. Isso só funciona de forma consistente porque o cadastro (`register`) também usa o e-mail como `username` do usuário Django.
3. A resposta `{ access, refresh }` do backend tem **apenas o `access` token salvo** em `localStorage["sextou_token"]`. O `refresh` token é descartado — não há renovação automática de sessão.
4. O interceptor de request do axios (`src/services/api.js`) anexa `Authorization: Bearer <access>` em toda chamada, lendo o token do `localStorage`.
5. Se qualquer resposta vier com `401`, o interceptor de response limpa o token do `localStorage` e dispara o evento customizado `window` `"sextou:auth-expired"`.
6. O `AuthContext` escuta esse evento e zera o usuário logado (`setUser(null)`), efetivamente deslogando a UI.
7. Ao montar a aplicação, se já existir um token salvo, `AuthContext` chama `GET /accounts/me/` para restaurar o usuário; se o token estiver expirado/inválido, limpa tudo silenciosamente.

Como o `access_token` do SimpleJWT expira em poucos minutos (configuração padrão do backend) e o `refresh` não é usado, **a sessão expira sozinha e exige novo login** — não há chamada a `POST /accounts/token/refresh/` em nenhum lugar do código atual.

`user.nome` é derivado como `first_name || username` (função de normalização em `AuthContext`), usado para exibição (`Navbar`, `Dashboard`) e para comparação de "sou o organizador" (ver limitação abaixo).

### Logout

O clique em "Sair" (`Navbar`) chama `logout()` do `AuthContext`, que **apenas remove o token do `localStorage` e zera o estado local** — não faz nenhuma chamada de rede. `authService.logout()` (que faz `POST /accounts/logout/`) existe em `src/services/auth.js` mas **não é chamado em nenhum lugar** e, além disso, esse endpoint não existe no backend atual (ver README do backend) — é código morto/resquício.

## Gerenciamento de estado (Context API)

Providers montados em `main.jsx`, nesta ordem: `AuthProvider` → `EventsProvider` → `ToastProvider` → `AppRoutes`.

### `AuthContext`

Expõe `{ user, login, register, logout }`. Detalhado na seção [Autenticação](#autenticação).

### `EventsContext`

Expõe `{ events, comments, registrations, getEvent, register, cancelReg, addComment, saveEvent, deleteEvent }`.

- Busca `GET /api/events/` sempre que o componente monta **ou o `user` muda** (para refletir `ja_inscrito` corretamente após login/logout).
- `formatEventData` converte os campos do backend (`data_hora`, `capacidade_maxima`) para o formato usado internamente (`dataHora`, `capacidadeMaxima`); os demais campos (`categoria`, `organizador`, `titulo`, `descricao`, `local`, `status`, `id`) são usados como vêm da API.
- Aceita tanto uma lista simples quanto a resposta paginada do DRF (`{ results: [...] }`), mas **só lê a primeira página** — não existe paginação implementada na UI (ver limitação abaixo).
- `registrations` é inicializado a partir do campo `ja_inscrito` de cada evento (calculado pelo backend para o usuário logado) e depois atualizado localmente (otimisticamente) em `register`/`cancelReg`, sem novo `GET`.
- `saveEvent` remapeia `dataHora` → `data_hora` e `capacidadeMaxima` → `capacidade_maxima` antes de enviar ao backend; os demais campos (incluindo `categoria`, que deve ser o **slug** da categoria) são enviados como estão.
- Erros de `cancelReg`, `addComment` e `deleteEvent` são capturados e silenciados (não há feedback de erro na UI para essas ações — só `register`/`saveEvent` propagam o erro pra tela).

### `ToastContext`

Expõe `notify(mensagem, tipo)` (`tipo` = `"ok"` ou `"err"`). Mostra um toast por 2.6s no canto da tela.

## Camada de API (`src/services`)

### `api.js`

Instância axios central: `baseURL` de `VITE_API_URL`, `withCredentials: true` (não usado de fato hoje, já que a autenticação é via `Authorization` header e não cookie de sessão) e interceptors descritos acima.

`extractErrorMessage` normaliza qualquer formato de erro do DRF (string, `{detail}`, `{message}`, `{error}`, ou objeto/lista de validação aninhado) em uma única mensagem de texto, usada para exibir erros na UI. O erro relançado por essa instância sempre tem `.message`, `.status` e `.details` (payload bruto do backend).

### `auth.js`

| Função | Endpoint | Observação |
| --- | --- | --- |
| `login(email, senha)` | `POST /accounts/login/` | `{ username: email, password: senha }` |
| `register(data)` | `POST /accounts/register/` | mapeia `{ nome, email, senha }` → `{ username: email, password: senha, email, first_name: nome }` |
| `logout()` | `POST /accounts/logout/` | **não usado** e endpoint inexistente no backend atual |
| `me()` | `GET /accounts/me/` | dados do usuário logado |

### `events.js`

| Função | Endpoint |
| --- | --- |
| `list(params)` | `GET /api/events/` |
| `get(id)` | `GET /api/events/{id}/` |
| `create(data)` | `POST /api/events/` |
| `update(id, data)` | `PUT /api/events/{id}/` |
| `remove(id)` | `DELETE /api/events/{id}/` |
| `register(id)` | `POST /api/events/{id}/register/` |
| `cancel(id)` | `DELETE /api/events/{id}/cancel/` |
| `vacancies(id)` | `GET /api/events/{id}/vacancies/` |
| `comments(id)` | `GET /api/events/{id}/comments/` |
| `addComment(id, texto)` | `POST /api/events/{id}/comments/` |

Todos batem com as rotas documentadas no README do `backend`. `update` usa `PUT` (não `PATCH`) — como o backend também expõe `PATCH`, mas o serializer usa `fields = "__all__"`, um `PUT` sem todos os campos pode falhar validação; hoje o form sempre reenvia o objeto completo, então isso não é um problema na prática, mas é bom ter em mente ao alterar o formulário.

### `mockData.js`

Contém `MOCK_EVENTS` e `MOCK_COMMENTS` — dados fictícios usados antes da API real estar integrada. **Não são mais importados por nenhum código atual** (o `EventsContext` já busca da API de verdade); ficou como resquício da fase inicial do projeto.

## Categorias (`src/data/categories.js`)

Mapa fixo no frontend, com label, ícone (`lucide-react`) e gradiente de cor por categoria:

```text
festa, show, workshop, esporte, gastronomia, tech
```

Esses slugs precisam bater exatamente com os slugs cadastrados no backend (`categories.migrations.0002_seed_default_categories`: festa, show, workshop, esporte, gastronomia, tech). Se uma categoria for criada/alterada só no backend (via `/admin/`), ela **não aparecerá** corretamente no frontend a menos que esse mapa também seja atualizado — não há busca dinâmica de `/api/categories/` no código atual (o `EventForm` usa direto o `CATEGORIES` local para montar o `<select>`).

## Páginas

| Página | Rota | Resumo |
| --- | --- | --- |
| `Home` | `/` | Lista eventos com busca por título e filtro por categoria (client-side, sobre os eventos já carregados). Mostra apenas eventos com `status === "publicado"`. |
| `EventDetail` | `/eventos/:id` | Detalhe do evento, vagas, comentários, e ações contextuais: inscrever-se, cancelar, ou (se organizador) editar/excluir. |
| `EventForm` | `/criar`, `/eventos/:id/editar` | Formulário de criação/edição com validação client-side (título, descrição, data futura, local, capacidade positiva) e mapeamento de erros vindos do backend para os campos do form. |
| `Login` | `/login` | Formulário de login. |
| `Register` | `/cadastro` | Formulário de cadastro; após sucesso, encadeia login automático. |
| `Dashboard` | `/painel` | "Meu painel": eventos criados pelo usuário, inscrições futuras e histórico (inscrições em eventos já passados). |

## Componentes

| Componente | Função |
| --- | --- |
| `Navbar` | Cabeçalho com navegação, estado de login e botão de logout. |
| `Footer` | Rodapé simples com logo. |
| `Logo` | Marca "Sextou." clicável (volta pra Home). |
| `EventCard` | Card de evento usado nas grades (Home, Dashboard). |
| `EventCover` | Capa do evento — gradiente + ícone da categoria (não há upload de imagem real, ver limitação abaixo). |
| `CategoryBadge` | Selo colorido com ícone da categoria. |
| `AuthShell` | Layout de duas colunas usado por `Login`/`Register`. |

## Utilitários (`src/utils/format.js`)

- `formatData(iso)`: formata data/hora por extenso em pt-BR (ex.: "Sexta, 20 de jul · 19h00").
- `weekdayBadge(iso)`: retorna o selo do card ("SEXTOU!" às sextas, "FIM DE SEMANA" no sábado/domingo, ou o nome do dia).
- `vagasInfo(ev)`: calcula vagas restantes, percentual ocupado e se está lotado, a partir de `capacidadeMaxima`/`inscritos`.

## Pontos de atenção conhecidos

Levantados durante a leitura do código atual — úteis para os próximos ajustes e para entender divergências com o backend:

- **Paginação não implementada**: o backend pagina `/api/events/` em páginas de 10 (`PAGE_SIZE = 10`). O frontend só lê `data.results` da primeira página — eventos além do 10º não aparecem em lugar nenhum da UI.
- **Comparação de "organizador" frágil**: `EventDetail` e `Dashboard` comparam `evento.organizador === user.nome`. O backend retorna `organizador` como o **username** (via `SlugRelatedField`), enquanto `user.nome` é `first_name || username`. Se o usuário tiver um `first_name` diferente do `username`, essa comparação falha e a UI não reconhece o dono do evento.
- **Logout não integrado**: `authService.logout()` chama um endpoint (`/accounts/logout/`) que não existe no backend e, além disso, não é chamado em nenhum fluxo real (o logout da `Navbar` só limpa o `localStorage`).
- **Sem renovação de token**: o `refresh` token retornado no login é descartado; quando o `access` expira (poucos minutos, config. padrão do SimpleJWT), o usuário só recupera a sessão fazendo login novamente.
- **Upload de imagem de capa não implementado**: o campo de "Imagem de capa" no `EventForm` é apenas visual/decorativo — não envia nenhum arquivo. A capa exibida em `EventCover` é sempre um gradiente + ícone gerado pela categoria, não a `imagem_capa` do backend.
- **Categorias fixas no frontend**: não há chamada a `/api/categories/` para popular o `<select>` do formulário de evento — a lista vem hardcoded em `src/data/categories.js` e precisa ser mantida manualmente em sincronia com o backend.
- **Validações só no frontend**: data futura e capacidade positiva são validadas apenas no `EventForm` (client-side); o backend atualmente não valida nenhuma das duas (ver README do `backend`), então uma chamada direta à API sem passar pelo formulário pode criar eventos com data passada ou capacidade zero/negativa (dentro do que `PositiveIntegerField` permitir).
- **`mockData.js` obsoleto**: não é mais referenciado por nenhum componente/contexto — pode ser removido com segurança quando conveniente.
