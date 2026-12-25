/** How strongly each kind of weather shows in the drawing, from 0 to 1. */
export type Sky = { rain: number; snow: number; cloud: number; fog: number; storm: number; wind: number };
export type SkyIcon = 'clear' | 'some' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm';
export type Weather = { degrees?: number; daylight: boolean; label: string; icon: SkyIcon; sky: Sky };

export const calm: Sky = { rain: 0, snow: 0, cloud: 0, fog: 0, storm: 0, wind: 0.25 };

// Codes of the World Meteorological Organization, as Open-Meteo reports them.
const kinds: [codes: number[], label: string, icon: SkyIcon, sky: Partial<Sky>][] = [
  [[0], 'Clear', 'clear', {}],
  [[1], 'Mostly clear', 'clear', {}],
  [[2], 'Some clouds', 'some', {}],
  [[3], 'Cloudy', 'cloud', {}],
  [[45, 48], 'Fog', 'fog', { fog: 1 }],
  [[51, 53, 55, 56, 57], 'Drizzle', 'rain', { rain: 0.35 }],
  [[61, 80], 'Light rain', 'rain', { rain: 0.55 }],
  [[63, 66, 81], 'Rain', 'rain', { rain: 0.8 }],
  [[65, 67, 82], 'Heavy rain', 'rain', { rain: 1 }],
  [[71, 77, 85], 'Light snow', 'snow', { snow: 0.5 }],
  [[73], 'Snow', 'snow', { snow: 0.8 }],
  [[75, 86], 'Heavy snow', 'snow', { snow: 1 }],
  [[95, 96, 99], 'Thunderstorm', 'storm', { rain: 1, storm: 1 }],
];

/** Turns one report into words and into strengths for the drawing. Cloud cover is in percent, wind in km/h. */
export function readWeather(code: number, cover: number, wind: number, daylight = true, degrees?: number): Weather {
  const [, label, icon, sky] = kinds.find(([codes]) => codes.includes(code)) ?? kinds[0];
  const wet = sky.rain || sky.snow || sky.fog;
  return {
    degrees,
    daylight,
    label,
    icon,
    sky: {
      ...calm,
      // In tenths, so that no cloud stops halfway through its arrival.
      cloud: Math.max(Math.round(cover / 10) / 10, wet ? 0.9 : 0),
      wind: Math.min(1, wind / 45),
      ...sky,
    },
  };
}

/** Weather that visitors can call for from the command menu. */
export const pretend: Record<string, Weather> = {
  rain: readWeather(63, 100, 22),
  snow: readWeather(75, 100, 10),
  fog: readWeather(45, 100, 3),
  storm: readWeather(95, 100, 45),
};
