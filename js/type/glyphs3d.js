// The title as real 3D particle text (Three.js), for the deep acts (IV–VI). The title's letters are drawn once into
// an offscreen canvas exactly where the page lays them out, sampled into a few thousand points, and those points
// live in a 3D scene over the stage whose camera is set so the z = 0 plane matches the page pixel for pixel: when
// every point has landed, the particle title sits exactly on the page title, and the page text takes over.
// The motion itself is in the vertex shaders (one per act); GSAP drives their uniforms (js/type/deep.js).
//   shaft  (IV): points climb a shaft from far below, spiralling, bottom row first, as square ASCII cells; the
//                block they land in swings up from lying flat (the perspective shift); each cell flashes as it locks.
//   signal (V):  points sit on a carrier line (static, then a tuned wave), drawn three times (red, cyan, white,
//                pulled apart); they jump to the letters band by band in steps, each band torn sideways until it locks.
//   core  (VI):  points orbit on a tilted accretion disk around the centre and fall in on spirals onto the letters;
//                a second set of glyph-dust stays a disk, collapses, and later rings the name as a halo; a flash and
//                a shockwave ring (that shoves the letters) at the collapse; a heartbeat that swells the name.

const VERT_HEAD = `
uniform float uSize, uScale, uTime;
attribute vec3 aTarget; attribute vec4 aSeed; attribute float aDelay;
float hash(float n){ return fract(sin(n) * 43758.5453); }
`;
const FRAG_CELL = `
uniform vec3 uColor; varying float vA; varying float vHot;
void main(){
  vec2 q = abs(gl_PointCoord - .5);
  if (max(q.x, q.y) > .44) discard;
  gl_FragColor = vec4(mix(uColor, vec3(1.), vHot), vA);
}`;
const FRAG_DOT = `
uniform vec3 uColor; varying float vA; varying float vHot;
void main(){
  float d = length(gl_PointCoord - .5);
  if (d > .5) discard;
  float s = smoothstep(.5, .05, d);
  gl_FragColor = vec4(mix(uColor, vec3(1.), vHot), vA * s);
}`;

