import { CalendarHeart } from "lucide-react";

export default function AuthShell({ children, title, sub }) {
  return (
    <section className="sx-auth">
      <div className="sx-auth-art">
        <div className="sx-auth-art-inner">
          <CalendarHeart size={40} />
          <h2>Sextou.</h2>
          <p>Toda sexta começa um plano. Encontre o seu.</p>
        </div>
      </div>
      <div className="sx-auth-form">
        <h1>{title}</h1>
        <p className="sx-page-sub">{sub}</p>
        {children}
      </div>
    </section>
  );
}
