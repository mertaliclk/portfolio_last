import * as THREE from 'three';
import { loadModel, PixelStage } from '@/lib/pixel-stage';

const { lerp, smoothstep, damp } = THREE.MathUtils;
const PIXEL = 2;

type Show = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** `turn` follows the pointer from -1 to 1; `lively` is 1 while the card has attention. */
  play: (seconds: number, turn: number, lively: number) => void;
};

function set(background: string, eye: number[], look: number[], fov = 28) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  const camera = new THREE.PerspectiveCamera(fov, 2, 0.5, 80);
  camera.position.fromArray(eye);
  camera.lookAt(new THREE.Vector3().fromArray(look));
  return { scene, camera };
}

function light(scene: THREE.Scene, sun: string, power: number, air: string, soil: string, fill: number) {
  const key = new THREE.DirectionalLight(sun, power);
  key.position.set(-3, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  key.shadow.bias = -0.003;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 20 });
  scene.add(key, new THREE.HemisphereLight(air, soil, fill));
}

function box(color: string, size: number[], at: number[], glow = '#000000') {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size[0], size[1], size[2]),
    new THREE.MeshLambertMaterial({ color, emissive: glow }),
  );
  mesh.position.fromArray(at);
  mesh.receiveShadow = true;
  return mesh;
}

/** A night drive. The driver nods off, the car drifts, and the alert brings it back. */
async function drive(): Promise<Show> {
  const car = await loadModel('car', 1.45);
  const { scene, camera } = set('#0d4a63', [3.6, 2.1, 7.4], [0.3, 0.75, 0]);
  scene.fog = new THREE.Fog('#0d4a63', 11, 30);
  light(scene, '#9fe8ff', 2.2, '#6fd6e8', '#143247', 1.9);
  const road = box('#22394f', [60, 0.1, 4.6], [0, -0.05, 0]);
  const far = box('#17303f', [80, 0.1, 40], [0, -0.12, -14]);
  scene.add(road, far, car);
  const passing = new THREE.Group();
  const STEP = 3;
  for (let i = -8; i < 9; i++) {
    passing.add(box('#e9f6ee', [1.3, 0.02, 0.12], [i * STEP, 0.01, 1.15], '#6b7d80'));
    passing.add(box('#e9f6ee', [1.3, 0.02, 0.12], [i * STEP, 0.01, -1.15], '#6b7d80'));
    passing.add(box('#4d6d7f', [STEP * 0.94, 0.34, 0.1], [i * STEP, 0.3, -2.5]));
    if (i % 3 === 0) {
      passing.add(box('#31536a', [0.09, 3.4, 0.09], [i * STEP, 1.7, -2.7]));
      passing.add(box('#c8fff6', [0.7, 0.09, 0.16], [i * STEP + 0.3, 3.4, -2.6], '#8ff5ea'));
    }
  }
  scene.add(passing);
  const town = new THREE.Group();
  const BLOCK = 24;
  for (let i = 0; i < 26; i++) {
    const tall = 1.8 + ((i * 37) % 11) * 0.42;
    const x = (i % 13) * (BLOCK / 13) + (i > 12 ? BLOCK : 0) - BLOCK;
    town.add(box(i % 2 ? '#1d5a72' : '#174a62', [1.5, tall, 1.2], [x, tall / 2, -8 - (i % 3) * 1.4]));
    for (let w = 0; w < 5; w++) {
      const y = 0.6 + ((w * 0.47 + i * 0.13) % Math.max(0.6, tall - 0.8));
      town.add(box('#ffd98a', [0.16, 0.2, 0.05], [x - 0.45 + ((w * 5 + i) % 4) * 0.3, y, -7.36 - (i % 3) * 1.4], '#ffb95c'));
    }
  }
  scene.add(town);
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 4.2, 12, 1, true).rotateZ(Math.PI / 2).translate(2.1, 0, 0),
    new THREE.MeshBasicMaterial({
      color: '#ffe9a0', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    }),
  );
  beam.position.set(1.85, 0.55, 0);
  car.add(beam);
  const alert = new THREE.Group();
  alert.add(box('#ff933e', [0.17, 0.5, 0.17], [0, 0.42, 0], '#ff7a1c'), box('#ff933e', [0.17, 0.17, 0.17], [0, 0, 0], '#ff7a1c'));
  car.add(alert);
  let travelled = 0;
  let before = 0;
  return {
    scene,
    camera,
    play(seconds, turn, lively) {
      travelled += Math.max(0, seconds - before) * lerp(5, 8, lively);
      before = seconds;
      passing.position.x = -(travelled % (STEP * 3));
      town.position.x = -((travelled * 0.16) % BLOCK) + BLOCK / 2;
      const cycle = seconds % 8;
      const sleepy = smoothstep(cycle, 3.6, 5.6) * (1 - smoothstep(cycle, 5.8, 6.1));
      car.position.set(Math.sin(seconds * 0.5) * 0.15 - 0.5, Math.abs(Math.sin(seconds * 9)) * 0.018, sleepy * 0.75);
      car.rotation.set(0, -sleepy * 0.14 + turn * 0.35, 0);
      beam.material.opacity = 0.34 * (1 - sleepy * 0.9);
      const awake = cycle > 5.75 && cycle < 7.2;
      alert.visible = awake;
      alert.position.set(0, 1.75 + Math.abs(Math.sin((cycle - 5.75) * 7)) * 0.16, 0);
    },
  };
}

