import { useCallback, useEffect, useMemo, useState } from "react";
import { navigate, routeFor } from "./app/router";
import { createAuth } from "./auth";
import type { OAuthProvider } from "./auth/types";
import { authErrorText, useAuth } from "./auth/useAuth";
import type { Lang } from "./domain/types";
import { AuthPage } from "./features/auth/AuthPage";
import { CallbackPage } from "./features/auth/CallbackPage";
import { LegalPage } from "./features/legal/LegalPage";
import { messages } from "./i18n";
import { readLanguage } from "./store/storage";
import { Workspace } from "./Workspace";

export default function App() {
  const auth = useMemo(() => createAuth(), []);
  const { session, ready, signIn, signUp, magic, oauth, forgot, signOut } = useAuth(auth);

  // Modo dispositivo: sin Supabase configurado no hay cuentas ni login; la app abre directo y los
  // datos viven en este navegador. Con Supabase el flujo de acceso sigue igual.
  const deviceMode = auth.kind === "local";

  const [lang] = useState<Lang>(readLanguage);
  const t = messages(lang);
  const [path, setPath] = useState(() => window.location.pathname);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const route = routeFor(path, Boolean(session), deviceMode);

  useEffect(() => {
    if (route.redirect) navigate(route.redirect);
  }, [route.redirect]);

  const run = useCallback(
    async (action: () => Promise<unknown>, success?: string) => {
      setBusy(true);
      setError(null);
      setNotice(null);
      try {
        await action();
        if (success) setNotice(success);
      } catch (err) {
        setError(authErrorText(err, t.auth.errors));
      } finally {
        setBusy(false);
      }
    },
    [t.auth.errors],
  );

  const resolveSession = useCallback(() => auth.session(), [auth]);

  if (!ready && !deviceMode) {
    return (
      <div className="auth auth-callback">
        <div className="auth-card">
          <p className="auth-lede">{t.auth.callbackBody}</p>
        </div>
      </div>
    );
  }

  if (route.page === "impressum" || route.page === "datenschutz") {
    return <LegalPage kind={route.page} />;
  }

  if (!deviceMode && route.page === "callback") {
    return (
      <CallbackPage
        t={t}
        resolve={resolveSession}
        onDone={(next) => {
          if (next) navigate("/app");
          else navigate("/login");
        }}
      />
    );
  }

  if (!deviceMode && (route.page === "login" || route.page === "signup")) {
    return (
      <AuthPage
        mode={route.page}
        t={t}
        enabled={auth.enabledProviders()}
        busy={busy}
        error={error}
        notice={notice}
        onSignIn={(email, password) => run(() => signIn(email, password))}
        onSignUp={(email, password) =>
          run(async () => {
            const result = await signUp(email, password);
            if (result.needsConfirmation) setNotice(t.auth.confirmEmail);
          })
        }
        onMagic={(email) => run(() => magic(email), t.auth.magicSent)}
        onOAuth={(provider: OAuthProvider) => run(() => oauth(provider))}
        onForgot={(email) => run(() => forgot(email), t.auth.resetSent)}
        onSwitchMode={(mode) => {
          setError(null);
          setNotice(null);
          navigate(mode === "signup" ? "/signup" : "/login");
        }}
      />
    );
  }

  if (deviceMode) {
    return <Workspace />;
  }

  if (!session) {
    // Redirección en curso (sin sesión no hay nada más que mostrar).
    return null;
  }

  return (
    <Workspace
      user={session.user}
      onSignOut={() => {
        void signOut();
      }}
    />
  );
}

