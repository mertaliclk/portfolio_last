'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import type { Bosphorus } from '@/lib/bosphorus';
import { canRender3d } from '@/lib/can-render-3d';

/** Brings the hero illustration to life. The picture stays in place until the scene is ready. */
export function BosphorusScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<Bosphorus | null>(null);
  const [ready, setReady] = useState(false);
  const [spot, setSpot] = useState<React.CSSProperties>();
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === 'dark';

  useEffect(() => {
    if (!canRender3d()) return;
    let left = false;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('@/lib/bosphorus')
      .then(({ createBosphorus }) =>
        createBosphorus(canvas.current!, {
          dark: document.documentElement.classList.contains('dark'),
          still,
          onKing: ({ x, y, width, height }) => setSpot({ left: x, top: y, width, height }),
        }),
      )
      .then((scene) => {
        if (left) return scene.dispose();
        world.current = scene;
        scene.setDark(document.documentElement.classList.contains('dark'));
        setReady(true);
      })
      // The illustration is still there, so a failed download needs no message.
      .catch((error) => console.warn('3D scene unavailable', error));
    return () => {
      left = true;
      world.current?.dispose();
      world.current = null;
    };
  }, []);

  useEffect(() => world.current?.setDark(dark), [dark]);

  return (
    <>
      <div className="living-scene" data-ready={ready} aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <div className={ready ? 'king-layer' : 'king-layer scene-frame'}>
        <a
          className="king-link"
          href="#demos"
          aria-label="Play King’s Run"
          style={ready ? spot : undefined}
          onPointerEnter={() => world.current?.greet()}
          onFocus={() => world.current?.greet()}
        >
          <span>Play with King</span>
        </a>
      </div>
    </>
  );
}
