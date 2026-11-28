import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // host: true = escucha en toda la red local, así el teléfono abre http://<ip-de-la-laptop>:5173.
  // strictPort: si el puerto está ocupado, fallar en vez de cambiar de puerto y romper el redirect de OAuth.
  server: { host: true, port: 5173, strictPort: true },
  preview: { host: true, port: 4173, strictPort: true },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
