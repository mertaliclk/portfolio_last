/**
 * Plays an illustration as a shader. The canvas has the pixel size of the drawing and every
 * effect moves whole drawing pixels, so the picture stays exactly as sharp as the original.
 */
export type LivingPicture = { set: (values: Partial<Mood>) => void; dispose: () => void };
type Mood = { night: number; lively: number };

const head = `#version 300 es
precision highp float; precision highp int;
uniform vec2 size, pointer; uniform float time, night, lively, hop;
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

function load(url: string) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}

export async function playPicture(
  canvas: HTMLCanvasElement,
  options: {
    size: [number, number];
    /** Sampler name to file. */
    images: Record<string, string>;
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const reason = gl.getAttachedShaders(program)!.map((shader) => gl.getShaderInfoLog(shader)).join('\n');
    throw new Error('Picture shader: ' + reason);
  }
  gl.useProgram(program);
  // The label map must arrive byte for byte.
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  pictures.forEach((picture, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.uniform1i(gl.getUniformLocation(program, names[unit]), unit);
  });
  const at = (name: string) => gl.getUniformLocation(program, name);
  const slots = { time: at('time'), night: at('night'), lively: at('lively'), hop: at('hop'), pointer: at('pointer') };
  gl.uniform2f(at('size'), ...size);
  gl.viewport(0, 0, ...size);

  const goal: Mood = { night: 0, lively: 0, ...options.mood };
  const now = { ...goal, x: 0, y: 0 };
  const aim = { x: 0, y: 0 };
  let seconds = 0;
  let hopped = -9;
  function draw() {
    const jump = Math.min(1, Math.max(0, (seconds - hopped) / 0.5));
    gl!.uniform1f(slots.time, seconds);
    gl!.uniform1f(slots.night, now.night);
    gl!.uniform1f(slots.lively, now.lively);
    gl!.uniform1f(slots.hop, Math.sin(jump * Math.PI));
    gl!.uniform2f(slots.pointer, now.x, now.y);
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
    seconds += dt * (1 + now.lively * rush);
    const ease = 1 - Math.exp(-dt * 4);
    now.night += Math.sign(goal.night - now.night) * Math.min(Math.abs(goal.night - now.night), dt / dusk);
    now.lively += (goal.lively - now.lively) * ease;
    now.x += (aim.x - now.x) * ease;
    now.y += (aim.y - now.y) * ease;
    draw();
  };
  draw();

  const quiet = new AbortController();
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
      if (values.lively && !goal.lively && seconds - hopped > 0.6) hopped = seconds;
      Object.assign(goal, values);
      if (still) {
        Object.assign(now, values);
        draw();
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      sight.disconnect();
      quiet.abort();
      gl.deleteProgram(program);
      for (let unit = 0; unit < names.length; unit++) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.deleteTexture(gl.getParameter(gl.TEXTURE_BINDING_2D));
      }
    },
  };
}
