import { useSyncExternalStore } from 'react';

const thisVisit = new Map<string, string>();
const watchers = new Set<() => void>();

/** Reads a saved choice. Where storage is blocked, choices last for this visit. */
export function recall(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return thisVisit.get(key) ?? null;
  }
}

export function remember(key: string, value: string) {
  thisVisit.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Kept for this visit only. */
  }
  watchers.forEach((tell) => tell());
}

function watch(tell: () => void) {
  watchers.add(tell);
  window.addEventListener('storage', tell);
  return () => {
    watchers.delete(tell);
    window.removeEventListener('storage', tell);
  };
}

/** The saved choice, shared by every component and open tab. It is null on the server. */
export function useRemembered(key: string) {
  return useSyncExternalStore(watch, () => recall(key), () => null);
}
