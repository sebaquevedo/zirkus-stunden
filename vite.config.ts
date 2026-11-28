import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { buildServiceWorker } from "./src/pwa/serviceWorker";

/**
 * FNV-1a 32-bit: deterministic and dependency free, short enough for a cache name.
 */
function shortHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

/**
 * Emits `sw.js` with the file names of this build: every hashed asset changes the cache name,
 * so activating the new worker drops the previous shell.
 */
function serviceWorker(): Plugin {
  return {
    name: "zirkus-stunden:service-worker",
    apply: "build",
    generateBundle(_options, bundle) {
      const assetPaths = Object.keys(bundle)
        .filter((fileName) => !fileName.endsWith(".map"))
        .sort()
        .map((fileName) => `/${fileName}`);
      const version = shortHash(assetPaths.join("\n"));
      const files = ["./", "./index.html", ...assetPaths];

      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: buildServiceWorker(files, `zirkus-stunden-${version}`),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  // host: true = escucha en toda la red local, así el teléfono abre http://<ip-de-la-laptop>:5173.
  // strictPort: si el puerto está ocupado, fallar en vez de cambiar de puerto y romper el redirect de OAuth.
  server: { host: true, port: 5173, strictPort: true },
  preview: { host: true, port: 4173, strictPort: true },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
