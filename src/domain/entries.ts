import type { Iso } from "./date";
import { eachDay, rangeOf, type Range, type ViewKind } from "./date";

export type CoverStatus = "requested" | "taken";

/** Estado de un día: o hay horas dictadas, o hay una ausencia con reemplazo. */
export interface Absence {
  teacherId: string;
  status: CoverStatus;
}

export interface DayEntry {
  hours?: number;
  note?: string;
  absence?: Absence;
}

export type DayMap = Record<Iso, DayEntry>;

export interface Totals {
  hours: number;
  classes: number;
}

export function totalsIn(days: DayMap, range: Range): Totals {
  let hours = 0;
  let classes = 0;
  for (const day of eachDay(range.start, range.end)) {
    const entry = days[day];
    if (entry?.hours && entry.hours > 0) {
      hours += entry.hours;
      classes += 1;
    }
  }
  return { hours, classes };
}

export function totalsFor(days: DayMap, view: ViewKind, anchor: Iso): Totals {
  return totalsIn(days, rangeOf(view, anchor));
}

export function hoursOf(days: DayMap): number {
  return Object.values(days).reduce((sum, e) => sum + (e.hours && e.hours > 0 ? e.hours : 0), 0);
}

/** Sólo se ofrece borrar cuando el día ya tiene horas cargadas. */
export function canClear(entry: DayEntry | undefined): boolean {
  return Boolean(entry?.hours && entry.hours > 0);
}

/** Registrar horas reemplaza cualquier ausencia del día: el que dictó fue el titular. */
export function withHours(entry: DayEntry | undefined, hours: number): DayEntry | undefined {
  if (hours <= 0) return undefined;
  const next: DayEntry = { hours };
  if (entry?.note) next.note = entry.note;
  return next;
}

export function withNote(entry: DayEntry | undefined, note: string): DayEntry | undefined {
  if (!entry) return undefined;
  const next: DayEntry = { ...entry };
  if (note.trim()) next.note = note.trim();
  else delete next.note;
  return next;
}

export function requestCover(day: Iso, entry: DayEntry | undefined, teacherId: string): DayEntry {
  void day;
  const next: DayEntry = { absence: { teacherId, status: "requested" } };
  if (entry?.note) next.note = entry.note;
  return next;
}

/** Sólo el profesor que recibe la solicitud puede confirmarla. */
export function confirmCover(entry: DayEntry | undefined): DayEntry | undefined {
  if (!entry?.absence || entry.absence.status !== "requested") return entry;
  return { ...entry, absence: { ...entry.absence, status: "taken" } };
}

/** El profesor que la tomó puede retirarla; vuelve a quedar pendiente. */
export function withdrawCover(entry: DayEntry | undefined): DayEntry | undefined {
  if (!entry?.absence || entry.absence.status !== "taken") return entry;
  return { ...entry, absence: { ...entry.absence, status: "requested" } };
}

export function isCoverPending(entry: DayEntry | undefined): boolean {
  return entry?.absence?.status === "requested";
}

export function isCoverTaken(entry: DayEntry | undefined): boolean {
  return entry?.absence?.status === "taken";
}

export interface CoverRow {
  day: Iso;
  entry: DayEntry;
}

/** Solicitudes de reemplazo de una asociación, ordenadas por fecha. */
export function coversOf(days: DayMap): CoverRow[] {
  return Object.entries(days)
    .filter(([, entry]) => Boolean(entry.absence))
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([day, entry]) => ({ day, entry }));
}

export function pendingCoverCount(days: DayMap): number {
  return coversOf(days).filter(({ entry }) => entry.absence?.status === "requested").length;
}
