'use client';

import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

/** Turns day into night and back. The page changes in pixel blocks while the drawing keeps its own dusk. */
export function useDayNight() {
  const { resolvedTheme, setTheme } = useTheme();
  return () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return setTheme(next);
    }
    const page = document.documentElement;
    page.dataset.turning = '';
    document
      .startViewTransition(() => flushSync(() => setTheme(next)))
      .finished.finally(() => delete page.dataset.turning);
  };
}

export function ThemeToggle() {
  const turn = useDayNight();
  return (
    <button
      className="icon-link"
      type="button"
      aria-label="Toggle day and night"
      title="Toggle day and night"
      onClick={turn}
    >
      <Moon className="dark:hidden" size={21} />
      <Sun className="hidden dark:block" size={21} />
    </button>
  );
}
