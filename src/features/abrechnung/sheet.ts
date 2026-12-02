import type { Iso } from "../../domain/date";
import type { DayMap } from "../../domain/entries";
import template from "./template/sheet.xml?raw";

/** Columnas de la hoja: B..M son enero a diciembre. */
export const MONTH_COLUMNS = ["B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M"] as const;

/** La columna de notas de la hoja (`Bemerkung`). */
export const NOTE_COLUMN = "N";

/** Fila de totales de la hoja (`Ges.`). */
export const TOTALS_ROW = 34;

export interface AbrechnungInput {
  /** Días cargados en la app, con clave `YYYY-MM-DD`. */
  days: DayMap;
  /** Año que se exporta; el resto de los días se ignora. */
  year: number;
}

const WEEKDAY = new Intl.DateTimeFormat("de-DE", { weekday: "long", timeZone: "UTC" });
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Número de Excel sin ceros de más: 3, 1.5, 10.5. */
export function sheetNumber(value: number): string {
  return String(Math.round(value * 100) / 100);
}

/** "Freitag 16" — el encabezado que la hoja original usa en la columna `Bemerkung`. */
export function dayLabel(iso: Iso): string {
  const day = Number(iso.slice(8, 10));
  return `${WEEKDAY.format(new Date(`${iso}T00:00:00Z`))} ${day}`;
}

/**
 * Abre una celda de la plantilla. La plantilla trae todas las celdas en su forma vacía
 * (`<c r="K3" s="5"/>`), así que sólo se abren las que llevan valor; si la celda no existe es un
 * problema de la plantilla, no del mes que se exporta.
 */
function fillCell(xml: string, ref: string, inner: string, extraAttrs = ""): string {
  const pattern = new RegExp(`<c r="${ref}"([^>]*?)/>`);
  if (!pattern.test(xml)) throw new Error(`La plantilla no tiene la celda ${ref}`);
  return xml.replace(pattern, (_match, attrs: string) => `<c r="${ref}"${attrs}${extraAttrs}>${inner}</c>`);
}

/**
 * Hoja `Tabelle1` armada con las horas cargadas: una celda por día y mes, `Bemerkung` en la columna
 * N de la fila del día y el total de cada mes en la fila `Ges.`. Los meses sin horas quedan vacíos.
 */
export function buildSheetXml({ days, year }: AbrechnungInput): string {
  const numbers = new Map<string, number>();
  const notes = new Map<string, string[]>();
  const totals = new Array<number>(MONTH_COLUMNS.length).fill(0);

  for (const iso of Object.keys(days).sort()) {
    const match = ISO.exec(iso);
    if (!match) continue;
    if (Number(match[1]) !== year) continue;
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    if (month < 0 || month >= MONTH_COLUMNS.length || day < 1 || day > 31) continue;

    const entry = days[iso as Iso];
    if (!entry) continue;

    const hours = entry.hours && entry.hours > 0 ? entry.hours : 0;
    if (hours > 0) {
      numbers.set(`${MONTH_COLUMNS[month]}${day + 1}`, hours);
      totals[month] = (totals[month] ?? 0) + hours;
    }

    const note = entry.note?.trim();
    if (note) {
      const ref = `${NOTE_COLUMN}${day + 1}`;
      notes.set(ref, [...(notes.get(ref) ?? []), `${dayLabel(iso as Iso)}: ${note}`]);
    }
  }

  totals.forEach((hours, month) => {
    if (hours > 0) numbers.set(`${MONTH_COLUMNS[month]}${TOTALS_ROW}`, hours);
  });

  let xml = template;
  for (const [ref, value] of numbers) {
    xml = fillCell(xml, ref, `<v>${sheetNumber(value)}</v>`);
  }
  for (const [ref, lines] of notes) {
    xml = fillCell(xml, ref, `<is><t>${escapeXml(lines.join("; "))}</t></is>`, ' t="inlineStr"');
  }
  return xml;
}
