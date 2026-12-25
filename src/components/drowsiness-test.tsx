'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff } from 'lucide-react';
import { createWatch, eyePoints, openness, shutBelow, type Phase } from '@/lib/eyes';
import { sing } from '@/lib/sounds';

const problems = {
  denied: 'The camera is blocked for this site. Allow it next to the address bar, then start again.',
  missing: 'I couldn’t find a camera. Connect one, or open this page on your phone.',
  busy: 'The camera didn’t start. Close other apps that use it, then start again.',
  broken: 'The face detector didn’t load. Check your connection, then start again.',
};
const says: Record<Phase, string> = {
  lost: 'I can’t see a face. Look at the camera, in good light.',
  learning: 'Keep your eyes open for a moment. I’m learning how they look.',
  awake: 'You’re awake. Now close your eyes for two seconds.',
  closed: 'Your eyes are closed…',
  asleep: 'Wake up!',
};
type Step = 'off' | 'camera' | 'detector' | 'on' | keyof typeof problems;

async function loadDetector() {
  const { FaceLandmarker } = await import('@mediapipe/tasks-vision');
  return FaceLandmarker.createFromOptions(
    { wasmLoaderPath: '/vision/vision_wasm_internal.js', wasmBinaryPath: '/vision/vision_wasm_internal.wasm' },
    { baseOptions: { modelAssetPath: '/vision/face_landmarker.task', delegate: 'CPU' }, runningMode: 'VIDEO', numFaces: 1 },
  );
}

