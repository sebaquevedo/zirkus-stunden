import { createClient, type Session } from "@supabase/supabase-js";
import {
  AuthError,
  type AuthProvider,
  type AuthSession,
  type OAuthProvider,
  type SignUpResult,
} from "./types";

const PROVIDERS: OAuthProvider[] = ["google", "apple", "facebook"];

function mapError(message: string): AuthError {
  const text = message.toLowerCase();
  if (text.includes("invalid login credentials")) return new AuthError("invalid-credentials", message);
  if (text.includes("email not confirmed")) return new AuthError("email-not-confirmed", message);
  if (text.includes("password") && (text.includes("least") || text.includes("weak")))
    return new AuthError("weak-password", message);
  if (text.includes("email") && text.includes("invalid")) return new AuthError("invalid-email", message);
  return new AuthError("unknown", message);
}

function toSession(session: Session | null): AuthSession | null {
  if (!session?.user) return null;
  const meta = session.user.user_metadata ?? {};
  const name = (meta.full_name as string | undefined) ?? (meta.name as string | undefined);
  const avatarUrl =
    (meta.avatar_url as string | undefined) ?? (meta.picture as string | undefined) ?? undefined;
  return {
    user: {
      id: session.user.id,
      email: session.user.email ?? "",
      name,
      avatarUrl,
      provider: session.user.app_metadata?.provider,
      role: "owner",
    },
  };
}

/** Adaptador real: Supabase Auth con PKCE. Se activa cuando existen las dos variables de entorno. */
export function createSupabaseAuth(url: string, anonKey: string): AuthProvider {
  const client = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: "pkce",
    },
  });

  const redirectTo = () => `${window.location.origin}/auth/callback`;

  const enabled = (): OAuthProvider[] => {
    const fromEnv = (import.meta.env.VITE_AUTH_PROVIDERS as string | undefined) ?? "google";
    return fromEnv
      .split(",")
      .map((item) => item.trim())
      .filter((item): item is OAuthProvider => PROVIDERS.includes(item as OAuthProvider));
  };

  return {
    kind: "supabase",
    enabledProviders: enabled,
    async session() {
      const { data } = await client.auth.getSession();
      return toSession(data.session);
    },
    onChange(listener) {
      const { data } = client.auth.onAuthStateChange((_event, next) => {
        listener(toSession(next));
      });
      return () => data.subscription.unsubscribe();
    },
    async signInWithPassword(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw mapError(error.message);
      const session = toSession(data.session);
      if (!session) throw new AuthError("unknown");
      return session;
    },
    async signUp(email, password): Promise<SignUpResult> {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirectTo() },
      });
      if (error) throw mapError(error.message);
      return { needsConfirmation: !data.session, session: toSession(data.session) };
    },
    async resetPassword(email) {
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: redirectTo() });
      if (error) throw mapError(error.message);
    },
    async sendMagicLink(email) {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo() },
      });
      if (error) throw mapError(error.message);
    },
    async signInWithOAuth(provider) {
      if (!enabled().includes(provider)) throw new AuthError("provider-disabled");
      const { error } = await client.auth.signInWithOAuth({
        provider,
        options: { redirectTo: redirectTo() },
      });
      if (error) throw mapError(error.message);
    },
    async signOut() {
      await client.auth.signOut();
    },
  };
}
