'use client';

import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { GradientMesh } from '@/components/gradient-mesh';
import { Briefcase, Dumbbell, GraduationCap, ChevronDown } from 'lucide-react';
import { experienceData, type ExperienceItem } from '@/data/experience';
import { useMultiScrollAnimation } from '@/hooks/use-scroll-animation';
import Image from 'next/image';
import basketball1 from '@/images/basketball1.jpg';
import basketball2 from '@/images/basketball2.jpg';
import football1 from '@/images/football1.jpg';
import football2 from '@/images/football2.jpg';

/* Custom sport SVG icons */
const BasketballIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20" />
    <path d="M12 2v20" />
    <path d="M4.93 4.93c4.08 2.64 4.08 11.5 0 14.14" />
    <path d="M19.07 4.93c-4.08 2.64-4.08 11.5 0 14.14" />
  </svg>
);

const FootballIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(-45 12 12)" />
    <path d="M7.5 7.5 16.5 16.5" />
    <path d="M9 6.5 7.5 7.5 6.5 9" />
    <path d="M15 17.5l1.5-1 1-1.5" />
    <path d="M10 8l-1.5 1.5" />
    <path d="M14 16l1.5-1.5" />
    <path d="M12 10l-2 2" />
    <path d="M14 12l-2 2" />
  </svg>
);

