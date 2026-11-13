import type { AppData } from "./model";
import { parseStoredData } from "./model";

export const STORAGE_KEY = "zirkus-stunden/data";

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
export function createLocalStore(options: { dark?: boolean } = {}): DataStore {
  const dark = options.dark;
  const read = (): string | null => {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  };
  return {
    load: () => parseStoredData(read(), { dark }),
    save: (data) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        /* cuota llena o modo privado: la app sigue en memoria */
      }
    },
    reset: () => {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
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
