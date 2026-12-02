import { useState, type FormEvent, type ReactElement } from "react";
import type { OAuthProvider } from "../../auth/types";
import type { Messages } from "../../i18n/types";
import { AppleIcon, FacebookIcon, GoogleIcon } from "../../ui/icons";

interface AuthPageProps {
  mode: "login" | "signup";
  t: Messages;
  enabled: OAuthProvider[];
  busy: boolean;
  error: string | null;
  notice: string | null;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
  onMagic: (email: string) => Promise<void>;
  onOAuth: (provider: OAuthProvider) => Promise<void>;
  onForgot: (email: string) => Promise<void>;
  onSwitchMode: (mode: "login" | "signup") => void;
}

const PROVIDERS: { id: OAuthProvider; label: string; icon: () => ReactElement }[] = [
  { id: "google", label: "Google", icon: () => <GoogleIcon /> },
  { id: "apple", label: "Apple", icon: () => <AppleIcon /> },
  { id: "facebook", label: "Facebook", icon: () => <FacebookIcon /> },
];

export function AuthPage({
  mode,
  t,
  enabled,
  busy,
  error,
  notice,
  onSignIn,
  onSignUp,
  onMagic,
  onOAuth,
  onForgot,
  onSwitchMode,
}: AuthPageProps) {
  const a = t.auth;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [magic, setMagic] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (magic) {
      await onMagic(email);
      return;
    }
    if (mode === "signup") await onSignUp(email, password);
    else await onSignIn(email, password);
  };

  return (
    <div className="auth">
      <section className="auth-brand">
        <div className="auth-brand-top">
          <div className="logo" aria-hidden="true">
            Z
          </div>
          <div>
            <b>Zirkus-Stunden</b>
            <span>SportJugend e.V. · Dresden</span>
          </div>
        </div>

        <div className="auth-brand-copy">
          <h1>{a.brandTitle}</h1>
          <p>{a.brandLede}</p>
          <ul>
            <li>{a.brandPoint1}</li>
            <li>{a.brandPoint2}</li>
            <li>{a.brandPoint3}</li>
          </ul>
        </div>

        <p className="auth-brand-foot">{t.credit} DevConcept.cl</p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <h2>{mode === "signup" ? a.signUpTitle : a.signInTitle}</h2>
          <p className="auth-lede">{mode === "signup" ? a.signUpLede : a.signInLede}</p>

          {PROVIDERS.map((provider) => {
            const available = enabled.includes(provider.id);
            return (
              <button
                key={provider.id}
                type="button"
                className="auth-provider"
                aria-disabled={available ? undefined : "true"}
                disabled={!available || busy}
                onClick={() => {
                  if (available) void onOAuth(provider.id);
                }}
              >
                {provider.icon()}
                <span>{a.continueWith(provider.label)}</span>
                {available ? null : <span className="auth-soon">{a.soon}</span>}
              </button>
            );
          })}

          <div className="auth-or">{a.orEmail}</div>

          <form onSubmit={submit} noValidate>
            <div className="auth-field">
              <label htmlFor="auth-email">{a.email}</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            {magic ? null : (
              <div className="auth-field">
                <label htmlFor="auth-password">{a.password}</label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>
            )}

            {magic ? null : (
              <div className="auth-row">
                <label className="auth-check">
                  <input type="checkbox" defaultChecked />
                  {a.keepSession}
                </label>
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => {
                    void onForgot(email);
                  }}
                >
                  {a.forgot}
                </button>
              </div>
            )}

            <button className="auth-submit" type="submit" disabled={busy}>
              {magic ? a.magicSend : mode === "signup" ? a.signUp : a.signIn}
            </button>
          </form>

          <p className="auth-swap">
            {magic ? (
              <button type="button" className="auth-link" onClick={() => setMagic(false)}>
                {a.usePassword}
              </button>
            ) : (
              <>
                <span>{mode === "signup" ? a.haveAccount : a.noAccount}</span>{" "}
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => onSwitchMode(mode === "signup" ? "login" : "signup")}
                >
                  {mode === "signup" ? a.signIn : a.createAccount}
                </button>
              </>
            )}
          </p>

          <div className="auth-magic">
            <b>{a.magicTitle}</b>
            <p>{a.magicBody}</p>
            {magic ? null : (
              <button type="button" className="auth-link" onClick={() => setMagic(true)}>
                {a.magicSend}
              </button>
            )}
          </div>

          <p className="auth-feedback" role="status" aria-live="polite">
            {error ?? notice ?? ""}
          </p>

          <p className="auth-legal">
            {a.legal} <a href="/impressum">Impressum</a> · <a href="/datenschutz">Datenschutz</a>
          </p>
          <p className="credit">
            {t.credit}{" "}
            <a href="https://devconcept.cl" target="_blank" rel="noreferrer noopener">
              DevConcept.cl
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
