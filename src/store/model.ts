import type { DayEntry, DayMap } from "../domain/entries";
import type { Iso } from "../domain/date";
import type { Lang, Org, Teacher, Theme, ViewKind } from "../domain/types";

export const STORE_VERSION = 1;

export interface AppData {
  version: number;
  activeOrgId: string;
  lang: Lang;
  theme: Theme;
  view: ViewKind;
  orgs: Org[];
  teachers: Record<string, Teacher[]>;
  days: Record<string, DayMap>;
}

/** Datos reales de la hoja "Abrechnung ÜL-Geld 2026" para octubre y diciembre. */
const REAL_DAYS: DayMap = {
  "2026-10-02": { hours: 3 },
  "2026-10-16": { hours: 3, note: "Vertretung Franziska" },
  "2026-10-29": { hours: 1.5 },
  "2026-10-30": { hours: 3 },
  "2026-12-05": { hours: 3 },
};

export function createDefaultData(options: { dark?: boolean } = {}): AppData {
  return {
    version: STORE_VERSION,
    activeOrgId: "sportjugend",
    lang: "es",
    theme: options.dark ? "dark" : "light",
    view: "month",
    orgs: [
      {
        id: "sportjugend",
        name: "SportJugend e.V.",
        place: "30. Grundschule",
        contact: "Jule",
        owner: "Sebastián",
        phone: "+49 176 4567 8912",
        rate: 15,
        deadlineDay: 10,
      },
      {
        id: "hochland",
        name: "Hochland Zirkus e.V.",
        place: "",
        contact: "",
        owner: "",
        phone: "",
        rate: 0,
        deadlineDay: 10,
      },
    ],
    teachers: {
      sportjugend: [
        { id: "franziska", first: "Franziska", name: "Franziska Krug", when: "16:00–18:00", phone: "+49 176 2233 4455" },
        { id: "jonas", first: "Jonas", name: "Jonas Weber", when: "15:00–19:00", phone: "+49 176 3344 5566" },
        { id: "mira", first: "Mira", name: "Mira Albrecht", when: "18:00–20:00", phone: "+49 176 4455 6677" },
      ],
      hochland: [],
    },
    days: {
      sportjugend: { ...REAL_DAYS },
      hochland: {},
    },
  };
}

export function activeOrg(data: AppData): Org {
  const org = data.orgs.find((item) => item.id === data.activeOrgId);
  return org ?? data.orgs[0]!;
}

export function orgDays(data: AppData, orgId = data.activeOrgId): DayMap {
  return data.days[orgId] ?? {};
}

export function teachersOf(data: AppData, orgId = data.activeOrgId): Teacher[] {
  return data.teachers[orgId] ?? [];
}

/** Devuelve una copia con el día reemplazado (o borrado cuando `entry` es undefined). */
export function setDay(data: AppData, iso: Iso, entry: DayEntry | undefined, orgId = data.activeOrgId): AppData {
  const current = orgDays(data, orgId);
  const next: DayMap = { ...current };
  if (entry === undefined) delete next[iso];
  else next[iso] = entry;
  return { ...data, days: { ...data.days, [orgId]: next } };
}

export function updateOrg(data: AppData, orgId: string, patch: Partial<Org>): AppData {
  return { ...data, orgs: data.orgs.map((org) => (org.id === orgId ? { ...org, ...patch } : org)) };
}

export function addOrg(data: AppData, org: Org): AppData {
  if (data.orgs.some((item) => item.id === org.id)) return data;
  return {
    ...data,
    orgs: [...data.orgs, org],
    teachers: { ...data.teachers, [org.id]: [] },
    days: { ...data.days, [org.id]: {} },
  };
}

export function setActiveOrg(data: AppData, orgId: string): AppData {
  return data.orgs.some((org) => org.id === orgId) ? { ...data, activeOrgId: orgId } : data;
}

export function setLang(data: AppData, lang: Lang): AppData {
  return { ...data, lang };
}

export function setTheme(data: AppData, theme: Theme): AppData {
  return { ...data, theme };
}

export function setView(data: AppData, view: ViewKind): AppData {
  return { ...data, view };
}

/** Datos de fábrica o cualquier JSON inválido/viejo vuelven a los valores por defecto. */
export function parseStoredData(raw: string | null, options: { dark?: boolean } = {}): AppData {
  if (!raw) return createDefaultData(options);
  try {
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (parsed.version !== STORE_VERSION) return createDefaultData(options);
    if (!Array.isArray(parsed.orgs) || parsed.orgs.length === 0) return createDefaultData(options);
    if (!parsed.days || typeof parsed.days !== "object") return createDefaultData(options);
    if (!parsed.teachers || typeof parsed.teachers !== "object") return createDefaultData(options);
    const base = createDefaultData(options);
    const orgs = parsed.orgs.filter((org): org is Org => Boolean(org?.id && org.name));
    if (!orgs.length) return base;
    const activeOrgId = orgs.some((org) => org.id === parsed.activeOrgId) ? parsed.activeOrgId! : orgs[0]!.id;
    return {
      version: STORE_VERSION,
      activeOrgId,
      lang: parsed.lang && ["es", "de", "en"].includes(parsed.lang) ? parsed.lang : base.lang,
      theme: parsed.theme === "dark" ? "dark" : parsed.theme === "light" ? "light" : base.theme,
      view: parsed.view === "day" || parsed.view === "week" || parsed.view === "month" ? parsed.view : base.view,
      orgs,
      teachers: parsed.teachers,
      days: parsed.days,
    };
  } catch {
    return createDefaultData(options);
  }
}
