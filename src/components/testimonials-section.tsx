'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { testimonials } from '@/data/testimonials';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { GradientMesh } from '@/components/gradient-mesh';
import { Quote } from 'lucide-react';

export function TestimonialsSection() {
  const { ref: sectionRef, isVisible } = useScrollAnimation();

  return (
    <section ref={sectionRef} className="w-full py-12 md:py-24 lg:py-32 bg-background/80 backdrop-blur-sm relative overflow-hidden">
      <GradientMesh variant="alt" />
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className={`text-center mb-16 transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl heading-gradient">
            What People Say
          </h2>
          <p className="max-w-[600px] mx-auto text-muted-foreground md:text-xl mt-4">
            Kind words from colleagues and collaborators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              className={`transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              <Card className="h-full card-hover border-border/40">
                <CardContent className="pt-6 flex flex-col h-full">
                  <Quote className="h-6 w-6 text-primary/40 mb-3 shrink-0" />
                  <p className="text-muted-foreground leading-relaxed text-sm flex-1 italic">
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div className="mt-4 pt-4 border-t border-border/40">
                    <p className="font-bold text-foreground text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}, {t.company}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
