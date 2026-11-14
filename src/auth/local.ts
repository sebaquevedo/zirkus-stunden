import { AuthError, type AuthProvider, type AuthSession, type OAuthProvider, type SignUpResult } from "./types";

const SESSION_KEY = "zirkus-stunden/session";

const listeners = new Set<(session: AuthSession | null) => void>();

function readStored(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

function writeStored(session: AuthSession | null): void {
  try {
    if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* modo privado: la sesión vive en memoria */
  }
  listeners.forEach((listener) => listener(session));
}

let session: AuthSession | null = readStored();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function assertCredentials(email: string, password: string): void {
  if (!EMAIL.test(email)) throw new AuthError("invalid-email");
  if (password.length < 6) throw new AuthError("weak-password");
}

function userFrom(email: string, provider?: string): AuthSession {
  const handle = email.split("@")[0] ?? "demo";
  return {
    user: {
      id: `local-${provider ?? "password"}-${email.toLowerCase()}`,
      email,
      name: handle.charAt(0).toUpperCase() + handle.slice(1),
      provider: provider ?? "email",
      role: "owner",
    },
  };
}

function enabled(): OAuthProvider[] {
  const fromEnv = (import.meta.env.VITE_AUTH_PROVIDERS as string | undefined) ?? "google";
  return fromEnv
    .split(",")
    .map((item) => item.trim())
    .filter((item): item is OAuthProvider => item === "google" || item === "apple" || item === "facebook");
}

/**
 * Adaptador de desarrollo: sesión local, sin backend. Permite recorrer login, guardas y logout
 * antes de tener proyecto Supabase. Los proveedores simulados son los de VITE_AUTH_PROVIDERS.
 */
export function createLocalAuth(): AuthProvider {
  return {
    kind: "local",
    enabledProviders: enabled,
    async session() {
      return session;
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async signInWithPassword(email, password) {
      assertCredentials(email, password);
      session = userFrom(email, "password");
      writeStored(session);
      return session;
    },
    async signUp(email, password): Promise<SignUpResult> {
      assertCredentials(email, password);
      session = userFrom(email, "password");
      writeStored(session);
      return { needsConfirmation: false, session };
    },
    async resetPassword(email) {
      if (!EMAIL.test(email)) throw new AuthError("invalid-email");
    },
    async sendMagicLink(email) {
      if (!EMAIL.test(email)) throw new AuthError("invalid-email");
    },
    async signInWithOAuth(provider) {
      if (!enabled().includes(provider)) throw new AuthError("provider-disabled");
      session = userFrom(`${provider}.demo@zirkus-stunden.dev`, provider);
      writeStored(session);
    },
    async signOut() {
      session = null;
      writeStored(null);
    },
  };
}

/** Sólo para tests: descarta la sesión en memoria y escuchas. */
export function resetLocalAuthForTests(): void {
  session = null;
  listeners.clear();
}
