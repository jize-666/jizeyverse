// II.8 · Fossils (PRD §5): school, as three fossils in the rock at the bottom of the soil, in the order the layers
// were laid down: the deepest and oldest is SD (a trilobite), then SMP (an ammonite), and nearest the top SMK
// (a leaf imprint). Each sits in its own stone nodule under a crust of dust.
// Brushing: sweep side to side over a stone (mouse: just move over it; touch: a sideways scrub, so a vertical
// swipe still scrolls the page, touch-action: pan-y). Specks of dust fly off; once most of it is gone the rest
// blows away and the stone lifts out of its socket in 3D: it comes toward you, tilts with the pointer (or sways on
// its own) and its specimen tag (school, years) comes up beside it.
// The 3D look is our own relief lighting: every stone is a height field (nodule dome + the fossil's ribs, segments
// or veins) turned into normals once; each frame lights it from a lamp that follows the brush, then the tilt, so
// the ridges catch the light as it moves. Plain 2D canvas, no library (Act II is above the middle).
// Nothing waits for the game: scrolling on brushes any stone still covered; keyboard: Enter on a stone uncovers
// it. Reduced motion: the stones are already clean and lifted, nothing sways.
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k * k * (3 - 2 * k);
const sstep = (a, b, x) => ease(clamp((x - a) / (b - a)));
const M = 26;          // margin around a stone inside its canvas (room for flying dust)
const GW = 34, GH = 26; // dust grid per stone
const KINDS = ['leaf', 'ammonite', 'trilobite']; // the order of fossils.items: SMK, SMP, SD

// value noise + fbm, ours
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y, s) => vnoise(x, y, s) * .5 + vnoise(x * 2.1, y * 2.1, s + 1) * .25 + vnoise(x * 4.3, y * 4.3, s + 2) * .125 + vnoise(x * 8.7, y * 8.7, s + 3) * .0625;

// the fossil's own relief in stone units (x, y about -1..1 across the stone's short side): { h, m } m = how much
// of this point is fossil (tint and shine)
function relief(kind, x, y) {
  if (kind === 'ammonite') {
    const R = .74, r = Math.hypot(x, y), th = Math.atan2(y, x);
    if (r > R + .02) return null;
    const w = Math.log(R / Math.max(r, .015)) / Math.log(1 / .58) + th / (Math.PI * 2), f = w - Math.floor(w);
    const tube = Math.pow(Math.sin(Math.PI * f), .65);
    const rib = Math.cos(th * 34 + f * 2.6);
    const m = sstep(R + .02, R - .03, r);
    const umb = r < .09 ? -.05 * (1 - r / .09) : 0;
    return { h: m * (tube * .17 + tube * rib * .022 - .02) + umb, m };
  }
  if (kind === 'trilobite') {
    const e = (x * x) / (.78 * .78) + (y * y) / (.5 * .5);
    if (e > 1.05) return null;
    const m = sstep(1.02, .9, e), ay = Math.abs(y);
    const axial = sstep(.2, .12, ay) * sstep(-.5, -.38, x);
    const thorax = sstep(-.44, -.32, x) * sstep(.5, .38, x);
    const seg = .5 + .5 * Math.cos((x + .38 - (ay > .12 ? (ay - .12) * .45 : 0)) * Math.PI * 2 * 5.2); // pleurae sweep back
    const pyg = sstep(.38, .5, x) * (.5 + .5 * Math.cos((x - .44) * Math.PI * 2 * 7));
    const head = sstep(-.3, -.42, x) * Math.sqrt(clamp(1 - ((x + .36) ** 2) / .18 - (y * y) / .23));
    const glab = Math.max(0, 1 - Math.hypot((x + .58) / .14, y / .13));
    const eyes = Math.max(0, 1 - Math.hypot((x + .5) / .07, (ay - .22) / .06));
    const h = m * (.06 + .08 * Math.sqrt(1 - Math.min(1, e)) + .07 * axial + thorax * (.022 * seg + .008 * axial * seg) + pyg * .02 + head * .05 + glab * .08 + eyes * .06);
    return { h, m };
  }
  // leaf: an imprint (pressed into the stone), a carbon film with a midrib and veins
  const a = -.42, ca = Math.cos(a), sa = Math.sin(a), u = x * ca - y * sa, v = x * sa + y * ca;
  if (u > .82 && u < 1.06 && Math.abs(v) < .022) return { h: -.03, m: 1 }; // the stalk
  if (u < -.86 || u > .86) return null;
  const hw = .36 * Math.pow(Math.sin(Math.PI * (u + .86) / 1.72), .8), av = Math.abs(v);
  if (av > hw + .03) return null;
  const m = sstep(hw + .01, hw - .025, av);
  const rib = Math.exp(-((v / .016) ** 2));
  const vein = sstep(.82, 1, Math.cos(Math.PI * 2 * ((u - av * 1.25) * 7.5))) * sstep(.02, .05, av);
  const tooth = .5 + .5 * Math.cos(u * 60);
  return { h: m * (-.075 + .028 * rib + .009 * vein) - .008 * tooth * sstep(hw - .03, hw, av), m };
}

