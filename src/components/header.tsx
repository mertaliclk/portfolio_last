'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Wordmark } from '@/components/pixel-icons';
import { ThemeToggle } from '@/components/theme-toggle';
import { socialLinks } from '@/data/social-links';

const sections = [
  { id: 'projects', label: 'Projects' },
  { id: 'demos', label: 'Playground' },
  { id: 'about', label: 'About' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('');
  const destination = useRef<string | null>(null);
  const path = usePathname();
  const home = path === '/';
  const base = home ? '' : '/';

  useEffect(() => {
    if (!home) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent(entry.target.id);
        }
      },
      { rootMargin: '-18% 0px -62%' },
    );
    document.querySelectorAll('main > section').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [home]);

  const links = (
    <>
      {sections.map(({ id, label }) => (
        <a
          key={id}
          href={base + '#' + id}
          aria-current={(home ? current === id : path.startsWith('/' + id)) ? 'location' : undefined}
        >
          {label}
        </a>
      ))}
      <Link prefetch={false} href="/blog/" aria-current={path.startsWith('/blog') ? 'page' : undefined}>
        Blog
      </Link>
    </>
  );
  const social = socialLinks.slice(0, 2).map(({ label, href, icon: Icon }) => (
    <a
      key={label}
      className="icon-link"
      aria-label={label}
      title={label}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icon size={21} />
    </a>
  ));

  return (
    <header className="site-header">
      <div className="wrap mast">
        <a className="brand" href={home ? '#home' : '/'} aria-label="MAÇ – Mert Ali Çelik home">
          <Wordmark />
        </a>
        <nav aria-label="Main" className="top-links">
          {links}
        </nav>
        <div className="utilities">
          <div className="top-social">{social}</div>
          <ThemeToggle />
          <a href={base + '#contact'} className="action small-action">
            Let’s talk <ArrowUpRight size={17} />
          </a>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="menu-toggle icon-link" aria-label="Open menu">
              <Menu />
            </SheetTrigger>
            <SheetContent
              className="overflow-y-auto overscroll-contain"
              aria-describedby={undefined}
              onCloseAutoFocus={(event) => {
                // Release the modal scroll lock before moving to the section.
                const hash = destination.current;
                if (!hash) return;
                destination.current = null;
                event.preventDefault();
                const section = document.getElementById(hash.slice(1));
                if (section) {
                  if (location.hash !== hash) history.pushState(null, '', hash);
                  section.tabIndex = -1;
                  section.focus({ preventScroll: true });
                  section.scrollIntoView();
                }
              }}
            >
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <nav
                aria-label="Mobile"
                className="drawer"
                onClick={(event) => {
                  const link = (event.target as Element).closest('a');
                  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
                  if (home && link.hash) {
                    event.preventDefault();
                    destination.current = link.hash;
                  }
                  setOpen(false);
                }}
              >
                <a href={home ? '#home' : '/'} aria-label="MAÇ – Mert Ali Çelik home">
                  <Wordmark />
                </a>
                {links}
                <a href={base + '#contact'}>Contact</a>
                <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">
                  Résumé ↗
                </a>
                <div className="flex gap-2">{social}</div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