/** The player nods to its own beat while notes drift out of the headphones. */
async function listen(): Promise<Show> {
  const player = await loadModel('cassette', 2.5);
  const { scene, camera } = set('#8a63c4', [0, 1.9, 8.6], [0, 1.28, 0]);
  light(scene, '#ffe3f2', 2.5, '#e3c9ff', '#8a4a86', 2);
  scene.add(box('#b0566f', [30, 0.3, 7], [0, -0.15, 0]), box('#7a4f9f', [30, 0.35, 0.3], [0, 0.1, -3.4]));
  for (let i = -6; i < 7; i++) scene.add(box('#984a68', [0.05, 0.02, 7], [i * 1.7, 0.005, 0]));
  // A window over the evening city
  scene.add(box('#6a4798', [3.7, 3.2, 0.1], [-4.6, 2.7, -3.4]), box('#ff9fc0', [3.3, 2.8, 0.1], [-4.6, 2.7, -3.36], '#7d3f62'));
  for (let i = 0; i < 7; i++) {
    const tall = 0.6 + ((i * 5) % 4) * 0.32;
    scene.add(box('#8a56ac', [0.42, tall, 0.08], [-6 + i * 0.47, 1.3 + tall / 2, -3.28]));
  }
  scene.add(box('#6a4798', [0.12, 2.8, 0.1], [-4.6, 2.7, -3.2]), box('#6a4798', [3.3, 0.12, 0.1], [-4.6, 2.7, -3.2]));
  // Records waiting for their turn
  ['#ff8a5c', '#3fb3c4', '#ffd05e', '#e0508f', '#5b4aa8'].forEach((color, i) =>
    scene.add(box(color, [2.1 - i * 0.07, 0.24, 1.6], [4.1 + (i % 2) * 0.1, 0.12 + i * 0.25, -1.2])),
  );
  scene.add(player);
  const paint = new THREE.MeshLambertMaterial({ color: '#fff4fb', emissive: '#a07a9c' });
  const notes = Array.from({ length: 6 }, (_, i) => {
    const note = new THREE.Group();
    const part = (w: number, h: number, x: number, y: number) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), paint);
      mesh.position.set(x, y, 0);
      note.add(mesh);
    };
    part(0.24, 0.17, 0, 0);
    part(0.06, 0.55, 0.1, 0.26);
    if (i % 2) {
      part(0.24, 0.17, 0.4, 0);
      part(0.06, 0.55, 0.5, 0.26);
      part(0.46, 0.1, 0.3, 0.5);
    } else part(0.2, 0.1, 0.18, 0.46);
    scene.add(note);
    return note;
  });
  return {
    scene,
    camera,
    play(seconds, turn, lively) {
      const beat = Math.abs(Math.sin(seconds * Math.PI * lerp(0.9, 1.8, lively)));
      player.scale.set(1 + (1 - beat) * 0.03, 1 - (1 - beat) * 0.035, 1);
      player.position.y = beat * lerp(0.02, 0.12, lively);
      player.rotation.set(0, FRONT + Math.sin(seconds * 0.7) * 0.16 + turn * 0.6, Math.sin(seconds * Math.PI * 0.9) * 0.02);
      notes.forEach((note, i) => {
        const rise = (seconds * 0.16 + i / notes.length) % 1;
        const side = i % 2 ? 1 : -1;
        note.position.set(side * (1.5 + rise * 1.1 + Math.sin(rise * 9 + i) * 0.16), 0.9 + rise * 2.4, 0.4);
        note.rotation.z = Math.sin(seconds * 2 + i) * 0.2;
        note.scale.setScalar(Math.sin(rise * Math.PI) * 0.8);
      });
    },
  };
}