const TINT = { leaf: [44, 30, 20], ammonite: [192, 138, 84], trilobite: [74, 64, 56] };
const SHINE = { leaf: .18, ammonite: .55, trilobite: .35 };

function stone(kind, sw, sh, res, seed) {
  const w = Math.max(8, Math.round(sw * res)), h = Math.max(8, Math.round(sh * res)), S = Math.min(w, h) / 2;
  const rx = (w / 2) / S * .94, ry = (h / 2) / S * .94;
  const H = new Float32Array(w * h), A = new Float32Array(w * h), F = new Float32Array(w * h);
  const alb = new Float32Array(w * h * 3), sh_ = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + .5 - w / 2) / S, y = (j + .5 - h / 2) / S, k = j * w + i;
    const ang = Math.atan2(y / ry, x / rx);
    const edge = .93 + (vnoise(Math.cos(ang) * 1.6 + 7, Math.sin(ang) * 1.6 + 7, seed) - .5) * .16;
    const d = Math.hypot(x / rx, y / ry) / edge;
    if (d > 1.02) continue;
    A[k] = clamp((1 - d) * S * .9 + .5);
    const rough = fbm(x * 2.6 + seed, y * 2.6, seed) * .08 + fbm(x * 11, y * 11, seed + 9) * .018;
    let hh = Math.sqrt(Math.max(0, 1 - d * d)) * .32 + rough;
    const f = relief(kind, x, y);
    let m = 0;
    if (f) { hh += f.h; m = f.m; }
    H[k] = hh; F[k] = m;
    const n = fbm(x * 1.7 - seed, y * 1.7, seed + 4), sp = hash(i, j, seed) > .985 ? .14 : 0;
    const base = [150 + n * 34 - sp * 120, 136 + n * 30 - sp * 110, 112 + n * 24 - sp * 90];
    const t = TINT[kind], mm = m * (.82 + .18 * fbm(x * 6, y * 6, seed + 2));
    for (let c = 0; c < 3; c++) alb[k * 3 + c] = base[c] * (1 - mm) + t[c] * mm;
    sh_[k] = .06 + SHINE[kind] * m;
  }
  // normals (relief exaggerated a little so it reads at small sizes)
  const N = new Float32Array(w * h * 3), kz = S * 1.15;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i; if (!A[k]) continue;
    const hl = H[j * w + Math.max(0, i - 1)], hr = H[j * w + Math.min(w - 1, i + 1)];
    const hu = H[Math.max(0, j - 1) * w + i], hd = H[Math.min(h - 1, j + 1) * w + i];
    const nx = -(hr - hl) * kz / 2, ny = -(hd - hu) * kz / 2, l = Math.hypot(nx, ny, 1);
    N[k * 3] = nx / l; N[k * 3 + 1] = ny / l; N[k * 3 + 2] = 1 / l;
  }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d'), img = cx.createImageData(w, h);
  let last = null;
  return {
    cv, w, h, rx, ry,
    // light it from direction L (toward the light; z out of the screen); skipped when the light barely moved
    light(L) {
      if (last && Math.abs(last[0] - L[0]) + Math.abs(last[1] - L[1]) + Math.abs(last[2] - L[2]) < .012) return;
      last = L.slice();
      const hx = L[0], hy = L[1], hz = L[2] + 1, hl = Math.hypot(hx, hy, hz), Hx = hx / hl, Hy = hy / hl, Hz = hz / hl, D = img.data;
      for (let k = 0, n = w * h; k < n; k++) {
        const a = A[k]; if (!a) { D[k * 4 + 3] = 0; continue; }
        const nx = N[k * 3], ny = N[k * 3 + 1], nz = N[k * 3 + 2];
        const dif = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
        let sp = Math.max(0, nx * Hx + ny * Hy + nz * Hz); sp = sp * sp; sp = sp * sp; sp = sp * sp; sp *= sp; // ^16
        const l = .22 + 1.05 * dif, s = sp * sh_[k] * 255;
        D[k * 4] = alb[k * 3] * l + s; D[k * 4 + 1] = alb[k * 3 + 1] * l + s; D[k * 4 + 2] = alb[k * 3 + 2] * l + s * .9;
        D[k * 4 + 3] = a * 255;
      }
      cx.putImageData(img, 0, 0);
    },
    // inside the nodule? (x, y in 0..1 of the stone's box)
    inside(x, y) { const u = (x - .5) * 2 * (w / 2) / S / rx, v = (y - .5) * 2 * (h / 2) / S / ry; return Math.hypot(u, v) < .95; }
  };
}