const SHADERS = {
  shaft: `${VERT_HEAD}
uniform float uP, uH, uFade, uLag, uEcho;
varying float vA; varying float vHot;
void main(){
  float k = clamp((uP - uLag - aDelay) / .6, 0., 1.);
  float e = 1. - pow(1. - k, 4.);
  vec3 start = vec3(aTarget.x * .2 + (aSeed.x - .5) * 180., -uH * .55 - aSeed.y * uH * 1.5, -300. - aSeed.z * 1500.);
  vec3 pos = mix(start, aTarget, e);
  float ang = aSeed.w * 6.2831 + (1. - e) * 5.;
  float rr = (1. - e) * (60. + aSeed.x * 160.);
  pos += vec3(cos(ang) * rr, 0., sin(ang) * rr);
  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (1.5 + (1. - e) * 3.2) * uScale / -mv.z;
  vHot = smoothstep(.86, 1., k) * (1. - smoothstep(.0, .3, uP - aDelay - .6)) + (1. - e) * .25;
  vA = k > 0. ? (.45 + .55 * e) * uFade * uEcho * (uEcho < 1. ? (1. - e) : 1.) : 0.;
}`,
  signal: `${VERT_HEAD}
uniform float uAmp, uNoise, uTune, uSnap, uTear, uSplit, uCy, uX0, uX1, uFade;
varying float vA; varying float vHot;
void main(){
  float u = clamp((aTarget.x - uX0) / (uX1 - uX0), 0., 1.);
  float env = sin(u * 3.14159);
  float fr = floor(uTime * 24.);
  float wave = sin(u * (18. + 40. * uTune) + uTime * 14.) * uAmp * (1. - uTune);
  float nz = (hash(aSeed.x * 97. + fr) - .5) * 2. * uAmp * uNoise;
  vec3 line = vec3(aTarget.x, uCy + (wave + nz) * env, (aSeed.z - .5) * 30.);
  float k = clamp((uSnap - aDelay) / .35, 0., 1.);
  k = floor(k * 6.) / 6.;
  vec3 pos = mix(line, aTarget, k);
  pos.x += (hash(aSeed.w * 13. + floor(uTime * 18.)) - .5) * uTear * (1. - k) * 240. + uSplit * (1. - k * .7);
  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (1.25 + .6 * (1. - k)) * uScale / -mv.z;
  vHot = (1. - k) * .25;
  vA = uFade * (.45 + .55 * k);
}`,
  core: `${VERT_HEAD}
uniform float uP, uTilt, uReach, uShock, uBeat, uFade, uLand;
uniform vec3 uC;
varying float vA; varying float vHot;
vec3 disk(float r, float a){ float s = sin(uTilt), c = cos(uTilt); vec3 p = vec3(cos(a) * r, 0., sin(a) * r); return vec3(p.x, -p.z * s, p.z * c); }
void main(){
  float k = clamp((uP - aDelay) / 1.7, 0., 1.); // all landed a good half second before the collapse
  float e = k * k * (3. - 2. * k) * k;
  float r0 = mix(.25, 1., aSeed.x) * uReach, r = r0 * (1. - e);
  float a = aSeed.y * 6.2831 + uTime * .9 * pow(120. / max(r, 25.), .9) * (1. - e) + (1.3 + aSeed.z) * 6.2831 * e;
  vec3 pos = mix(uC, aTarget, e) + disk(r, a);
  vec2 d = aTarget.xy - uC.xy; float dist = length(d);
  float rho = uShock * uReach * 1.5;
  pos.xy += normalize(d + 1e-4) * 46. * exp(-pow((dist - rho) / 46., 2.)) * (1. - uShock) * step(.001, uShock);
  pos = uC + (pos - uC) * (1. + .07 * uBeat);
  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  // landed, every point is one crisp square cell on a grid (the name reads as a sharp mosaic, not a haze)
  gl_PointSize = uSize * (.8 + 2. * (1. - e)) * uScale / -mv.z;
  vHot = (1. - e) * .6 + uBeat * .25;
  vA = (k > 0. ? 1. : 0.) * uFade * mix(.7, 1., e);
}`,
  wall: `${VERT_HEAD}
uniform float uRun, uWall, uR, uDeep, uDust; uniform vec3 uC;
varying float vA; varying float vHot;
void main(){
  float a = floor(aSeed.y * 30.) / 30. * 6.2831 + floor(aSeed.z * 50.) * .05;
  float z = -mod(floor(aSeed.z * 50.) / 50. * uDeep + uRun, uDeep);
  float j = (aSeed.x - .5) * .05;
  vec3 pos = uC + vec3(cos(a + j) * uR, sin(a + j) * uR, z + 40.);
  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uDust * 2.4 * uScale / -mv.z;
  float f = clamp(1. + z / uDeep, 0., 1.);
  vHot = pow(f, 5.) * .7;
  vA = uWall * (.15 + .85 * f * f) * (.45 + .55 * aSeed.w);
}`,
  dust: `${VERT_HEAD}
uniform float uTilt, uReach, uFall, uHalo, uHaloR, uDisk, uBeat, uDust;
uniform vec3 uC; uniform vec2 uBox;
varying float vA; varying float vHot;
vec3 disk(float r, float a){ float s = sin(uTilt), c = cos(uTilt); vec3 p = vec3(cos(a) * r, 0., sin(a) * r); return vec3(p.x, -p.z * s, p.z * c); }
void main(){
  float r0 = mix(.06, 1., pow(aSeed.x, 1.6)) * uReach;
  float hm = sqrt(uHalo);
  float r = mix(r0 * uFall, uHaloR * (1. + aSeed.x * .55), hm);
  float a = aSeed.y * 6.2831 + uTime * mix(.9 * pow(120. / max(r, 25.), 1.2), .25 + aSeed.z * .2, uHalo);
  vec3 pos = uC + disk(r, a) * vec3(1., 1. + uHalo * 1.6, 1.) + vec3(0., (aSeed.w - .5) * 16. * (1. - uHalo * .5), 0.);
  pos = uC + (pos - uC) * (1. + .05 * uBeat);
  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  float near = 1. - clamp(r / uReach, 0., 1.);
  float front = .5 + .5 * step(0., sin(a));
  gl_PointSize = uDust * (.7 + aSeed.z * 1.1) * (1. + near * 1.2) * uScale / -mv.z;
  vHot = near * near * near * uDisk + uBeat * uHalo * .4;
  vec2 q = abs(pos.xy - uC.xy) - uBox; float clear = smoothstep(0., 16., max(q.x, q.y)); // keep off the letters
  vA = smoothstep(3., 22., r) * (uDisk * (.3 + .7 * near) + uHalo * uHalo * .22 * (.55 + .45 * sin(uTime * 2. + aSeed.w * 6.28))) * front * step(1.5, r) * mix(1., clear, max(uHalo, smoothstep(.75, .3, uFall))); // the disk keeps off the name as it forms
}`,
  ring: `${VERT_HEAD}
uniform float uTilt, uReach, uShock, uDust; uniform vec3 uC;
varying float vA; varying float vHot;
void main(){
  float rho = uShock * uReach * 1.5 * (aSeed.z < .5 ? 1. : .72) + (aSeed.x - .5) * 14. * (1. + uShock * 2.);
  float a = aSeed.y * 6.2831;
  float s = sin(uTilt), c = cos(uTilt);
  vec3 pos = uC + vec3(cos(a) * rho, -sin(a) * rho * s, sin(a) * rho * c);
  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uDust * (2.2 + 3. * (1. - uShock)) * uScale / -mv.z;
  vHot = 1. - uShock;
  vA = pow(1. - uShock, 1.3) * step(.001, uShock) * step(uShock, .999);
}`,
  flash: `${VERT_HEAD}
uniform float uFlash; uniform vec3 uC;
varying float vA; varying float vHot;
void main(){
  vec4 mv = modelViewMatrix * vec4(uC, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uFlash * 900.;
  vHot = 1.; vA = uFlash;
}`
};

