'use client';

import { Volume2, VolumeX } from 'lucide-react';
import { useRemembered } from '@/lib/remember';
import { setSounds, soundsKey } from '@/lib/sounds';

export function SoundToggle() {
  const on = useRemembered(soundsKey) === 'on';
  return (
    <button
      className="icon-link sound-toggle"
      type="button"
      data-sounds
      aria-label="Sounds"
      aria-pressed={on}
      title={on ? 'Turn sounds off' : 'Turn sounds on'}
      onClick={() => setSounds(!on)}
    >
      {on ? <Volume2 size={21} /> : <VolumeX size={21} />}
    </button>
  );
}
