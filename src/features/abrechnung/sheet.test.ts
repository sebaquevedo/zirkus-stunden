import { describe, expect, it } from "vitest";
import type { DayMap } from "../../domain/entries";
import { buildSheetXml, dayLabel } from "./sheet";
import template from "./template/sheet.xml?raw";
import { tabelle1 } from "./template/tabelle1-structure";

/** Celdas de la hoja: referencia → estilo y contenido interno. */
function cells(xml: string): Map<string, { style: string | null; inner: string }> {
  const found = new Map<string, { style: string | null; inner: string }>();
  const pattern = /<c r="([A-Z]+\d+)"((?:\s[^>]*?)?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  for (const match of xml.matchAll(pattern)) {
    const style = /\ss="(\d+)"/.exec(match[2] ?? "");
    found.set(match[1]!, { style: style ? style[1]! : null, inner: match[3] ?? "" });
  }
  return found;
}

const value = (xml: string, ref: string): string | null => {
  const inner = cells(xml).get(ref)?.inner ?? "";
  const v = /<v>(.*?)<\/v>/s.exec(inner);
  if (v) return v[1]!;
  const t = /<is><t>(.*?)<\/t><\/is>/s.exec(inner);
  return t ? t[1]! : null;
};

/** Los días reales que ya trae la app (octubre y diciembre de 2026). */
const DAYS: DayMap = {
  "2026-10-02": { hours: 3 },
  "2026-10-16": { hours: 3, note: "Vertretung Franziska" },
  "2026-10-29": { hours: 1.5 },
  "2026-10-30": { hours: 3 },
  "2026-12-05": { hours: 3 },
};

const sheet = (days: DayMap, year = 2026) => buildSheetXml({ days, year });

describe("hoja Tabelle1", () => {
  it("sin días cargados es exactamente la plantilla original", () => {
    expect(sheet({})).toBe(template);
  });

  it("mantiene la estructura del archivo original: celdas, estilos, columnas y alturas", () => {
    const generated = sheet(DAYS);

    expect([...cells(generated).keys()].sort()).toEqual(Object.keys(tabelle1.cellStyles).sort());
    for (const [ref, style] of Object.entries(tabelle1.cellStyles)) {
      expect(cells(generated).get(ref)?.style, ref).toBe(style);
    }
    expect(generated.match(/<col [^>]*\/>/g)).toEqual(tabelle1.cols.map((attributes) => `<col ${attributes}/>`));
    const heights = [...generated.matchAll(/<row r="(\d+)"[^>]*ht="([\d.]+)"/g)]
      .map((match) => [match[1]!, match[2]!] as const)
      .filter(([row]) => Number(row) <= 42);
    expect(Object.fromEntries(heights)).toEqual(tabelle1.rowHeights);
    for (const [ref, text] of Object.entries(tabelle1.staticValues)) {
      const inner = cells(generated).get(ref)?.inner ?? "";
      expect(/<v>(.*?)<\/v>/s.exec(inner)?.[1] ?? null, ref).toBe(text);
    }
  });

  it("pone cada día en su columna del mes y su fila del día", () => {
    const generated = sheet(DAYS);
    expect(value(generated, "K3")).toBe("3");
    expect(value(generated, "K17")).toBe("3");
    expect(value(generated, "K30")).toBe("1.5");
    expect(value(generated, "K31")).toBe("3");
    expect(value(generated, "M6")).toBe("3");
    expect(value(generated, "L3")).toBeNull();
    expect(value(generated, "B3")).toBeNull();
  });

  it("deja los meses sin datos vacíos", () => {
    const generated = cells(sheet(DAYS));
    for (const column of ["B", "C", "D", "E", "F", "G", "H", "I", "J", "L"]) {
      for (let row = 2; row <= 32; row += 1) {
        expect(generated.get(`${column}${row}`)?.inner ?? "", `${column}${row}`).toBe("");
      }
    }
  });

  it("escribe el total de cada mes en la fila Ges.", () => {
    const generated = sheet(DAYS);
    expect(value(generated, "K34")).toBe("10.5");
    expect(value(generated, "M34")).toBe("3");
    expect(value(generated, "B34")).toBeNull();
  });

  it("arma la columna Bemerkung como el original: día de la semana, día y nota", () => {
    const generated = sheet(DAYS);
    expect(dayLabel("2026-10-16")).toBe("Freitag 16");
    expect(value(generated, "N17")).toBe("Freitag 16: Vertretung Franziska");
    expect(generated).toContain('<c r="N17" s="5" t="inlineStr">');
    expect(value(generated, "N3")).toBeNull();
  });

  it("escapa el texto de las notas", () => {
    const generated = sheet({ "2026-10-16": { hours: 3, note: '<b> & "Franziska"' } });
    expect(value(generated, "N17")).toBe("Freitag 16: &lt;b&gt; &amp; &quot;Franziska&quot;");
  });

  it("ignora los días de otros años", () => {
    const generated = sheet({ "2025-10-02": { hours: 3 } });
    expect(generated).toBe(template);
  });
});