const ExperienceCard = ({ item, isVisible, index }: { item: ExperienceItem; isVisible: boolean; index: number }) => {
  const isFirst = index === 0;
  const [open, setOpen] = useState(isFirst);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(isFirst ? undefined : 0);

  useLayoutEffect(() => {
    if (contentRef.current) {
      setHeight(open ? contentRef.current.scrollHeight : 0);
    }
  }, [open]);

  return (
    <div className={`relative pl-8 pb-10 last:pb-0 transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
      {/* Timeline line */}
      <div className="absolute left-[11px] top-2 bottom-0 w-0.5 bg-primary/20" />
      {/* Timeline dot */}
      <div className={`absolute left-0 top-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${open ? 'border-primary bg-primary shadow-[0_0_10px_hsl(142_71%_45%/0.5)]' : 'border-primary/40 bg-background'} ${isVisible ? 'scale-100' : 'scale-0'}`}>
        <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${open ? 'bg-background animate-pulse' : 'bg-primary/40'}`} />
      </div>
      {/* Card */}
      <div
        className={`bg-card rounded-xl border transition-all duration-300 ${open ? 'border-primary/40 shadow-lg' : 'border-border/50 hover:border-primary/30 hover:shadow-md'}`}
      >
        {/* Clickable header */}
        <button
          onClick={() => setOpen(prev => !prev)}
          aria-expanded={open}
          className="w-full text-left p-5 flex items-center justify-between gap-3 cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full transition-colors duration-300 ${open ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'}`}>
              {item.year}
            </span>
            <h4 className="font-headline text-xl font-bold text-foreground truncate group-hover:text-primary transition-colors">
              {item.title}
            </h4>
          </div>
          <ChevronDown className={`shrink-0 h-5 w-5 text-muted-foreground transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </button>
        {/* Expandable content */}
        <div
          className="overflow-hidden transition-all duration-400 ease-in-out"
          style={{ maxHeight: height !== undefined ? `${height}px` : 'none' }}
        >
          <div ref={contentRef} className="px-5 pb-5">
            <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export function AboutSection() {
    const { containerRef: sectionRef, visibleItems } = useMultiScrollAnimation();

  return (
    <section id="about" ref={sectionRef} className="w-full py-12 md:py-24 lg:py-32 bg-background/80 backdrop-blur-sm relative overflow-hidden dot-grid">
      <GradientMesh variant="default" />
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl heading-gradient">
            About Me
          </h2>
        </div>

        {/* Professional Summary */}
        <div data-id="about-summary" className={`max-w-3xl mx-auto mb-16 transition-all duration-1000 ease-out ${visibleItems['about-summary'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <blockquote className="relative border-l-4 border-primary/60 pl-6 py-2 italic text-muted-foreground text-lg md:text-xl leading-relaxed">
            <span className="absolute -left-3 -top-2 text-4xl text-primary/30 font-serif select-none">&ldquo;</span>
            I&apos;m an AI developer with a passion for building intelligent systems that bridge machine learning, cybersecurity, and full-stack development. With a foundation from Sabancı University and hands-on experience across startups and enterprise products, I approach every project with a focus on clean architecture and measurable impact.
          </blockquote>
        </div>
        
        <div className="max-w-3xl mx-auto">
            <h3 data-id="experience-header" className={`flex items-center gap-4 font-headline text-2xl font-bold tracking-tighter sm:text-3xl md:text-4xl mb-8 transition-all duration-1000 ease-out ${visibleItems['experience-header'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                <Briefcase className="w-8 h-8 text-primary" />
                Experience
            </h3>
            <div className="relative">
                 {experienceData.map((item, index) => (
                    <div key={index} data-id={`timeline-${index}`}>
                        <ExperienceCard
                          item={item}
                          isVisible={!!visibleItems[`timeline-${index}`]}
                          index={index}
                        />
                    </div>
                ))}
            </div>
        </div>

        {/* Education */}
        <div className="max-w-3xl mx-auto mt-16">
          <h3 data-id="education-header" className={`flex items-center gap-4 font-headline text-2xl font-bold tracking-tighter sm:text-3xl md:text-4xl mb-8 transition-all duration-1000 ease-out ${visibleItems['education-header'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <GraduationCap className="w-8 h-8 text-primary" />
            Education
          </h3>
          <div data-id="education-item" className={`bg-card text-card-foreground rounded-lg shadow-lg p-6 border-2 border-border/40 card-hover ${visibleItems['education-item'] ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'}`}>
            <p className="text-primary font-bold mb-1">2019 - 2024</p>
            <h4 className="font-headline text-2xl font-bold mb-2">Sabancı University</h4>
            <p className="text-muted-foreground">B.Sc. Computer Science &amp; Engineering</p>
          </div>
          <div data-id="education-item-2" className={`bg-card text-card-foreground rounded-lg shadow-lg p-6 border-2 border-border/40 card-hover mt-4 ${visibleItems['education-item-2'] ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'}`}>
            <p className="text-primary font-bold mb-1">2014 - 2018</p>
            <h4 className="font-headline text-2xl font-bold mb-2">Çakabey Science School</h4>
            <p className="text-muted-foreground">High School</p>
          </div>
        </div>

        {/* Beyond Code — Condensed Interests */}
        <div className="max-w-3xl mx-auto mt-16">
          <h3 data-id="interests-header" className={`flex items-center gap-4 font-headline text-2xl font-bold tracking-tighter sm:text-3xl md:text-4xl mb-8 transition-all duration-1000 ease-out ${visibleItems['interests-header'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <Dumbbell className="w-8 h-8 text-primary" />
            Beyond Code
          </h3>
          <div data-id="interests-content" className={`grid grid-cols-1 sm:grid-cols-2 gap-4 transition-all duration-1000 ease-out ${visibleItems['interests-content'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="bg-card rounded-lg p-5 flex flex-col gap-3 border border-border/40 hover:border-primary/30 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-start gap-4">
                <BasketballIcon className="w-6 h-6 text-primary shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-foreground mb-1">Basketball</h4>
                  <p className="text-sm text-muted-foreground">Competed for teams in Izmir including Pınar Karşıyaka since age 6. Developed discipline and competitive drive.</p>
                </div>
              </div>
              <div className="flex gap-3 mt-1">
                <Image src={basketball1} alt="Basketball" width={200} height={140} loading="lazy" placeholder="blur" className="rounded-md object-cover flex-1 min-w-0 h-[140px] hover:scale-105 transition-transform duration-300" />
                <Image src={basketball2} alt="Basketball" width={200} height={140} loading="lazy" placeholder="blur" className="rounded-md object-cover object-top flex-1 min-w-0 h-[140px] hover:scale-105 transition-transform duration-300" />
              </div>
            </div>
            <div className="bg-card rounded-lg p-5 flex flex-col gap-3 border border-border/40 hover:border-primary/30 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-start gap-4">
                <FootballIcon className="w-6 h-6 text-primary shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold text-foreground mb-1">American Football</h4>
                  <p className="text-sm text-muted-foreground">Wide Receiver &amp; Cornerback for Sabancı Seahawks. Served as defensive coach for the women&apos;s flag football team.</p>
                </div>
              </div>
              <div className="flex gap-3 mt-1">
                <Image src={football1} alt="American Football" width={200} height={140} loading="lazy" placeholder="blur" className="rounded-md object-cover flex-1 min-w-0 h-[140px] hover:scale-105 transition-transform duration-300" />
                <Image src={football2} alt="American Football" width={200} height={140} loading="lazy" placeholder="blur" className="rounded-md object-cover flex-1 min-w-0 h-[140px] hover:scale-105 transition-transform duration-300" />
              </div>
              <a
                href="https://www.youtube.com/watch?v=VQxN4uxEV3k"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2.5 bg-primary/90 hover:bg-primary text-primary-foreground font-medium text-sm px-5 py-2.5 rounded-lg btn-interaction transition-all duration-300 w-fit"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 shrink-0"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.4-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.5 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>
                Watch My Football Highlights
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 shrink-0 ml-1"><path d="M7 17L17 7M17 7H7M17 7V17"/></svg>
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
