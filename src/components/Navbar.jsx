import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Plus, LogIn, LogOut, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Logo from "./Logo.jsx";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate("/");
    notify("Você saiu da conta.");
  };

  const linkClass = ({ isActive }) => `sx-navlink ${isActive ? "active" : ""}`;

  return (
    <header className="sx-nav">
      <div className="sx-nav-inner">
        <Logo />
        <button className="sx-burger" onClick={() => setOpen((o) => !o)} aria-label="Menu">
          {open ? <X size={22} /> : <span className="sx-burger-lines" />}
        </button>
        <nav className={`sx-nav-links ${open ? "is-open" : ""}`} onClick={() => setOpen(false)}>
          <NavLink to="/" className={linkClass} end>Eventos</NavLink>
          {user && <NavLink to="/criar" className={linkClass}><Plus size={16} /> Criar evento</NavLink>}
          {user && <NavLink to="/painel" className={linkClass}>Meu painel</NavLink>}
          {user ? (
            <div className="sx-nav-user">
              <span className="sx-avatar">{user.nome.charAt(0).toUpperCase()}</span>
              <span className="sx-username">{user.nome.split(" ")[0]}</span>
              <button className="sx-btn-ghost" onClick={handleLogout}><LogOut size={16} /> Sair</button>
            </div>
          ) : (
            <button className="sx-btn-solid" onClick={() => navigate("/login")}><LogIn size={16} /> Entrar</button>
          )}
        </nav>
      </div>
    </header>
  );
}
