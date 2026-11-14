import type { ReactNode } from "react";
import type { Lang } from "../domain/types";

interface IconProps {
  size?: number;
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function GearIcon({ size = 18 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" {...stroke} strokeWidth={1.7}>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

export function SwapIcon({ size = 17, strokeWidth = 1.8 }: IconProps & { strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" {...stroke} strokeWidth={strokeWidth}>
      <path d="M16.5 2.5 20 6l-3.5 3.5" />
      <path d="M3.5 11.5V10a4 4 0 0 1 4-4H20" />
      <path d="M7.5 21.5 4 18l3.5-3.5" />
      <path d="M20.5 12.5V14a4 4 0 0 1-4 4H4" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 15 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path
        d="M12 2.9a9.1 9.1 0 0 0-7.8 13.7L3 21l4.5-1.2A9.1 9.1 0 1 0 12 2.9Z"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <path
        d="M9.2 7.6c.3-.1.7 0 .9.3l.8 1.2c.1.2.1.5 0 .7l-.4.6c-.1.2-.1.4 0 .6.4.7 1 1.3 1.7 1.7.2.1.4.1.6 0l.6-.4c.2-.1.5-.1.7 0l1.2.8c.3.2.4.6.3.9-.2.6-.7 1.1-1.3 1.2-1 .2-2.5-.4-3.9-1.8s-2-2.9-1.8-3.9c.1-.6.6-1.1 1.2-1.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ChevronIcon({ size = 17, direction }: IconProps & { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" {...stroke} strokeWidth={2.1}>
      <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

export function CalendarXIcon({ size = 16 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" {...stroke} strokeWidth={1.8}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3v4M16 3v4M3.5 10h17M9.5 13.5l5 5M14.5 13.5l-5 5" />
    </svg>
  );
}

export function HalfDiscIcon({ size = 17 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" strokeWidth={1.7} />
      <path d="M12 4.4a7.6 7.6 0 0 1 0 15.2Z" fill="currentColor" />
    </svg>
  );
}

export function TickIcon({ size = 15 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path d="M5 12.6l4.4 4.4L19 7.4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const FLAGS: Record<Lang, ReactNode> = {
  es: (
    <svg className="flag" viewBox="0 0 20 14" width="20" height="14" aria-hidden="true" focusable="false">
      <rect width="20" height="14" fill="#fff" />
      <rect y="7" width="20" height="7" fill="#d52b1e" />
      <rect width="7" height="7" fill="#0039a6" />
      <path d="M3.5 1.6l.6 1.85h1.95L4.47 4.8l.6 1.85L3.5 5.5 1.93 6.65l.6-1.85L.95 3.45H2.9z" fill="#fff" />
    </svg>
  ),
  de: (
    <svg className="flag" viewBox="0 0 20 14" width="20" height="14" aria-hidden="true" focusable="false">
      <rect width="20" height="14" fill="#000" />
      <rect y="4.67" width="20" height="4.66" fill="#dd0000" />
      <rect y="9.33" width="20" height="4.67" fill="#ffce00" />
    </svg>
  ),
  en: (
    <svg className="flag" viewBox="0 0 20 14" width="20" height="14" aria-hidden="true" focusable="false">
      <rect width="20" height="14" fill="#012169" />
      <path d="M0 0l20 14M20 0L0 14" stroke="#fff" strokeWidth={2.9} />
      <path d="M0 0l20 14M20 0L0 14" stroke="#c8102e" strokeWidth={1.1} />
      <path d="M10 0v14M0 7h20" stroke="#fff" strokeWidth={4.6} />
      <path d="M10 0v14M0 7h20" stroke="#c8102e" strokeWidth={2.6} />
    </svg>
  ),
};

export function FlagIcon({ lang }: { lang: Lang }) {
  return <>{FLAGS[lang]}</>;
}

export function GoogleIcon({ size = 18 }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v8.4h12.5c-.3 2.1-1.6 5.2-4.5 7.3l7.6 5.9c4.5-4.2 6.5-10.3 6.5-17.5Z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.6-5.9l-7.6-5.9c-2 1.4-4.7 2.4-8 2.4-6.4 0-11.7-3.8-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48Z" />
      <path fill="#FBBC05" d="M10.4 28.7A14.6 14.6 0 0 1 9.6 24c0-1.6.3-3.2.8-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1Z" />
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.3 17.6 9.5 24 9.5Z" />
    </svg>
  );
}

export function AppleIcon({ size = 18 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M16.4 12.8c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.1 2.5-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.5 3.1 2.5 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.4-.9-2.4-3.6ZM13.9 5.3c.7-.8 1.1-1.9 1-3-1 0-2.2.7-2.9 1.5-.6.7-1.1 1.9-1 3 1.1.1 2.2-.6 2.9-1.5Z" />
    </svg>
  );
}

export function FacebookIcon({ size = 18 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" fill="#1877F2">
      <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.7-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12Z" />
    </svg>
  );
}
