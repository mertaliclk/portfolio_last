// node scripts/check-jump.mjs (Node 22.18 or newer): every bone in King's Run must be reachable
// between two crates, at every speed the game can reach.
import assert from 'node:assert/strict';
import { advanceJump, boneGap, catchesBone, hitsCrate, runSpeed, takeoff } from '../src/lib/jump.ts';

/** Runs past a crate, a bone and the closest possible next crate, jumping at the given distances. */
function survives(speed, jumps) {
  const king = { height: 0, velocity: 0 };
  let [crate, next, bone, caught] = [300, 740, 300 + boneGap, false];
  for (const dt = 1 / 60; next > 40; ) {
    [crate, next, bone] = [crate, next, bone].map((x) => x - speed * dt);
    if (!king.height && jumps.length && 300 - crate >= jumps[0]) {
      jumps = jumps.slice(1);
      king.velocity = takeoff;
    }
    advanceJump(king, dt);
    if (hitsCrate(crate, king.height) || hitsCrate(next, king.height)) return false;
    caught ||= catchesBone(bone, king.height);
  }
  return caught;
}

const steps = (from, to) => Array.from({ length: (to - from) / 10 }, (_, i) => from + i * 10);
for (let score = 0; score <= 17; score++) {
  const speed = runSpeed(score);
  const routes = steps(100, 240).flatMap((a) =>
    steps(280, 460).flatMap((b) => steps(540, 680).filter((c) => survives(speed, [a, b, c]))),
  );
  assert(routes.length > 10, `Speed ${speed}: only ${routes.length} ways to catch the bone`);
}
assert(!survives(165, []), 'Standing still must end the run');
assert(!catchesBone(78, 0), 'A bone needs a jump');
console.log('Jump check passed');
