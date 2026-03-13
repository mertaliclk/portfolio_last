'use client';

import { socialLinks } from '@/data/social-links';
import { Crown } from 'lucide-react';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const footerLinks = [
  { href: '/#about', label: 'About' },
  { href: '/#skills', label: 'Skills' },
  { href: '/#projects', label: 'Projects' },
  { href: '/#demos', label: 'Playground' },
  { href: '/#contact', label: 'Contact' },
  { href: '/blog', label: 'Blog' },
];

const currentYear = new Date().getFullYear();

export function Footer() {
  const { ref: footerRef, isVisible } = useScrollAnimation();

  return (
    <footer ref={footerRef} className="w-full bg-background/90 backdrop-blur-sm relative z-[1]">
      {/* Gradient top border */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="container mx-auto py-10 px-4 md:px-6">
        <div className="flex flex-col items-center gap-6">
          {/* Logo */}
          <Link
            href="/"
            className={`flex items-center gap-2 group transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            <Crown className="h-5 w-5 text-primary group-hover:rotate-12 transition-transform duration-300" />
            <span className="font-bold font-headline text-foreground group-hover:text-primary transition-colors">Mert Ali Çelik</span>
          </Link>

          {/* Nav links */}
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {footerLinks.map((link, i) => (
              <a
                key={link.href}
                href={link.href}
                className={`hover:text-primary transition-all duration-500 ease-out hover:-translate-y-0.5 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
                style={{ transitionDelay: isVisible ? `${100 + i * 60}ms` : '0ms' }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Social links */}
          <div className="flex items-center gap-2">
            {socialLinks.map((social, i) => (
              <Button
                key={social.label}
                variant="ghost"
                size="icon"
                asChild
                className={`hover:scale-110 hover:-translate-y-1 hover:shadow-[0_0_12px_hsl(var(--primary)/0.3)] hover:text-primary transition-all duration-500 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
                style={{ transitionDelay: isVisible ? `${400 + i * 80}ms` : '0ms' }}
              >
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </a>
              </Button>
            ))}
          </div>

          {/* Copyright */}
          <p className={`text-xs text-muted-foreground text-center transition-all duration-700 ease-out delay-700 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
            &copy; {currentYear} Mert Ali Çelik. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
