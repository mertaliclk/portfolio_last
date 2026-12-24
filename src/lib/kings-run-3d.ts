import * as THREE from 'three';
import { loadGltf, loadModel, PixelStage } from '@/lib/pixel-stage';
import { boneHeight } from '@/lib/jump';

/** The game counts in the pixels of its 400 × 155 drawing; this many make one world unit. */
const UNIT = 20;
const WIDE = 400 / UNIT;
const TALL = 155 / UNIT;
const GROUND = 25 / UNIT;
const AWAY = 16;
/** King's middle in the drawing, half way between the first and last crate that can hit him. */
const KING = 78 / UNIT;
const PLANK = 24 / UNIT;

type Run = {
  height: number;
  velocity: number;
  crate: number;
  distance: number;
  bone: number;
  treat: number;
};

/**
 * The far shore of the hero drawing at its own pixel size, with the water in front of it.
 * /art/run-view.webp holds the shore at sunset, the shore at night and both ferries.
 */
async function buildView() {
  const drawing = await new THREE.TextureLoader().loadAsync('/art/run-view.webp');
  drawing.colorSpace = THREE.SRGBColorSpace;
  drawing.minFilter = drawing.magFilter = THREE.NearestFilter;
  drawing.generateMipmaps = drawing.flipY = drawing.premultiplyAlpha = false;
  const uniforms = {
    drawing: { value: drawing },
    size: { value: new THREE.Vector2(1, 1) },
    zoom: { value: 1 },
    time: { value: 0 },
    travelled: { value: 0 },
    night: { value: 0 },
  };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: 'void main() { gl_Position = vec4(position.xy, .99999, 1.); }',
      fragmentShader: `
        uniform sampler2D drawing; uniform vec2 size; uniform float zoom, time, travelled, night;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        vec4 texel(float x, float y) { return texelFetch(drawing, ivec2(x, y), 0); }
        // The shore runs on by mirroring itself, folded at the middle of Galata Tower. Up is counted from the waterline.
        vec4 shore(float x, float up) {
          x = mod(x, 1160.);
          x = x < 580. ? x : 1159. - x;
          float y = clamp(219. - up, 0., 219.);
          return mix(texel(x, y), texel(x, y + 220.), night);
        }
        void ferry(inout vec3 c, float x, float y, float fade) {
          x += mod(travelled * .5 + time * 5. + 160., size.x / zoom + 420.) - size.x / zoom - 160.;
          if (x < 0. || x > 154. || y < 0. || y > 58.) return;
          vec4 ship = mix(texel(x, 440. + y), texel(x + 155., 440. + y), step(.5, night));
          if (ship.a > .5) c = mix(c, ship.rgb, fade);
        }
        void main() {
          vec2 p = floor(gl_FragCoord.xy / zoom);
          vec2 view = floor(size / zoom);
          float waterline = floor(view.y * .36);
          float up = p.y - waterline, away = floor(travelled * .22);
          vec3 c;
          if (up >= 0.) {
            vec4 art = shore(p.x + away, up);
            c = art.rgb;
            if (art.a < .75) {
              // The sun sinks behind the domes; the moon hangs in the same place.
              vec2 q = p - vec2(floor(view.x * .74), waterline + min(92., (view.y - waterline) * .72));
              float disc = length(q);
              vec3 sun = mix(c, vec3(1., .74, .38), pow(smoothstep(80., 20., disc), 2.) * .5);
              sun = disc < 21. ? vec3(1., .88, .55) : sun;
              vec3 moon = c + vec3(.035, .04, .1) * pow(smoothstep(64., 10., disc), 2.);
              moon = disc < 14. && length(q - vec2(-6., 4.)) > 12. ? vec3(1., .88, .56) : moon;
              c = mix(sun, moon, night);
            }
          } else {
            float down = -up, depth = down / waterline;
            float row = floor(down / (1. + floor(depth * 2.6)));
            // Water close by moves faster than water far away.
            float x = p.x + travelled * mix(.25, 1.3, depth);
            float slide = sin(row * 1.9 + time * 2.1) * (1. + depth * 4.);
            vec3 mirror = shore(p.x + away + floor(slide), down * 1.7).rgb;
            vec3 water = mix(mix(vec3(.36, .22, .42), vec3(.12, .13, .33), depth), mix(vec3(.018, .035, .17), vec3(.006, .012, .08), depth), night);
            c = mix(water, mirror, mix(.5, .14, depth));
            float cell = floor((x + hash(vec2(row, 1.)) * 60. + slide * 2.) / mix(9., 26., depth));
            float spark = hash(vec2(cell, row + floor(time * 1.6 + hash(vec2(cell, row)) * 5.) * 7.));
            float lane = smoothstep(.34, 0., abs(p.x / view.x - .74));
            if (spark > .93 - lane * .22) c = mix(c, mix(vec3(1., .6, .36), vec3(.95, .68, .3), night), .3 + lane * .4);
          }
          ferry(c, p.x, 49. - up - 6., 1.);
          if (up < -6.) ferry(c, p.x + floor(sin(up * 1.3 + time * 3.) * 2.), 49. + up + 6., .22);
          gl_FragColor = vec4(c, 1.);
        }`,
      depthWrite: false,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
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

/** Draws the run in 3D. It only reads the game state, so the rules stay in one place. */
export async function createKingsRun(canvas: HTMLCanvasElement, run: () => Run, still: boolean) {
  const [king, { animations }, bone, view] = await Promise.all([
    loadModel('king-walk', 1.9),
    loadGltf('king-walk'),
    loadModel('bone', 0.95),
    buildView(),
  ]);
  const stage = new PixelStage(canvas);
  stage.renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const middle = TALL / 2 - GROUND;
  const camera = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(TALL / 2 / AWAY)), 1, 1, 60);
  camera.position.set(WIDE / 2, middle + 1.6, AWAY);
  camera.lookAt(WIDE / 2, middle, 0);

  const sun = new THREE.DirectionalLight('#ffe2b0', 3);
  sun.position.set(2, 14, 9);
  sun.target.position.set(9, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 512);
  sun.shadow.bias = -0.003;
  sun.shadow.normalBias = 0.06;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 7, bottom: -7, far: 40 });
  const air = new THREE.HemisphereLight('#ffd3e4', '#7a5590', 2.2);
  // Warm lantern light keeps King and the next crate easy to see after dark.
  const lantern = new THREE.PointLight('#ffb765', 0, 18, 1.4);
  lantern.position.set(KING + 3, 3.4, 3.5);
  scene.add(sun, sun.target, air, lantern);

  // Bring both coats up to the brightness of the drawing.
  for (const [model, tint] of [[king, '#ffeedd'], [bone, '#fff6e8']] as const) {
    model.traverse((node) => {
      if (node instanceof THREE.Mesh) node.material.color.set(tint).multiplyScalar(1.5);
    });
  }

  const crate = buildCrate();
  const dock = buildDock();
  king.rotation.order = 'ZYX';
  bone.children[0].position.y -= 0.475;
  bone.rotation.order = 'YXZ';
  scene.add(view.mesh, crate, dock, king, bone);

  const mixer = new THREE.AnimationMixer(king);
  const [walk] = animations;
  mixer.clipAction(walk).play();

  const isNight = () => (document.documentElement.classList.contains('dark') ? 1 : 0);
  const shades = [
    [sun.color, '#ffe2b0', '#a9bcff'],
    [air.color, '#ffd3e4', '#7f92e8'],
    [air.groundColor, '#7a5590', '#2a2a66'],
  ].map(([color, day, dark]) => ({
    color: color as THREE.Color,
    day: new THREE.Color(day as string),
    dark: new THREE.Color(dark as string),
  }));
  let night = isNight();
  let lean = 0;
  function draw(seconds: number, dt: number) {
    const { height, velocity, crate: ahead, distance, bone: treasure, treat } = run();
    const travelled = distance / UNIT;
    night = still ? isNight() : THREE.MathUtils.damp(night, isNight(), 3, dt);
    for (const { color, day, dark } of shades) color.lerpColors(day, dark, night);
    sun.intensity = 3 - night * 1.7;
    air.intensity = 2.2 - night * 0.9;
    lantern.intensity = night * 34;

    // Paws keep time with the planks, and stretch out while he is in the air.
    if (!height) mixer.setTime((travelled * 0.36) % walk.duration);
    lean = THREE.MathUtils.damp(lean, height ? THREE.MathUtils.clamp(velocity / 900, -0.3, 0.34) : 0, 18, dt);
    king.position.set(KING, height / UNIT + (height ? 0 : Math.abs(Math.sin(travelled * 2.2)) * 0.07), 0);
    king.rotation.set(0, Math.PI / 2 - 0.2, lean);
    crate.position.x = (ahead + 9) / UNIT;
    dock.position.x = -(travelled % (PLANK * 2));
    // A caught bone pops up over King's head and is gone.
    bone.position.set(
      treat ? KING + 0.5 : treasure / UNIT,
      (treat ? height / UNIT + 2 + (1 - treat) : boneHeight / UNIT) + Math.sin(seconds * 4) * 0.08,
      0,
    );
    bone.rotation.set(0, treat ? seconds * 14 : Math.sin(seconds * 2) * 0.7, 1.2);
    bone.scale.setScalar(treat ? Math.max(0.01, Math.sin(treat * Math.PI) * 1.3) : 1);
    view.uniforms.time.value = seconds;
    view.uniforms.travelled.value = distance;
    view.uniforms.night.value = night;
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
    const { width, height } = contentRect;
    if (!width) return;
    // Small screens still get enough pixels for the whole shoreline.
    const fine = Math.min(3, Math.max(Math.round(devicePixelRatio), Math.ceil(520 / width)));
    camera.aspect = stage.resize(width, height, 1 / fine);
    camera.updateProjectionMatrix();
    view.uniforms.size.value.set(canvas.width, canvas.height);
    view.uniforms.zoom.value = Math.max(1, Math.floor(canvas.width / 500));
    draw(still ? 0 : performance.now() / 1000, 0);
  });
  sight.observe(field);
  sizes.observe(field);

  return {
    dispose() {
      cancelAnimationFrame(frame);
      sight.disconnect();
      sizes.disconnect();
      view.uniforms.drawing.value.dispose();
      stage.dispose();
    },
  };
}
