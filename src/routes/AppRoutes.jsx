import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

import Home from "../pages/Home.jsx";
import EventDetail from "../pages/EventDetail.jsx";
import EventForm from "../pages/EventForm.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Dashboard from "../pages/Dashboard.jsx";

// Protege rotas que exigem usuário autenticado.
function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function AppRoutes() {
  const location = useLocation();
  const hideChrome = ["/login", "/register"].includes(location.pathname);

  return (
    <div className="sx-app">
      {!hideChrome && <Navbar />}
      <main className="sx-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/eventos/:id" element={<EventDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Register />} />
          <Route path="/criar" element={<Protected><EventForm /></Protected>} />
          <Route path="/eventos/:id/editar" element={<Protected><EventForm /></Protected>} />
          <Route path="/painel" element={<Protected><Dashboard /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hideChrome && <Footer />}
    </div>
  );
}
