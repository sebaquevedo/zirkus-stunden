import { useEffect, useState } from "react";
import type { AuthSession } from "../../auth/types";
import type { Messages } from "../../i18n/types";

interface CallbackPageProps {
  t: Messages;
  resolve: () => Promise<AuthSession | null>;
  onDone: (session: AuthSession | null) => void;
}

/** Vuelta del OAuth o del enlace mágico: espera a que el proveedor exponga la sesión. */
export function CallbackPage({ t, resolve, onDone }: CallbackPageProps) {
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      const session = await resolve();
      if (!alive) return;
      if (session) {
        onDone(session);
        return;
      }
      setTries((value) => value + 1);
    };
    void tick();
    return () => {
      alive = false;
    };
  }, [resolve, onDone, tries]);

  useEffect(() => {
    if (tries === 0 || tries > 8) return;
    const timer = window.setTimeout(() => setTries((value) => value + 1), 400);
    return () => window.clearTimeout(timer);
  }, [tries]);

  return (
    <div className="auth auth-callback">
      <div className="auth-card">
        <h2>{t.auth.callbackTitle}</h2>
        <p className="auth-lede">{t.auth.callbackBody}</p>
        {tries > 8 ? (
          <p className="auth-feedback">
            {t.auth.errors.unknown}{" "}
            <a className="auth-link" href="/login">
              {t.auth.signIn}
            </a>
          </p>
        ) : null}
        <p className="credit">
          {t.credit}{" "}
          <a href="https://devconcept.cl" target="_blank" rel="noreferrer noopener">
            DevConcept.cl
          </a>
        </p>
      </div>
    </div>
  );
}
