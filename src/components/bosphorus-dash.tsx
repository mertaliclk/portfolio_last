'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

type Phase = 'ready' | 'playing' | 'paused' | 'over';
const highScoreKey = 'mac.dash.best';
const initialRun = () => ({ height: 0, velocity: 0, crate: 450, distance: 0, score: 0 });

export function BosphorusDash() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [best, setBest] = useState(0);
  const [score, setScore] = useState(0);
  const run = useRef(initialRun());
  const cat = useRef<SVGGElement>(null);
  const crate = useRef<SVGGElement>(null);
  const dock = useRef<SVGGElement>(null);
  const field = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const value = Number(localStorage.getItem(highScoreKey));
      if (Number.isSafeInteger(value) && value > 0) setBest(value);
    } catch {
      /* Storage is optional. */
    }
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    let frame: number;
    let previous = performance.now();
    const tick = (now: number) => {
      // Limit the step after a stalled frame so a crate cannot skip the cat.
      const dt = Math.min(0.04, Math.max(0, (now - previous) / 1000));
      previous = now;
      const state = run.current;
      const speed = Math.min(335, 165 + state.score * 10);
      state.distance += speed * dt;
      state.crate -= speed * dt;
      state.velocity -= 840 * dt;
      state.height = Math.max(0, state.height + state.velocity * dt);

      if (state.crate < -20) {
        state.crate = 420 + Math.random() * 80;
        state.score++;
        setScore(state.score);
      }

      const bob = state.height || (Math.floor(state.distance / 12) % 2) * 2;
      cat.current?.setAttribute('transform', 'translate(62 ' + (130 - Math.round(bob)) + ')');
      crate.current?.setAttribute('transform', 'translate(' + Math.round(state.crate) + ' 112)');
      dock.current?.setAttribute('transform', 'translate(-' + Math.floor(state.distance % 24) + ' 0)');

      if (state.crate < 85 && state.crate > 53 && state.height < 16) {
        setPhase('over');
        if (state.score > best) {
          setBest(state.score);
          try {
            localStorage.setItem(highScoreKey, String(state.score));
          } catch {
            /* Session only. */
          }
        }
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    const pause = () => setPhase('paused');
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', pause);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [phase, best]);

  function play() {
    field.current?.focus({ preventScroll: true });
    if (phase !== 'playing') {
      if (phase !== 'paused') {
        run.current = initialRun();
        setScore(0);
      }
      setPhase('playing');
    } else if (run.current.height === 0) {
      run.current.velocity = 310;
    }
  }

  const action = { ready: 'Start game', playing: 'Jump', paused: 'Resume', over: 'Try again' }[phase];

  return (
    <div className="dash">
      <button
        className="game-field"
        ref={field}
        onClick={play}
        aria-label={phase === 'playing' ? 'Jump' : undefined}
        onBlur={() => {
          if (phase === 'playing') setPhase('paused');
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && phase === 'playing') setPhase('paused');
          if (event.code === 'Space' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!event.repeat) play();
          }
        }}
      >
        <svg viewBox="0 0 400 155" aria-hidden="true" shapeRendering="crispEdges">
          <defs>
            <linearGradient id="sunset" x2="0" y2="1">
              <stop stopColor="#9384eb" />
              <stop offset=".6" stopColor="#ffb1ae" />
              <stop offset="1" stopColor="#ffe399" />
            </linearGradient>
            <pattern id="planks" width="24" height="25" patternUnits="userSpaceOnUse" y="130">
              <path fill="#452650" d="M0 0h24v25H0z" />
              <path fill="#ffc179" d="M0 1h23v4H0z" />
              <path fill="#cf715a" d="M0 4h23v3H0zM3 9h6v16H3z" />
              <path fill="#7c4053" d="M6 9h4v16H6z" />
            </pattern>
            <pattern id="blocks" width="72" height="48" patternUnits="userSpaceOnUse" y="60">
              <path fill="#84578a" d="M0 48V30h8v-8h9v5h6V15h9v16h4V20h8v6h9V12h7v10h8v8h4v18z" />
              <path
                fill="#ffd08c"
                d="M12 25h2v2h-2zm13-7h3v2h-3zm0 6h3v2h-3zm15 0h1v2h-1zm15-8h2v4h-2zm0 8h2v4h-2z"
              />
            </pattern>
          </defs>
          <path fill="url(#sunset)" d="M0 0h400v155H0z" />
          <circle cx="310" cy="69" r="29" fill="#ffefa5" />
          <path
            fill="#ffdfbc"
            d="M0 44h23v-6h14v-4h19v5h11v4h22v3H0zM295 36h22v-3h24v-4h11v3h21v3h27v3H295zM98 52h28v2H98z"
          />
          <path fill="url(#blocks)" d="M0 60h400v48H0z" />
          <path fill="#543774" d="M33 98V61h-2v-5h4V46h-3l11-22 11 22h-3v10h4v5h-2v37z" />
          <path fill="#ffbc84" d="M37 48h2v6h-2zm5 0h2v6h-2zm5 0h2v6h-2z" />
          <path
            d="M212 86q25-5 42-42 55 68 108 0 20 32 38 32M214 88h186M254 41v59m108-59v59"
            fill="none"
            stroke="#51336c"
            strokeWidth="2"
          />
          <path fill="#6352aa" d="M0 99h400v31H0z" />
          <path
            fill="#f8a79e"
            d="M265 101h80v2h-80zm20 5h55v2h-55zm15 5h28v2h-28zm-35 6h48v2h-48zm-46-11h27v2h-27zm-145 4h74v2H74zm47 7h56v2h-56z"
          />
          <g ref={dock}>
            <path fill="url(#planks)" d="M0 130h424v25H0z" />
          </g>
          <g ref={crate} transform="translate(332 112)">
            <path fill="#dd7d44" stroke="#372446" strokeWidth="2" d="M1 1h16v16H1z" />
            <path stroke="#ffcd7b" strokeWidth="2" d="m3 3 12 12m0-12L3 15" />
          </g>
          <g ref={cat} transform="translate(62 130)">
            <path
              fill="#ff942c"
              stroke="#312044"
              strokeWidth="2"
              d="M5-3V-8H1v-7h3v4h9v-8l4 4h5l3-4v13h-4v5h-4v-3H9v3H5z"
            />
            <path fill="#fffbdb" d="M15-8h8v2h-8zm-6 1h8v2H9z" />
            <path fill="#312044" d="M16-12h2v3h-2zm6 0h2v3h-2zM9-10h2v2H9z" />
          </g>
        </svg>
        {phase !== 'playing' && (
          <span className="game-overlay">
            <strong>
              {phase === 'over' ? 'Game over' : phase === 'paused' ? 'Paused' : 'Bosphorus Dash'}
            </strong>
            <span>
              <Play size={14} fill="currentColor" />
              {action}
            </span>
          </span>
        )}
      </button>
      <div className="game-caption">
        <p>Tap or press Space to jump over crates.</p>
        <div role="status">
          Score {score} · Best {best}
        </div>
      </div>
      {phase === 'playing' && (
        <button
          className="pause-button"
          aria-label="Pause game"
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => setPhase('paused')}
        >
          <Pause size={18} />
        </button>
      )}
    </div>
  );
}
