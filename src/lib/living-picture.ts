import { calm, type Sky } from '@/lib/sky';

/**
 * Plays an illustration as a shader. The canvas has the pixel size of the drawing and every
 * effect moves whole drawing pixels, so the picture stays exactly as sharp as the original.
 */
export type LivingPicture = {
  set: (values: Partial<Mood>) => void;
  /**
   * Puts other drawings into the `shore…` samplers, or nothing for null, while `change` runs from
   * 0 to 1. What was there before moves to the `past…` samplers.
   */
  swap: (images: Record<string, string | null>) => Promise<void>;
  dispose: () => void;
};
type Mood = Sky & { night: number; lively: number };

const head = `#version 300 es
precision highp float; precision highp int;
uniform vec2 size, pointer;
uniform float time, night, lively, hop, change, rain, snow, cloud, fog, storm, wind;
out vec4 ink;
float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 43.7); }
float bayer(vec2 q) {
  ivec2 p = ivec2(q); int x = p.x & 3, y = (p.x ^ p.y) & 3;
  return (float((y & 1) << 3 | (x & 1) << 2 | (y & 2) | (x & 2) >> 1) + .5) / 16.;
}
// Falls from 1 at the centre to 0 at the edge of an ellipse.
float near(vec2 p, vec2 at, vec2 reach) { return smoothstep(1., 0., length((p - at) / reach)); }
bool inside(vec2 p, vec4 box) { return p.x >= box.x && p.y >= box.y && p.x < box.x + box.z && p.y < box.y + box.w; }
vec4 pick(sampler2D art, vec2 p) { return texelFetch(art, ivec2(clamp(p, vec2(0.), vec2(textureSize(art, 0)) - 1.)), 0); }
`;

/** Decodes off the main thread. The label map must arrive byte for byte, so nothing converts it. */
async function load(url: string | null) {
  if (!url) return null;
  const reply = await fetch(url);
  if (!reply.ok) throw new Error(url + ' answered ' + reply.status);
  return createImageBitmap(await reply.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
}

export async function playPicture(
  canvas: HTMLCanvasElement,
  options: {
    size: [number, number];
    /** Sampler name to file; null leaves it empty. */
    images: Record<string, string | null>;
    /** GLSL that defines `vec3 paint(vec2 p)`, with p in drawing pixels from the top left. */
    paint: string;
    still: boolean;
    mood?: Partial<Mood>;
    /** Element whose pointer the picture follows; the window when left out. */
    follow?: HTMLElement;
    /** How much faster time runs while the pointer is on the picture. */
    rush?: number;
    /** Seconds that a change of `night` takes. */
    dusk?: number;
  },
): Promise<LivingPicture> {
  const { size, still, follow, rush = 0, dusk = 2 } = options;
  const names = Object.keys(options.images);
  const pictures = await Promise.all(names.map((name) => load(options.images[name])));
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL 2 is unavailable');
  [canvas.width, canvas.height] = size;

  const program = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }'],
    [
      gl.FRAGMENT_SHADER,
      head +
        names.map((name) => 'uniform sampler2D ' + name + ';\n').join('') +
        options.paint +
        '\nvoid main() { ink = vec4(paint(vec2(floor(gl_FragCoord.x), size.y - 1. - floor(gl_FragCoord.y))), 1.); }',
    ],
  ] as const;
  for (const [type, source] of sources) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  // Drivers can take a second over a large shader; asking too early would freeze the page.
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const reason = gl.getAttachedShaders(program)!.map((shader) => gl.getShaderInfoLog(shader)).join('\n');
    throw new Error('Picture shader: ' + reason);
  }
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const unit = Object.fromEntries(names.map((name, index) => [name, index]));
  function show(name: string, picture: ImageBitmap | null) {
    gl!.activeTexture(gl!.TEXTURE0 + unit[name]);
    if (picture) gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, picture);
    else gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, 1, 1, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, new Uint8Array(4));
    picture?.close();
    gl!.uniform1i(at(name), unit[name]);
  }
  names.forEach((name, index) => {
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    show(name, pictures[index]);
  });
  gl.uniform2f(at('size'), ...size);
  gl.viewport(0, 0, ...size);

  const goal: Mood = { ...calm, night: 0, lively: 0, ...options.mood };
  const now = { ...goal, change: 1, hop: 0, time: 0 };
  const levels = (Object.keys(now) as (keyof typeof now)[]).map((name) => [name, at(name)] as const);
  const pointer = at('pointer');
  const eye = { x: 0, y: 0 };
  const aim = { x: 0, y: 0 };
  let hopped = -9;
  let asked = 0;
  function draw() {
    now.hop = Math.sin(Math.min(1, Math.max(0, (now.time - hopped) / 0.5)) * Math.PI);
    for (const [name, slot] of levels) gl!.uniform1f(slot, now[name]);
    gl!.uniform2f(pointer, eye.x, eye.y);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  let frame = 0;
  let last = 0;
  const loop = (ms: number) => {
    frame = requestAnimationFrame(loop);
    // Drawn pixels look right at 30 frames, and phones stay cool.
    if (ms - last < 30) return;
    const dt = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    now.time += dt * (1 + now.lively * rush);
    now.change = Math.min(1, now.change + dt / 1.2);
    const ease = 1 - Math.exp(-dt * 4);
    now.night += Math.sign(goal.night - now.night) * Math.min(Math.abs(goal.night - now.night), dt / dusk);
    now.lively += (goal.lively - now.lively) * ease;
    eye.x += (aim.x - eye.x) * ease;
    eye.y += (aim.y - eye.y) * ease;
    // The weather turns slowly.
    for (const kind of Object.keys(calm) as (keyof Sky)[]) now[kind] += (goal[kind] - now[kind]) * ease * 0.25;
    draw();
  };
  draw();

  const quiet = new AbortController();
  // Phones may take the graphics card back; the still drawing underneath takes over.
  canvas.addEventListener('webglcontextlost', () => (canvas.style.visibility = 'hidden'), { signal: quiet.signal });
  const sight = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
  });
  sight.observe(canvas);
  if (!still) {
    const { signal } = quiet;
    const onMove = (event: Event) => {
      const { clientX, clientY, pointerType } = event as PointerEvent;
      if (pointerType !== 'mouse') return;
      const box = follow?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
      aim.x = ((clientX - box.left) / box.width) * 2 - 1;
      aim.y = ((clientY - box.top) / box.height) * 2 - 1;
      if (follow) goal.lively = 1;
    };
    (follow ?? window).addEventListener('pointermove', onMove, { passive: true, signal });
    follow?.addEventListener('focus', () => (goal.lively = 1), { signal });
    for (const type of ['pointerleave', 'blur']) {
      follow?.addEventListener(type, () => (goal.lively = aim.x = aim.y = 0), { signal });
    }
  }

  return {
    set(values) {
      if (values.lively && !goal.lively && now.time - hopped > 0.6) hopped = now.time;
      Object.assign(goal, values);
      if (still) {
        Object.assign(now, values);
        draw();
      }
    },
    async swap(images) {
      const turn = ++asked;
      const fresh = await Promise.all(Object.values(images).map(load));
      if (turn !== asked) return;
      Object.keys(images).forEach((name, index) => {
        const past = name.replace('shore', 'past');
        [unit[name], unit[past]] = [unit[past], unit[name]];
        gl.uniform1i(at(past), unit[past]);
        show(name, fresh[index]);
      });
      now.change = still ? 1 : 0;
      if (still) draw();
    },
    dispose() {
      asked++;
      cancelAnimationFrame(frame);
      sight.disconnect();
      quiet.abort();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
