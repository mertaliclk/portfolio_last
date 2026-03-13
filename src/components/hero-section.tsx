'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileText, ChevronDown } from 'lucide-react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import profile from '../images/profile-copy.jpg';
import { useEffect, useState, useRef } from 'react';

const TypeAnimation = dynamic(
  () => import('react-type-animation').then((m) => m.TypeAnimation),
  { ssr: false, loading: () => <p className="text-2xl font-semibold text-primary h-8">AI Developer</p> }
);

const ParticleBackground = dynamic(
  () => import('@/components/particle-background').then((m) => m.ParticleBackground),
  { ssr: false }
);

export function HeroSection() {
  const [mounted, setMounted] = useState(false);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const el = parallaxRef.current;
    if (!el) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        el.style.transform = `translateY(${y * 0.25}px)`;
        el.style.opacity = `${Math.max(0, 1 - y / 600)}`;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section id="home" className="relative w-full py-20 md:py-32 overflow-hidden">
        {/* Particle background — hero only */}
        <ParticleBackground />
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-background/60 via-background/40 to-primary/5" />
        </div>
      <div
        ref={parallaxRef}
        className="container mx-auto px-4 relative z-10"
      >
        <div className="flex flex-col items-center gap-12">
          <div className="flex flex-col items-center text-center space-y-6 relative">
            <div className={`transition-all duration-1000 ease-out ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
              <div className="relative inline-block group">
                {/* Rotating gradient ring */}
                <div className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-primary via-emerald-400 to-primary animate-spin-slow opacity-75 blur-sm group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-primary via-emerald-400 to-primary animate-spin-slow" />
                <Image src={profile} alt="Profile" width={300} height={300} priority className="relative rounded-full mb-0 border-4 border-background shadow-lg" />
              </div>
            </div>
            <h1 className={`font-headline text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl transition-all duration-1000 ease-out delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <span className="bg-clip-text text-transparent bg-[length:200%_auto] animate-shimmer bg-gradient-to-r from-foreground via-primary to-foreground">
                Hi, I&apos;m Mert Ali Çelik
              </span>
            </h1>
            <div className={`transition-all duration-700 ease-out delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              <TypeAnimation
                sequence={[
                  'AI Developer',
                  2500,
                  'ML Engineer',
                  2500,
                  'Full Stack Developer',
                  2500,
                  'Cybersecurity Enthusiast',
                  2500,
                ]}
                wrapper="p"
                speed={50}
                className="text-2xl font-semibold text-primary"
                repeat={Infinity}
              />
            </div>
            <p className={`max-w-[600px] text-lg text-muted-foreground md:text-xl transition-all duration-700 ease-out delay-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              AI Developer building intelligent systems at the intersection of machine learning, security, and full-stack development. Passionate about solving complex problems with clean, scalable code.
            </p>
            <div className={`flex flex-col gap-4 sm:flex-row transition-all duration-700 ease-out delay-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              <Button asChild size="lg" className="animate-glow-breathe hover:shadow-[0_0_25px_hsl(var(--primary)/0.5)] transition-shadow duration-300">
                <Link href="#projects">
                  View My Projects
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="btn-interaction hover:shadow-[0_0_20px_hsl(var(--primary)/0.25)] transition-shadow duration-300">
                <Link href="#about">
                  More About Me
                  <FileText className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll-down indicator */}
      <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 z-10 transition-all duration-1000 delay-[1400ms] ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <a
          href="#about"
          className="flex flex-col items-center gap-1 text-muted-foreground hover:text-primary transition-colors group"
          onClick={(e) => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }); }}
        >
          <span className="text-[10px] uppercase tracking-widest font-medium">Scroll</span>
          <ChevronDown className="h-5 w-5 animate-bounce" />
        </a>
      </div>
    </section>
  );
}
