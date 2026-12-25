// node scripts/check-eyes.mjs (Node 22.18 or newer): the drowsiness test tells a blink from falling asleep.
import assert from 'node:assert/strict';
import { createWatch, eyePoints, openness } from '../src/lib/eyes.ts';

const face = [];
for (const [in1, up1, up2, in2, low2, low1] of eyePoints) {
  Object.assign(face, { [in1]: { x: 0, y: 0 }, [in2]: { x: 0.2, y: 0 } });
  Object.assign(face, { [up1]: { x: 0.05, y: -0.04 }, [low1]: { x: 0.05, y: 0.04 } });
  Object.assign(face, { [up2]: { x: 0.15, y: -0.04 }, [low2]: { x: 0.15, y: 0.04 } });
}
assert.ok(Math.abs(openness(face, 1) - 0.4) < 1e-9);
assert.ok(Math.abs(openness(face, 2) - 0.2) < 1e-9);

const watch = createWatch();
let now = 0;
const look = (opening, ms) => {
  let last;
  for (const end = now + ms; now < end; now += 50) last = watch(now, opening);
  return last;
};
assert.equal(look(0.3, 1000).phase, 'learning');
assert.equal(look(0.05, 150).phase, 'learning');
assert.equal(look(0.3, 1500).phase, 'awake');
assert.equal(look(0.08, 200).phase, 'closed');
assert.deepEqual(look(0.3, 100), { phase: 'awake', level: 1, blinks: 1 });
assert.equal(look(0.25, 3000).phase, 'awake', 'looking down is not sleeping');
assert.equal(look(0.08, 1100).phase, 'closed');
assert.equal(look(0.08, 400).phase, 'asleep');
assert.equal(look(null, 100).phase, 'lost');
assert.deepEqual(look(0.3, 100), { phase: 'awake', level: 1, blinks: 1 }, 'a long sleep is no blink');
console.log('The drowsiness test tells blinks from sleep.');
