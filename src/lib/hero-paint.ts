/**
 * The view from the cliff in motion. `map` holds the layers: red is water (85), foreground (170)
 * or King (255); green is how much the wind moves a pixel; blue is how close it is.
 * `parts*` hold the ferry, gulls and leaves, plus the scenery that was hidden behind the ferry.
 * `puffs` has the clouds, two rows of cells that are three pixels wide.
 * `shore*` cover everything above the waterline with another place; `past*` is the place before.
 */
export const heroPaint = `
const vec4 FERRY = vec4(380., 588., 460., 190.);
const float WATERLINE = 641.;
float label(vec2 p) { return pick(map, p).r * 255.; }

// Each drawing pixel turns to night at its own moment, like dithered dusk.
vec3 hour(vec4 day, vec4 dark, vec2 p) {
  float turn = clamp(night * 1.12 - bayer(p) * .12, 0., 1.);
  vec3 color = mix(day.rgb, dark.rgb, turn);
  float dusk = 4. * night * (1. - night);
  return mix(color, color * vec3(1.12, .74, .72) + vec3(.16, .03, .05), dusk * .75);
}
vec4 part(vec2 q) {
  vec4 day = pick(partsDay, q), dark = pick(partsNight, q);
  return vec4(hour(day, dark, q), night < .5 ? day.a : dark.a);
}

// What stands behind the ferry, at the chosen place. A new place arrives block by block.
vec4 behind(sampler2D art, sampler2D parts, sampler2D shore, sampler2D past, vec2 p) {
  if (p.y < WATERLINE) {
    vec4 far = hash(floor(p / 12.)) < change ? pick(shore, p) : pick(past, p);
    if (far.a > .5) return far;
  }
  return inside(p, FERRY) ? pick(parts, p - FERRY.xy) : pick(art, p);
}
vec4 day(vec2 p) { return behind(dayArt, partsDay, shoreDay, pastDay, p); }
vec4 dark(vec2 p) { return behind(nightArt, partsNight, shoreNight, pastNight, p); }
vec3 scenery(vec2 p) { return hour(day(p), dark(p), p); }

float noise(vec2 p) {
  vec2 cell = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(cell), hash(cell + vec2(1., 0.)), f.x), mix(hash(cell + vec2(0., 1.)), hash(cell + 1.), f.x), f.y);
}

// Two rows of drawn clouds pass by. More of them join as the sky fills up.
void clouds(inout vec3 color, vec2 p) {
  float heavy = max(rain, snow * .6);
  vec3 lit = mix(mix(vec3(.99, .99, .97), vec3(.8, .86, .9), heavy), vec3(.35, .32, .62), night);
  vec3 shade = mix(mix(vec3(.76, .87, .95), vec3(.58, .67, .75), heavy), vec3(.17, .16, .4), night);
  for (float row = 1.; row >= 0.; row--) {
    vec2 cell = floor(vec2(p.x + floor(time * (7. - row * 4.)), p.y) / 3.);
    vec4 puff = pick(puffs, vec2(mod(cell.x, 1024.), cell.y + row * 110.));
    // The alpha of a cloud tells how much open sky it leaves.
    if (puff.a > 1. - cloud + (bayer(cell) - .5) * .09 && puff.a > .01) color = mix(shade, lit, puff.r);
  }
}

// The light under a covered sky.
void overcast(inout vec3 color, float far) {
  float gloom = max(max(cloud * .5, rain * .8), max(snow * .6, fog * .7));
  // Lit windows and street lamps keep their glow.
  gloom *= 1. - night * .8 * smoothstep(.02, .2, color.r - color.b);
  float grey = dot(color, vec3(.3, .55, .15));
  color = mix(color, grey * mix(vec3(.95, 1.01, 1.05), vec3(.8, .86, 1.25), night), gloom * mix(.34, .95, far));
  color *= 1. - gloom * mix(.1 + far * .08, .22, night);
}

// Banks of mist in flat steps between the cliff and the far shore.
void mist(inout vec3 color, vec2 p, float kind) {
  if (kind > 120.) return;
  vec2 at = vec2(p.x * .0032 - time * .03, p.y * .012 + time * .01);
  float veil = fog * smoothstep(250., 600., p.y) * (kind > 60. ? .75 : 1.) * (.6 + .5 * noise(at) + .25 * noise(at * 2.3));
  veil = floor(veil * 7. + bayer(p)) / 7.;
  color = mix(color, mix(vec3(.88, .94, .96), vec3(.24, .26, .5), night), clamp(veil, 0., .88));
}

// Slanted streaks in three depths.
void downpour(inout vec3 color, vec2 p, float kind) {
  vec3 water = mix(vec3(.93, .98, 1.), vec3(.62, .7, 1.), night);
  for (float i = 0.; i < 3.; i++) {
    float wide = 9. + i * 8., tall = 70. + i * 46.;
    float x = p.x + floor(p.y * (.1 + wind * .3)) + i * 37.;
    float column = floor(x / wide), y = p.y / tall - time * (3.4 + i * .5) - hash(vec2(column, i)) * 9.;
    if (hash(vec2(column + i * 31., floor(y))) < rain * .3 && mod(x, wide) < 1. + step(1.5, i) && fract(y) > .72) color = mix(color, water, .34 + i * .13);
  }
  // Rings on the water, splashes on the ground.
  if (kind > 60.) {
    vec2 cell = floor(p / vec2(26., 9.)), q = p - (cell + .5) * vec2(26., 9.);
    float beat = time * 1.7 + hash(cell) * 9., t = fract(beat);
    if (hash(cell + floor(beat) * .7) < rain * .36) {
      bool ring = kind < 120. && abs(q.y) < 1. && abs(abs(q.x) - floor(t * 10.)) < 2.;
      bool splash = kind > 120. && p.y > 660. && t < .4 && abs(abs(q.x) - floor(t * 9.)) < 1. && abs(q.y + floor(t * 10.)) < 1.;
      if (ring || splash) color = mix(color, water, .75 * (1. - t));
    }
  }
}

void flakes(inout vec3 color, vec2 p) {
  for (float i = 0.; i < 4.; i++) {
    float wide = 34. + i * 17.;
    vec2 q = p + vec2(p.y * wind * .9 + time * 9., -time * (34. + i * 17.));
    q.x += sin(time * .8 + floor(q.y / wide) * 2.4) * 9.;
    vec2 cell = floor(q / wide), at = q - cell * wide;
    vec2 spot = floor(vec2(hash(cell + i * 13.), hash(cell + 40. + i)) * (wide - 6.));
    float big = 2. + floor(i * .8);
    if (hash(cell + 70. + i) < snow * .8 && inside(at, vec4(spot, big, big))) color = mix(vec3(1.), vec3(.8, .85, 1.), night);
  }
}

// Snow settles where the ground, the leaves and the two friends face the sky.
void settle(inout vec3 color, vec2 p, float kind) {
  if (kind < 120.) return;
  float deep = snow * 7. * (.55 + .9 * noise(p * .11));
  float above = 99.;
  for (float i = 1.; i < 7.; i++) if (label(p - vec2(0., i)) < 120.) { above = i; break; }
  bool ground = p.y > 640. && kind < 200. && color.g > color.r * .82 && color.g > color.b * 1.12;
  float powder = noise(p * vec2(.05, .16)) * .7 + noise(p * vec2(.21, .5)) * .3;
  if (above < deep || (ground && powder + (bayer(p) - .5) * .16 > 1. - snow * .52)) {
    color = mix(color, mix(vec3(.96, .99, 1.), vec3(.55, .62, .92), night), above < deep - 1. || ground ? .94 : .6);
  }
}

// Straight pieces between random points.
float crook(float y, float seed, float piece, float reach) {
  float n = floor(y / piece);
  return (mix(hash(vec2(n, seed)), hash(vec2(n + 1., seed)), fract(y / piece)) - .5) * reach;
}

// One soft flash and a bolt, never more often than every nine seconds.
void lightning(inout vec3 color, vec2 p, float kind) {
  float round9 = floor(time / 9.), t = fract(time / 9.) * 9.;
  float flash = storm * step(.3, hash(vec2(round9, 4.))) * smoothstep(.55, 0., t);
  if (flash <= 0.) return;
  float x = 300. + hash(vec2(round9, 1.)) * 900. + crook(p.y, round9, 52., 110.) + crook(p.y, round9 + 5., 17., 30.);
  float arm = x + (p.y - 330.) * 1.1 + crook(p.y, round9 + 9., 21., 34.);
  bool bolt = p.y < 560. && abs(p.x - x) < (p.y < 330. ? 2.6 : 1.6);
  if (kind < 60. && (bolt || (p.y > 330. && p.y < 450. && abs(p.x - arm) < 1.3))) color = vec3(1., .98, .9);
  else color = mix(color, vec3(.86, .88, 1.), flash * (kind < 60. ? .42 : .16));
}

void over(inout vec3 color, vec4 top) { if (top.a > .5) color = top.rgb; }

void gull(inout vec3 color, vec2 p, vec4 box, float i) {
  float t = time * (.05 + i * .008) + i * .37;
  vec2 at = vec2(1210. - i * 40. + sin(t * 6.28) * 150., 215. + i * 34. + sin(t * 12.56 + i) * 22.);
  float way = cos(t * 6.28) > 0. ? -1. : 1.;
  // Wings beat in bursts, then glide.
  float beat = mix(1., cos(time * 9. + i * 2.), smoothstep(.1, .5, sin(time * .7 + i * 2.1)));
  vec2 q = p - floor(at);
  q.y = q.y / (sign(beat) * max(abs(beat), .3));
  q.x *= way;
  q = floor(q + box.zw * .5);
  if (inside(q, vec4(0., 0., box.zw))) over(color, part(box.xy + q));
}

void leaf(inout vec3 color, vec2 p, float i) {
  float fall = fract(time * .045 + i * .23);
  vec2 at = vec2(1730. - i * 45. - fall * 520. + sin(time * 1.1 + i * 2.) * 26., 90. + i * 34. + fall * 600.);
  float a = floor(sin(time * 1.6 + i * 1.7) * 5.) * .22;
  vec2 q = p - floor(at);
  if (abs(q.x) > 30. || abs(q.y) > 30.) return;
  q = floor(mat2(cos(a), -sin(a), sin(a), cos(a)) * q + vec2(21., 17.));
  float n = mod(i, 3.);
  if (inside(q, vec4(0., 0., 42., 32.)) && fall < .92) over(color, part(vec2(160. + n * 50., 384.) + q));
}

vec3 paint(vec2 screen) {
  vec4 here = pick(map, screen);
  vec2 p = screen + round(-pointer * here.b * vec2(7., 3.));

  // A breeze runs through leaves, bushes and flowers.
  float gust = .65 + .35 * sin(time * .5 + p.x * .004);
  vec2 sway = vec2(sin(time * 1.5 + p.x * .021 + p.y * .013), cos(time * 1.9 + p.x * .017 - p.y * .02) * .6);
  p += round(here.g * gust * sway * (2.6 + wind * 5.6));

  // King breathes, pants, looks around and wags his tail.
  float glad = max(lively, smoothstep(.55, .8, sin(time * .45)));
  p.y += round(sin(time * 2.2) * 1.5 * near(p, vec2(1580., 540.), vec2(95., 120.)));
  p += round(vec2(sin(time * .6) * 2.2, sin(time * .83) * 2.6) * near(p, vec2(1562., 425.), vec2(95., 82.)));
  p.y -= round((.5 + .5 * sin(time * 9.)) * 3.4 * near(p, vec2(1519., 451.), vec2(20., 18.)));
  p.y += round((.5 + .5 * mix(sin(time * 3.), sin(time * 11.), glad)) * mix(5., 15., glad) * smoothstep(1660., 1800., p.x) * smoothstep(565., 625., p.y) * smoothstep(690., 660., p.y) * step(1500., p.x) * smoothstep(1859., 1815., p.x));

  // Mert nods to his own rhythm and types.
  p.y += round(sin(time * 1.15) * 1.6 * near(p, vec2(1425., 350.), vec2(90., 84.)));
  p.y += round(max(0., sin(time * 13. + floor(time * 1.7) * 2.)) * 2. * step(.35, fract(time * .19)) * near(p, vec2(1322., 527.), vec2(30., 17.)));

  float shade = 1.;
  // King leaves the ground when someone calls him.
  float up = floor(hop * 30.);
  float kind = label(p);
  if (up > 0.) {
    if (label(p + vec2(0., up)) > 250.) { p.y += up; kind = 255.; }
    else if (kind > 250.) { p.y = min(p.y + 44., 700. + mod(p.y, 9.)); kind = 170.; shade = .66; }
  }

  vec2 calm = p;
  bool water = kind > 60. && kind < 120.;
  if (water && !(p.y > 746. && p.x < 770.)) {
    float close = (p.y - 640.) / 205.;
    p.x += round(sin(p.y * .55 + time * 1.7) * (.4 + wind * 1.2 + close * 2.6) + sin(p.y * .19 - time * .9) * 1.4);
    if (label(p) < 60. || label(p) > 120.) p = screen;
  }
  // High wisps of cloud drift across the empty sky.
  bool sky = kind < 60. && p.y < 112. && p.x < 1235.;
  vec2 drift = sky ? vec2(mod(p.x + floor(time * 5.), 1235.), p.y) : p;
  vec3 color = shade * (sky ? hour(day(label(drift) > 60. ? p : drift), dark(p), p) : scenery(p));
  float bright = min(color.r, min(color.g, color.b));

  if (kind < 60.) {
    // Violet above, apricot at the horizon while the sun goes down.
    float dusk = smoothstep(0., .5, night) * smoothstep(1., .5, night) * smoothstep(620., 420., p.y);
    color = mix(color, mix(vec3(.38, .3, .66), vec3(1., .62, .42), smoothstep(0., 560., p.y)) * (.68 + .6 * dot(color, vec3(.3, .5, .2))), dusk * .85);
    if (night > .9 && p.y < 420. && bright > .42 && !inside(p, vec4(1140., 70., 120., 115.)) && (p.x < 1150. || p.y < 90.)) {
      vec2 cell = floor(p / 13.);
      color *= .55 + .6 * abs(sin(time * (.5 + hash(cell)) + hash(cell + 9.) * 40.));
    }
    // Someone is always going to bed, someone else is getting up.
    if (night > .8 && p.y > 548. && p.x < 1240. && color.r > .62 && color.b < color.r * .72) {
      vec2 cell = floor(p / vec2(9., 11.));
      float mood = hash(cell + floor(time * .16 + hash(cell + 5.) * 9.));
      color *= mood > .86 ? vec3(.34, .3, .5) : vec3(1.);
    }
  }
  if (kind < 60. && p.y < 330. && cloud > .1) clouds(color, p);
  overcast(color, kind < 60. ? 1. : kind < 120. ? .7 : .2);
  if (water) {
    // Sunlight and moonlight break on the waves.
    vec2 cell = floor(vec2(p.x / 15. + hash(vec2(floor(p.y / 2.), 1.)) * 7., p.y / 2.));
    float spark = hash(cell + floor(time * 2.2 + hash(cell) * 6.) * .37);
    float lane = mix(near(p, vec2(420., 720.), vec2(430., 130.)), near(p, vec2(560., 730.), vec2(330., 120.)), night);
    if (spark > .996 - lane * .022 * (1. - .7 * cloud) && fract(p.x / 15. + hash(vec2(floor(p.y / 2.), 1.)) * 7.) < .25 + hash(cell + 3.) * .5) color = mix(color, mix(vec3(.93, 1., 1.), vec3(1., .82, .42), night), .8);
  }

  // The ferry crosses behind the bushes, the cliff and Mert.
  if (kind < 120.) {
    float trip = mod(time * 13. + 620., 1900.) - 620.;
    vec2 q = calm - FERRY.xy - vec2(-floor(trip), floor(sin(time * 1.4) * 1.2));
    if (inside(q, vec4(0., 0., 460., 118.))) over(color, part(q + vec2(0., 190.)));
    vec2 back = vec2(q.x + round(sin(p.y * .9 + time * 3.) * 3.), 208. - q.y);
    if (water && q.y > 106. && inside(back, vec4(0., 20., 190., 90.))) {
      vec4 twin = part(back + vec2(0., 190.));
      if (twin.a > .5) color = mix(color, twin.rgb * mix(vec3(1.), vec3(1.1, .82, .42), night), mix(.2, .5 * step(.35, hash(vec2(floor(p.x / 5.), p.y))), night));
    }
  }

  if (kind < 60.) {
    gull(color, p, vec4(0., 430., 68., 34.), 0.);
    gull(color, p, vec4(72., 430., 38., 24.), 1.);
    gull(color, p, vec4(144., 430., 56., 28.), 2.);
  }

  // Code appears line by line, then the next file opens.
  if (p.y > 455. && p.y < 513. && p.x > 1244. + (p.y - 453.) * .24 && p.x < 1326. + (p.y - 453.) * .26 && kind > 150.) {
    float line = floor((p.y - 455.) / 4.9), typed = mod(time * 1.4 + 13., 19.);
    float across = (p.x - 1244. - (p.y - 453.) * .24) / 82.;
    if (line > floor(typed) || (line == floor(typed) && across > fract(typed))) color = mix(vec3(.13, .14, .24), vec3(.1, .13, .27), night);
  }

  if (snow > .02) settle(color, p, kind);
  if (fog > .02) mist(color, p, kind);
  if (storm > .02) lightning(color, p, kind);
  if (snow < .3) for (float i = 0.; i < 4.; i++) leaf(color, p, i);
  if (rain > .02) downpour(color, screen, kind);
  if (snow > .02) flakes(color, screen);
  return color;
}`;
