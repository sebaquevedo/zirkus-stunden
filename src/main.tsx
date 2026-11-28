import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/tokens.css";
import "./styles/app.css";

const container = document.getElementById("root");
if (!container) throw new Error("Falta el nodo #root");

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

/**
 * Offline shell: only the production build ships `sw.js`, and any failure (private mode,
 * blocked storage, unsupported browser) stays silent so the app keeps working online.
 */
async function registerServiceWorker(): Promise<void> {
  if (!import.meta.env.PROD) return;
  if (!("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register("/sw.js");
  } catch {
    // Without a worker the app still works, it just needs the network on every load.
  }
}

void registerServiceWorker();
