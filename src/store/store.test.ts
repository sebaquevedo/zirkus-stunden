import { describe, expect, it } from "vitest";
import { totalsIn } from "../domain/entries";
import { rangeOf } from "../domain/date";
import {
  STORE_VERSION,
  activeOrg,
  addOrg,
  createDefaultData,
  orgDays,
  parseStoredData,
  setActiveOrg,
  setDay,
  setLang,
  setTheme,
  setView,
  teachersOf,
  updateOrg,
} from "./model";
import { STORAGE_KEY, createMemoryStore } from "./storage";

describe("datos iniciales", () => {
  const data = createDefaultData();

  it("trae las horas reales de la hoja del Verein", () => {
    const october = totalsIn(orgDays(data), rangeOf("month", "2026-10-15"));
    expect(october).toEqual({ hours: 10.5, classes: 4 });
    expect(orgDays(data)["2026-10-16"]).toEqual({ hours: 3, note: "Vertretung Franziska" });
    expect(orgDays(data)["2026-12-05"]).toEqual({ hours: 3 });
  });

  it("no inventa clases fuera de la hoja", () => {
    expect(Object.keys(orgDays(data)).sort()).toEqual([
      "2026-10-02",
      "2026-10-16",
      "2026-10-29",
      "2026-10-30",
      "2026-12-05",
    ]);
  });

  it("define las dos asociaciones y sus profesores", () => {
    expect(data.orgs.map((org) => org.id)).toEqual(["sportjugend", "hochland"]);
    expect(activeOrg(data).rate).toBe(15);
    expect(teachersOf(data).map((teacher) => teacher.first)).toEqual(["Franziska", "Jonas", "Mira"]);
    expect(teachersOf({ ...data, activeOrgId: "hochland" })).toEqual([]);
  });
});

describe("actualizaciones", () => {
  const base = createDefaultData();

  it("guarda y borra días sin mutar el original", () => {
    const withDay = setDay(base, "2026-11-12", { hours: 3 });
    expect(orgDays(withDay)["2026-11-12"]).toEqual({ hours: 3 });
    expect(orgDays(base)["2026-11-12"]).toBeUndefined();
    const cleared = setDay(withDay, "2026-11-12", undefined);
    expect(orgDays(cleared)["2026-11-12"]).toBeUndefined();
  });

  it("aísla los días por asociación", () => {
    const withDay = setDay(base, "2026-11-12", { hours: 2 }, "hochland");
    expect(orgDays(withDay, "hochland")["2026-11-12"]).toEqual({ hours: 2 });
    expect(orgDays(withDay, "sportjugend")["2026-11-12"]).toBeUndefined();
  });

  it("cambia ajustes de la asociación e ignora asociaciones desconocidas", () => {
    const patched = updateOrg(base, "sportjugend", { rate: 18, deadlineDay: 12 });
    expect(activeOrg(patched)).toMatchObject({ rate: 18, deadlineDay: 12 });
    expect(setActiveOrg(base, "nope")).toBe(base);
  });

  it("agrega una asociación vacía una sola vez", () => {
    const org = { id: "nuevo", name: "Nuevo e.V.", place: "", contact: "", owner: "", phone: "", rate: 0, deadlineDay: 10 };
    const added = addOrg(base, org);
    expect(added.orgs).toHaveLength(3);
    expect(orgDays(added, "nuevo")).toEqual({});
    expect(addOrg(added, org)).toBe(added);
  });

  it("guarda idioma, tema y vista", () => {
    expect(setLang(base, "de").lang).toBe("de");
    expect(setTheme(base, "dark").theme).toBe("dark");
    expect(setView(base, "week").view).toBe("week");
  });
});

describe("persistencia", () => {
  it("hace roundtrip por el adaptador de memoria", () => {
    const store = createMemoryStore();
    const data = setDay(store.load(), "2026-11-13", { hours: 1.5 });
    store.save(data);
    expect(orgDays(store.load())["2026-11-13"]).toEqual({ hours: 1.5 });
    expect(STORAGE_KEY).toBe("zirkus-stunden/data");
  });

  it("vuelve a los valores por defecto con JSON roto, versión vieja o forma inválida", () => {
    expect(orgDays(parseStoredData("{roto"))["2026-10-02"]).toEqual({ hours: 3 });
    expect(parseStoredData(JSON.stringify({ version: 0 })).version).toBe(STORE_VERSION);
    expect(parseStoredData(JSON.stringify({ version: STORE_VERSION, orgs: [] })).orgs).toHaveLength(2);
  });

  it("respeta las preferencias guardadas y sanea las inválidas", () => {
    const raw = JSON.stringify({ ...createDefaultData(), lang: "de", theme: "dark", view: "week", activeOrgId: "fantasma" });
    const data = parseStoredData(raw);
    expect(data.lang).toBe("de");
    expect(data.theme).toBe("dark");
    expect(data.view).toBe("week");
    expect(data.activeOrgId).toBe("sportjugend");
  });
});
