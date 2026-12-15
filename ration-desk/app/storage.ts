import type { RationDesk } from "@/lib/ration-desk";

export const STORAGE_KEY = "ration-desk-data-v1";

/** Reads the saved desk data from the browser. Bad data is treated as empty. */
export function loadSavedData(): unknown {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

/** Saves the whole desk so families, stock and rations stay after a refresh. */
export function saveDesk(desk: RationDesk): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
}
