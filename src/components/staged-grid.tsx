'use client';

import { useEffect, useRef, useState } from 'react';
import { canRender3d } from '@/lib/can-render-3d';
import type { LivingPicture } from '@/lib/living-picture';

/** Plays the drawing behind every canvas[data-stage] inside. The still drawings stay until then. */
export function StagedGrid({ children }: { children: React.ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let left = false;
    let pictures: LivingPicture[] = [];
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const canvases = [...grid.current!.querySelectorAll<HTMLCanvasElement>('canvas[data-stage]')];
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        Promise.all([import('@/lib/living-picture'), import('@/lib/card-paint')])
          .then(([{ playPicture }, { cardPaint }]) =>
            Promise.all(
              canvases.map((canvas) =>
                playPicture(canvas, {
                  size: [1024, 512],
                  images: { drawing: `/covers/${canvas.dataset.stage}.webp`, parts: '/art/card-parts.webp' },
                  paint: cardPaint[canvas.dataset.stage!],
                  follow: canvas.closest('a')!,
                  rush: 0.7,
                  still,
                }),
              ),
            ),
          )
          .then((created) => {
            if (left) return created.forEach((picture) => picture.dispose());
            pictures = created;
            setReady(true);
          })
          .catch((error) => console.warn('Living cards unavailable', error));
      },
      { rootMargin: '500px' },
    );
    canRender3d().then((can) => can && !left && near.observe(grid.current!));
    return () => {
      left = true;
      near.disconnect();
      pictures.forEach((picture) => picture.dispose());
    };
  }, []);

  return (
    <div className="selected-grid" ref={grid} data-ready={ready}>
      {children}
    </div>
  );
}
