import type { Iso } from "../domain/date";
import { parseIso } from "../domain/date";
import type { Lang } from "../domain/types";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import type { Messages } from "./types";

export const LANGS: Lang[] = ["es", "de", "en"];

export const LANG_NAMES: Record<Lang, string> = {
  es: "Español (Chile)",
  de: "Deutsch",
  en: "English",
};

export const LOCALES: Record<Lang, string> = {
  es: "es-CL",
  de: "de-DE",
  en: "en-GB",
};

const DICTS: Record<Lang, Messages> = { es, de, en };

export function messages(lang: Lang): Messages {
  return DICTS[lang];
}

export function localeOf(lang: Lang): string {
  return LOCALES[lang];
}

const fmt = (lang: Lang, iso: Iso, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(localeOf(lang), { ...options, timeZone: "UTC" }).format(parseIso(iso));

export function capitalize(text: string, lang: Lang): string {
  return text.charAt(0).toLocaleUpperCase(localeOf(lang)) + text.slice(1);
}

const trimDot = (text: string): string => text.replace(/\.$/, "");

/** "Noviembre de 2026" · "November 2026" */
export function monthYear(iso: Iso, lang: Lang): string {
  return capitalize(fmt(lang, iso, { month: "long", year: "numeric" }), lang);
}

/** "noviembre" · "November" (minúscula en español para usar dentro de frases) */
export function monthLong(iso: Iso, lang: Lang): string {
  return fmt(lang, iso, { month: "long" });
}

/** "nov" · "Nov" — sin el punto de la abreviatura alemana. */
export function monthShort(iso: Iso, lang: Lang): string {
  return trimDot(fmt(lang, iso, { month: "short" }));
}

/** "Jueves, 12 de noviembre" */
export function dayLong(iso: Iso, lang: Lang): string {
  return capitalize(dayLongRaw(iso, lang), lang);
}

/** "jueves, 12 de noviembre" — para dentro de un mensaje. */
export function dayLongRaw(iso: Iso, lang: Lang): string {
  return fmt(lang, iso, { weekday: "long", day: "numeric", month: "long" });
}

export function weekdayLong(iso: Iso, lang: Lang): string {
  return capitalize(fmt(lang, iso, { weekday: "long" }), lang);
}

/** "jue" · "Do" · "Thu" */
export function weekdayShort(iso: Iso, lang: Lang): string {
  return trimDot(fmt(lang, iso, { weekday: "short" }));
}

/** "12 nov" · "12. Nov." · "12 Nov" */
export function mdShort(iso: Iso, lang: Lang): string {
  return fmt(lang, iso, { day: "numeric", month: "short" });
}

/** "Jue, 12 nov" · "Do., 12. Nov." · "Thu 12 Nov" */
export function dayShort(iso: Iso, lang: Lang): string {
  return capitalize(fmt(lang, iso, { weekday: "short", day: "numeric", month: "short" }), lang);
}
