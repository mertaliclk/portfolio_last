'use client';

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { certifications } from '@/data/certifications';
import { useScrollAnimation } from '@/hooks/use-scroll-animation';
import { GradientMesh } from '@/components/gradient-mesh';
import { Award, ExternalLink } from 'lucide-react';

export function CertificationsSection() {
  const { ref: sectionRef, isVisible } = useScrollAnimation();

  return (
    <section ref={sectionRef} className="w-full py-12 md:py-24 lg:py-32 bg-secondary/80 backdrop-blur-sm relative overflow-hidden">
      <GradientMesh variant="default" />
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className={`text-center mb-12 transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl heading-gradient">
            Certifications
          </h2>
          <p className="max-w-[600px] mx-auto text-muted-foreground md:text-xl mt-4">
            Professional credentials and continuous learning.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {certifications.map((cert, i) => (
            <div
              key={cert.name}
              className={`group relative bg-card rounded-xl p-5 border border-border/40 card-hover transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <Award className="h-8 w-8 text-primary/60 mb-3 group-hover:text-primary transition-colors" />
              <h3 className="font-bold text-sm text-foreground leading-snug mb-1">{cert.name}</h3>
              <p className="text-xs text-muted-foreground mb-2">{cert.issuer}</p>
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">{cert.date}</Badge>
                {cert.url && (
                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-primary transition-colors"
                    aria-label={`View ${cert.name} credential`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
