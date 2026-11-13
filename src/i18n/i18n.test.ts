import { describe, expect, it } from "vitest";
import { formatEur, formatHours } from "../domain/money";
import {
  LANGS,
  dayLong,
  dayLongRaw,
  dayShort,
  mdShort,
  messages,
  monthLong,
  monthShort,
  monthYear,
  weekdayShort,
} from "./index";

describe("fechas por idioma", () => {
  it("nombra el mes con el año", () => {
    expect(monthYear("2026-11-12", "es")).toBe("Noviembre de 2026");
    expect(monthYear("2026-11-12", "de")).toBe("November 2026");
    expect(monthYear("2026-11-12", "en")).toBe("November 2026");
  });

  it("abrevia el mes sin el punto alemán", () => {
    expect(monthShort("2026-12-01", "es")).toBe("dic");
    expect(monthShort("2026-12-01", "de")).toBe("Dez");
    expect(monthShort("2026-12-01", "en")).toBe("Dec");
  });

  it("escribe el día completo, capitalizado o dentro de una frase", () => {
    expect(dayLong("2026-11-06", "es")).toBe("Viernes, 6 de noviembre");
    expect(dayLongRaw("2026-11-06", "es")).toBe("viernes, 6 de noviembre");
    expect(dayLong("2026-11-06", "de")).toBe("Freitag, 6. November");
    expect(dayLong("2026-11-06", "en")).toBe("Friday 6 November");
  });

  it("abrevia día de la semana y fecha corta", () => {
    expect(weekdayShort("2026-11-12", "es")).toBe("jue");
    expect(weekdayShort("2026-11-12", "de")).toBe("Do");
    expect(weekdayShort("2026-11-12", "en")).toBe("Thu");
    expect(mdShort("2026-11-19", "es")).toBe("19 nov");
    expect(mdShort("2026-11-19", "de")).toBe("19. Nov.");
    expect(dayShort("2026-11-12", "es")).toBe("Jue, 12 nov");
  });

  it("no corre la fecha por la zona horaria", () => {
    expect(dayLong("2026-11-12", "en")).toBe("Thursday 12 November");
    expect(monthLong("2026-11-12", "es")).toBe("noviembre");
  });
});

describe("números y dinero", () => {
  it("usa el separador decimal del idioma y euros alemanes", () => {
    expect(formatHours(7.5, "es-CL")).toBe("7,5");
    expect(formatHours(7.5, "en-GB")).toBe("7.5");
    expect(formatEur(112.5)).toBe("112,50\u00a0€");
    expect(formatEur(0)).toBe("0,00\u00a0€");
  });
});

describe("textos", () => {
  it("traduce estados y plurales en los tres idiomas", () => {
    expect(messages("es").tagPending("Franziska Krug")).toBe("Reemplazo solicitado a Franziska Krug");
    expect(messages("de").tagConfirmed("Jonas Weber")).toBe("Vertretung bestätigt: Jonas Weber");
    expect(messages("en").replCount(1)).toBe("1 request");
    expect(messages("es").replCount(2)).toBe("2 solicitudes");
    expect(messages("de").coversBadge(1)).toBe("1 offen");
  });

  it("arma el mensaje de WhatsApp y la espera con el nombre", () => {
    expect(messages("es").msg("Franziska", "viernes, 6 de noviembre")).toBe(
      "Hola Franziska, ¿puedes cubrir la clase del viernes, 6 de noviembre? Confírmame, por favor.",
    );
    expect(messages("en").waiting("Franziska")).toBe("Waiting for Franziska to confirm");
  });

  it("traduce la regla del día de envío", () => {
    expect(messages("es").deadline(10, "dic")).toBe("antes del 10 de dic.");
    expect(messages("de").deadline(10, "Dez")).toBe("bis zum 10. Dez.");
    expect(messages("en").deadline(10, "Dec")).toBe("before 10 Dec.");
  });

  it("expone siempre el mismo conjunto de claves", () => {
    const keys = Object.keys(messages("es")).sort();
    for (const lang of LANGS) {
      expect(Object.keys(messages(lang)).sort()).toEqual(keys);
    }
  });
});
