import { describe, expect, it } from "vitest";
import {
  canClear,
  coversOf,
  isCoverPending,
  isCoverTaken,
  pendingCoverCount,
  confirmCover,
  requestCover,
  totalsIn,
  totalsFor,
  withHours,
  withdrawCover,
  withNote,
  type DayMap,
} from "./entries";

const days: DayMap = {
  "2026-11-03": { hours: 3 },
  "2026-11-05": { hours: 3 },
  "2026-11-10": { hours: 1.5 },
  "2026-11-19": { absence: { teacherId: "franziska", status: "requested" } },
  "2026-11-24": { absence: { teacherId: "jonas", status: "taken" } },
};

describe("totales", () => {
  it("suma horas y clases del rango, ignorando ausencias", () => {
    expect(totalsIn(days, { start: "2026-11-01", end: "2026-11-30" })).toEqual({ hours: 7.5, classes: 3 });
    expect(totalsIn(days, { start: "2026-11-09", end: "2026-11-15" })).toEqual({ hours: 1.5, classes: 1 });
    expect(totalsIn(days, { start: "2026-11-19", end: "2026-11-19" })).toEqual({ hours: 0, classes: 0 });
  });

  it("respeta la vista activa", () => {
    expect(totalsFor(days, "day", "2026-11-05")).toEqual({ hours: 3, classes: 1 });
    expect(totalsFor(days, "week", "2026-11-12")).toEqual({ hours: 1.5, classes: 1 });
    expect(totalsFor(days, "month", "2026-11-12")).toEqual({ hours: 7.5, classes: 3 });
  });
});

describe("estado de un día", () => {
  it("registrar horas borra la ausencia y conserva la nota", () => {
    const previous = { absence: { teacherId: "x", status: "requested" as const }, note: "Vertretung" };
    expect(withHours(previous, 2)).toEqual({ hours: 2, note: "Vertretung" });
    expect(withHours(previous, 0)).toBeUndefined();
  });

  it("sólo ofrece borrar si el día ya tiene horas", () => {
    expect(canClear({ hours: 3 })).toBe(true);
    expect(canClear({ hours: 1.5 })).toBe(true);
    expect(canClear({})).toBe(false);
    expect(canClear(undefined)).toBe(false);
    expect(canClear({ absence: { teacherId: "x", status: "requested" } })).toBe(false);
    expect(canClear({ hours: 0 })).toBe(false);
  });

  it("agrega y limpia notas sin tocar las horas", () => {
    expect(withNote({ hours: 3 }, "  Fest  ")).toEqual({ hours: 3, note: "Fest" });
    expect(withNote({ hours: 3, note: "x" }, "   ")).toEqual({ hours: 3 });
    expect(withNote(undefined, "x")).toBeUndefined();
  });

  it("solicitar reemplazo deja el día sin horas", () => {
    expect(requestCover("2026-11-06", { hours: 3, note: "n" }, "franziska")).toEqual({
      note: "n",
      absence: { teacherId: "franziska", status: "requested" },
    });
  });

  it("sólo confirma una solicitud pendiente", () => {
    const pending = requestCover("2026-11-19", undefined, "franziska");
    expect(isCoverPending(pending)).toBe(true);
    const taken = confirmCover(pending)!;
    expect(isCoverTaken(taken)).toBe(true);
    expect(confirmCover(taken)).toEqual(taken);
    expect(confirmCover(undefined)).toBeUndefined();
  });

  it("sólo retira un reemplazo ya confirmado y lo deja pendiente", () => {
    const taken = { absence: { teacherId: "jonas", status: "taken" as const } };
    expect(withdrawCover(taken)).toEqual({ absence: { teacherId: "jonas", status: "requested" } });
    const pending = { absence: { teacherId: "jonas", status: "requested" as const } };
    expect(withdrawCover(pending)).toEqual(pending);
  });
});

describe("lista de reemplazos", () => {
  it("ordena por fecha y cuenta pendientes", () => {
    expect(coversOf(days).map((row) => row.day)).toEqual(["2026-11-19", "2026-11-24"]);
    expect(pendingCoverCount(days)).toBe(1);
    expect(pendingCoverCount({})).toBe(0);
  });
});
