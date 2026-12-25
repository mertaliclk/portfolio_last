'use client';

import { useEffect } from 'react';
import { useTheme } from 'next-themes';
import { settled } from '@/lib/can-render-3d';

/** What turns the site into an app: it opens offline, and the bar around it follows day and night. */
export function AppShell() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    void settled().then(() => document.documentElement.removeAttribute('data-opening'));
    // Plain http is only the local preview, where kept copies would hide every change.
    if (location.protocol !== 'https:') return;
    // The page itself comes first.
    const timer = setTimeout(() => {
      navigator.serviceWorker?.register('/sw.js').catch((error) => console.warn('No offline copy', error));
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  // The two values of --background. The server does not know the theme, so the manifest answers until then.
  return resolvedTheme && <meta name="theme-color" content={resolvedTheme === 'dark' ? '#101428' : '#fcfaf2'} />;
}
