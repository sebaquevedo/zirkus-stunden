/** Fechas de calendario como claves ISO (YYYY-MM-DD), día local, sin horas ni zonas. */

export type Iso = string;

const MS_DAY = 86_400_000;

export function toIso(date: Date): Iso {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Día de calendario local a partir de un `Date` cualquiera. */
export function dayKey(date: Date = new Date()): Iso {
  return toIso(date);
}

/** `Date` en UTC a medianoche; sólo para aritmética, nunca para mostrar. */
export function parseIso(iso: Iso): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
}

export function addDays(iso: Iso, days: number): Iso {
  return new Date(parseIso(iso).getTime() + days * MS_DAY).toISOString().slice(0, 10);
}

/** Lunes = 0 (semana europea). */
export function weekdayIndex(iso: Iso): number {
  return (parseIso(iso).getUTCDay() + 6) % 7;
}

export function monthStart(iso: Iso): Iso {
  return `${iso.slice(0, 7)}-01`;
}

export function monthEnd(iso: Iso): Iso {
  const d = parseIso(monthStart(iso));
  const next = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
  return next.toISOString().slice(0, 10);
}

export function monthOf(iso: Iso): number {
  return parseIso(iso).getUTCMonth();
}

export function yearOf(iso: Iso): number {
  return parseIso(iso).getUTCFullYear();
}

export function weekStart(iso: Iso): Iso {
  return addDays(iso, -weekdayIndex(iso));
}

export function eachDay(start: Iso, end: Iso): Iso[] {
  const out: Iso[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
  return out;
}

export function monthGrid(iso: Iso): Iso[] {
  const start = weekStart(monthStart(iso));
  return eachDay(start, addDays(start, 41));
}

export type ViewKind = "day" | "week" | "month";

export interface Range {
  start: Iso;
  end: Iso;
}

export function rangeOf(view: ViewKind, anchor: Iso): Range {
  if (view === "day") return { start: anchor, end: anchor };
  if (view === "week") {
    const start = weekStart(anchor);
    return { start, end: addDays(start, 6) };
  }
  return { start: monthStart(anchor), end: monthEnd(anchor) };
}

/** Mueve el ancla un período hacia atrás (-1) o adelante (+1). */
export function shiftAnchor(view: ViewKind, anchor: Iso, dir: number): Iso {
  if (view === "day") return addDays(anchor, dir);
  if (view === "week") return addDays(anchor, 7 * dir);
  const d = parseIso(monthStart(anchor));
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + dir, 1)).toISOString().slice(0, 10);
}

export function inRange(iso: Iso, { start, end }: Range): boolean {
  return iso >= start && iso <= end;
}
