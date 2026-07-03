import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Encaminha chamadas /api para o backend Django em dev
    proxy: {
      "/api": "http://localhost:8000",
      "/accounts": "http://localhost:8000",
    },
  },
});
