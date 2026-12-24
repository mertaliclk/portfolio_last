import * as THREE from 'three';
import { loadModel, night, PixelStage } from '@/lib/pixel-stage';

const { lerp, clamp, smoothstep, damp } = THREE.MathUtils;
const SEA = -3;
/** Models are painted from their +x side. Turn that side to the viewer. */
const FACE_VIEWER = -Math.PI / 2;

/** Day, dusk and night values. Dusk only shows while the theme changes. */
const sky = {
  top: ['#6fdcf5', '#5b4aa8', '#050a35'],
  low: ['#c9fbf4', '#ffab7a', '#232a78'],
  fog: ['#b4ecf0', '#d98a8c', '#1b2264'],
  sun: ['#fff1d0', '#ff9a5c', '#93a5ff'],
  air: ['#dff8ff', '#ffc3b0', '#5a63c4'],
  soil: ['#8fae6a', '#8a5a66', '#1c1d4c'],
  cloud: ['#ffffff', '#ffb59a', '#5a4fae'],
  shade: ['#8fd3ea', '#a4669e', '#262566'],
  sea: ['#1fa9bd', '#7a5a9c', '#0b1450'],
  shallow: ['#6fe0dc', '#ffa583', '#26348c'],
} as const;
type Tint = keyof typeof sky;
const stops = Object.fromEntries(
  Object.entries(sky).map(([name, list]) => [name, list.map((hex) => new THREE.Color(hex))]),
) as Record<Tint, THREE.Color[]>;
const between = (list: readonly number[], t: number) =>
  t < 0.5 ? lerp(list[0], list[1], t * 2) : lerp(list[1], list[2], t * 2 - 1);

/** A repeatable random sequence, so the town looks the same on every visit. */
function dice(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const wobble = (x: number, z: number) =>
  Math.sin(x * 1.7 + z * 0.6) * 0.5 + Math.sin(z * 2.3 - x * 0.9) * 0.3 + Math.sin(x * 4.1 + z * 3.7) * 0.2;

function terrain(
  [x0, x1, nx]: number[],
  [z0, z1, nz]: number[],
  height: (x: number, z: number) => number,
  paint: (x: number, y: number, z: number, slope: number, out: THREE.Color) => void,
) {
  const grid = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2);
  grid.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const points = grid.attributes.position;
  for (let i = 0; i < points.count; i++) points.setY(i, height(points.getX(i), points.getZ(i)));
  const flat = grid.toNonIndexed();
  flat.computeVertexNormals();
  const { position, normal } = flat.attributes;
  const colors = new Float32Array(position.count * 3);
  const color = new THREE.Color();
  for (let i = 0; i < position.count; i += 3) {
    let [x, y, z] = [0, 0, 0];
    for (let k = i; k < i + 3; k++) {
      x += position.getX(k) / 3;
      y += position.getY(k) / 3;
      z += position.getZ(k) / 3;
    }
    paint(x, y, z, normal.getY(i), color);
    for (let k = i; k < i + 3; k++) color.toArray(colors, k * 3);
  }
  flat.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  grid.dispose();
  const mesh = new THREE.Mesh(flat, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.receiveShadow = true;
  return mesh;
}

const cliffHeight = (x: number, z: number) => {
  const edge = Math.min(
    x + 0.75 - z * 0.12 + wobble(z * 1.6, 3) * 0.3,
    z + 3.8 + wobble(x * 1.4, 7) * 0.4,
    2.3 + x * 0.06 - z + wobble(x * 1.1, 5) * 0.3,
  );
  const top = wobble(x * 0.7, z * 0.7) * 0.09 + Math.max(0, z - 1) * 0.02;
  const drop = clamp(-edge / 1.5, 0, 1);
  return lerp(top, SEA - 0.6, drop ** 0.7) + (drop > 0 && drop < 1 ? wobble(x * 5, z * 5) * 0.3 : 0);
};

const hillHeight = (x: number, z: number) => {
  const inland = -38 - z + wobble(x * 0.16, 1) * 2;
  const rise = 3.4 + wobble(x * 0.07, 4) * 1.3 + smoothstep(x, -14, 12) * 3;
  return SEA - 1 + smoothstep(inland, 0, 2.5) * 1.5 + smoothstep(inland, 1, 26) * rise;
};

/** Repeats a loaded model without repeating its geometry or draw calls. */
function repeat(model: THREE.Group, places: THREE.Matrix4[]) {
  const group = new THREE.Group();
  model.updateMatrixWorld(true);
  model.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const copies = new THREE.InstancedMesh(node.geometry, node.material, places.length);
    places.forEach((place, i) => copies.setMatrixAt(i, place.clone().multiply(node.matrixWorld)));
    copies.castShadow = node.castShadow;
    copies.receiveShadow = node.receiveShadow;
    copies.frustumCulled = false;
    group.add(copies);
  });
  return group;
}

