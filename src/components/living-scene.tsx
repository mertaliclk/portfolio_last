'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { CityCard } from '@/components/city-card';
import { findPlace, placeKey, places } from '@/data/places';
import { canRender3d } from '@/lib/can-render-3d';
import type { LivingPicture } from '@/lib/living-picture';
import { useRemembered } from '@/lib/remember';
import { calm } from '@/lib/sky';
import { useWeather } from '@/lib/weather';

/** Brings the hero drawing to life. The still drawing underneath stays until the canvas is ready. */
export function LivingScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const picture = useRef<LivingPicture | null>(null);
  const shown = useRef<string>(places[0].id);
  const [ready, setReady] = useState(false);
  const { resolvedTheme } = useTheme();
  const night = resolvedTheme === 'dark' ? 1 : 0;
  const chosen = findPlace(useRemembered(placeKey));
  // Without the live drawing only the first place can be shown.
  const place = ready ? chosen : places[0];
  const sky = useWeather(place)?.sky ?? calm;
  // On phones the sky goes on above the drawing, so it needs the same grey.
  const gloom = ready ? Math.max(sky.cloud * 0.5, sky.rain * 0.8, sky.snow * 0.6, sky.fog * 0.7) : 0;

  useEffect(() => {
    let left = false;
    const isNight = () => (document.documentElement.classList.contains('dark') ? 1 : 0);
    async function start() {
      if (!(await canRender3d()) || left) return;
      const [{ playPicture }, { heroPaint }] = await Promise.all([
        import('@/lib/living-picture'),
        import('@/lib/hero-paint'),
      ]);
      const created = await playPicture(canvas.current!, {
        size: [1859, 846],
        images: {
          dayArt: '/art/day.webp',
          nightArt: '/art/night.webp',
          partsDay: '/art/parts-day.webp',
          partsNight: '/art/parts-night.webp',
          map: '/art/hero-map.webp',
          puffs: '/art/clouds.webp',
          shoreDay: null,
          shoreNight: null,
          pastDay: null,
          pastNight: null,
        },
        paint: heroPaint,
        still: matchMedia('(prefers-reduced-motion: reduce)').matches,
        mood: { night: isNight() },
      });
      if (left) return created.dispose();
      picture.current = created;
      created.set({ night: isNight() });
      setReady(true);
    }
    // The drawing is still there, so a failed download needs no message.
    start().catch((error) => console.warn('Living drawing unavailable', error));
    return () => {
      left = true;
      picture.current?.dispose();
      picture.current = null;
    };
  }, []);

  useEffect(() => picture.current?.set({ night }), [night]);
  useEffect(() => picture.current?.set(sky), [sky, ready]);
  useEffect(() => {
    if (!ready || shown.current === place.id) return;
    shown.current = place.id;
    const [shoreDay, shoreNight] = place.shore;
    picture.current?.swap({ shoreDay, shoreNight }).catch((error) => console.warn('No view of ' + place.name, error));
  }, [place, ready]);

  const call = () => picture.current?.set({ lively: 1 });
  const rest = () => picture.current?.set({ lively: 0 });
  return (
    <>
      <div className="haze" style={{ opacity: gloom }} aria-hidden="true" />
      <div className="scene">
        <canvas className="living-art" ref={canvas} data-ready={ready} aria-hidden="true" />
        <a
          className="king-link"
          href="#kings-run"
          aria-label="Play King’s Run"
          onPointerEnter={call}
          onFocus={call}
          onPointerLeave={rest}
          onBlur={rest}
        >
          <span>Play with King</span>
        </a>
        <div className="weather" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
      <CityCard place={place} canTravel={ready} />
    </>
  );
}
