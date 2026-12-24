import * as THREE from 'three';
import { loadGltf, loadModel, PixelStage } from '@/lib/pixel-stage';

/** The game counts in the pixels of its 400 × 155 drawing; this many make one world unit. */
const UNIT = 20;
const WIDE = 400 / UNIT;
const TALL = 155 / UNIT;
const GROUND = 25 / UNIT;
const AWAY = 16;
/** King's middle in the drawing, half way between the first and last crate that can hit him. */
const KING = 78 / UNIT;
const PLANK = 24 / UNIT;

type Run = { height: number; velocity: number; crate: number; distance: number };

const noise = `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
  float ripple(float x, float row) {
    float i = floor(x), f = fract(x);
    return mix(hash(vec2(i, row)), hash(vec2(i + 1., row)), f * f * (3. - 2. * f));
  }`;

function sky() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: {
        high: { value: new THREE.Color('#8576e0') },
        low: { value: new THREE.Color('#ffa9a6') },
        rim: { value: new THREE.Color('#ffe08e') },
        sun: { value: new THREE.Color('#fff2ae') },
      },
      vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, .99999, 1.); }',
      fragmentShader: `
        varying vec2 at; uniform vec3 high, low, rim, sun;
        void main() {
          vec3 air = mix(rim, low, smoothstep(.3, .58, at.y));
          air = mix(air, high, smoothstep(.5, 1., at.y));
          float far = length((at - vec2(.775, .6)) * vec2(${(WIDE / TALL).toFixed(3)}, 1.));
          air = mix(air, sun, .45 * smoothstep(.5, .17, far));
          gl_FragColor = vec4(mix(air, sun, step(far, .17)), 1.);
        }`,
      depthWrite: false,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}