// where the title's letters are on the page, as points in stage pixels
function sample(h, sr, W, H, target, jit = .4) {
  const chars = [...h.querySelectorAll('tx-c')];
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const cs = getComputedStyle(h);
  g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const m = g.measureText('Mg'), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (const c of chars) {
    const r = c.getBoundingClientRect(), cx = r.left - sr.left + r.width / 2, cy = r.top - sr.top + r.height / 2;
    g.fillText(c.dataset.ch, cx, cy + (asc - desc) / 2);
    x0 = Math.min(x0, r.left - sr.left); x1 = Math.max(x1, r.right - sr.left); y0 = Math.min(y0, r.top - sr.top); y1 = Math.max(y1, r.bottom - sr.top);
  }
  x0 = Math.max(0, Math.floor(x0 - 2)); y0 = Math.max(0, Math.floor(y0 - 2)); x1 = Math.min(W, Math.ceil(x1 + 2)); y1 = Math.min(H, Math.ceil(y1 + 2));
  const w = x1 - x0, hh = y1 - y0;
  if (w <= 0 || hh <= 0) return { pts: [], step: 2, box: { x0, y0, x1, y1 } };
  const d = g.getImageData(x0, y0, w, hh).data;
  let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) ink++;
  const step = Math.min(4, Math.max(1, Math.sqrt(ink / target)));
  const pts = [];
  for (let y = 0; y < hh; y += step) for (let x = 0; x < w; x += step) {
    const xi = Math.floor(x), yi = Math.floor(y);
    if (d[(yi * w + xi) * 4 + 3] > 120) pts.push([x0 + x + (Math.random() - .5) * step * jit, y0 + y + (Math.random() - .5) * step * jit]);
  }
  return { pts, step, box: { x0, y0, x1, y1 } };
}

