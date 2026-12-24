/** The project drawings in motion. Each card is one 1024 × 512 panel of /art/projects.webp. */
const panel = (row: number) => `
vec3 art(vec2 p) { return pick(drawings, clamp(p, vec2(0.), size - 1.) + vec2(0., ${row * 512}.)).rgb; }
float light(vec3 c) { return dot(c, vec3(.3, .5, .2)); }
bool warm(vec3 c) { return c.r > .82 && c.g > .5 && c.b < c.r * .78; }
// One in a few windows is dark at any moment.
float lamp(vec2 cell) { return step(.2, hash(cell + floor(time * .3 + hash(cell + 4.) * 9.))); }
// Lets a drawn star breathe; the wall next to it fills the gaps.
void star(inout vec3 c, vec2 p, vec3 at) {
  if (length(p - at.xy) > at.z) return;
  vec3 wall = art(vec2(at.x + at.z + 4., p.y));
  if (light(c) < light(wall) + .03) return;
  float glow = .5 + .5 * sin(time * (1.4 + hash(at.xy)) + hash(at.yx) * 6.3 + 1.2);
  if (glow < .72 && length(p - at.xy) > at.z * glow * 1.3) c = wall;
}
`;

const drive = `${panel(0)}
// Paints a lane line whose dashes run towards the car.
void lane(inout vec3 c, vec2 p, vec2 far, vec2 near, float wide) {
  float t = (p.y - far.y) / (near.y - far.y);
  if (t < 0. || t > 1.) return;
  float off = abs(p.x - mix(far.x, near.x, t));
  float half_ = mix(1.5, wide, t);
  if (off > half_ + 5.) return;
  c = art(vec2(p.x + 26., p.y));
  if (c.g > .5) c = vec3(.03, .33, .48);
  float depth = 1. / (t * .9 + .1);
  if (off < half_ && fract(depth * 1.1 + time * 1.9) < .52) c = vec3(.45, .97, .93);
}
vec3 paint(vec2 screen) {
  vec2 p = screen;
  float dash = p.x < 520. ? 292. : mix(299., 330., smoothstep(600., 1024., p.x));
  // The cars ahead keep changing their mind.
  p.x -= round(sin(time * .8) * 5. * near(p, vec2(423., 244.), vec2(76., 46.)));
  p.x -= round(sin(time * 1.1 + 2.) * 3. * near(p, vec2(554., 236.), vec2(34., 26.)));
  p.x -= round(sin(time * .9 + 4.) * 2. * near(p, vec2(499., 233.), vec2(26., 18.)));
  // Wet asphalt.
  bool road = p.y > 254. && p.y < dash - 2. && p.x > 170. && !(p.x > 372. && p.x < 474. && p.y < 272.);
  vec3 c = art(road ? p + vec2(round(sin(p.y * 1.3 + time * 5.) * 1.7), 0.) : p);
  if (road || (p.y > 246. && p.y < dash)) {
    lane(c, p, vec2(523., 247.), vec2(487., 297.), 5.);
    lane(c, p, vec2(613., 256.), vec2(724., 315.), 7.);
  }
  // The city rushes by along the rails.
  float reach = abs(p.x - 560.);
  if (p.y > 224. && p.y < dash && c.g > .5 && c.b > .5 && c.r < .75) {
    float pulse = fract(log2(reach + 1.) * 2.2 - time * 1.6);
    c = mix(c * .82, vec3(.85, 1., .98), smoothstep(.7, 1., pulse) * .8);
  }
  if (p.y < 236. && warm(c)) c *= mix(vec3(.4, .5, .7), vec3(1.), lamp(floor(p / vec2(22., 16.))));
  star(c, p, vec3(369., 37., 11.)); star(c, p, vec3(708., 42., 13.)); star(c, p, vec3(984., 44., 6.));

  // The speedometer needle trembles.
  vec2 hub = vec2(420., 417.), arm = p - hub;
  if (length(arm) < 60. && c.r > .5 && c.g < .5 && c.b < .4 && abs(arm.x + arm.y) < 9. && arm.x > 4.) c = vec3(.04, .14, .22);
  float turn = -.785 + sin(time * 1.3) * .1 + sin(time * 7.) * .025 + lively * .35;
  vec2 way = vec2(cos(turn), sin(turn));
  float along = dot(arm, way);
  if (along > 0. && along < 54. && abs(dot(arm, vec2(-way.y, way.x))) < 2.2) c = vec3(.95, .33, .16);

  // Street lamps slide over the dashboard and the hands.
  float sweep = fract(time * .22) * 2200. - 500.;
  if (p.y > dash) c += c * vec3(.5, 1.1, 1.1) * floor(near(p, vec2(sweep, 400.), vec2(230., 330.)) * 5. + bayer(p)) / 5.;

  // Eyes grow heavy, close, and the detector wakes the driver.
  float t = mod(time, 13.);
  float shut = .5 * smoothstep(6., 7.4, t) * smoothstep(8.2, 7.8, t) + smoothstep(8.6, 10.2, t) * smoothstep(10.75, 10.6, t);
  float x = (p.x - 512.) / 512.;
  float slit = mix(430., 70., shut) * (1. - .36 * x * x);
  float lid = (abs(p.y - 262.) - slit) / 46.;
  if (lid > bayer(p)) c = lid > 1. ? vec3(.02, .02, .06) : c * .25;
  float alarm = step(10.6, t);
  if (alarm > 0. && fract(t * 1.6) < .62) {
    vec2 q = p - vec2(512., 168.);
    float side = max(abs(q.x) * .87 - q.y * .5, q.y);
    if (side < 33.) c = side > 29. ? vec3(.12, .05, .1) : vec3(1., .66, .16);
    if (abs(q.x) < 4. && ((q.y > -26. && q.y < 8.) || (q.y > 14. && q.y < 22.))) c = vec3(.12, .05, .1);
    if (p.y > 440. && p.x > 700. && c.r > .7 && c.g < .5) c = vec3(1., .75, .3);
  }
  return c;
}`;