function sea() {
  const uniforms = {
    time: { value: 0 },
    travelled: { value: 0 },
    deep: { value: new THREE.Color('#4d3f9c') },
    far: { value: new THREE.Color('#8a6cc0') },
    glint: { value: new THREE.Color('#ffb59c') },
  };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 75).rotateX(-Math.PI / 2).translate(WIDE / 2, -1.1, -32),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        varying vec3 at; varying vec4 clip;
        void main() { at = position; clip = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = clip; }`,
      fragmentShader: `
        varying vec3 at; varying vec4 clip; uniform float time, travelled; uniform vec3 deep, far, glint;
        ${noise}
        void main() {
          float row = floor(gl_FragCoord.y);
          float wave = ripple((at.x + travelled) * .55 + row * 7. + time * (hash(vec2(row, 3.)) - .5) * 1.4, row);
          vec3 water = mix(deep, far, smoothstep(0., 42., -at.z)) * (.9 + .2 * step(.55, wave));
          float shine = exp(-pow((clip.x / clip.w - .55) * 3.2, 2.));
          gl_FragColor = vec4(mix(water, glint, step(.93 - shine * .42, wave)), 1.);
        }`,
    }),
  );
  return { mesh, uniforms };
}

function box(color: string, size: number[], at: number[]) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(size[0], size[1], size[2]),
    new THREE.MeshLambertMaterial({ color }),
  );
  mesh.position.fromArray(at);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function buildCrate() {
  const crate = new THREE.Group();
  const S = 18 / UNIT;
  crate.add(box('#b9622f', [S * 0.9, S * 0.9, S * 0.9], [0, S / 2, 0]));
  const rim = S * 0.16;
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      const [p, q] = [(a * (S - rim)) / 2, (b * (S - rim)) / 2];
      crate.add(
        box('#f2a052', [S, rim, rim], [0, S / 2 + p, q]),
        box('#f2a052', [rim, S, rim], [p, S / 2, q]),
        box('#f2a052', [rim, rim, S], [p, S / 2 + q, 0]),
      );
    }
    const brace = box('#ffc878', [S * 1.05, rim * 0.8, rim * 0.5], [0, S / 2, (a * S * 0.92) / 2]);
    brace.rotation.z = Math.PI / 4;
    crate.add(brace);
  }
  return crate;
}

function buildDock() {
  const dock = new THREE.Group();
  for (let i = -3; i < WIDE / PLANK + 4; i++) {
    const x = i * PLANK;
    dock.add(
      box(i % 2 ? '#e59a63' : '#f0ab70', [PLANK * 0.94, 0.22, 3.4], [x, -0.11, 0]),
      box('#7c4053', [0.3, 1.6, 0.3], [x, -1, 1.35]),
    );
  }
  dock.add(box('#a9565a', [WIDE + 8, 0.2, 0.2], [WIDE / 2, -0.32, 1.5]));
  return dock;
}

function buildBridge() {
  const bridge = new THREE.Group();
  const paint = new THREE.MeshLambertMaterial({ color: '#6b4a8c' });
  for (const x of [-9, 9]) bridge.add(box('#6b4a8c', [0.7, 13, 0.7], [x, 5.5, 0]));
  bridge.add(box('#6b4a8c', [46, 0.4, 0.9], [0, 3.6, 0]));
  const line = [[-23, 3.8], [-16, 6.8], [-9, 12], [-4.5, 6.8], [0, 5], [4.5, 6.8], [9, 12], [16, 6.8], [23, 3.8]];
  for (let i = 1; i < line.length; i++) {
    const [from, to] = [line[i - 1], line[i]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    bridge.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(from, to), 1, 0.11, 4), paint));
  }
  return bridge;
}

/** Draws the run in 3D. It only reads the game state, so the rules stay in one place. */
export async function createKingsRun(canvas: HTMLCanvasElement, run: () => Run, still: boolean) {
  const [king, { animations }, houses, mosque, galata, maiden, ferry] = await Promise.all([
    loadModel('king-walk', 1.75),
    loadGltf('king-walk'),
    loadModel('houses', 3.4),
    loadModel('mosque', 6.4),
    loadModel('galata', 8.4),
    loadModel('maiden', 3.6),
    loadModel('ferry', 2),
  ]);
  const stage = new PixelStage(canvas);
  stage.renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#d98fb4', 18, 78);
  const middle = TALL / 2 - GROUND;
  const camera = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(TALL / 2 / AWAY)), 1, 1, 120);
  camera.position.set(WIDE / 2, middle + 1.6, AWAY);
  camera.lookAt(WIDE / 2, middle, 0);

  const sun = new THREE.DirectionalLight('#ffe2b0', 3);
  sun.position.set(2, 14, 9);
  sun.target.position.set(9, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 512);
  sun.shadow.bias = -0.003;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 7, bottom: -7, far: 40 });
  scene.add(sun, sun.target, new THREE.HemisphereLight('#ffd3e4', '#7a5590', 2.2));

  const water = sea();
  const crate = buildCrate();
  const dock = buildDock();
  scene.add(sky(), water.mesh, crate, dock, king);

  // Scenery slides past at its own pace and comes back around beyond the frame.
  const passing: { object: THREE.Object3D; from: number; pace: number; span: number }[] = [];
  function pass(object: THREE.Object3D, from: number, y: number, z: number, pace: number, span: number) {
    object.position.set(0, y, z);
    scene.add(object);
    passing.push({ object, from, pace, span });
  }
  const mound = new THREE.IcosahedronGeometry(1, 3);
  const greens = ['#5d6f86', '#6a7a80', '#58688a'].map((color) => new THREE.MeshLambertMaterial({ color }));
  for (let i = 0; i < 9; i++) {
    const hill = new THREE.Mesh(mound, greens[i % 3]);
    hill.scale.set(8.5, 2.6 + ((i * 5) % 4) * 0.7, 4);
    pass(hill, i * 9, -1.2, -34, 0.1, 81);
  }
  for (let i = 0; i < 16; i++) {
    const row = houses.clone();
    row.rotation.y = -Math.PI / 2 + ((i % 3) - 1) * 0.3;
    row.scale.setScalar(0.8 + ((i * 7) % 4) * 0.1);
    pass(row, i * 5 + ((i * 3) % 4) * 0.5, -1.1 + (i % 2) * 1.1, -28 - (i % 2) * 3, 0.11, 80);
  }
  pass(galata, -14, -0.4, -29.5, 0.11, 80);
  pass(mosque, -2.5, 0.9, -32, 0.11, 80);
  pass(buildBridge(), 34, -1, -44, 0.07, 130);
  maiden.rotation.y = -Math.PI / 2;
  pass(maiden, 27, -1.1, -14, 0.24, 64);
  ferry.rotation.y = -Math.PI / 2;
  pass(ferry, 7, -1.35, -10, 0.3, 58);
  const foam = new THREE.MeshLambertMaterial({ color: '#ffe3cf', emissive: '#7a4a55', fog: false });
  for (let i = 0; i < 5; i++) {
    const cloud = new THREE.Group();
    for (let j = 0; j < 5; j++) {
      const puff = new THREE.Mesh(mound, foam);
      const size = 1.9 - Math.abs(j - 2 + (i % 2) * 0.6) * 0.55;
      puff.scale.set(size * 1.7, size, 1);
      puff.position.set((j - 2) * 2, size * 0.4, 0);
      cloud.add(puff);
    }
    pass(cloud, i * 26 - 8, 8 + ((i * 3) % 4) * 1.3, -56, 0.03, 130);
  }

  const mixer = new THREE.AnimationMixer(king);
  const [walk] = animations;
  mixer.clipAction(walk).play();
  // Shadows only fall on the dock, so the far shore can stay out of the shadow pass.
  for (const { object } of passing) object.traverse((node) => (node.castShadow = node.receiveShadow = false));

  let lean = 0;
  function draw(seconds: number, dt: number) {
    const { height, velocity, crate: ahead, distance } = run();
    const travelled = distance / UNIT;
    // Paws keep time with the planks, and stretch out while he is in the air.
    if (!height) mixer.setTime((travelled * 0.36) % walk.duration);
    lean = THREE.MathUtils.damp(lean, height ? THREE.MathUtils.clamp(velocity / 900, -0.3, 0.34) : 0, 18, dt);
    king.position.set(KING, height / UNIT + (height ? 0 : Math.abs(Math.sin(travelled * 2.2)) * 0.07), 0);
    king.rotation.set(0, -0.12, lean);
    crate.position.x = (ahead + 9) / UNIT;
    dock.position.x = -(travelled % (PLANK * 2));
    for (const { object, from, pace, span } of passing) {
      object.position.x = WIDE / 2 - span / 2 + THREE.MathUtils.euclideanModulo(from + span / 2 - WIDE / 2 - travelled * pace, span);
    }
    ferry.position.y = -1.35 + Math.sin(seconds * 1.3) * 0.06;
    water.uniforms.time.value = seconds;
    water.uniforms.travelled.value = travelled * 0.3;
    stage.render(scene, camera);
  }

  let frame = 0;
  let last = 0;
  const loop = (ms: number) => {
    frame = requestAnimationFrame(loop);
    draw(still ? 0 : ms / 1000, Math.min(0.05, (ms - last) / 1000));
    last = ms;
  };
  const field = canvas.parentElement!;
  const sight = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(loop);
  });
  const sizes = new ResizeObserver(([{ contentRect }]) => {
    if (!contentRect.width) return;
    camera.aspect = stage.resize(contentRect.width, contentRect.height, contentRect.width < 480 ? 1 : 2);
    camera.updateProjectionMatrix();
    draw(still ? 0 : performance.now() / 1000, 0);
  });
  sight.observe(field);
  sizes.observe(field);

  return {
    dispose() {
      cancelAnimationFrame(frame);
      sight.disconnect();
      sizes.disconnect();
      stage.dispose();
    },
  };
}
