/**
 * The Bosphorus drawing in motion. `map` holds the layers: red is water (85), foreground (170)
 * or King (255); green is how much the wind moves a pixel; blue is how close it is.
 * `parts*` hold the ferry, gulls and leaves, plus the scenery that was hidden behind them.
 */
export const heroPaint = `
const vec4 FERRY = vec4(380., 588., 460., 190.);
float label(vec2 p) { return pick(map, p).r * 255.; }

// Each drawing pixel turns to night at its own moment, like dithered dusk.
vec3 hour(vec4 day, vec4 dark, vec2 p) {
  float turn = clamp(night * 1.12 - bayer(p) * .12, 0., 1.);
  vec3 color = mix(day.rgb, dark.rgb, turn);
  float dusk = 4. * night * (1. - night);
  return mix(color, color * vec3(1.12, .74, .72) + vec3(.16, .03, .05), dusk * .75);
}
vec3 art(vec2 p) { return hour(pick(dayArt, p), pick(nightArt, p), p); }
vec4 part(vec2 q) {
  vec4 day = pick(partsDay, q), dark = pick(partsNight, q);
  return vec4(hour(day, dark, q), night < .5 ? day.a : dark.a);
}

// Whether one of the still gulls covers this pixel or touches it.
bool drawn(vec2 p, vec4 box, float column) {
  vec2 q = p - box.xy;
  if (!inside(q, vec4(-2., -2., box.zw + 4.))) return false;
  for (float i = 0.; i < 9.; i++) {
    vec2 r = q + (vec2(mod(i, 3.), floor(i / 3.)) - 1.) * 2.;
    if (inside(r, vec4(0., 0., box.zw)) && max(pick(partsDay, r + vec2(column, 430.)).a, pick(partsNight, r + vec2(column, 430.)).a) > .5) return true;
  }
  return false;
}

// Things that travel leave the clean scenery behind.
vec3 scenery(vec2 p) {
  if (inside(p, FERRY)) return part(p - FERRY.xy).rgb;
  if (inside(p, vec4(1095., 196., 170., 114.)) && (drawn(p, vec4(1152., 202., 68., 34.), 0.) || drawn(p, vec4(1218., 230., 38., 24.), 72.) || drawn(p, vec4(1100., 276., 56., 28.), 144.))) return art(p - vec2(78., 0.));
  if (inside(p, vec4(1594., 256., 42., 34.))) return part(p - vec2(1594., 256.) + vec2(0., 384.)).rgb;
  if (inside(p, vec4(1546., 318., 46., 36.))) return part(p - vec2(1546., 318.) + vec2(50., 384.)).rgb;
  if (inside(p, vec4(1614., 344., 42., 32.))) return part(p - vec2(1614., 344.) + vec2(100., 384.)).rgb;
  return art(p);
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
  p += round(here.g * gust * sway * 4.);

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
    p.x += round(sin(p.y * .55 + time * 1.7) * (.7 + close * 2.6) + sin(p.y * .19 - time * .9) * 1.4);
    if (label(p) < 60. || label(p) > 120.) p = screen;
  }
  // High wisps of cloud drift across the empty sky.
  bool sky = kind < 60. && p.y < 112. && p.x < 1235.;
  vec2 drift = sky ? vec2(mod(p.x + floor(time * 5.), 1235.), p.y) : p;
  vec3 color = shade * (sky ? hour(pick(dayArt, label(drift) > 60. ? p : drift), pick(nightArt, p), p) : scenery(p));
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
  if (water) {
    // Sunlight and moonlight break on the waves.
    vec2 cell = floor(vec2(p.x / 15. + hash(vec2(floor(p.y / 2.), 1.)) * 7., p.y / 2.));
    float spark = hash(cell + floor(time * 2.2 + hash(cell) * 6.) * .37);
    float lane = mix(near(p, vec2(420., 720.), vec2(430., 130.)), near(p, vec2(560., 730.), vec2(330., 120.)), night);
    if (spark > .996 - lane * .022 && fract(p.x / 15. + hash(vec2(floor(p.y / 2.), 1.)) * 7.) < .25 + hash(cell + 3.) * .5) color = mix(color, mix(vec3(.93, 1., 1.), vec3(1., .82, .42), night), .8);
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

  for (float i = 0.; i < 4.; i++) leaf(color, p, i);
  return color;
}`;
