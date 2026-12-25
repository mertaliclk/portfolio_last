import { preload } from 'react-dom';
import { ArrowDown, ChevronRight, FileText } from 'lucide-react';
import { LivingScene } from '@/components/living-scene';
import { RoleTicker } from '@/components/role-ticker';

export function HeroSection() {
  // The stylesheet would only ask for the drawing once everything else is known.
  preload('/art/day.webp', { as: 'image', fetchPriority: 'high' });
  return (
    <section id="home" className="hero" aria-label="Introduction">
      <LivingScene />
      <div className="wrap intro">
        <p className="greeting">
          <span aria-hidden="true">👋</span> Hey, I’m
        </p>
        <h1>
          Mert Ali Çelik<span aria-hidden="true">.</span>
        </h1>
        <p className="role">
          <ChevronRight aria-hidden="true" strokeWidth={3.4} />
          <RoleTicker />
          <span className="cursor" aria-hidden="true" />
        </p>
        <p className="bio">
          I build AI tools for global trade and turn my ideas into web apps, models, and games.
        </p>
        <div className="hero-actions">
          <a className="action primary-action" href="#projects">
            View projects <ArrowDown size={19} />
          </a>
          <a className="action" href="/resume.pdf" target="_blank" rel="noopener noreferrer">
            <FileText size={18} /> Résumé
          </a>
        </div>
      </div>
    </section>
  );
}