const listen = `${panel(1)}
// A note leaves its place, dissolves near the ceiling and starts again.
void note(inout vec3 c, vec2 p, vec4 box, float i) {
  if (inside(p, box)) c = mix(art(vec2(box.x - 2., p.y)), art(vec2(box.x + box.z + 1., p.y)), (p.x - box.x) / box.z);
  for (float k = 0.; k < 2.; k++) {
    float life = fract(time * .11 + i * .31 + k * .5);
    vec2 q = p + vec2(-round(sin(life * 9. + i) * 7.), round(life * 92. - 34.));
    if (!inside(q, box)) continue;
    vec3 ink = art(q);
    if (min(ink.r, min(ink.g, ink.b)) > .74 && min(smoothstep(0., .2, life), smoothstep(1., .72, life)) > bayer(p)) c = ink;
  }
}
vec3 paint(vec2 screen) {
  vec2 p = screen;
  float beat = pow(.5 + .5 * cos(time * 6.3 + 3.14), 4.);
  // The player and the headphones bounce on the beat.
  float hold = smoothstep(1., .86, length((p - vec2(522., 235.)) / vec2(318., 250.)));
  p.y += round(beat * 3. * hold * smoothstep(430., 380., p.y));
  // Leaves sway above the pot.
  float leaf = smoothstep(842., 890., p.x) * (1. - smoothstep(935., 955., p.x) * smoothstep(245., 262., p.y));
  p += round(leaf * vec2(sin(time * 1.1 + p.y * .018) * 3.4, cos(time * 1.4 + p.x * .03) * 1.8));
  vec3 c = art(p);

  // Reels turn one tooth at a time.
  for (float s = 0.; s < 2.; s++) {
    vec2 q = p - vec2(461. + s * 131.5, 285.5);
    if (length(q) > 21.) continue;
    float a = floor(time * 14.) * .13;
    c = art(p - q + round(mat2(cos(a), -sin(a), sin(a), cos(a)) * q));
  }
  // Tape runs from one reel to the other.
  if (inside(p, vec4(497., 273., 60., 26.)) && fract((p.x - time * 26.) / 15.) < .2) c = mix(c, vec3(.62, .4, .82), .5);
  // The level meter follows the music.
  if (inside(p, vec4(586., 381., 66., 17.))) {
    float bar = floor((p.x - 586.) / 8.25);
    float level = .25 + .75 * abs(sin(time * (3.1 + hash(vec2(bar, 2.)) * 4.) + bar * 1.9)) * (.55 + .45 * beat);
    bool lit = fract((p.x - 586.) / 8.25) < .68 && 1. - (p.y - 381.) / 17. < level;
    c = lit ? mix(vec3(1., .42, .75), vec3(.98, .86, .95), (p.y - 381.) / 17.) : vec3(.17, .08, .36);
  }
  note(c, p, vec4(252., 38., 62., 66.), 0.);
  note(c, p, vec4(765., 58., 62., 60.), 1.);
  star(c, p, vec3(340., 40., 9.)); star(c, p, vec3(243., 136., 13.)); star(c, p, vec3(240., 178., 8.));
  star(c, p, vec3(743., 54., 13.)); star(c, p, vec3(843., 37., 9.)); star(c, p, vec3(813., 177., 15.));
  if (p.x < 182. && p.y > 110. && p.y < 216. && warm(c) && c.b < c.g * .9) c *= mix(vec3(.45, .4, .75), vec3(1.), lamp(floor(p / vec2(12., 15.))));

  // Steam curls up from the mug.
  float up = (312. - p.y) / 96.;
  if (up > 0. && up < 1.) {
    for (float s = 0.; s < 3.; s++) {
      float x = 112. + s * 25. + sin(up * 7. - time * 1.5 + s * 2.) * (3. + up * 11.);
      float body = 1. - abs(p.x - x) / (3. + up * 6.);
      if (body * (1. - up) * smoothstep(0., .12, up) * .9 > bayer(p)) c = mix(c, vec3(1., .88, .98), .62);
    }
  }
  return c;
}`;

