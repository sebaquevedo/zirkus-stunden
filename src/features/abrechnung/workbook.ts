import type { DayMap } from "../../domain/entries";
import contentTypes from "./template/content-types.xml?raw";
import core from "./template/core.xml?raw";
import rootRels from "./template/root-rels.xml?raw";
import sharedStrings from "./template/shared-strings.xml?raw";
import styles from "./template/styles.xml?raw";
import theme from "./template/theme1.xml?raw";
import workbook from "./template/workbook.xml?raw";
import workbookRels from "./template/workbook-rels.xml?raw";
import { buildSheetXml, type AbrechnungInput } from "./sheet";
import { zipStore, type ZipEntry } from "./zip";

/** Mismo nombre que el archivo que se manda al Verein, con el año que se exporta. */
export function abrechnungFileName(year: number): string {
  return `Abrechnung ÜL-Geld ${year}.xlsx`;
}

const encoder = new TextEncoder();

function text(name: string, value: string): ZipEntry {
  return { name, data: encoder.encode(value) };
}

/**
 * Arma el `.xlsx` completo: las partes de la plantilla original tal cual (`styles`, `theme`,
 * `sharedStrings`, `workbook`) y la hoja `Tabelle1` con las horas del año.
 */
export function buildAbrechnungWorkbook(input: AbrechnungInput): Uint8Array {
  return zipStore([
    text("[Content_Types].xml", contentTypes),
    text("_rels/.rels", rootRels),
    text("docProps/core.xml", core),
    text("xl/workbook.xml", workbook),
    text("xl/_rels/workbook.xml.rels", workbookRels),
    text("xl/theme/theme1.xml", theme),
    text("xl/styles.xml", styles),
    text("xl/sharedStrings.xml", sharedStrings),
    text("xl/worksheets/sheet1.xml", buildSheetXml(input)),
  ]);
}

export interface AbrechnungDownload extends AbrechnungInput {
  /** Destino opcional: por defecto se dispara la descarga del navegador. */
  save?: (file: { name: string; bytes: Uint8Array }) => void;
}

/** Descarga el archivo como lo haría el navegador: un objeto URL temporal y un click. */
export function saveFile({ name, bytes }: { name: string; bytes: Uint8Array }): void {
  const blob = new Blob([bytes.buffer as ArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Genera el archivo del año y lo entrega (descarga o el `save` que pase quien llama). */
export function downloadAbrechnung({ days, year, save = saveFile }: AbrechnungDownload): string {
  const name = abrechnungFileName(year);
  save({ name, bytes: buildAbrechnungWorkbook({ days, year }) });
  return name;
}

export type { AbrechnungInput, DayMap };
