type Point = { x: number; y: number };

// Six points around each eye in MediaPipe's face mesh: a corner, two on the upper lid,
// the other corner, two on the lower lid.
export const eyePoints = [
  [33, 160, 158, 133, 153, 144],
  [362, 385, 387, 263, 373, 380],
];

/** Eye aspect ratio: how tall the eyes are for their width. It falls towards 0 as they close. */
export function openness(face: Point[], aspect: number) {
  const far = (a: number, b: number) => Math.hypot((face[a].x - face[b].x) * aspect, face[a].y - face[b].y);
  const each = eyePoints.map(([in1, up1, up2, in2, low2, low1]) => (far(up1, low1) + far(up2, low2)) / (2 * far(in1, in2)));
  return (each[0] + each[1]) / 2;
}

/** Below this share of their usual opening, eyes count as closed. */
export const shutBelow = 0.7;
const learnFor = 2000;
const alarmAfter = 1200;

export type Phase = 'lost' | 'learning' | 'awake' | 'closed' | 'asleep';

/** Follows one person's eyes. Feed it a time in milliseconds and an opening, or null without a face. */
export function createWatch() {
  const first: number[] = [];
  let began = -1;
  let usual = 0;
  let shutAt = -1;
  let blinks = 0;
  return (now: number, opening: number | null): { phase: Phase; level: number; blinks: number } => {
    if (opening === null) {
      shutAt = -1;
      return { phase: 'lost', level: 0, blinks };
    }
    if (began < 0) began = now;
    if (now - began < learnFor) {
      first.push(opening);
      first.sort((a, b) => a - b);
      // Blinks while it learns do not count.
      usual = first[Math.floor(first.length * 0.7)];
      return { phase: 'learning', level: opening / usual, blinks };
    }
    // Whoever started with half closed eyes corrects the measure by opening them.
    if (opening > usual) usual += (opening - usual) * 0.1;
    const level = opening / usual;
    if (level < shutBelow) {
      if (shutAt < 0) shutAt = now;
      return { phase: now - shutAt > alarmAfter ? 'asleep' : 'closed', level, blinks };
    }
    if (shutAt >= 0 && now - shutAt < 500) blinks++;
    shutAt = -1;
    return { phase: 'awake', level, blinks };
  };
}
