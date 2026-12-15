'use client';

import { useRef, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// An original four-bar loop. Schedule on the audio clock so animation frames
// and busy tabs don't change the tempo. Never play until explicitly requested.
function playLoop(context: AudioContext) {
  const chords = [
    [50, 57, 61, 66],
    [47, 54, 57, 62],
    [43, 50, 57, 59],
    [45, 52, 55, 61],
  ];
  const melody = [
    74, 0, 78, 81, 0, 78, 76, 0, 73, 0, 74, 0, 69, 0, 0, 0, 71, 0, 74, 78, 0, 76, 74, 0, 69, 0, 73, 0, 76,
    0, 0, 0,
  ];
  const beat = 0.34;

  function note(midi: number, time: number, level: number, length: number) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = midi > 68 ? 'triangle' : 'sine';
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(level, time + 0.03);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + length);
    oscillator.connect(envelope).connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + length);
  }

  let step = 0;
  let next = context.currentTime + 0.04;
  const schedule = () => {
    next = Math.max(next, context.currentTime);
    while (next < context.currentTime + 0.5) {
      if (step % 8 === 0) {
        chords[step / 8].forEach((pitch, i) => note(pitch, next + i * 0.08, 0.038, 3));
      }
      if (melody[step]) note(melody[step], next, 0.045, 1.1);
      step = (step + 1) % melody.length;
      next += beat;
    }
  };
  schedule();
  const timer = window.setInterval(schedule, 180);
  return () => {
    window.clearInterval(timer);
    void context.close();
  };
}

export function Soundtrack() {
  const stop = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    function silence() {
      stop.current?.();
      stop.current = null;
      setPlaying(false);
    }
    const handleVisibility = () => {
      if (document.hidden) silence();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      stop.current?.();
    };
  }, []);

  function toggle() {
    if (stop.current) {
      stop.current();
      stop.current = null;
      setPlaying(false);
    } else {
      try {
        stop.current = playLoop(new AudioContext());
        setPlaying(true);
      } catch {
        setFailed(true);
      }
    }
  }

  if (failed)
    return (
      <span className="soundtrack" role="status">
        Audio unavailable
      </span>
    );
  return (
    <button className="soundtrack" onClick={toggle} aria-pressed={playing} title="Background music">
      {playing ? <Volume2 size={17} /> : <VolumeX size={17} />}
      Sound {playing ? 'on' : 'off'}
    </button>
  );
}
