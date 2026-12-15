'use client';

import { useEffect, useState } from 'react';

const roles = [
  'AI/ML Developer',
  'Computer Scientist',
  'Full Stack Developer',
  'ML Engineer',
  'Cybersecurity Enthusiast',
];
const hold = 2500;
const typeDelay = 70;
const eraseDelay = 35;

// Types each role in turn, keeping the hero's own cursor. The server renders
// the first role, so the line has text before any script runs.
export function RoleTicker() {
  const [text, setText] = useState(roles[0]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0;
    let shown = roles[0].length;
    let erasing = true;
    let timer: ReturnType<typeof setTimeout>;

    const step = () => {
      const role = roles[index];
      if (erasing) {
        shown--;
        if (shown === 0) {
          erasing = false;
          index = (index + 1) % roles.length;
        }
        setText(role.slice(0, shown));
        timer = setTimeout(step, shown === 0 ? typeDelay * 3 : eraseDelay);
      } else {
        shown++;
        setText(role.slice(0, shown));
        if (shown === role.length) erasing = true;
        timer = setTimeout(step, erasing ? hold : typeDelay);
      }
    };

    function syncMotion() {
      clearTimeout(timer);
      if (motion.matches) {
        index = 0;
        shown = roles[0].length;
        erasing = true;
        setText(roles[0]);
      } else if (!document.hidden) {
        timer = setTimeout(step, shown === roles[index].length ? hold : typeDelay);
      }
    }

    syncMotion();
    motion.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncMotion);
    return () => {
      clearTimeout(timer);
      motion.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncMotion);
    };
  }, []);

  return (
    <>
      <span className="sr-only">{roles.join(', ')}</span>
      <span aria-hidden="true">{text}</span>
    </>
  );
}
