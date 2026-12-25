'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Search } from 'lucide-react';

const CommandList = dynamic(() => import('@/components/command-list').then((m) => m.CommandList), {
  ssr: false,
});

/** Opens with the button or with Ctrl K, and ⌘ K on a Mac. */
export function CommandMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      setOpen((value) => !value);
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, []);

  return (
    <>
      <button
        className="icon-link"
        type="button"
        aria-label="Search and commands"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        title="Search (Ctrl K)"
        onClick={() => setOpen(true)}
      >
        <Search size={21} />
      </button>
      {open && <CommandList close={() => setOpen(false)} />}
    </>
  );
}
