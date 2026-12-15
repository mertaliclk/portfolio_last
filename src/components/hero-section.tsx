import { ArrowDown, FileText } from 'lucide-react';
import { Soundtrack } from '@/components/soundtrack';

export function HeroSection() {
  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div className="scene">
        <div className="weather" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <a className="cat-link" href="#demos" aria-label="Play a game? Try Bosphorus Dash">
          <span>Play a game?</span>
        </a>
      </div>
      <div className="wrap intro">
        <p className="greeting">
          <span aria-hidden="true">👋</span> Hey, I’m
        </p>
        <h1>
          Mert Ali Çelik<span aria-hidden="true">.</span>
        </h1>
        <p className="role">
          <span aria-hidden="true">&gt;</span> AI Developer
          <span className="cursor" aria-hidden="true">
            _
          </span>
        </p>
        <p className="bio">
          I build AI tools for global trade at ATEZ and turn my ideas into web apps, models, and games.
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
      <Soundtrack />
    </section>
  );
}
