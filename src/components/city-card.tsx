'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ChevronUp } from 'lucide-react';
import { SkyIcon } from '@/components/pixel-icons';
import { placeKey, places, type Place } from '@/data/places';
import { remember } from '@/lib/remember';
import { useWeather } from '@/lib/weather';

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });

function useClock() {
  return useSyncExternalStore(
    (tell) => {
      const timer = setInterval(tell, 5000);
      return () => clearInterval(timer);
    },
    () => clock.format(),
    () => null,
  );
}

function Degrees({ place }: { place: Place }) {
  const degrees = useWeather(place)?.degrees;
  return degrees === undefined ? null : <span>{Math.round(degrees)}°C</span>;
}

/** The time and the weather at the place in the drawing, and the way to the other places. */
export function CityCard({ place, canTravel }: { place: Place; canTravel: boolean }) {
  const card = useRef<HTMLDetailsElement>(null);
  const time = useClock();
  const weather = useWeather(place);

  useEffect(() => {
    const close = (event: Event) => {
      const list = card.current;
      if (!list?.open) return;
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Escape') return;
        list.querySelector('summary')!.focus();
      } else if (list.contains(event.target as Node)) return;
      list.open = false;
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, []);

  const now = (
    <>
      <SkyIcon name={weather?.icon ?? 'clear'} daylight={weather?.daylight ?? true} />
      <b>{place.name}</b>
      <time>{time ?? '--:--'}</time>
      <Degrees place={place} />
      {weather && <span className="city-sky">{weather.label}</span>}
    </>
  );
  if (!canTravel) return <div className="city-card city-now">{now}</div>;
  return (
    <details className="city-card" ref={card}>
      <summary className="city-now">
        {now}
        <span className="sr-only">Change the view</span>
        <ChevronUp size={17} aria-hidden="true" />
      </summary>
      <div className="city-list" role="group" aria-label="View behind Mert and King">
        {places.map((other) => (
          <button
            key={other.id}
            type="button"
            aria-pressed={other.id === place.id}
            onClick={() => remember(placeKey, other.id)}
          >
            {other.name}
            <Degrees place={other} />
          </button>
        ))}
        <p>
          Weather by{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
            Open-Meteo
          </a>
        </p>
      </div>
    </details>
  );
}