export function fossils({ section, canvas, copy, digs, list }) {
  const ctx = canvas.getContext('2d');
  const els = [...digs.querySelectorAll('.dig')], plates = [...digs.querySelectorAll('.plate')];
  let W = 0, H = 0, dpr = 1, wide = false, visible = false, raf = 0, lastNow = 0, T = 0;
  let R = 41; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;

  // per stone: dust grid, state, canvas, lift, tilt
  const st = els.map((el, i) => ({
    el, i, kind: KINDS[i], cv: el.querySelector('canvas'), plate: plates[i], g: null, stone: null,
    x: 0, y: 0, sw: 0, sh: 0, dust: new Float32Array(GW * GH), dirty: true, done: rm, clear: rm ? 1 : 0,
    lift: rm ? 1 : 0, rx: 0, ry: 0, over: null, last: null, parts: [], seed: 13 + i * 31, dustCv: null, grain: null
  }));
  for (const s of st) {
    s.g = s.cv.getContext('2d');
    if (!rm) s.dust.fill(1);
    s.el.addEventListener('pointermove', e => brush(s, e));
    s.el.addEventListener('pointerdown', e => brush(s, e, true));
    s.el.addEventListener('pointerleave', () => { s.over = null; s.last = null; });
    s.el.addEventListener('pointercancel', () => { s.over = null; s.last = null; });
    s.el.addEventListener('click', e => { if (e.detail === 0) finish(s); }); // keyboard
  }

  function local(s, e) {
    const r = s.cv.getBoundingClientRect();
    return [(e.clientX - r.left) * (s.cv.clientWidth / r.width) - M, (e.clientY - r.top) * (s.cv.clientHeight / r.height) - M];
  }
  function brush(s, e, down = false) {
    const [x, y] = local(s, e);
    s.over = [x / s.sw, y / s.sh];
    if (s.done) return;
    if (e.pointerType !== 'mouse' && !down && !e.buttons) return;
    const prev = s.last; s.last = [x, y];
    if (!prev) return;
    const moved = Math.hypot(x - prev[0], y - prev[1]);
    if (moved < .5) return;
    const rad = Math.max(18, s.sw * .17), amt = Math.min(1, moved / 6) * .32;
    const cw = s.sw / GW, ch = s.sh / GH;
    let hit = false;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const dx = (i + .5) * cw - x, dy = (j + .5) * ch - y, d = Math.hypot(dx, dy);
      if (d > rad) continue;
      const k = j * GW + i; if (s.dust[k] <= 0) continue;
      s.dust[k] = Math.max(0, s.dust[k] - amt * (1 - d / rad) * (.75 + hash(i, j, s.seed) * .5)); hit = true;
    }
    if (!hit) return;
    s.dirty = true;
    const dir = Math.sign(x - prev[0]) || 1;
    for (let n = 0; n < 3; n++) s.parts.push({ x: x + (rnd() - .5) * rad, y: y + (rnd() - .5) * rad * .6, vx: dir * (40 + rnd() * 90), vy: -30 - rnd() * 70, life: .5 + rnd() * .5, t: 0, c: rnd() });
    if (covered(s) < .42) finish(s);
  }
  // share of the nodule still under dust
  function covered(s) {
    let a = 0, n = 0;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (s.stone.inside((i + .5) / GW, (j + .5) / GH)) { a += Math.min(1, s.dust[j * GW + i] * 1.4); n++; }
    return n ? a / n : 0;
  }
  function finish(s) {
    if (s.done) return;
    s.done = true;
    for (let n = 0; n < 46; n++) {
      const i = rnd() * GW | 0, j = rnd() * GH | 0;
      if (s.dust[j * GW + i] < .15 && n % 3) continue;
      s.parts.push({ x: (i + .5) * s.sw / GW, y: (j + .5) * s.sh / GH, vx: (rnd() - .3) * 160, vy: -60 - rnd() * 110, life: .6 + rnd() * .6, t: 0, c: rnd() });
    }
    list?.children[s.i]?.classList.add('on');
  }

  // layout: phones stack the stones in the rock above the copy band; wide screens right of the copy column
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wide = W > H;
    const cTop = wide ? H : H - copy.offsetHeight + 56;
    const x0 = wide ? Math.min(W * .42, 30 * 16 + 20) : 14, x1 = wide ? W - 70 : W - 44, y0 = wide ? 84 : 80, y1 = wide ? H - 50 : cTop;
    const rowH = (y1 - y0) / 3;
    const plateW = Math.min(wide ? 210 : 150, (x1 - x0) * .42);
    const sw = Math.min(rowH * 1.25, (x1 - x0) - plateW - 18, wide ? 300 : 190), sh = sw * .72;
    const res = Math.min(1.5, dpr);
    st.forEach((s, i) => {
      const left = wide ? i !== 1 : i % 2 === 0;
      s.sw = sw; s.sh = sh;
      s.x = left ? x0 + (wide ? (x1 - x0 - sw - plateW - 18) * .25 : 0) : x1 - sw - (wide ? (x1 - x0 - sw - plateW - 18) * .25 : 0);
      s.y = y0 + rowH * i + (rowH - sh) / 2;
      s.el.style.left = `${(s.x - M).toFixed(1)}px`; s.el.style.top = `${(s.y - M).toFixed(1)}px`;
      s.el.style.width = `${sw + M * 2}px`; s.el.style.height = `${sh + M * 2}px`;
      s.cv.width = Math.round((sw + M * 2) * dpr); s.cv.height = Math.round((sh + M * 2) * dpr);
      s.stone = stone(s.kind, sw, sh, res, s.seed);
      s.plate.style.width = `${plateW}px`;
      s.plate.style.left = `${(left ? s.x + sw + 18 : s.x - 18 - plateW).toFixed(1)}px`;
      s.plate.style.top = `${(s.y + sh * .5).toFixed(1)}px`;
      s.plate.classList.toggle('to-left', !left);
      grainFor(s); s.dirty = true;
    });
    drawRock();
  }

  // the dust: a sandy grain texture, cut by the grid (soft edges when scaled up)
  function grainFor(s) {
    const w = Math.round(s.sw * dpr), h = Math.round(s.sh * dpr);
    const g = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = g.getContext('2d');
    c.fillStyle = '#9d7f5f'; c.fillRect(0, 0, w, h);
    for (let n = 0; n < w * h / 9; n++) {
      const v = rnd(); c.fillStyle = v > .7 ? 'rgba(214,186,146,.55)' : v > .35 ? 'rgba(120,92,64,.45)' : 'rgba(176,146,108,.5)';
      c.fillRect(rnd() * w, rnd() * h, dpr * (rnd() > .9 ? 2 : 1), dpr * (rnd() > .9 ? 2 : 1));
    }
    // a mound: lit from the top left like the stones, darker toward the bottom right
    const sh = c.createRadialGradient(w * .38, h * .32, 2, w * .5, h * .5, Math.max(w, h) * .62);
    sh.addColorStop(0, 'rgba(255,236,200,.22)'); sh.addColorStop(.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(30,18,10,.45)');
    c.fillStyle = sh; c.fillRect(0, 0, w, h);
    s.grain = g;
    s.dustCv = Object.assign(document.createElement('canvas'), { width: w, height: h });
    s.mask = Object.assign(document.createElement('canvas'), { width: GW, height: GH });
  }
  function drawDust(s) {
    const m = s.mask.getContext('2d'), img = m.createImageData(GW, GH);
    for (let k = 0; k < GW * GH; k++) {
      const i = k % GW, j = k / GW | 0, u = (i + .5) / GW * 2 - 1, v = (j + .5) / GH * 2 - 1;
      const shape = sstep(1.1, .92, Math.hypot(u, v) / (.95 + (vnoise(u * 2.2 + 9, v * 2.2, s.seed + 5) - .5) * .16));
      img.data[k * 4 + 3] = clamp(s.dust[k] * 1.5) * shape * 255;
    }
    m.putImageData(img, 0, 0);
    const d = s.dustCv.getContext('2d');
    d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, s.dustCv.width, s.dustCv.height);
    d.drawImage(s.grain, 0, 0);
    d.globalCompositeOperation = 'destination-in'; d.imageSmoothingEnabled = true;
    d.drawImage(s.mask, 0, 0, s.dustCv.width, s.dustCv.height);
    d.globalCompositeOperation = 'source-over';
  }

  function drawStone(s, dt) {
    const g = s.g;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, s.sw + M * 2, s.sh + M * 2);
    // the lamp: follows the brush while it is over the stone, then the tilt; a slow drift otherwise
    let L;
    if (s.over && !s.done) {
      const lx = (s.over[0] - .5) * 1.6, ly = (s.over[1] - .5) * 1.6;
      L = [lx, ly, .75];
    } else L = [-.55 + Math.sin(T * .5 + s.i * 2) * .25 + s.ry / 30, -.6 + Math.cos(T * .37 + s.i) * .15 - s.rx / 30, .7];
    const l = Math.hypot(...L); L = L.map(v => Math.round(v / l * 40) / 40);
    s.stone.light(L);
    g.imageSmoothingEnabled = true;
    g.drawImage(s.stone.cv, M, M, s.sw, s.sh);
    if (s.done && s.clear < 1) { s.clear = rm ? 1 : Math.min(1, s.clear + dt / .55); }
    if (s.dirty) { drawDust(s); s.dirty = false; }
    if (s.clear < 1) { g.globalAlpha = 1 - ease(s.clear); g.drawImage(s.dustCv, M, M, s.sw, s.sh); g.globalAlpha = 1; }
    // brush ring while brushing
    if (s.over && !s.done) {
      g.strokeStyle = 'rgba(241,230,216,.55)'; g.lineWidth = 1.2; g.setLineDash([3, 3]);
      g.beginPath(); g.arc(M + s.over[0] * s.sw, M + s.over[1] * s.sh, Math.max(18, s.sw * .17), 0, 7); g.stroke(); g.setLineDash([]);
    }
    // flying dust
    s.parts = s.parts.filter(p => (p.t += dt) < p.life);
    for (const p of s.parts) {
      p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.5;
      g.fillStyle = p.c > .6 ? `rgba(214,186,146,${(1 - p.t / p.life).toFixed(3)})` : `rgba(157,127,95,${(1 - p.t / p.life).toFixed(3)})`;
      const z = p.c > .85 ? 2.4 : 1.5; g.fillRect(M + p.x, M + p.y, z, z);
    }
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - (lastNow || now)) / 1000); lastNow = now; T += dt;
    const r = section.getBoundingClientRect();
    const enter = clamp((innerHeight - r.top) / innerHeight), u = clamp(-r.top / (r.height - innerHeight));
    const kc = clamp((enter - .45) / .3);
    copy.style.opacity = kc; copy.style.translate = `0 ${((1 - kc) * 14).toFixed(1)}px`;
    digs.style.opacity = clamp((enter - .25) / .3).toFixed(3);
    if (u > .82) st.forEach(finish); // scrolling on: nothing stays buried
    for (const s of st) {
      if (s.done) s.lift = rm ? 1 : s.lift + (1 - s.lift) * (1 - Math.exp(-dt * 4.2));
      const k = s.lift;
      // tilt: toward the pointer while it is over a lifted stone, a slow sway otherwise
      let tx = Math.sin(T * .8 + s.i * 1.7) * 6 * k, ty = Math.cos(T * .55 + s.i) * 10 * k;
      if (s.over && s.done) { tx = -(s.over[1] - .5) * 26; ty = (s.over[0] - .5) * 32; }
      if (rm) { tx = -4; ty = 6; }
      s.rx += (tx - s.rx) * (1 - Math.exp(-dt * 6)); s.ry += (ty - s.ry) * (1 - Math.exp(-dt * 6));
      const pop = k < 1 ? Math.sin(Math.PI * Math.min(1, k * 1.25)) * .06 : 0;
      s.el.style.transform = `rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) translateZ(${(k * 34).toFixed(1)}px) scale(${(1 + k * .05 + pop).toFixed(4)})`;
      s.el.style.setProperty('--lift', k.toFixed(3));
      const pk = clamp((k - .35) / .5);
      s.plate.style.opacity = ease(pk).toFixed(3);
      s.plate.style.transform = `translateY(calc(-50% + ${((1 - ease(pk)) * 12).toFixed(1)}px))`;
      drawStone(s, dt);
    }
    if (visible) raf = requestAnimationFrame(frame);
  }

  // the rock face: strata laid down over time (browner on top, greyer and colder below), pebbles, hairline
  // cracks, and a socket for each stone (the hollow shows once a stone lifts out). Drawn once per size.
  function drawRock() {
    const g = ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const band = ['#4a3526', '#584230', '#3d2d22', '#4a3a2b', '#33271f', '#3f3327', '#2b2421', '#36302b'];
    g.fillStyle = band[0]; g.fillRect(0, 0, W, H);
    const nb = band.length, bh = H / (nb - .5);
    for (let b = 1; b < nb; b++) {
      g.fillStyle = band[b]; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, b * bh - 10 + Math.sin(x * .011 + b * 1.7) * 9 + (fbm(x * .02, b, 3) - .5) * 14);
      g.lineTo(W, H); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.2; g.stroke();
    }
    for (let n = 0; n < W * H / 900; n++) {
      const x = rnd() * W, y = rnd() * H, big = rnd() > .93, deep = y / H;
      g.fillStyle = big ? `rgba(${150 - deep * 40 | 0},${132 - deep * 30 | 0},${112 - deep * 10 | 0},.5)` : `rgba(0,0,0,${(.1 + rnd() * .15).toFixed(2)})`;
      if (big) { g.beginPath(); g.ellipse(x, y, 2 + rnd() * 5, 1.5 + rnd() * 3, rnd() * 3, 0, 7); g.fill(); } else g.fillRect(x, y, 1.5, 1.5);
    }
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1;
    for (let n = 0; n < 7; n++) { let x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 40; y += 8 + rnd() * 18; g.lineTo(x, y); } g.stroke(); }
    for (const s of st) {
      const cx = s.x + s.sw / 2, cy = s.y + s.sh / 2, rx = s.sw / 2 * .97, ry = s.sh / 2 * .97;
      const gr = g.createRadialGradient(cx - rx * .2, cy - ry * .3, 2, cx, cy, Math.max(rx, ry));
      gr.addColorStop(0, '#120c08'); gr.addColorStop(.75, '#1c140e'); gr.addColorStop(1, '#2a1f17');
      g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(205,180,150,.16)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy + 1.5, rx + 1, ry + 1, 0, .2, 2.9); g.stroke();
      // chips knocked off around the socket
      for (let n = 0; n < 7; n++) { const a = rnd() * 7, d = 1.05 + rnd() * .25; g.fillStyle = 'rgba(150,128,104,.35)'; g.fillRect(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 2 + rnd() * 2, 1.5 + rnd() * 1.5); }
    }
    // the field brush, left lying on a ledge
    const bx = wide ? Math.min(W * .42, 500) - 10 : W - 120, by = wide ? H - 46 : Math.max(60, st[0].y - 30);
    if (!wide && by < 64) return;
    g.save(); g.translate(bx, by); g.rotate(-.18);
    g.fillStyle = '#7a5232'; g.fillRect(0, -3, 62, 6);
    g.fillStyle = '#b8b2a4'; g.fillRect(62, -4.5, 9, 9);
    g.fillStyle = '#d9c9a4'; for (let n = 0; n < 9; n++) g.fillRect(71, -5 + n * 1.2, 14 + (n % 3) * 1.5, 1);
    g.restore();
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { lastNow = 0; raf = requestAnimationFrame(frame); } }).observe(section);
  new ResizeObserver(() => size()).observe(canvas);
  size();
}
