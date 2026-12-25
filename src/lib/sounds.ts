import { recall, remember } from '@/lib/remember';

export const soundsKey = 'mac.sounds';

type Note = { from: number; to?: number; at?: number; for: number; shape?: OscillatorType; loud?: number };

// Frequencies in hertz, times in seconds.
const tunes = {
  tick: [{ from: 1250, to: 820, for: 0.03, loud: 0.35 }],
  hello: [
    { from: 523, for: 0.07 },
    { from: 784, at: 0.07, for: 0.12 },
  ],
  jump: [{ from: 260, to: 720, for: 0.15 }],
  bone: [
    { from: 988, for: 0.07 },
    { from: 1319, at: 0.07, for: 0.2 },
  ],
  crash: [
    { from: 230, to: 46, for: 0.32, shape: 'sawtooth' },
    { from: 118, to: 38, at: 0.04, for: 0.4 },
  ],
  alarm: [
    { from: 880, for: 0.12, loud: 2 },
    { from: 660, at: 0.15, for: 0.12, loud: 2 },
    { from: 880, at: 0.3, for: 0.12, loud: 2 },
    { from: 660, at: 0.45, for: 0.12, loud: 2 },
  ],
} satisfies Record<string, Note[]>;

let speaker: AudioContext | undefined;

/** Plays a few notes the way an old game console would. */
export function sing(name: keyof typeof tunes) {
  speaker ??= new AudioContext();
  // Browsers start it asleep until the visitor presses something.
  void speaker.resume();
  for (const note of tunes[name] as Note[]) {
    const start = speaker.currentTime + (note.at ?? 0);
    const end = start + note.for;
    const voice = new OscillatorNode(speaker, { type: note.shape ?? 'square', frequency: note.from });
    const volume = new GainNode(speaker, { gain: 0.045 * (note.loud ?? 1) });
    if (note.to) voice.frequency.exponentialRampToValueAtTime(note.to, end);
    volume.gain.setValueAtTime(volume.gain.value, start);
    volume.gain.exponentialRampToValueAtTime(0.0001, end);
    voice.connect(volume).connect(speaker.destination);
    voice.start(start);
    voice.stop(end);
  }
}

/** The same, but only for visitors who turned sounds on. */
export function play(name: keyof typeof tunes) {
  if (recall(soundsKey) === 'on') sing(name);
}

export function setSounds(on: boolean) {
  remember(soundsKey, on ? 'on' : 'off');
  play('hello');
}

if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    ({ target }) => {
      const pressed = target instanceof Element && target.closest('a, button, summary, [role="option"]');
      if (pressed && !pressed.matches('.game-field, [data-sounds]')) play('tick');
    },
    true,
  );
}
