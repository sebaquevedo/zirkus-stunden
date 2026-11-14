import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // strictPort: si 5173 está ocupado, fallar en vez de cambiar de puerto y romper el redirect de OAuth.
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
