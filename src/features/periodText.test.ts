import { describe, expect, it } from "vitest";
import { totalsFor } from "../domain/entries";
import { activeOrg, createDefaultData } from "../store/model";
import { periodSub, periodTitle } from "./periodText";

const data = createDefaultData();
const org = activeOrg(data);
const days = data.days[org.id]!;

describe("título del período", () => {
  it("nombra mes, semana y día con el idioma activo", () => {
    expect(periodTitle("month", "2026-11-12", "es")).toBe("Noviembre de 2026");
    expect(periodTitle("week", "2026-11-12", "es")).toBe("9 nov – 15 nov");
    expect(periodTitle("day", "2026-11-12", "es")).toBe("Jue, 12 nov");
    expect(periodTitle("month", "2026-11-12", "de")).toBe("November 2026");
    expect(periodTitle("day", "2026-11-12", "en")).toBe("Thu 12 Nov");
  });
});

describe("subtítulo del período", () => {
  it("en mes muestra clases y el día de envío del mes siguiente", () => {
    expect(periodSub("month", "2026-10-15", totalsFor(days, "month", "2026-10-15"), org, "es")).toBe(
      "4 clases · antes del 10 de nov.",
    );
    expect(periodSub("month", "2026-11-12", totalsFor(days, "month", "2026-11-12"), org, "de")).toBe(
      "0 Klassen · bis zum 10. Dez.",
    );
  });

  it("en semana suma las horas dictadas", () => {
    expect(periodSub("week", "2026-10-16", totalsFor(days, "week", "2026-10-16"), org, "es")).toBe(
      "1 clase · 3 h",
    );
  });

  it("en día muestra dónde y con quién es la clase", () => {
    expect(periodSub("day", "2026-10-16", totalsFor(days, "day", "2026-10-16"), org, "es")).toBe(
      "30. Grundschule · Jule",
    );
  });
});