export function glyphs3d(THREE, { el, h, mode, color }) {
  const stage = el.parentElement, sr = stage.getBoundingClientRect();
  const W = stage.clientWidth, H = stage.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  const { pts, step, box } = sample(h, sr, W, H, W < 600 ? 3800 : 6500, mode === 'core' ? 0 : .4);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: false });
  renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
  const cv = renderer.domElement; cv.className = 'tx-fx tx-3d'; cv.setAttribute('aria-hidden', 'true');
  stage.append(cv);
  const scene = new THREE.Scene(), fov = 35, dist = (H / 2) / Math.tan(fov * Math.PI / 360);
  const camera = new THREE.PerspectiveCamera(fov, W / H, 1, dist * 6);
  camera.position.set(0, 0, dist); camera.lookAt(0, 0, 0);
  const world = (x, y) => [x - W / 2, H / 2 - y];
  const group = new THREE.Group(); scene.add(group);
  const common = { uSize: { value: step * 1.3 * dpr }, uScale: { value: dist }, uTime: { value: 0 } };

  function points(n, fill, shader, frag, uniforms, blending = THREE.AdditiveBlending) {
    const g = new THREE.BufferGeometry();
    const target = new Float32Array(n * 3), seed = new Float32Array(n * 4), delay = new Float32Array(n);
    for (let i = 0; i < n; i++) fill(i, target, seed, delay);
    g.setAttribute('position', new THREE.BufferAttribute(target, 3));
    g.setAttribute('aTarget', new THREE.BufferAttribute(target, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    g.setAttribute('aDelay', new THREE.BufferAttribute(delay, 1));
    const m = new THREE.ShaderMaterial({ vertexShader: SHADERS[shader], fragmentShader: frag, uniforms: { ...common, ...uniforms },
      transparent: true, depthWrite: false, depthTest: false, blending });
    const p = new THREE.Points(g, m); p.frustumCulled = false;
    return p;
  }
  const [bx0, by1] = world(box.x0, box.y0), [bx1, by0] = world(box.x1, box.y1); // by0 = bottom, by1 = top in world
  const glyph = (i, t, s, dl, delayOf) => {
    const [x, y] = world(pts[i][0], pts[i][1]);
    t[i * 3] = x; t[i * 3 + 1] = y; t[i * 3 + 2] = 0;
    s[i * 4] = Math.random(); s[i * 4 + 1] = Math.random(); s[i * 4 + 2] = Math.random(); s[i * 4 + 3] = Math.random();
    dl[i] = delayOf(x, y, i, s);
  };
  const col = new THREE.Color(color);
  const u = {}; // uniforms the caller animates
  const parts = [];

  if (mode === 'shaft') {
    Object.assign(u, { uP: { value: 0 }, uH: { value: H }, uFade: { value: 1 }, uColor: { value: col } });
    const yn = y => (y - by0) / Math.max(1, by1 - by0);
    const geoFill = (i, t, s, dl) => glyph(i, t, s, dl, (x, y) => yn(y) * .45 + Math.random() * .3);
    // the block lies flat at first, hinged on the title's bottom edge; two lagging echoes trail each cell
    const lead = points(pts.length, geoFill, 'shaft', FRAG_CELL, { ...u, uLag: { value: 0 }, uEcho: { value: 1 } });
    for (const [lag, echo] of [[.09, .5], [.18, .28]]) {
      const e = new THREE.Points(lead.geometry, new THREE.ShaderMaterial({ vertexShader: SHADERS.shaft, fragmentShader: FRAG_CELL,
        uniforms: { ...common, ...u, uLag: { value: lag }, uEcho: { value: echo } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
      e.frustumCulled = false; e.position.y = -by0; group.add(e); parts.push(e);
    }
    lead.position.y = -by0; group.position.y = by0; group.add(lead); parts.push(lead);
    const [wcx, wcy] = world((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2);
    Object.assign(u, { uRun: { value: 0 }, uWall: { value: 0 }, uR: { value: Math.max(W, H) * .42 }, uDeep: { value: dist * 3 }, uDust: { value: 2.6 * dpr },
      uC: { value: new THREE.Vector3(wcx, wcy, 0) } });
    const wall = points(W < 600 ? 3200 : 5200, (i, t, s, dl) => { for (let j = 0; j < 4; j++) s[i * 4 + j] = Math.random(); dl[i] = 0; },
      'wall', FRAG_CELL, { ...u, uColor: { value: new THREE.Color('#5fa8a8') } });
    scene.add(wall); parts.push(wall);
  } else if (mode === 'signal') {
    const K = 8, [, cy] = world(0, (box.y0 + box.y1) / 2);
    Object.assign(u, { uAmp: { value: 0 }, uNoise: { value: 1 }, uTune: { value: 0 }, uSnap: { value: 0 }, uTear: { value: 1 },
      uCy: { value: cy }, uX0: { value: bx0 }, uX1: { value: bx1 }, uFade: { value: 1 } });
    const order = [...Array(K).keys()].sort(() => Math.random() - .5);
    const fill = (i, t, s, dl) => glyph(i, t, s, dl, (x, y, j, ss) => {
      const b = Math.min(K - 1, Math.floor((1 - (y - by0) / Math.max(1, by1 - by0)) * K));
      ss[j * 4 + 3] = b; return order[b] / K * .7;
    });
    // three passes pulled apart: red, cyan, then white on top
    for (const [c, k] of [['#ff2850', -1], ['#28dcff', 1], ['#e9f7f6', 0]]) {
      const p = points(pts.length, fill, 'signal', FRAG_CELL, { ...u, uSplit: { value: 0 }, uColor: { value: new THREE.Color(c) } });
      p.userData.k = k; group.add(p); parts.push(p);
    }
    u.split = v => parts.forEach(p => { p.material.uniforms.uSplit.value = v * p.userData.k; });
  } else if (mode === 'core') {
    const [cx, cy] = world((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2);
    const C = new THREE.Vector3(cx, cy, 0);
    Object.assign(u, { uP: { value: 0 }, uTilt: { value: .34 }, uReach: { value: Math.max(W, H) * .6 }, uShock: { value: 0 },
      uBeat: { value: 0 }, uFade: { value: 1 }, uLand: { value: 0 }, uC: { value: C }, uColor: { value: col },
      uFall: { value: 1 }, uHalo: { value: 0 }, uHaloR: { value: (box.x1 - box.x0) * .62 + 30 }, uBox: { value: new THREE.Vector2((box.x1 - box.x0) / 2 + 6, (box.y1 - box.y0) / 2 + 6) }, uDisk: { value: 0 }, uFlash: { value: 0 }, uDust: { value: 2.4 * dpr } });
    const dust = points(W < 600 ? 2600 : 4200, (i, t, s, dl) => { for (let j = 0; j < 4; j++) s[i * 4 + j] = Math.random(); dl[i] = 0; },
      'dust', FRAG_DOT, u);
    const text = points(pts.length, (i, t, s, dl) => glyph(i, t, s, dl, () => Math.random() * .6), 'core', FRAG_CELL, u, THREE.NormalBlending);
    const ring = points(1600, (i, t, s, dl) => { s[i * 4] = Math.random(); s[i * 4 + 1] = Math.random(); s[i * 4 + 2] = Math.random(); dl[i] = 0; }, 'ring', FRAG_DOT, u);
    const flash = points(1, (i, t, s, dl) => { dl[i] = 0; }, 'flash', FRAG_DOT, u);
    group.add(dust, text, ring, flash); parts.push(dust, text, ring, flash);
  }

  let alive = true;
  return {
    u, group, camera, count: pts.length,
    render(t) { if (!alive) return; common.uTime.value = t; renderer.render(scene, camera); },
    dispose() {
      if (!alive) return; alive = false;
      new Set(parts.map(p => p.geometry)).forEach(g => g.dispose()); parts.forEach(p => p.material.dispose());
      renderer.dispose(); renderer.forceContextLoss(); cv.remove();
    }
  };
}
