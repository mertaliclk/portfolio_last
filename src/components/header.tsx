'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Crown } from 'lucide-react';
import { socialLinks } from '@/data/social-links';
import { ThemeToggle } from '@/components/theme-toggle';

const sectionLinks = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#demos', label: 'Playground' },
  { href: '#contact', label: 'Contact' },
];

const pageLinks = [
  { href: '/blog', label: 'Blog' },
];


export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeLink, setActiveLink] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);
  const isClickNavigating = useRef(false);
  const scrollTimeout = useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname();
  const isHomePage = pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      // Clear active link when near top (only on homepage)
      if (isHomePage && !isClickNavigating.current && window.scrollY < 200) {
        setActiveLink('home');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHomePage]);

  useEffect(() => {
    // Only observe sections on the homepage
    if (!isHomePage) return;

    if (observer.current) {
        observer.current.disconnect();
    }
    observer.current = new IntersectionObserver((entries) => {
      if (isClickNavigating.current) return;
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setActiveLink(entry.target.id);
            }
        });
    }, { rootMargin: '-20% 0px -55% 0px' });

    // Observe hero section so that when it's in view, no nav link is active
    const heroSection = document.getElementById('home');
    if (heroSection) {
      observer.current.observe(heroSection);
    }

    const sections = sectionLinks.map(link => document.querySelector(link.href));
    sections.forEach(section => {
        if (section) {
            observer.current?.observe(section);
        }
    });

    return () => {
      observer.current?.disconnect();
      if (scrollTimeout.current) {
        clearTimeout(scrollTimeout.current);
      }
    };
  }, [isHomePage]);
  
  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!isHomePage) {
      // Not on homepage: let the Link navigate to /#section
      if (isOpen) setIsOpen(false);
      return;
    }

    e.preventDefault();
    const sectionId = href.substring(1);

    // Update UI state immediately
    setActiveLink(sectionId);

    // Determine if sheet is open (mobile). Close first to release scroll lock.
    const isSheetOpen = isOpen;
    if (isSheetOpen) {
      setIsOpen(false);
    }

    const performScroll = () => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      // Temporarily pause intersection observer so active state doesn't flicker
      isClickNavigating.current = true;
      if (scrollTimeout.current) {
        clearTimeout(scrollTimeout.current);
      }
      scrollTimeout.current = setTimeout(() => {
        isClickNavigating.current = false;
      }, 1000);
    };

    // If mobile sheet was open, wait for close animation to finish
    const delay = isSheetOpen ? 300 : 0;
    window.setTimeout(performScroll, delay);
  };

  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  return (
    <header className={`sticky top-0 z-50 w-full border-b backdrop-blur transition-all duration-500 ${mounted ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'} ${scrolled ? 'bg-background/90 shadow-lg shadow-primary/5 h-14' : 'bg-background/95 supports-[backdrop-filter]:bg-background/60 h-16'}`}>
      <div className="container flex h-full items-center">
        <div className="flex-1 flex items-center">
          {isHomePage ? (
            <a
              href="#home"
              className="flex items-center space-x-2"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setActiveLink('');
              }}
            >
              <Crown className="h-6 w-6 text-primary" />
              <span className="font-bold font-headline hidden sm:inline-block">Mert Ali Çelik</span>
            </a>
          ) : (
            <Link href="/" className="flex items-center space-x-2">
              <Crown className="h-6 w-6 text-primary" />
              <span className="font-bold font-headline hidden sm:inline-block">Mert Ali Çelik</span>
            </Link>
          )}
        </div>

        <nav className="hidden flex-1 items-center justify-center space-x-6 text-sm font-medium md:flex">
          {sectionLinks.map((link) => (
            <Link
              key={link.href}
              href={isHomePage ? link.href : `/${link.href}`}
              onClick={(e) => handleLinkClick(e, link.href)}
              aria-current={isHomePage && activeLink === link.href.substring(1) ? 'page' : undefined}
              className={`link-underline transition-colors hover:text-primary uppercase tracking-wider ${isHomePage && activeLink === link.href.substring(1) ? 'active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
          {pageLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`link-underline transition-colors hover:text-primary uppercase tracking-wider ${pathname?.startsWith(link.href) ? 'active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-1">
           <div className="hidden md:flex items-center gap-2">
            {socialLinks.map((social) => (
              <Button key={social.label} variant="ghost" size="icon" asChild className="hover:scale-110 hover:-translate-y-0.5 hover:text-primary transition-all duration-300">
                <a href={social.href} target="_blank" rel="noopener noreferrer">
                  <social.icon className="h-5 w-5" />
                  <span className="sr-only">{social.label}</span>
                </a>
              </Button>
            ))}
          </div>

          <ThemeToggle />

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden ml-2">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col p-4">
                {isHomePage ? (
                  <a href="#home" className="mb-8 flex items-center space-x-2" onClick={(e) => { e.preventDefault(); setIsOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); setActiveLink(''); }}>
                    <Crown className="h-6 w-6 text-primary" />
                    <span className="font-bold font-headline">Mert Ali Çelik</span>
                  </a>
                ) : (
                  <Link href="/" className="mb-8 flex items-center space-x-2" onClick={() => setIsOpen(false)}>
                    <Crown className="h-6 w-6 text-primary" />
                    <span className="font-bold font-headline">Mert Ali Çelik</span>
                  </Link>
                )}
                <nav className="flex flex-col space-y-4">
                  {sectionLinks.map((link, i) => (
                    <Link
                      key={link.href}
                      href={isHomePage ? link.href : `/${link.href}`}
                      className="text-lg transition-all duration-500 ease-out hover:text-primary hover:translate-x-1"
                      style={{ transitionDelay: isOpen ? `${i * 60}ms` : '0ms', opacity: isOpen ? 1 : 0, transform: isOpen ? 'translateX(0)' : 'translateX(-10px)' }}
                      onClick={(e) => handleLinkClick(e, link.href)}
                    >
                      {link.label}
                    </Link>
                  ))}
                  {pageLinks.map((link, i) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-lg transition-all duration-500 ease-out hover:text-primary hover:translate-x-1"
                      style={{ transitionDelay: isOpen ? `${(sectionLinks.length + i) * 60}ms` : '0ms', opacity: isOpen ? 1 : 0, transform: isOpen ? 'translateX(0)' : 'translateX(-10px)' }}
                      onClick={() => setIsOpen(false)}
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
                <div className="flex items-center gap-2 mt-8">
                  {socialLinks.map((social) => (
                    <Button key={social.label} variant="ghost" size="icon" asChild>
                      <a href={social.href} target="_blank" rel="noopener noreferrer">
                        <social.icon className="h-5 w-5" />
                        <span className="sr-only">{social.label}</span>
                      </a>
                    </Button>
                  ))}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
