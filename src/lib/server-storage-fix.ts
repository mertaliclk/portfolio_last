/**
 * Node.js v22+ exposes an experimental `localStorage` global.
 * Without `--localstorage-file` pointing to a valid path, the object exists
 * but its methods (getItem, setItem, etc.) are missing — crashing next-themes
 * during SSR. This module runs server-side and patches the broken stub with a
 * safe in-memory implementation.
 */
if (typeof globalThis !== 'undefined' && typeof (globalThis as unknown as { localStorage?: unknown }).localStorage !== 'undefined') {
  const ls = (globalThis as any).localStorage;
  if (typeof ls?.getItem !== 'function') {
    const store: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (key: string): string | null => store[key] ?? null,
      setItem: (key: string, value: string): void => { store[key] = String(value); },
      removeItem: (key: string): void => { delete store[key]; },
      clear: (): void => { Object.keys(store).forEach((k) => delete store[k]); },
      key: (index: number): string | null => Object.keys(store)[index] ?? null,
      get length(): number { return Object.keys(store).length; },
    };
  }
}

export {};