/** Bots circle the bait. The board lights up as they come closer. */
async function lure(): Promise<Show> {
  const jar = await loadModel('honey', 2.35);
  const { scene, camera } = set('#a8450f', [0, 2.7, 8.2], [0, 1.15, 0]);
  scene.fog = new THREE.Fog('#a8450f', 11, 21);
  light(scene, '#ffdf9e', 2.8, '#ffb35c', '#5a2410', 2.1);
  scene.add(box('#33262f', [40, 0.3, 26], [0, -0.15, -6]), jar);
  const traces: THREE.MeshLambertMaterial[] = [];
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const z = -3 + Math.floor(i / 2) * 1.05;
    const run = 1.6 + ((i * 7) % 5) * 0.5;
    for (const part of [
      box('#ffb02e', [run, 0.03, 0.07], [side * (0.9 + run / 2), 0.02, z * 0.5], '#ff8a00'),
      box('#ffb02e', [0.07, 0.03, Math.abs(z * 0.5) + 0.06], [side * (0.9 + run), 0.02, z * 0.75], '#ff8a00'),
      box('#ffb02e', [5, 0.03, 0.07], [side * (3.4 + run), 0.02, z], '#ff8a00'),
      box('#ffe28a', [0.2, 0.05, 0.2], [side * (0.9 + run), 0.03, z], '#ffc14a'),
    ]) {
      scene.add(part);
      traces.push(part.material);
    }
  }
  for (const [x, z, w] of [[-4, 1.3, 1.5], [4.3, 0.4, 1.7], [-3.7, -2.4, 1.3], [3.3, -3.4, 1.5]]) {
    scene.add(box('#4b3b48', [w, 0.34, w * 0.8], [x, 0.17, z]), box('#6a5463', [w * 0.6, 0.02, w * 0.4], [x, 0.35, z]));
    for (let pin = -2; pin <= 2; pin++) {
      for (const end of [-1, 1]) scene.add(box('#d9c7ae', [0.1, 0.12, 0.16], [x + pin * w * 0.19, 0.07, z + end * w * 0.44]));
    }
  }
  const [gold, coal] = ['#ffc82e', '#2c1a22'].map((color) => new THREE.MeshLambertMaterial({ color }));
  const gauze = new THREE.MeshLambertMaterial({ color: '#fff7e0', emissive: '#80705a', side: THREE.DoubleSide });
  const ball = new THREE.SphereGeometry(1, 10, 7);
  const bees = Array.from({ length: 5 }, () => {
    const bee = new THREE.Group();
    const part = (material: THREE.Material, scale: number[], at: number[]) => {
      const mesh = new THREE.Mesh(ball, material);
      mesh.scale.fromArray(scale);
      mesh.position.fromArray(at);
      mesh.castShadow = true;
      bee.add(mesh);
      return mesh;
    };
    part(gold, [0.26, 0.19, 0.19], [0, 0, 0]);
    part(coal, [0.05, 0.196, 0.196], [-0.04, 0, 0]);
    part(coal, [0.05, 0.17, 0.17], [-0.15, 0, 0]);
    part(coal, [0.12, 0.13, 0.13], [0.25, 0.02, 0]);
    const wings = [-1, 1].map((side) => part(gauze, [0.1, 0.02, 0.2], [0, 0.24, side * 0.15]));
    scene.add(bee);
    return { bee, wings };
  });
  return {
    scene,
    camera,
    play(seconds, turn, lively) {
      jar.rotation.y = FRONT + Math.sin(seconds * 0.5) * 0.2 + turn * 0.6;
      const pulse = 0.55 + Math.sin(seconds * 2.4) * 0.25 + lively * 0.6;
      for (const trace of traces) trace.emissiveIntensity = pulse;
      bees.forEach(({ bee, wings }, i) => {
        const angle = seconds * (0.65 + (i % 3) * 0.12) + (i * Math.PI * 2) / bees.length;
        const reach = lerp(2.9, 1.9, lively) + Math.sin(seconds * 0.8 + i * 2) * 0.4;
        bee.position.set(Math.cos(angle) * reach, 1.45 + Math.sin(seconds * 1.7 + i * 1.9) * 0.6, Math.sin(angle) * reach * 0.6);
        bee.rotation.set(0, -angle - Math.PI / 2, 0);
        wings.forEach((wing, side) => (wing.rotation.x = (side ? -1 : 1) * (0.3 + Math.sin(seconds * 50 + i) * 0.5)));
      });
    },
  };
}

