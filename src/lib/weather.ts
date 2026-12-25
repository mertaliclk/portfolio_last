import { useSyncExternalStore } from 'react';
import { places, type Place } from '@/data/places';
import { pretend, readWeather, type Weather } from '@/lib/sky';

let live: Record<string, Weather> = {};
let wish: string | null = null;
let asked = false;
const watchers = new Set<() => void>();
const tell = () => watchers.forEach((watcher) => watcher());

type Report = {
  current: Record<'temperature_2m' | 'is_day' | 'weather_code' | 'cloud_cover' | 'wind_speed_10m', number>;
};

async function ask() {
  const list = (index: number) => places.map(({ at }) => at[index]).join();
  const reply = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${list(0)}&longitude=${list(1)}` +
      '&current=temperature_2m,is_day,weather_code,cloud_cover,wind_speed_10m',
  );
  if (!reply.ok) throw new Error('Weather answered ' + reply.status);
  const reports: Report[] = await reply.json();
  live = Object.fromEntries(
    reports.map(({ current }, index) => [
      places[index].id,
      readWeather(
        current.weather_code,
        current.cloud_cover,
        current.wind_speed_10m,
        !!current.is_day,
        current.temperature_2m,
      ),
    ]),
  );
  tell();
}

function watch(watcher: () => void) {
  watchers.add(watcher);
  if (!asked) {
    asked = true;
    // Without an answer the drawing keeps its own fair weather.
    ask().catch((error) => console.warn('No live weather', error));
  }
  return () => void watchers.delete(watcher);
}

/** Shows chosen weather everywhere, or the live weather again for null. */
export function wishFor(kind: string | null) {
  wish = kind;
  tell();
}

/** The weather over a place: null until the report arrives. */
export function useWeather(place: Place): Weather | null {
  return useSyncExternalStore(
    watch,
    () => (wish ? pretend[wish] : (live[place.id] ?? null)),
    () => null,
  );
}
