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