const place = (x: number, y: number, z: number, turn = 0, size = 1) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn),
    new THREE.Vector3(size, size, size),
  );

function buildBridge() {
  const bridge = new THREE.Group();
  const steel = new THREE.MeshLambertMaterial({ color: '#dfe9f2' });
  const beam = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), steel);
    mesh.position.set(x, y, z);
    bridge.add(mesh);
  };
  const [left, right] = [-14, 14];
  for (const x of [left, right]) {
    for (const z of [-1, 1]) beam(0.7, 15, 0.7, x, 7.5, z);
    for (const y of [8.5, 14.6]) beam(0.6, 0.7, 2.6, x, y, 0);
  }
  beam(64, 0.45, 2.2, 0, 5.6, 0);
  const lamps: number[] = [];
  const cable = (x: number) => {
    const span = Math.abs(x) < 14 ? (x / 14) ** 2 : 1 - (Math.abs(x) - 14) / 17;
    return 6.4 + span * 8.4;
  };
  for (let x = -30; x < 30; x += 1) {
    const [a, b] = [cable(x), cable(x + 1)];
    const strand = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(1, b - a) + 0.1, 0.24, 0.24), steel);
    strand.position.set(x + 0.5, (a + b) / 2, 1);
    strand.rotation.z = Math.atan2(b - a, 1);
    bridge.add(strand);
    if (x % 2 === 0) beam(0.1, a - 5.6, 0.1, x, (a + 5.6) / 2, 1);
    lamps.push(x, a + 0.25, 1.3);
  }
  const glow = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lamps, 3)),
    new THREE.PointsMaterial({ color: '#ffd27a', size: 2, sizeAttenuation: false, transparent: true, fog: false }),
  );
  bridge.add(glow);
  return { bridge, glow: glow.material };
}

function buildGull() {
  const gull = new THREE.Group();
  const white = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, depthWrite: false });
  const wing = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute([0, 0, -0.16, 0, 0, 0.16, 0.62, 0.1, 0, 0.62, 0.1, 0, 0, 0, 0.16, 1.15, -0.06, 0.1], 3),
  );
  const [a, b] = [new THREE.Mesh(wing, white), new THREE.Mesh(wing, white)];
  b.scale.x = -1;
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 4), white);
  body.scale.z = 2.4;
  gull.add(a, b, body);
  return { gull, flap: (angle: number) => ((a.rotation.z = angle), (b.rotation.z = -angle)) };
}

const noise = `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }`;

/** Mert's laptop, where a new line of code appears every second or so. */
function buildEditor() {
  const page = document.createElement('canvas');
  [page.width, page.height] = [44, 28];
  const pen = page.getContext('2d')!;
  const texture = new THREE.CanvasTexture(page);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.41),
    new THREE.MeshBasicMaterial({ map: texture, fog: false }),
  );
  const out = new THREE.Vector3(0.835, 0.27, 0.48).normalize();
  const across = new THREE.Vector3(0.52, -0.052, -0.852).normalize();
  const up = out.clone().cross(across).normalize();
  screen.applyMatrix4(new THREE.Matrix4().makeBasis(up.clone().cross(out).normalize(), up, out));
  screen.position.set(1.849, 1.012, -0.053).addScaledVector(out, 0.014);
  const inks = ['#ff6fa5', '#5fd8ff', '#ffd166', '#8ce99a', '#c9b6ff'];
  let shown = -1;
  return {
    screen,
    type(seconds: number) {
      const step = Math.floor(seconds * 7);
      if (step === shown) return;
      shown = step;
      pen.fillStyle = '#0d1530';
      pen.fillRect(0, 0, 44, 28);
      const line = Math.floor(step / 9);
      for (let row = 0; row < 8; row++) {
        const roll = dice(line - 7 + row + 900);
        roll();
        let x = 3 + Math.floor(roll() * 3) * 3;
        const words = row === 7 ? (step % 9) / 2 : 2 + roll() * 3;
        for (let word = 0; word < words; word++) {
          const length = 3 + Math.floor(roll() * 7);
          pen.fillStyle = inks[Math.floor(roll() * inks.length)];
          pen.fillRect(x, 2 + row * 3, Math.min(length, 42 - x), 2);
          x += length + 2;
        }
      }
      texture.needsUpdate = true;
    },
  };
}

