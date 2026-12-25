import { Github, Linkedin, Instagram, Youtube, type LucideIcon } from 'lucide-react';

export interface SocialLink {
  href: string;
  icon: LucideIcon;
  label: string;
}

export const email = 'mertali@alumni.sabanciuniv.edu';

export const socialLinks: SocialLink[] = [
  { href: 'https://github.com/mertaliclk', icon: Github, label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/mertaliclk/', icon: Linkedin, label: 'LinkedIn' },
  { href: 'https://www.instagram.com/mertaliclk/', icon: Instagram, label: 'Instagram' },
  { href: 'https://www.youtube.com/@cantguardmac13', icon: Youtube, label: 'YouTube' },
];
