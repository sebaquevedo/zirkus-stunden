import { useCallback, useEffect, useState } from "react";
import type { AuthProvider, AuthSession, OAuthProvider, SignUpResult } from "./types";
import { AuthError } from "./types";

interface UseAuth {
  session: AuthSession | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<SignUpResult>;
  magic: (email: string) => Promise<void>;
  oauth: (provider: OAuthProvider) => Promise<void>;
  forgot: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

/** Estado de sesión + acciones, sin lógica de UI. Los errores se propagan como `AuthError`. */
export function useAuth(auth: AuthProvider): UseAuth {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    auth
      .session()
      .then((next) => {
        if (alive) setSession(next);
      })
      .catch(() => {
        if (alive) setSession(null);
      })
      .finally(() => {
        if (alive) setReady(true);
      });
    const off = auth.onChange((next) => setSession(next));
    return () => {
      alive = false;
      off();
    };
  }, [auth]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const next = await auth.signInWithPassword(email.trim(), password);
      setSession(next);
    },
    [auth],
  );

  const signUp = useCallback(
    async (email: string, password: string) => {
      const result = await auth.signUp(email.trim(), password);
      if (result.session) setSession(result.session);
      return result;
    },
    [auth],
  );

  const magic = useCallback((email: string) => auth.sendMagicLink(email.trim()), [auth]);
  const oauth = useCallback((provider: OAuthProvider) => auth.signInWithOAuth(provider), [auth]);
  const forgot = useCallback((email: string) => auth.resetPassword(email.trim()), [auth]);

  const signOut = useCallback(async () => {
    await auth.signOut();
    setSession(null);
  }, [auth]);

  return { session, ready, signIn, signUp, magic, oauth, forgot, signOut };
}

/** Traduce el código de error del proveedor al mensaje del idioma activo. */
export function authErrorText(error: unknown, messages: Record<string, string>): string {
  if (error instanceof AuthError) return messages[error.code] ?? messages.unknown ?? "";
  return messages.unknown ?? "";
}
