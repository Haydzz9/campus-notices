import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // The browser sees one origin (5173), so CORS never gets in the way in development.
  server: { proxy: { "/api": "http://localhost:3001" } },
});
