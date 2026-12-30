import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Proxy keeps web + API on one origin in dev, so the HttpOnly refresh cookie works.
export default defineConfig({
  plugins: [
    react(), 
    tailwindcss()
  ],
  server: {
    port: 5173,
    proxy: {
      // "/api": "http://localhost:3000"
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
