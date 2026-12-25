// node scripts/check-weather.mjs (Node 22.18 or newer): every report turns into sensible weather for the drawing.
import assert from 'node:assert/strict';
import { pretend, readWeather } from '../src/lib/sky.ts';

const codes = [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];
for (const code of codes) {
  const { label, sky } = readWeather(code, 40, 90);
  assert(code === 0 || label !== 'Clear', 'No words for code ' + code);
  for (const [name, strength] of Object.entries(sky)) assert(strength >= 0 && strength <= 1, name + ' at code ' + code);
  assert.equal(sky.rain > 0, (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95, 'Rain at code ' + code);
  assert.equal(sky.snow > 0, (code >= 71 && code <= 77) || code === 85 || code === 86, 'Snow at code ' + code);
  if (sky.rain || sky.snow || sky.fog) assert(sky.cloud > 0.8, 'It cannot rain from a clear sky, code ' + code);
}
// An unknown code still draws fair weather.
assert.equal(readWeather(1234, 0, 0).label, 'Clear');
assert(pretend.snow.sky.snow && pretend.storm.sky.storm && pretend.fog.sky.fog && pretend.rain.sky.rain);
console.log('Checked ' + codes.length + ' kinds of weather.');
