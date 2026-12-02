export type AuthRole = "owner" | "teacher";

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  /** Foto del proveedor (avatar_url / picture). Opcional: puede no venir. */
  avatarUrl?: string;
  /** Proveedor con el que se inició sesión (google, email…), para el chip del menú. */
  provider?: string;
  role: AuthRole;
}

export interface AuthSession {
  user: AuthUser;
}

export type OAuthProvider = "google" | "apple" | "facebook";

export interface SignUpResult {
  /** true cuando falta confirmar el email antes de tener sesión. */
  needsConfirmation: boolean;
  session: AuthSession | null;
}

/**
 * Contrato único de autenticación. Hoy lo implementa un adaptador local (sin backend) y, cuando
 * existan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY, el adaptador de Supabase. La UI no cambia.
 */
export interface AuthProvider {
  readonly kind: "local" | "supabase";
  /** Proveedores OAuth realmente configurados; el resto se muestra como "Próximamente". */
  enabledProviders(): OAuthProvider[];
  session(): Promise<AuthSession | null>;
  onChange(listener: (session: AuthSession | null) => void): () => void;
  signInWithPassword(email: string, password: string): Promise<AuthSession>;
  signUp(email: string, password: string): Promise<SignUpResult>;
  resetPassword(email: string): Promise<void>;
  sendMagicLink(email: string): Promise<void>;
  signInWithOAuth(provider: OAuthProvider): Promise<void>;
  signOut(): Promise<void>;
}

/** Error con un código estable para que la UI lo traduzca. */
export class AuthError extends Error {
  readonly code:
    | "invalid-credentials"
    | "email-not-confirmed"
    | "weak-password"
    | "invalid-email"
    | "provider-disabled"
    | "unknown";

  constructor(code: AuthError["code"], message?: string) {
    super(message ?? code);
    this.code = code;
  }
}
