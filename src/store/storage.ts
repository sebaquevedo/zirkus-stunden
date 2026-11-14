import type { AppData } from "./model";
import { parseStoredData } from "./model";

export const STORAGE_KEY = "zirkus-stunden/data";
const LANG_KEY = "zirkus-stunden/lang";

export interface DataStore {
  load(): AppData;
  save(data: AppData): void;
  reset(): void;
}

/**
 * Adaptador local: hoy localStorage (síncrono, unos pocos KB).
 * La interfaz es la misma que va a exponer Supabase cuando llegue el login,
 * así que la UI no cambia: sólo se sustituye la implementación.
 */
export function createLocalStore(options: { dark?: boolean; scope?: string } = {}): DataStore {
  const dark = options.dark;
  // Los datos se aíslan por cuenta: con login, cada usuario ve sólo su organización.
  const key = options.scope ? `${STORAGE_KEY}/${options.scope}` : STORAGE_KEY;
  const read = (): string | null => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  return {
    load: () => parseStoredData(read(), { dark }),
    save: (data) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(data));
      } catch {
        /* cuota llena o modo privado: la app sigue en memoria */
      }
    },
    reset: () => {
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* nada que hacer */
      }
    },
  };
}

/** Adaptador en memoria para tests y para el modo sin persistencia. */
export function createMemoryStore(initial?: AppData): DataStore {
  let current: AppData | undefined = initial;
  return {
    load: () => current ?? parseStoredData(null),
    save: (data) => {
      current = data;
    },
    reset: () => {
      current = undefined;
    },
  };
}

/** Idioma guardado por la última sesión (la pantalla de acceso lo usa antes de tener datos). */
export function readLanguage(): "es" | "de" | "en" {
  try {
    const value = window.localStorage.getItem(LANG_KEY);
    return value === "de" || value === "en" ? value : "es";
  } catch {
    return "es";
  }
}

export function writeLanguage(lang: "es" | "de" | "en"): void {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* modo privado */
  }
}