export type Bosphorus = Awaited<ReturnType<typeof createBosphorus>>;

export async function createBosphorus(
  canvas: HTMLCanvasElement,
  options: { dark: boolean; still: boolean; onKing: (box: DOMRect) => void },
) {
  const [mert, king, galata, maiden, ferry, mosque, houses, tree] = await Promise.all([
    loadModel('mert', 2),
    loadModel('king-sit', 1.78),
    loadModel('galata', 7.6, true),
    loadModel('maiden', 4.6, true),
    loadModel('ferry', 2.5, true),
    loadModel('mosque', 5.4, true),
    loadModel('houses', 1.75, true),
    loadModel('tree', 5.6),
  ]);
  const stage = new PixelStage(canvas);
  stage.renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const fog = (scene.fog = new THREE.Fog('#fff', 26, 112));
  const camera = new THREE.PerspectiveCamera(30, 2, 0.5, 260);
  const now = Object.fromEntries(
    Object.keys(sky).map((name) => [name, new THREE.Color()]),
  ) as Record<Tint, THREE.Color>;
  const time = { value: 0 };
  const boat = { value: new THREE.Vector2() };

  // Sky: a sheet behind everything, drawn in screen space.
  const heavens = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { top: { value: now.top }, low: { value: now.low }, night, time, frame: { value: new THREE.Vector3() } },
      vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `
        uniform vec3 top, low, frame; uniform float night, time; varying vec2 at;
        ${noise}
        void main() {
          // On a phone the copy covers most of the sky, so the moon and stars make room for it.
          bool slim = frame.x < frame.y * 1.4;
          float up = clamp((at.y - 1. + frame.z) / frame.z, 0., 1.);
          vec3 color = mix(low, top, pow(up, .8));
          vec2 grid = floor(at * frame.xy / 9.);
          vec2 cell = floor(mod(at * frame.xy, 9.));
          float seed = hash(grid);
          vec2 star = floor(vec2(hash(grid + 3.), hash(grid + 7.)) * 7.) + 1.;
          float twinkle = .55 + .45 * sin(time * (1. + seed * 2.) + seed * 40.);
          float arm = dot(abs(cell - star), vec2(1.));
          color += step(.9, seed) * step(arm, seed > .985 ? 1. : 0.) * twinkle * night * step(.12, up) * (slim && at.y < .92 ? .3 : 1.);
          vec2 moon = (at - (slim ? vec2(.86, .93) : vec2(.6, .84))) * frame.xy / max(frame.y, 200.);
          float disc = smoothstep(.052, .049, length(moon));
          float bite = smoothstep(.049, .052, length(moon - vec2(-.026, .016)));
          color = mix(color, vec3(1., .87, .5), disc * bite * night);
          color += vec3(.5, .4, .2) * night * exp(-length(moon) * 16.) * .5;
          gl_FragColor = vec4(color, 1.);
        }`,
      depthTest: false,
      depthWrite: false,
    }),
  );
  heavens.frustumCulled = false;
  heavens.renderOrder = -2;
  scene.add(heavens);

  // Clouds, painted back to front and without depth, so the silhouettes stay soft.
  const roll = dice(41);
  const puffs: number[][] = [];
  for (const [x, y, width, count] of [
    [27, 17, 15, 22],
    [38, 25, 10, 14],
    [8, 9.5, 12, 11],
    [62, 13, 16, 14],
  ]) {
    for (let i = 0; i < count * 2; i++) {
      const along = roll() * 2 - 1;
      const size = (1 - along * along * 0.75) * (width * 0.19) * (0.5 + roll() * 0.7);
      puffs.push([x + along * width, y + size * 0.55 + roll() * (1 - Math.abs(along)) * width * 0.35, -118 + roll() * 6, size]);
    }
  }
  puffs.sort((a, b) => a[2] - b[2]);
  const clouds = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 3),
    new THREE.ShaderMaterial({
      uniforms: { lit: { value: now.cloud }, shade: { value: now.shade }, time },
      vertexShader: `
        uniform float time; varying vec3 facing;
        void main() {
          facing = normal;
          vec4 p = instanceMatrix * vec4(position, 1.);
          p.x += sin(time * .03 + instanceMatrix[3].z) * 1.4 + sin(time * .02) * 3.;
          gl_Position = projectionMatrix * modelViewMatrix * p;
        }`,
      fragmentShader: `
        uniform vec3 lit, shade; varying vec3 facing;
        void main() {
          float light = dot(normalize(facing), normalize(vec3(-.5, .8, .45)));
          float band = light > .5 ? 1. : light > .12 ? .72 : light > -.25 ? .4 : .2;
          gl_FragColor = vec4(mix(shade, lit, band), 1.);
        }`,
      depthWrite: false,
    }),
    puffs.length,
  );
  puffs.forEach(([x, y, z, size], i) => clouds.setMatrixAt(i, place(x, y, z, 0, size)));
  clouds.frustumCulled = false;
  clouds.renderOrder = -1;
  scene.add(clouds);

  const sun = new THREE.DirectionalLight();
  sun.position.set(-7, 10, 8);
  sun.target.position.set(2.5, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.002;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 1, far: 30 });
  const air = new THREE.HemisphereLight();
  const screenGlow = new THREE.PointLight('#5cc8ff', 0, 3.2, 1.6);
  screenGlow.position.set(0.95, 1.15, 0.3);
  scene.add(sun, sun.target, air, screenGlow);

  // Water
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 130).rotateX(-Math.PI / 2).translate(0, SEA, -58),
    new THREE.ShaderMaterial({
      uniforms: {
        sea: { value: now.sea },
        shallow: { value: now.shallow },
        haze: { value: now.fog },
        light: { value: now.cloud },
        night,
        time,
        boat,
      },
      vertexShader: `varying vec3 spot; void main() {
        spot = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `
        uniform vec3 sea, shallow, haze, light; uniform float night, time; uniform vec2 boat; varying vec3 spot;
        ${noise}
        void main() {
          float far = clamp((6. - spot.z) / 46., 0., 1.);
          // Waves stretch across the view and pack together towards the shore.
          float wave = noise(vec2(spot.x * .55 + time * .22, spot.z * 2.6 - time * .5))
                     + noise(vec2(spot.x * 1.3 - time * .3, spot.z * 4.4 + time * .35)) * .6;
          vec3 color = mix(sea, shallow, far * .5);
          color = mix(color, shallow, step(1.02, wave) * .45);
          color = mix(color, sea * .8, step(wave, .5) * .4);
          float spark = step(.985, hash(floor(vec2(spot.x * 5., spot.z * 3.)) + floor(time * 2.5)));
          color = mix(color, light, spark * step(.8, wave) * (1. - night * .6) * .9);
          // Town lights leave broken columns on the water.
          float ray = (spot.x - cameraPosition.x) / (cameraPosition.z - spot.z) * 48.;
          float column = smoothstep(.56, .8, noise(vec2(ray * .9, 4.))) + smoothstep(.6, .8, noise(vec2(ray * 2.4, 9.))) * .6;
          color += vec3(1., .56, .2) * column * step(.75, wave) * smoothstep(.3, .95, far) * night * .85;
          vec2 behind = spot.xz - boat;
          float spread = .32 + behind.x * .07;
          float wake = step(0., behind.x + 2.) * step(abs(behind.y), spread) * smoothstep(17., 1., behind.x);
          color = mix(color, light, step(.62, wake * (.45 + wave * .5)) * .9);
          gl_FragColor = vec4(mix(color, haze, smoothstep(.55, 1.7, far) * .55), 1.);
        }`,
    }),
  );
  scene.add(water);

  // The European shore
  const grass = ['#4fa04a', '#69b551', '#3c8b52'].map((hex) => new THREE.Color(hex));
  const pick = dice(7);
  scene.add(
    terrain([-75, 75, 90], [-84, -35, 26], hillHeight, (_x, y, _z, _slope, out) =>
      y < SEA + 0.55 ? out.set('#c9b48c') : out.copy(grass[Math.floor(pick() * 3)]),
    ),
  );
  const random = dice(1923);
  const lots: THREE.Matrix4[] = [];
  const trees: THREE.Matrix4[] = [];
  for (let row = 0; row < 6; row++) {
    for (let x = -46 + row; x < 46; x += 2.5 + random() * 2.2) {
      const z = -39.6 - row * 3.4 - random() * 1.4;
      // Leave room for the landmarks.
      const taken = (Math.abs(x - 3) < 3.4 && row > 1 && row < 5) || (Math.abs(x + 5) < 4 && row > 3);
      if (taken) continue;
      if (random() < 0.3 + row * 0.07) {
        for (let i = 0; i < 3; i++) {
          const [tx, tz] = [x + random() * 2.4 - 1.2, z + random() * 1.6];
          trees.push(place(tx, hillHeight(tx, tz), tz, random() * 6, 0.45 + random() * 0.6));
        }
      } else {
        lots.push(place(x, hillHeight(x, z) - 0.25, z, FACE_VIEWER + (random() - 0.5) * 0.5, 0.85 + random() * 0.4));
      }
    }
  }
  const town = repeat(houses, lots);
  // Over 1 on purpose: whitewash lifts the painted plaster out of the haze.
  const washes = [[1.5, 1.65, 1.9], [1.45, 1.5, 1.5], [1.3, 1.25, 1.15], [1.6, 1.8, 2.1]].map((rgb) => new THREE.Color(...rgb));
  for (const copies of town.children as THREE.InstancedMesh[]) {
    lots.forEach((_, i) => copies.setColorAt(i, washes[Math.floor(random() * washes.length)]));
  }
  scene.add(town);
  const lamps: number[] = [];
  for (const lot of lots) {
    for (const [x, y] of [[-0.8, 0.5], [-0.5, 0.95], [-0.05, 1.2], [0.2, 0.7], [0.72, 0.95], [0.9, 0.45]]) {
      // The facade is the model's +x side.
      if (random() < 0.6) lamps.push(...new THREE.Vector3(0.62, y, -x).applyMatrix4(lot).toArray());
    }
  }
  const cypress = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 2.9, 6).translate(0, 1.3, 0),
    new THREE.MeshLambertMaterial({ color: '#2f7d4f', flatShading: true }),
  );
  const bush = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 1).scale(1.25, 0.85, 1).translate(0, 0.5, 0),
    new THREE.MeshLambertMaterial({ color: '#4c9f4c', flatShading: true }),
  );
  scene.add(repeat(new THREE.Group().add(cypress), trees.filter((_, i) => i % 3 === 0)));
  scene.add(repeat(new THREE.Group().add(bush), trees.filter((_, i) => i % 3 !== 0)));

  const stand = (model: THREE.Group, x: number, y: number, z: number, turn: number) => {
    model.position.set(x, y, z);
    model.rotation.y = turn;
    scene.add(model);
  };
  stand(galata, 3, hillHeight(3, -48) - 0.4, -48, FACE_VIEWER);
  stand(mosque, -3.4, hillHeight(-3.4, -60) - 0.4, -60, 0.3);
  const farMosque = mosque.clone();
  farMosque.scale.setScalar(0.8);
  stand(farMosque, 14, hillHeight(14, -68) - 0.3, -68, -0.4);
  stand(maiden, -7.2, SEA - 0.15, -31, 0.5);
  const { bridge, glow } = buildBridge();
  bridge.position.set(31, SEA, -70);
  bridge.rotation.y = -0.35;
  const homes = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lamps, 3)),
    glow,
  );
  scene.add(bridge, ferry, homes);
  ferry.rotation.y = FACE_VIEWER;

  // The hill where Mert and King sit
  const meadow = ['#6cbf3f', '#82cf4a', '#59ad3c'].map((hex) => new THREE.Color(hex));
  const rock = ['#8d8b8f', '#a39c97', '#75727f'].map((hex) => new THREE.Color(hex));
  scene.add(
    terrain([-4, 13, 68], [-6, 5, 44], cliffHeight, (_x, y, _z, slope, out) =>
      out.copy((slope > 0.8 && y > -0.35 ? meadow : rock)[Math.floor(pick() * 3)]),
    ),
  );
  // Boulders break up the cliff face.
  const boulders: THREE.Matrix4[] = [];
  const turn = new THREE.Euler();
  const boulder = (x: number, y: number, z: number, size: number) => {
    turn.set(random() * 0.5, random() * 6, random() * 0.5);
    boulders.push(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(turn),
        new THREE.Vector3(size * (1 + random() * 0.5), size * (0.75 + random() * 0.4), size),
      ),
    );
  };
  for (let tier = 0; tier < 9; tier++) {
    for (let x = -0.6; x < 11; x += 0.3 + random() * 0.3) {
      boulder(x - tier * 0.05, -0.3 - tier * 0.34 + random() * 0.16, 2.3 + x * 0.06 + wobble(x * 1.1, 5) * 0.3 + tier * 0.12, 0.17 + random() ** 2 * 0.2);
    }
    for (let z = -3.4; z < 2.2; z += 0.32 + random() * 0.3) {
      boulder(-0.8 + z * 0.12 - wobble(z * 1.6, 3) * 0.3 - tier * 0.12, -0.3 - tier * 0.34 + random() * 0.16, z, 0.18 + random() ** 2 * 0.2);
    }
  }
  const stone = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.MeshLambertMaterial({ flatShading: true }),
  );
  stone.castShadow = stone.receiveShadow = true;
  const cliff = repeat(new THREE.Group().add(stone), boulders);
  const stones = ['#a9a2a0', '#c0b4a8', '#928d99', '#b3a79c'].map((hex) => new THREE.Color(hex));
  const face = cliff.children[0] as THREE.InstancedMesh;
  boulders.forEach((_, i) => face.setColorAt(i, stones[Math.floor(random() * stones.length)]));
  scene.add(cliff);

  const blades: THREE.Matrix4[] = [];
  const daisies: THREE.Matrix4[] = [];
  for (let i = 0; i < 1500; i++) {
    const [x, z] = [-1.6 + random() * 11, -3 + random() * 5.6];
    const y = cliffHeight(x, z);
    if (y < -0.2) continue;
    // Keep flowers out of the laps.
    const seat = Math.abs(z) < 0.7 && x > -0.4 && x < 4.8;
    if (i % 6 === 0 && !seat) daisies.push(place(x, y, z, random() - 0.5, 0.7 + random() * 0.6));
    else blades.push(place(x, y, z, random() * 6, seat ? 0.5 : 0.6 + random() * 0.8));
  }
  const blade = new THREE.Mesh(
    new THREE.ConeGeometry(0.022, 0.17, 3).translate(0, 0.06, 0),
    new THREE.MeshLambertMaterial({ color: '#9be04f' }),
  );
  scene.add(repeat(new THREE.Group().add(blade), blades));
  const outline = new THREE.Shape();
  for (let i = 0; i <= 24; i++) {
    const [angle, reach] = [(i / 24) * Math.PI * 2, 0.045 + 0.035 * Math.abs(Math.cos((i / 24) * Math.PI * 6))];
    outline[i ? 'lineTo' : 'moveTo'](Math.cos(angle) * reach, Math.sin(angle) * reach);
  }
  const petals = new THREE.Mesh(
    new THREE.ShapeGeometry(outline).rotateX(-0.45).translate(0, 0.17, 0),
    new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#6b6b7c', side: THREE.DoubleSide }),
  );
  const heart = new THREE.Mesh(
    new THREE.SphereGeometry(0.02, 5, 4).translate(0, 0.175, 0.006),
    new THREE.MeshLambertMaterial({ color: '#ffc02e' }),
  );
  scene.add(repeat(new THREE.Group().add(petals, heart), daisies));
  stand(mert, 1.55, -0.03, 0, FACE_VIEWER);
  stand(king, 3.72, -0.03, -0.1, FACE_VIEWER);
  tree.traverse((node) => {
    if (node instanceof THREE.Mesh) (node.material as THREE.MeshLambertMaterial).color.set('#cdb9a6');
  });
  const editor = buildEditor();
  scene.add(editor.screen);
  stand(tree, 6.7, -0.1, -2.7, -FACE_VIEWER);
  // Real leaves over the smooth crown
  const leaves: THREE.Matrix4[] = [];
  const point = new THREE.Vector3();
  tree.updateMatrixWorld(true);
  tree.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const corners = node.geometry.attributes.position;
    for (let i = 0; i < corners.count; i++) {
      point.fromBufferAttribute(corners, i).applyMatrix4(node.matrixWorld);
      // The low branch on the left has leaves too; the trunk beside it does not.
      if (point.y < 2.7 && (point.y < 1.9 || point.x > 5.7)) continue;
      turn.set(random() * 1.6 - 0.8, random() * 0.8 - 0.4, random() * 6);
      leaves.push(
        new THREE.Matrix4().compose(
          point.clone().add(new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.2).multiplyScalar(0.22)),
          new THREE.Quaternion().setFromEuler(turn),
          new THREE.Vector3().setScalar(0.7 + random() * 0.7),
        ),
      );
    }
  });
  const leafShape = new THREE.Shape().moveTo(0, -0.11).lineTo(0.065, 0).lineTo(0, 0.13).lineTo(-0.065, 0);
  const foliage = repeat(
    new THREE.Group().add(
      new THREE.Mesh(new THREE.ShapeGeometry(leafShape), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide })),
    ),
    leaves,
  );
  const greens = ['#4f9a1f', '#79c02c', '#a6dc3c', '#35802a'].map((hex) => new THREE.Color(hex));
  const crown = foliage.children[0] as THREE.InstancedMesh;
  leaves.forEach((_, i) => crown.setColorAt(i, greens[Math.floor(random() * greens.length)]));
  scene.add(foliage);

  const flock = Array.from({ length: 5 }, (_, i) => {
    const bird = buildGull();
    bird.gull.scale.setScalar(0.75 - i * 0.06);
    scene.add(bird.gull);
    return bird;
  });

  // Leaves by day, fireflies by night
  const drift = new Float32Array(36 * 3);
  const motes = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(drift, 3)),
    new THREE.PointsMaterial({ size: 2, sizeAttenuation: false, fog: false, depthWrite: false }),
  );
  motes.frustumCulled = false;
  scene.add(motes);
  const leafColor = new THREE.Color('#6fae2a');
  const fireflyColor = new THREE.Color('#ffe07a');

  let target = options.dark ? 1 : 0;
  let hour = target;
  let height = 1;
  let shown = { x: 0, y: 0, distance: 1, horizon: 0.5 };
  let hop = -1;
  let scroll = 0;
  const pointer = new THREE.Vector2();
  const lean = new THREE.Vector2();

  function setHour() {
    for (const name of Object.keys(sky) as Tint[]) {
      const [day, dusk, dark] = stops[name];
      if (hour < 0.5) now[name].lerpColors(day, dusk, hour * 2);
      else now[name].lerpColors(dusk, dark, hour * 2 - 1);
    }
    night.value = smoothstep(hour, 0.4, 0.95);
    fog.color.copy(now.fog);
    sun.color.copy(now.sun);
    sun.intensity = between([3.1, 2.4, 1.15], hour);
    air.color.copy(now.air);
    air.groundColor.copy(now.soil);
    air.intensity = between([2.1, 1.7, 1.7], hour);
    screenGlow.intensity = night.value * 5;
    glow.opacity = night.value;
    motes.material.color.lerpColors(leafColor, fireflyColor, night.value);
  }

  function resize() {
    const box = canvas.parentElement!.getBoundingClientRect();
    if (!box.width || !box.height) return;
    height = box.height;
    const phone = box.width <= 700;
    const pixel = phone ? 2 : Math.max(2, Math.round(box.height / 300));
    const aspect = stage.resize(box.width, box.height, pixel);
    // Compose by what must fit at the figures' distance, then shift the lens for the horizon.
    for (const { gull } of flock) gull.visible = !phone;
    const tall = Math.max(4.7, (phone ? 5.3 : 9.4) / aspect);
    const horizon = phone ? 0.7 : 0.6;
    const ground = phone ? 0.93 : 0.8;
    const anchor = phone ? 0.5 : 0.75;
    shown = {
      x: 2.55 - (anchor - 0.5) * tall * aspect,
      y: Math.max(0.7, (ground - horizon) * tall),
      distance: tall / (2 * Math.tan(THREE.MathUtils.degToRad(15))),
      horizon,
    };
    const { width: columns, height: rows } = canvas;
    camera.aspect = aspect;
    camera.setViewOffset(columns, rows, 0, (0.5 - horizon) * rows, columns, rows);
    (heavens.material.uniforms.frame.value as THREE.Vector3).set(columns, rows, horizon);
    settle();
    const bounds = new THREE.Box3().setFromObject(king);
    const [a, b] = [bounds.min.project(camera), bounds.max.project(camera)];
    const [css, rowsCss] = [columns * pixel, rows * pixel];
    options.onKing(
      new DOMRect(((a.x + 1) / 2) * css, ((1 - b.y) / 2) * rowsCss, ((b.x - a.x) / 2) * css, ((b.y - a.y) / 2) * rowsCss),
    );
  }

  function settle() {
    camera.position.set(shown.x + lean.x * 0.5, shown.y + lean.y * 0.18 + scroll * 1.3, shown.distance - scroll * 1.6);
    camera.updateMatrixWorld();
  }

  function pose(seconds: number) {
    time.value = seconds;
    editor.type(seconds);
    const sail = (seconds * 0.55 + 9) % 36;
    ferry.position.set(4 - sail, SEA - 0.22 + Math.sin(seconds * 1.1) * 0.05, -21);
    ferry.rotation.x = Math.sin(seconds * 0.9) * 0.012;
    boat.value.set(ferry.position.x, -21);
    mert.scale.set(1, 1 + Math.sin(seconds * 1.6) * 0.006, 1);
    const jump = hop < 0 ? 0 : clamp((seconds - hop) / 0.55, 0, 1);
    const air = Math.sin(jump * Math.PI);
    king.position.y = -0.03 + air * 0.42;
    king.scale.set(1 - air * 0.04, 1 + Math.sin(seconds * 2.4) * 0.01 + air * 0.07, 1);
    flock.forEach(({ gull, flap }, i) => {
      const angle = seconds * 0.16 + i * 0.42;
      gull.position.set(6 + Math.cos(angle) * (2.8 + i * 0.4), 5.2 + Math.sin(angle * 2 + i) * 0.7 + i * 0.3, -16 + Math.sin(angle) * 6);
      gull.rotation.set(0, -angle, Math.sin(angle * 2) * 0.2);
      flap(Math.sin(seconds * 6 + i * 1.7) * (0.2 + 0.35 * Math.max(0, Math.sin(seconds * 0.7 + i))));
    });
    for (let i = 0; i < drift.length / 3; i++) {
      const seed = i * 7.31;
      const fall = (seconds * (0.05 + (i % 5) * 0.012) + seed) % 1;
      const wind = [6 - fall * 7 + Math.sin(seconds + seed) * 0.4, 4.2 - fall * 4.4, Math.sin(seed) * 2];
      const hover = [
        1 + (((seed * 1.7) % 7) + Math.sin(seconds * 0.5 + seed) * 0.6),
        0.4 + ((seed * 0.77) % 1.8) + Math.sin(seconds * 0.8 + seed * 2) * 0.25,
        Math.cos(seed) * 2,
      ];
      const lit = Math.sin(seconds * 1.7 + seed * 3) > -0.3;
      // A few leaves are enough; the rest wait below ground for the night.
      const hidden = night.value > 0.5 ? !lit : i > 11;
      for (let k = 0; k < 3; k++) drift[i * 3 + k] = hidden ? -50 : lerp(wind[k], hover[k], night.value);
    }
    motes.geometry.attributes.position.needsUpdate = true;
  }

  let started = 0;
  let last = 0;
  function frame(ms: number) {
    const seconds = ms / 1000;
    started ||= seconds;
    const dt = Math.min(0.05, seconds - last);
    last = seconds;
    if (hour !== target) {
      hour = clamp(hour + Math.sign(target - hour) * (dt / 2.2), 0, 1);
      setHour();
    }
    lean.x = damp(lean.x, pointer.x, 3, dt);
    lean.y = damp(lean.y, pointer.y, 3, dt);
    scroll = damp(scroll, clamp(window.scrollY / height, 0, 1), 9, dt);
    if (hop > 0 && seconds - started - hop > 0.6) hop = -1;
    pose(seconds - started);
    settle();
    stage.render(scene, camera);
  }

  let visible = true;
  const animate = () => stage.renderer.setAnimationLoop(visible && !options.still ? frame : null);
  const draw = () => {
    if (!options.still) return;
    hour = target;
    setHour();
    pose(6);
    stage.render(scene, camera);
  };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
  };
  const sizes = new ResizeObserver(() => {
    resize();
    draw();
  });
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    animate();
  });

  setHour();
  resize();
  pose(6);
  stage.render(scene, camera);
  sizes.observe(canvas.parentElement!);
  sight.observe(canvas);
  window.addEventListener('pointermove', onPointer, { passive: true });
  animate();

  return {
    setDark(dark: boolean) {
      target = dark ? 1 : 0;
      draw();
    },
    greet() {
      if (hop < 0) hop = time.value;
    },
    dispose() {
      sizes.disconnect();
      sight.disconnect();
      window.removeEventListener('pointermove', onPointer);
      stage.renderer.setAnimationLoop(null);
      stage.dispose();
    },
  };
}
