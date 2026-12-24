'use client';

import { useEffect, useRef, useState } from 'react';
import { canRender3d } from '@/lib/can-render-3d';
import type { StagedProject } from '@/lib/project-stages';

/** Plays a small 3D scene on every canvas[data-stage] inside. The illustrations stay until then. */
export function StagedGrid({ children }: { children: React.ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canRender3d()) return;
    let left = false;
    let stages: { dispose: () => void } | undefined;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const cards = [...grid.current!.querySelectorAll<HTMLCanvasElement>('canvas[data-stage]')].map((canvas) => ({
          slug: canvas.dataset.stage as StagedProject,
          canvas,
        }));
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        import('@/lib/project-stages')
          .then(({ createProjectStages }) => createProjectStages(cards, still))
          .then((created) => {
            if (left) return created.dispose();
            stages = created;
            setReady(true);
          })
          .catch((error) => console.warn('3D cards unavailable', error));
      },
      { rootMargin: '500px' },
    );
    near.observe(grid.current!);
    return () => {
      left = true;
      near.disconnect();
      stages?.dispose();
    };
  }, []);

  return (
    <div className="selected-grid" ref={grid} data-ready={ready}>
      {children}
    </div>
  );
}