/** The idea of the project, running on the visitor's own camera and device. */
export function DrowsinessTest() {
  const screen = useRef<HTMLCanvasElement>(null);
  const stop = useRef<(() => void) | undefined>(undefined);
  const [step, setStep] = useState<Step>('off');
  const [phase, setPhase] = useState<Phase>('learning');
  const [blinks, setBlinks] = useState(0);

  useEffect(() => {
    // Nobody should wonder whether the camera is still on in a tab they left.
    const leave = () => document.hidden && stop.current?.();
    document.addEventListener('visibilitychange', leave);
    return () => {
      document.removeEventListener('visibilitychange', leave);
      stop.current?.();
    };
  }, []);

  async function start() {
    // Browsers only let a page make sounds after a press, and this shows how the alarm will come through.
    sing('hello');
    setStep('camera');
    let ended = false;
    let frame = 0;
    let stream: MediaStream | undefined;
    let detector: Awaited<ReturnType<typeof loadDetector>> | undefined;
    stop.current = () => {
      ended = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      detector?.close();
      stop.current = undefined;
      setStep('off');
    };
    const fail = (problem: Step, error: unknown) => {
      console.warn('Drowsiness test', error);
      if (ended) return;
      stop.current?.();
      setStep(problem);
    };

    const video = document.createElement('video');
    video.muted = video.playsInline = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
      if (ended) return stream.getTracks().forEach((track) => track.stop());
      video.srcObject = stream;
      await video.play();
    } catch (error) {
      const name = error instanceof DOMException ? error.name : '';
      return fail(name === 'NotAllowedError' ? 'denied' : /NotFound|Overconstrained/.test(name) || !navigator.mediaDevices ? 'missing' : 'busy', error);
    }
    if (ended) return;
    setStep('detector');
    try {
      detector = await loadDetector();
      if (ended) return detector.close();
    } catch (error) {
      return fail('broken', error);
    }

    const canvas = screen.current!;
    const pen = canvas.getContext('2d')!;
    const watch = createWatch();
    const levels: number[] = [];
    let seen = 0;
    let rang = 0;
    [canvas.width, canvas.height] = [video.videoWidth, video.videoHeight];
    setPhase('learning');
    setBlinks(0);
    setStep('on');

    const look = (now: number) => {
      frame = requestAnimationFrame(look);
      // Twenty looks a second catch every blink and leave phones cool.
      if (now - seen < 48) return;
      seen = now;
      const { width, height } = canvas;
      const [face] = detector!.detectForVideo(video, now).faceLandmarks;
      const reading = watch(now, face ? openness(face, width / height) : null);
      setPhase(reading.phase);
      setBlinks(reading.blinks);
      if (reading.phase === 'asleep' && now - rang > 900) {
        rang = now;
        sing('alarm');
      }

      pen.setTransform(-1, 0, 0, 1, width, 0);
      pen.drawImage(video, 0, 0);
      const shut = reading.phase === 'closed' || reading.phase === 'asleep';
      pen.fillStyle = shut ? '#ff5a4d' : '#7ff2ea';
      const dot = Math.max(3, Math.round(width / 160));
      for (const eye of face ? eyePoints : []) {
        const xs = eye.map((point) => face[point].x * width);
        const ys = eye.map((point) => face[point].y * height);
        const middle = (Math.min(...xs) + Math.max(...xs)) / 2;
        const line = (Math.min(...ys) + Math.max(...ys)) / 2;
        const wide = (Math.max(...xs) - Math.min(...xs)) * 0.85;
        const tall = wide * 0.62;
        // Four pixel corners around the eye.
        for (const x of [-1, 1]) {
          for (const y of [-1, 1]) {
            pen.fillRect(middle + x * wide - (x > 0 ? dot * 4 : 0), line + y * tall, dot * 4, dot);
            pen.fillRect(middle + x * wide - (x > 0 ? dot : 0), line + y * tall - (y > 0 ? dot * 3 : 0), dot, dot * 4);
          }
        }
      }

      // How open the eyes were in the last seconds, with the line below which they count as closed.
      pen.setTransform(1, 0, 0, 1, 0, 0);
      levels.push(reading.level);
      const bars = Math.floor(width / (dot * 2));
      if (levels.length > bars) levels.shift();
      const full = height * 0.13;
      pen.fillStyle = '#0c1330cc';
      pen.fillRect(0, height - full * 1.35, width, full * 1.35);
      levels.forEach((level, index) => {
        const tall = Math.round((Math.min(1.25, level) * full) / dot) * dot;
        pen.fillStyle = level < shutBelow ? '#ff5a4d' : '#7ff2ea';
        pen.fillRect(index * dot * 2, height - tall, dot, tall);
      });
      pen.fillStyle = '#ffc95c';
      for (let x = 0; x < width; x += dot * 4) pen.fillRect(x, height - full * shutBelow, dot * 2, Math.ceil(dot / 2));
    };
    frame = requestAnimationFrame(look);
  }

  const waiting = step === 'camera' || step === 'detector';
  const problem = step in problems ? problems[step as keyof typeof problems] : null;
  return (
    <section id="try" className="sleep-test" aria-labelledby="try-title" data-phase={step === 'on' ? phase : undefined}>
      <div className="sleep-words">
        <h2 id="try-title">Try it with your own eyes</h2>
        <p>
          The original ran on a Flask server. This version does the same job inside your browser: it measures how open
          your eyes are and sounds an alarm when they stay closed.
        </p>
        <p>
          Your camera picture stays on this device. Nothing is recorded or sent. Starting downloads the detector once,
          about 8 MB.
        </p>
        {step === 'on' || waiting ? (
          <button type="button" className="action" onClick={() => stop.current?.()}>
            <CameraOff size={19} /> Stop the camera
          </button>
        ) : (
          <button type="button" className="action primary-action" onClick={start}>
            <Camera size={19} /> Start the test
          </button>
        )}
        {problem && (
          <p className="sleep-problem" role="alert">
            {problem}
          </p>
        )}
      </div>
      <div className="sleep-screen">
        <canvas ref={screen} width={640} height={480} hidden={step !== 'on'} aria-label="Your camera picture with marks around the eyes" role="img" />
        {step !== 'on' && <span className="sleep-face" data-busy={waiting} aria-hidden="true" />}
        <p aria-live="polite">
          {step === 'on' ? says[phase] : step === 'camera' ? 'Waiting for your camera…' : step === 'detector' ? 'Getting the detector…' : 'The camera is off.'}
        </p>
        {step === 'on' && <small>{blinks === 1 ? '1 blink' : `${blinks} blinks`}</small>}
      </div>
    </section>
  );
}
