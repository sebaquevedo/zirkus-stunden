import { createLocalAuth } from "./local";
import { createSupabaseAuth } from "./supabase";
import type { AuthProvider } from "./types";

/**
 * Elige el adaptador según el entorno: con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY usa Supabase;
 * sin ellas, la sesión local de desarrollo. La UI consume siempre `AuthProvider`.
 */
export function createAuth(): AuthProvider {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (url && anonKey) return createSupabaseAuth(url, anonKey);
  return createLocalAuth();
}

export type { AuthProvider, AuthSession, AuthUser, OAuthProvider } from "./types";
export { AuthError } from "./types";