/** The painted front of the upright models faces +x. */
const FRONT = -Math.PI / 2;
const shows = { 'drowsiness-detection': drive, 'tune-mosaic': listen, honeypot: lure };
export type StagedProject = keyof typeof shows;

/** Plays one small scene per card with a single WebGL context. */
export async function createProjectStages(cards: { slug: StagedProject; canvas: HTMLCanvasElement }[], still: boolean) {
  const loaded = await Promise.all(cards.map(({ slug }) => shows[slug]()));
  const stage = new PixelStage(document.createElement('canvas'));
  stage.renderer.shadowMap.enabled = true;
  const views = cards.map(({ canvas }, i) => ({
    canvas,
    show: loaded[i],
    paper: canvas.getContext('2d')!,
    area: canvas.parentElement!,
    width: 0,
    height: 0,
    seen: false,
    aim: 0,
    turn: 0,
    wanted: 0,
    lively: 0,
  }));

  function draw(view: (typeof views)[number], seconds: number) {
    if (!view.width || !view.height) return;
    const { canvas, show, paper, width, height } = view;
    show.camera.aspect = stage.resize(width, height, PIXEL);
    show.camera.updateProjectionMatrix();
    if (canvas.width !== stage.canvas.width || canvas.height !== stage.canvas.height) {
      canvas.width = stage.canvas.width;
      canvas.height = stage.canvas.height;
      canvas.style.width = stage.canvas.style.width;
      canvas.style.height = stage.canvas.style.height;
    }
    show.play(seconds, view.turn, view.lively);
    stage.render(show.scene, show.camera);
    paper.drawImage(stage.canvas, 0, 0);
  }

  let frame = 0;
  let last = 0;
  let turnOf = 0;
  const loop = (ms: number) => {
    frame = requestAnimationFrame(loop);
    const seconds = ms / 1000;
    const dt = Math.min(0.1, seconds - last);
    last = seconds;
    const seen = views.filter((view) => view.seen);
    for (const view of seen) {
      view.turn = damp(view.turn, view.aim, 5, dt);
      view.lively = damp(view.lively, view.wanted, 5, dt);
    }
    // Redraw one card per frame: the pixel look holds up at 20 fps and saves battery.
    if (seen.length) draw(seen[turnOf++ % seen.length], seconds);
  };

  const sight = new IntersectionObserver((entries) => {
    for (const entry of entries) views.find((view) => view.area === entry.target)!.seen = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (!still && views.some((view) => view.seen)) frame = requestAnimationFrame(loop);
  });
  const sizes = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const view = views.find((item) => item.area === target)!;
      view.width = contentRect.width;
      view.height = contentRect.height;
      draw(view, still ? 2 : performance.now() / 1000);
    }
  });
  const quiet = new AbortController();
  for (const view of views) {
    sight.observe(view.area);
    sizes.observe(view.area);
    const card = view.area.closest('a') ?? view.area;
    const { signal } = quiet;
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const edge = card.getBoundingClientRect();
      view.aim = ((event.clientX - edge.left) / edge.width) * 2 - 1;
      view.wanted = 1;
    }, { signal });
    card.addEventListener('focus', () => (view.wanted = 1), { signal });
    for (const type of ['pointerleave', 'blur']) card.addEventListener(type, () => (view.wanted = view.aim = 0), { signal });
  }

  return {
    dispose() {
      cancelAnimationFrame(frame);
      quiet.abort();
      sight.disconnect();
      sizes.disconnect();
      stage.dispose();
    },
  };
}
