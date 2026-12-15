'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      className="icon-link"
      type="button"
      aria-label="Toggle day and night"
      title="Toggle day and night"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Moon className="dark:hidden" size={21} />
      <Sun className="hidden dark:block" size={21} />
    </button>
  );
}
