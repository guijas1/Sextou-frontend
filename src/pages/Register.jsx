import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import AuthShell from "../components/AuthShell.jsx";

export default function Register() {
  const [form, setForm] = useState({ nome: "", email: "", senha: "", confirma: "" });
  const [erro, setErro] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const { register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setFieldErrors((prev) => ({ ...prev, [k]: "" }));
    if (erro) setErro("");
  };

  const flattenMessage = (value) => {
    if (typeof value === "string") return value;
    if (Array.isArray(value)) {
      for (const item of value) {
        const message = flattenMessage(item);
        if (message) return message;
      }
      return "";
    }
    if (value && typeof value === "object") {
      for (const item of Object.values(value)) {
        const message = flattenMessage(item);
        if (message) return message;
      }
    }
    return "";
  };

  const buildFieldErrors = (details) => {
    const source = details?.errors || details || {};
    const mapped = {};

    Object.entries(source).forEach(([key, value]) => {
      const normalizedKey = key === "username" ? "email" : key === "first_name" ? "nome" : key;
      if (["nome", "email", "senha", "confirma"].includes(normalizedKey)) {
        const message = flattenMessage(value);
        if (message) mapped[normalizedKey] = message;
      }
    });

    return mapped;
  };

  const submit = async () => {
    const nextFieldErrors = {};

    if (!form.nome.trim()) nextFieldErrors.nome = "Informe seu nome completo.";
    if (!form.email.trim()) nextFieldErrors.email = "Informe um e-mail.";
    if (!form.senha.trim()) nextFieldErrors.senha = "Informe uma senha.";
    if (form.senha !== form.confirma) nextFieldErrors.confirma = "As senhas não conferem.";

    if (Object.keys(nextFieldErrors).length) {
      setFieldErrors(nextFieldErrors);
      setErro("Corrija os campos destacados.");
      return;
    }

    setFieldErrors({});
    setErro("");

    try {
      const u = await register(form);
      notify(`Conta criada! Bem-vindo(a), ${u.nome.split(" ")[0]}.`);
      navigate("/");
    } catch (error) {
      console.error("Erro no cadastro:", error);
      const backendFieldErrors = buildFieldErrors(error?.details);
      if (Object.keys(backendFieldErrors).length) {
        setFieldErrors(backendFieldErrors);
        setErro("Corrija os campos destacados.");
      } else {
        const mensagem = error?.message || "Não foi possível criar a conta. Verifique os dados e tente novamente.";
        setFieldErrors({});
        setErro(mensagem);
      }
    }
  };

  return (
    <AuthShell title="Criar conta" sub="Leva menos de um minuto. Promessa.">
      {erro && <div className="sx-alert"><AlertCircle size={16} /> {erro}</div>}
      <label className="sx-field"><span>Nome completo</span>
        <input className={fieldErrors.nome ? "err" : ""} value={form.nome} onChange={(e) => set("nome", e.target.value)} placeholder="Seu nome" />
        {fieldErrors.nome && <em>{fieldErrors.nome}</em>}
      </label>
      <label className="sx-field"><span>E-mail</span>
        <input className={fieldErrors.email ? "err" : ""} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="voce@email.com" />
        {fieldErrors.email && <em>{fieldErrors.email}</em>}
      </label>
      <label className="sx-field"><span>Senha</span>
        <input className={fieldErrors.senha ? "err" : ""} type="password" value={form.senha} onChange={(e) => set("senha", e.target.value)} placeholder="••••••••" />
        {fieldErrors.senha && <em>{fieldErrors.senha}</em>}
      </label>
      <label className="sx-field"><span>Confirmar senha</span>
        <input className={fieldErrors.confirma ? "err" : ""} type="password" value={form.confirma} onChange={(e) => set("confirma", e.target.value)} placeholder="••••••••" />
        {fieldErrors.confirma && <em>{fieldErrors.confirma}</em>}
      </label>
      <button className="sx-btn-solid block" onClick={submit}>Criar conta</button>
      <p className="sx-auth-switch">Já tem conta? <button onClick={() => navigate("/login")}>Entrar</button></p>
    </AuthShell>
  );
}
