'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { educationData, experienceData } from '@/data/experience';

// Oldest first, like the buildings in /art/career-day.webp and career-night.webp.
const stops = [...educationData].reverse().concat([...experienceData].reverse());
const last = stops.length - 1;

/** King walks from school to today while the page scrolls through this stretch. */
export function CareerPath() {
  const path = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [at, setAt] = useState(0);

  useEffect(() => {
    // The drawings are only fetched when the visitor gets close.
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        watch.disconnect();
      },
      { rootMargin: '900px' },
    );
    watch.observe(path.current!);

    let frame = 0;
    let rest = 0;
    let place = 0;
    let gone = 0;
    const walk = () => {
      frame = 0;
      const box = path.current!.getBoundingClientRect();
      const room = box.height - scene.current!.offsetHeight;
      // Without the long way, for people who prefer less motion, only the buttons move King.
      if (room < 10) return;
      const top = parseFloat(getComputedStyle(scene.current!).top);
      const next = Math.min(1, Math.max(0, (top - box.top) / room)) * last;
      if (next === place) return;
      // Fifty of the ten drawn steps take him to the next stop, in either direction.
      gone += Math.abs(next - place) * 50;
      const { style } = path.current!;
      style.setProperty('--walk', next.toFixed(4));
      style.setProperty('--way', next < place ? '-1' : '1');
      style.setProperty('--pose', String(1 + (Math.floor(gone) % 10)));
      place = next;
      setAt(Math.round(next));
      clearTimeout(rest);
      rest = window.setTimeout(() => style.setProperty('--pose', '0'), 160);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(walk);
    };
    walk();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(rest);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  }, []);

  function go(stop: number) {
    const box = path.current!.getBoundingClientRect();
    const room = box.height - scene.current!.offsetHeight;
    if (room < 10) {
      path.current!.style.setProperty('--walk', String(stop));
      setAt(stop);
    } else {
      const top = parseFloat(getComputedStyle(scene.current!).top);
      scrollTo({ top: scrollY + box.top - top + (room * stop) / last, behavior: 'smooth' });
    }
  }

  const { title, year, description } = stops[at];
  return (
    <div className="career" id="career" ref={path} data-near={near}>
      <div className="career-scene" ref={scene}>
        <div className="career-far" aria-hidden="true" />
        <div className="career-road" aria-hidden="true">
          {stops.map((stop, index) => (
            <div key={stop.title} className="career-stop" style={{ '--stop': index } as CSSProperties}>
              <span>{stop.year.slice(0, 4)}</span>
            </div>
          ))}
          <div className="career-grass" />
        </div>
        <div className="career-king" aria-hidden="true" />
        <div className="wrap career-words">
          <h3>From İzmir to ATEZ</h3>
          <p className="career-hint">Scroll, and King walks you there.</p>
          <div className="career-note">
            <h4>{title}</h4>
            <span>{year}</span>
            <p>{description}</p>
          </div>
          <ol className="career-stops">
            {stops.map((stop, index) => (
              <li key={stop.title}>
                <button
                  type="button"
                  aria-current={index === at ? 'step' : undefined}
                  aria-label={`${stop.year}, ${stop.title}`}
                  onClick={() => go(index)}
                >
                  {stop.year.slice(0, 4)}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
