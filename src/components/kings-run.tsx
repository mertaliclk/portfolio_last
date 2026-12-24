'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { canRender3d } from '@/lib/can-render-3d';
import { advanceJump, boneGap, boneHeight, catchesBone, hitsCrate, runSpeed, takeoff } from '@/lib/jump';

type Phase = 'ready' | 'playing' | 'paused' | 'over';
const highScoreKey = 'mac.dash.best';
const initialRun = () => ({
  height: 0,
  velocity: 0,
  crate: 450,
  bone: 450 + boneGap,
  /** Counts down from 1 after a catch. */
  treat: 0,
  distance: 0,
  score: 0,
});

export function KingsRun() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [best, setBest] = useState(0);
  const [score, setScore] = useState(0);
  const run = useRef(initialRun());
  const king = useRef<SVGGElement>(null);
  const crate = useRef<SVGGElement>(null);
  const bone = useRef<SVGPathElement>(null);
  const dock = useRef<SVGGElement>(null);
  const field = useRef<HTMLButtonElement>(null);
  const dash = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [staged, setStaged] = useState(false);

  useEffect(() => {
    try {
      const value = Number(localStorage.getItem(highScoreKey));
      if (Number.isSafeInteger(value) && value > 0) setBest(value);
    } catch {
      /* Storage is optional. */
    }
  }, []);

  // The drawing below stays playable until the 3D view is ready, or if it never is.
  useEffect(() => {
    if (!canRender3d()) return;
    let left = false;
    let view: { dispose: () => void } | undefined;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        import('@/lib/kings-run-3d')
          .then(({ createKingsRun }) => createKingsRun(canvas.current!, () => run.current, still))
          .then((created) => {
            if (left) return created.dispose();
            view = created;
            setStaged(true);
          })
          .catch((error) => console.warn('3D game unavailable', error));
      },
      { rootMargin: '500px' },
    );
    near.observe(field.current!);
    return () => {
      left = true;
      near.disconnect();
      view?.dispose();
    };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    let frame: number;
    let previous = performance.now();
    const tick = (now: number) => {
      // Limit the step after a stalled frame so a crate cannot skip King.
      const dt = Math.min(0.04, Math.max(0, (now - previous) / 1000));
      previous = now;
      const state = run.current;
      const speed = runSpeed(state.score);
      state.distance += speed * dt;
      state.crate -= speed * dt;
      state.bone -= speed * dt;
      state.treat = Math.max(0, state.treat - dt * 2.5);
      advanceJump(state, dt);

      if (state.crate < -20) {
        state.crate = 420 + Math.random() * 80;
        if (state.bone < -20 && Math.random() < 0.7) state.bone = state.crate + boneGap;
        state.score++;
        setScore(state.score);
      }
      if (catchesBone(state.bone, state.height)) {
        state.bone = -100;
        state.treat = 1;
        state.score++;
        setScore(state.score);
      }

      const bob = state.height || (Math.floor(state.distance / 12) % 2) * 2;
      // Drive the stride from the same clock as the dock, so it freezes on pause.
      const stride = state.height ? 'jump' : Math.floor(state.distance / 12) % 2 ? 'reach' : 'tuck';
      king.current?.setAttribute('data-stride', stride);
      king.current?.setAttribute('transform', 'translate(62 ' + (130 - Math.round(bob)) + ')');
      crate.current?.setAttribute('transform', 'translate(' + Math.round(state.crate) + ' 112)');
      bone.current?.setAttribute('transform', 'translate(' + Math.round(state.bone) + ' ' + (130 - boneHeight) + ')');
      dock.current?.setAttribute('transform', 'translate(-' + Math.floor(state.distance % 24) + ' 0)');

      if (hitsCrate(state.crate, state.height)) {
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
    // Pause when the player presses anywhere outside the game, including a
    // touch that starts a scroll. Focus is no signal here: Safari blurs a
    // button when it is tapped, so every tap would pause instead of jump.
    const pressOutside = (event: PointerEvent) => {
      if (!dash.current?.contains(event.target as Node)) pause();
    };
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', pause);
    document.addEventListener('pointerdown', pressOutside);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', pause);
      document.removeEventListener('pointerdown', pressOutside);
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
      run.current.velocity = takeoff;
    }
  }

  const action = { ready: 'Start game', playing: 'Jump', paused: 'Resume', over: 'Try again' }[phase];

  return (
    <div className="dash" ref={dash}>
      <button
        className="game-field"
        ref={field}
        // Jump as the finger lands rather than when it lifts.
        onPointerDown={(event) => {
          if (phase !== 'playing' || !event.isPrimary || event.button !== 0) return;
          event.preventDefault();
          play();
        }}
        // Starting waits for a full tap, so a scroll that begins here does not start a run.
        // While playing, a click without a press (detail 0) comes from the keyboard.
        onClick={(event) => {
          if (phase !== 'playing' || event.detail === 0) play();
        }}
        aria-label={phase === 'playing' ? 'Jump' : undefined}
        onBlur={(event) => {
          // Only a keyboard move to another control; a tap can blur the field in Safari.
          if (phase === 'playing' && event.relatedTarget) setPhase('paused');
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
          <path
            ref={bone}
            transform="translate(670 84)"
            fill="#fff4d6"
            stroke="#39223c"
            strokeWidth="1.5"
            d="M-6-2h12v-3h4v3h2v4h-2v3H6V2H-6v3h-4V2h-2v-4h2v-3h4z"
          />
          <g ref={king} transform="translate(62 130)" stroke="#39223c" strokeWidth="1.5" fill="#f3aa43">
            <path className="tail" d="M5-11H1v-3h-3v-3h-4v4h1v3h3v2h4v1h4Z" />
            <g fill="#bf6e34" className="far-paws">
              <path d="M7-8v7h5v-2h-2v-5ZM15-8v7h5v-2h-2v-5Z" />
            </g>
            <path d="M3-5v-6h2v-2h9v-3h4v1h4v8h-2v2H7Z" />
            <path fill="#ffe69a" stroke="none" d="M8-8h9v-3h4v4h-2v1H8ZM5-12h8v1H5Z" />
            <path className="hind-paw" d="M4-9v8h5v-2H7v-4" />
            <path className="front-paw" fill="#ffd175" d="M17-8v7h5v-2h-2v-5" />
            <path stroke="#286884" strokeWidth="2" d="M15-15l7 4" />
            <path fill="#ff8280" d="M24-12h3v4h-3Z" />
            <path fill="#ffbf57" d="M15-15v-5h2v-2h7v2h2v3h4v4h-2v1h-8v-1h-3v-2Z" />
            <path fill="#cd7432" d="M18-20h-3v2h-2v6h4v-2h2v-5" />
            <g stroke="none">
              <path fill="#fff1b9" d="M23-16h6v2h-2v1h-5v-2h1Z" />
              <path fill="#39223c" d="M22-19h2v3h-2Zm6 2h3v3h-3Z" />
            </g>
          </g>
        </svg>
        <canvas ref={canvas} data-ready={staged} aria-hidden="true" />
        {phase !== 'playing' && (
          <span className="game-overlay">
            <strong>
              {phase === 'over' ? 'Game over' : phase === 'paused' ? 'Paused' : 'King’s Run'}
            </strong>
            <span>
              <Play size={14} fill="currentColor" />
              {action}
            </span>
          </span>
        )}
      </button>
      <div className="game-caption">
        <p>Tap or press Space. Each bone is +1.</p>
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
