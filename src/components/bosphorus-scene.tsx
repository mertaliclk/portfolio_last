'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { canRender3d } from '@/lib/can-render-3d';
import type { LivingPicture } from '@/lib/living-picture';

/** Brings the hero drawing to life. The still drawing underneath stays until the canvas is ready. */
export function BosphorusScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const picture = useRef<LivingPicture | null>(null);
  const [ready, setReady] = useState(false);
  const { resolvedTheme } = useTheme();
  const night = resolvedTheme === 'dark' ? 1 : 0;

  useEffect(() => {
    if (!canRender3d()) return;
    let left = false;
    const isNight = () => (document.documentElement.classList.contains('dark') ? 1 : 0);
    Promise.all([import('@/lib/living-picture'), import('@/lib/hero-paint')])
      .then(([{ playPicture }, { heroPaint }]) =>
        playPicture(canvas.current!, {
          size: [1859, 846],
          images: {
            dayArt: '/art/day.webp',
            nightArt: '/art/night.webp',
            partsDay: '/art/parts-day.webp',
            partsNight: '/art/parts-night.webp',
            map: '/art/hero-map.webp',
          },
          paint: heroPaint,
          still: matchMedia('(prefers-reduced-motion: reduce)').matches,
          mood: { night: isNight() },
        }),
      )
      .then((created) => {
        if (left) return created.dispose();
        picture.current = created;
        created.set({ night: isNight() });
        setReady(true);
      })
      // The drawing is still there, so a failed download needs no message.
      .catch((error) => console.warn('Living drawing unavailable', error));
    return () => {
      left = true;
      picture.current?.dispose();
      picture.current = null;
    };
  }, []);

  useEffect(() => picture.current?.set({ night }), [night]);

  const call = (lively: number) => () => picture.current?.set({ lively });
  return (
    <>
      <canvas className="living-art" ref={canvas} data-ready={ready} aria-hidden="true" />
      <a
        className="king-link"
        href="#demos"
        aria-label="Play King’s Run"
        onPointerEnter={call(1)}
        onFocus={call(1)}
        onPointerLeave={call(0)}
        onBlur={call(0)}
      >
        <span>Play with King</span>
      </a>
    </>
  );
}
