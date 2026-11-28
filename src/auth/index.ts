import { createLocalAuth } from "./local";
import { createSupabaseAuth } from "./supabase";
import type { AuthProvider } from "./types";

/**
 * El modo por defecto es el dispositivo: sin cuentas, sin backend y sin conexiones extra, con los datos
 * en este navegador. El acceso con Supabase se activa a propósito con `VITE_AUTH_MODE=supabase` y sus
 * claves; tener las claves cargadas ya no obliga a pasar por el login.
 */
export function createAuth(): AuthProvider {
  const mode = import.meta.env.VITE_AUTH_MODE as string | undefined;
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  // Supabase renombró las claves: "publishable" (sb_publishable_…) reemplaza a la vieja "anon".
  const publicKey =
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ??
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined);
  if (mode === "supabase" && url && publicKey) return createSupabaseAuth(url, publicKey);
  return createLocalAuth();
}

export type { AuthProvider, AuthSession, AuthUser, OAuthProvider } from "./types";
export { AuthError } from "./types";
