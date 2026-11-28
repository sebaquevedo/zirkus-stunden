import { useEffect } from "react";
import type { AuthUser } from "../../auth/types";
import { navigate } from "../../app/router";
import { Avatar } from "../../ui/Avatar";

interface AccountMenuProps {
  user: AuthUser;
  open: boolean;
  onToggle: () => void;
  onOpenSettings: () => void;
  /** Sin cuenta (modo dispositivo) el menú no ofrece cerrar sesión. */
  onSignOut?: () => void;
}

const PROVIDER_LABEL: Record<string, string> = {
  google: "Google",
  apple: "Apple",
  facebook: "Facebook",
  email: "Email",
};

/** Menú de cuenta según `08-cuenta.html`: identidad + Ajustes + legales + Cerrar sesión. */
export function AccountMenu({ user, open, onToggle, onOpenSettings, onSignOut }: AccountMenuProps) {
  const label = user.name ? `Cuenta de ${user.name}` : `Cuenta ${user.email}`;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onToggle();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onToggle]);

  if (!open) {
    return (
      <button
        className="ico avatar-btn"
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={false}
        onClick={onToggle}
      >
        <Avatar user={user} size={34} />
      </button>
    );
  }

  return (
    <div className="account-anchor">
      <button
        className="ico avatar-btn"
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={true}
        onClick={onToggle}
      >
        <Avatar user={user} size={34} />
      </button>

      <button className="scrim account-scrim" type="button" tabIndex={-1} aria-label="Cerrar" onClick={onToggle} />

      <div className="account-menu" role="menu" aria-label={label}>
        <div className="menu-head">
          <div className="menu-avatar">
            <Avatar user={user} size={48} />
          </div>
          <div className="menu-id">
            <b>{user.name ?? user.email}</b>
            {user.name ? <small>{user.email}</small> : null}
            {user.provider ? <span className="menu-provider">{PROVIDER_LABEL[user.provider] ?? user.provider}</span> : null}
          </div>
        </div>

        <nav className="menu-links" aria-label="Cuenta">
          <button type="button" role="menuitem" onClick={onOpenSettings}>
            Ajustes de la asociación <span>⚙</span>
          </button>
          <a href="/impressum">
            Impressum <span>§</span>
          </a>
          <a href="/datenschutz">
            Datenschutzerklärung <span>⌸</span>
          </a>
        </nav>

        {onSignOut ? (
          <button
            className="menu-out"
            type="button"
            role="menuitem"
            onClick={() => {
              onSignOut();
              navigate("/login");
            }}
          >
            Cerrar sesión
          </button>
        ) : null}
      </div>
    </div>
  );
}
