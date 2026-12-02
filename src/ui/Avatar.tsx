import { useEffect, useState } from "react";
import type { AuthUser } from "../auth/types";

/**
 * Avatar según `08-cuenta.html`: foto del proveedor → iniciales → icono genérico.
 * `referrerpolicy="no-referrer"` porque Google sirve las imágenes con CORS restrictivo.
 */
export function Avatar({ user, size }: { user: AuthUser; size: number }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [user.avatarUrl]);
  const initials = initialsOf(user.name);

  if (user.avatarUrl && !failed) {
    return (
      <img
        className="avatar"
        src={user.avatarUrl}
        alt=""
        referrerPolicy="no-referrer"
        width={size}
        height={size}
        onError={() => setFailed(true)}
      />
    );
  }

  if (initials) {
    return (
      <span className="avatar-initials" style={{ fontSize: Math.round(size * 0.36) }} aria-hidden="true">
        {initials}
      </span>
    );
  }

  return (
    <span className="avatar-generic" aria-hidden="true">
      <svg viewBox="0 0 24 24" width={Math.round(size * 0.47)} height={Math.round(size * 0.47)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="12" cy="8.5" r="3.6" />
        <path d="M4.8 20c1.4-4.4 4.3-6.3 7.2-6.3s5.8 1.9 7.2 6.3" />
      </svg>
    </span>
  );
}

function initialsOf(name?: string): string | null {
  if (!name?.trim()) return null;
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]!.charAt(0) : "";
  const letters = (first + last).toUpperCase();
  return letters || null;
}
