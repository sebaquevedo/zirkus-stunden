import { describe, expect, it } from "vitest";
import {
  addDays,
  dayKey,
  eachDay,
  inRange,
  monthEnd,
  monthGrid,
  monthStart,
  rangeOf,
  shiftAnchor,
  toIso,
  weekStart,
  weekdayIndex,
} from "./date";

describe("claves de día", () => {
  it("usa el día local del Date, no UTC", () => {
    expect(toIso(new Date(2026, 10, 12, 23, 30))).toBe("2026-11-12");
    expect(dayKey(new Date(2026, 10, 12, 23, 30))).toBe("2026-11-12");
  });

  it("suma y resta días cruzando mes y año", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
    expect(addDays("2026-11-12", 7)).toBe("2026-11-19");
  });

  it("toma el lunes como inicio de semana", () => {
    expect(weekdayIndex("2026-11-12")).toBe(3); // jueves
    expect(weekStart("2026-11-12")).toBe("2026-11-09");
    expect(weekStart("2026-11-15")).toBe("2026-11-09"); // domingo
    expect(weekStart("2026-11-09")).toBe("2026-11-09"); // lunes
  });

  it("calcula el mes completo", () => {
    expect(monthStart("2026-11-12")).toBe("2026-11-01");
    expect(monthEnd("2026-11-12")).toBe("2026-11-30");
    expect(monthEnd("2026-02-10")).toBe("2026-02-28");
    expect(monthEnd("2028-02-10")).toBe("2028-02-29");
  });

  it("arma la grilla de 6 semanas que contiene el mes", () => {
    const grid = monthGrid("2026-11-12");
    expect(grid).toHaveLength(42);
    expect(grid[0]).toBe("2026-10-26");
    expect(grid[41]).toBe("2026-12-06");
    expect(grid).toContain("2026-11-01");
    expect(grid).toContain("2026-11-30");
  });
});

describe("períodos", () => {
  it("devuelve el rango del día, semana y mes", () => {
    expect(rangeOf("day", "2026-11-12")).toEqual({ start: "2026-11-12", end: "2026-11-12" });
    expect(rangeOf("week", "2026-11-12")).toEqual({ start: "2026-11-09", end: "2026-11-15" });
    expect(rangeOf("month", "2026-11-12")).toEqual({ start: "2026-11-01", end: "2026-11-30" });
  });

  it("mueve el ancla según la vista", () => {
    expect(shiftAnchor("day", "2026-11-12", 1)).toBe("2026-11-13");
    expect(shiftAnchor("week", "2026-11-12", 1)).toBe("2026-11-19");
    expect(shiftAnchor("month", "2026-11-12", 1)).toBe("2026-12-01");
    expect(shiftAnchor("month", "2026-01-31", -1)).toBe("2025-12-01");
  });

  it("enumera días y responde pertenencia", () => {
    expect(eachDay("2026-11-09", "2026-11-15")).toHaveLength(7);
    expect(eachDay("2026-11-09", "2026-11-09")).toEqual(["2026-11-09"]);
    expect(inRange("2026-11-12", { start: "2026-11-09", end: "2026-11-15" })).toBe(true);
    expect(inRange("2026-11-16", { start: "2026-11-09", end: "2026-11-15" })).toBe(false);
  });
});
