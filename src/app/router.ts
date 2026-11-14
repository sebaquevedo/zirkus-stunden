export type Page = "login" | "signup" | "callback" | "app";

export interface Route {
  page: Page;
  /** A dónde redirigir cuando la URL no corresponde al estado de sesión. */
  redirect?: string;
}

function normalize(path: string): string {
  const clean = (path.split("?")[0] ?? "/").split("#")[0] ?? "/";
  const trimmed = clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean;
  return trimmed.toLowerCase() || "/";
}

/**
 * Guardas de navegación en un solo lugar y sin efectos: sin sesión todo va a /login, con sesión las
 * pantallas de acceso redirigen a /app, y el callback de OAuth siempre pasa.
 */
export function routeFor(path: string, signedIn: boolean): Route {
  const clean = normalize(path);
  if (clean === "/auth/callback") return { page: "callback" };
  if (clean === "/login") return signedIn ? { page: "app", redirect: "/app" } : { page: "login" };
  if (clean === "/signup") return signedIn ? { page: "app", redirect: "/app" } : { page: "signup" };
  if (clean === "/app") return signedIn ? { page: "app" } : { page: "login", redirect: "/login" };
  return signedIn ? { page: "app", redirect: "/app" } : { page: "login", redirect: "/login" };
}

export function navigate(to: string): void {
  if (window.location.pathname === to) return;
  window.history.pushState({}, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
