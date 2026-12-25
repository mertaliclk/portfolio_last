import { useSyncExternalStore } from 'react';

type InstallEvent = Event & { prompt: () => Promise<unknown> };

let offer: InstallEvent | null = null;
const watchers = new Set<() => void>();

function keep(event: InstallEvent | null) {
  offer = event;
  watchers.forEach((tell) => tell());
}

if (typeof window !== 'undefined') {
  // Chromium offers this once the site can be installed. Other browsers have their own menu for it.
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    keep(event as InstallEvent);
  });
  window.addEventListener('appinstalled', () => keep(null));
}

/** Asks the browser to install the site, or null while it cannot. */
export function useInstall() {
  const ready = useSyncExternalStore(
    (tell) => {
      watchers.add(tell);
      return () => void watchers.delete(tell);
    },
    () => offer,
    () => null,
  );
  return (
    ready &&
    (() => {
      keep(null);
      void ready.prompt();
    })
  );
}
