import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { EventsProvider } from "./context/EventsContext.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";
import "./styles/global.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <EventsProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </EventsProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
