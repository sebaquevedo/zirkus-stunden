import type { Iso } from "../domain/date";
import { addDays, monthEnd, rangeOf, type ViewKind } from "../domain/date";
import type { Totals } from "../domain/entries";
import type { Lang, Org } from "../domain/types";
import { formatHours } from "../domain/money";
import { LOCALES } from "../i18n";
import { capitalize, dayShort, mdShort, messages, monthShort, monthYear } from "../i18n";

export function periodTitle(view: ViewKind, anchor: Iso, lang: Lang): string {
  if (view === "month") return monthYear(anchor, lang);
  if (view === "week") {
    const range = rangeOf("week", anchor);
    return capitalize(mdShort(range.start, lang) + " – " + mdShort(range.end, lang), lang);
  }
  return dayShort(anchor, lang);
}

/**
 * Mes al que corresponde el dinero del período, para el label «A recibir»: el mes del ancla en
 * día y en mes, y en la semana el mes con más días del rango (en un empate, el mes que cierra).
 */
export function receiveMonth(view: ViewKind, anchor: Iso, lang: Lang): string {
  if (view !== "week") return monthShort(anchor, lang);
  const { start, end } = rangeOf("week", anchor);
  const perMonth = new Map<string, number>();
  for (let iso = start; iso <= end; iso = addDays(iso, 1)) {
    const key = iso.slice(0, 7);
    perMonth.set(key, (perMonth.get(key) ?? 0) + 1);
  }
  let best = "";
  let bestCount = 0;
  for (const [key, count] of perMonth) {
    if (count >= bestCount) {
      best = key;
      bestCount = count;
    }
  }
  return monthShort(`${best}-01`, lang);
}

/** Línea bajo el título: clases del período, y según la vista el vencimiento o la sede. */
export function periodSub(view: ViewKind, anchor: Iso, totals: Totals, org: Org, lang: Lang): string {
  const t = messages(lang);
  const classes = `${totals.classes} ${totals.classes === 1 ? t.classOne : t.classMany}`;
  if (view === "month") {
    const nextMonth = addDays(monthEnd(anchor), 1);
    return `${classes} · ${t.deadline(org.deadlineDay, monthShort(nextMonth, lang))}`;
  }
  if (view === "week") {
    return `${classes} · ${formatHours(totals.hours, LOCALES[lang])} h`;
  }
  return [org.place, org.contact].filter(Boolean).join(" · ") || t.noSchool;
}
