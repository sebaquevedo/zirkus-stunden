import type { Iso } from "./date";
import { monthOf, yearOf } from "./date";

export const MONTHS_ABBR_ES = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

/** `2026-11` del ancla: sirve para agrupar y para el nombre del archivo. */
export function monthKey(iso: Iso): string {
  return iso.slice(0, 7);
}

export function yearMonth(iso: Iso): { year: number; month: number } {
  return { year: yearOf(iso), month: monthOf(iso) };
}