const lure = `${panel(2)}
vec2 path(float t, float side) {
  vec2 home = side < 0. ? vec2(226., 94.) : vec2(808., 114.);
  return home + vec2(sin(t * .9) * 74. + sin(t * 2.3) * 10., sin(t * 1.8) * 30. + sin(t * 3.1) * 7.);
}
void bee(inout vec3 c, vec2 p, float side) {
  float t = time * .85 + (side < 0. ? 0. : 3.49);
  // Its trail stays in the air for a moment.
  for (float k = 1.; k < 11.; k++) {
    vec2 dot_ = abs(p - floor(path(floor(t * 7.) / 7. - k / 7. - .3, side)));
    if (max(dot_.x, dot_.y) < (k > 7. ? 1.5 : 2.5)) c = vec3(1., .92, .78);
  }
  vec2 at = floor(path(t, side)), box = side < 0. ? vec2(92., 88.) : vec2(98., 92.);
  float way = path(t + .02, side).x > at.x ? -1. : 1.;
  vec2 q = p - at;
  // Both bees were drawn facing the jar.
  q.x *= way * side;
  // Wings beat above the shoulders.
  float shoulder = -8.;
  if (q.y < shoulder && q.x * side > -14.) q.y = shoulder + (q.y - shoulder) * (fract(time * 11.) < .5 ? 1. : 1.9);
  q = floor(q + box * .5);
  if (!inside(q, vec4(0., 0., box))) return;
  vec4 ink = pick(parts, q + vec2(side < 0. ? 0. : 100., 114.));
  if (ink.a > .5) c = ink.rgb;
}
vec3 paint(vec2 p) {
  vec3 c = art(p);
  if (inside(p, vec4(80., 45., 195., 112.))) c = pick(parts, p - vec2(80., 45.)).rgb;
  if (inside(p, vec4(755., 65., 200., 112.))) c = pick(parts, p - vec2(755., 65.) + vec2(200., 0.)).rgb;
  if (inside(p, vec4(345., 212., 320., 166.))) c = pick(parts, p - vec2(345., 212.) + vec2(0., 208.)).rgb;

  vec2 q = (p - vec2(507., 268.)) / vec2(203., 142.);
  bool jar = length(q) < 1. || (p.y > 372. && p.y < 440. && p.x > 494. && p.x < 716.);
  // Current runs through the traces towards whoever took the bait.
  if (!jar && p.y > 238. && c.r > .85 && c.g > .45 && c.b < .65) {
    float far = length((p - vec2(507., 330.)) * vec2(1., 1.5));
    float pulse = fract(far / 170. - time * (.5 + lively * .5));
    c = mix(c * vec3(.74, .6, .6), vec3(1., .97, .72), smoothstep(.62, .96, pulse) * smoothstep(1., .97, pulse));
  }
  if (p.y < 240. && !jar && warm(c) && (p.x < 180. || p.x > 760.)) c *= mix(vec3(.86, .74, .7), vec3(1.), lamp(floor(p / vec2(30., 40.))));

  // Bubbles climb and pop at the surface.
  if (length(q) < .93 && p.y > 214.) {
    for (float i = 0.; i < 12.; i++) {
      float life = fract(time * (.05 + hash(vec2(i, 1.)) * .05) + hash(vec2(i, 2.)));
      float r = 4. + floor(hash(vec2(i, 3.)) * 7.);
      vec2 at = floor(vec2(388. + mod(i * 61., 178.) + sin(time * 1.3 + i * 2.) * 4., 372. - life * 152.));
      if (i > 9.) at.x += 250. - mod(i * 61., 178.) + (i - 10.) * 12.;
      float d = length(p - at);
      if (abs(d - r) < 1.3) c = vec3(1., .74, .2);
      else if (d < r) c = mix(c, vec3(1., .6, .1), .25);
      if (length(p - at + r * .42) < r * .26 + .6) c = vec3(1., .97, .85);
    }
  }
  // Honey keeps flowing down the thread and into the puddle.
  if (p.x > 588. && p.x < 611. && p.y > 270. && p.y < 392. && c.g > .45) {
    float flow = fract((p.y - time * 46.) / 58.);
    c = mix(c, vec3(1., .95, .55), smoothstep(.72, 1., flow) * .75);
  }
  float ring = length((p - vec2(604., 402.)) * vec2(.42, 1.6)) / 46.;
  if (jar && p.y > 384. && c.g > .55 && abs(ring - fract(time * .8)) < .06) c = mix(c, vec3(1., .96, .6), .7);
  // Light plays on the glass.
  if (length(q) < .97 && c.b > .55) c *= .88 + .12 * sin(time * 1.7 + p.x * .05);

  star(c, p, vec3(294., 33., 17.)); star(c, p, vec3(323., 78., 15.)); star(c, p, vec3(294., 157., 23.));
  star(c, p, vec3(694., 85., 13.)); star(c, p, vec3(725., 112., 9.)); star(c, p, vec3(727., 163., 19.)); star(c, p, vec3(784., 48., 8.));
  bee(c, p, -1.);
  bee(c, p, 1.);
  return c;
}`;

export const cardPaint: Record<string, string> = {
  'drowsiness-detection': drive,
  'tune-mosaic': listen,
  honeypot: lure,
};
