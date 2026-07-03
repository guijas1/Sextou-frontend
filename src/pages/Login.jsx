import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import AuthShell from "../components/AuthShell.jsx";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const submit = async () => {
    if (!email.trim() || !senha.trim()) { setErro("Preencha e-mail e senha."); return; }
    try {
      const u = await login(email, senha);
      notify(`Bem-vindo(a), ${u.nome.split(" ")[0]}!`);
      navigate("/");
    } catch {
      setErro("Credenciais inválidas. Tente novamente.");
    }
  };

  return (
    <AuthShell title="Entrar" sub="Bom te ver de volta. Vamos nessa.">
      {erro && <div className="sx-alert"><AlertCircle size={16} /> {erro}</div>}
      <label className="sx-field"><span>E-mail</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" />
      </label>
      <label className="sx-field"><span>Senha</span>
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="••••••••" />
      </label>
      <button className="sx-btn-solid block" onClick={submit}><LogIn size={16} /> Entrar</button>
      <p className="sx-auth-switch">Ainda não tem conta? <button onClick={() => navigate("/cadastro")}>Cadastre-se</button></p>
    </AuthShell>
  );
}
