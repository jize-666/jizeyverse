// II.5 · Cultivia · Garden · 2025–now (PRD §5): one role, three duties, one beat each as you scroll.
//   1 Farmer: raised beds on black mulch; the plants sprout and grow with scroll, their roots grow in the soil below
//     (we are underground: the garden is seen as a cutaway).
//   2 Plant census & parameters: the measuring game. Point at a plant (or tap it) and a yellow tape rises beside it
//     with a tag: its code, height in cm, leaves. Left alone, the tape measures plant after plant by itself.
//   3 Livestock: the view pans to the pen: a cow grazing and wandering, a hen with her chicks, more hens pecking.
// The current duty is marked in the copy (phones show only that one). World: 700 × 420, ground at y 300.
import { pocket, trace, rim } from './pocket.js';
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k * k * (3 - 2 * k);
const GY = 300, WW = 700, WH = 420, N = 3;

export function garden({ section, canvas, copy, duties, hint }) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, s = 1, wide = false, visible = false, raf = 0, lastNow = 0, T = 0, dict = null;
  let edge = [], beat = -1, pan = 0, grow = 0;
  let R = 9; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
  // three rows of plants: back (small, high on screen) to front (big, measurable)
  const rows = [{ y: 262, k: .62, dx: 26 }, { y: 281, k: .8, dx: 31 }, { y: GY, k: 1, dx: 36 }];
  const plants = [];
  rows.forEach((r, ri) => { for (let x = 26 + ri * 9; x < 405; x += r.dx) plants.push({ x: x + (rnd() - .5) * 6, row: ri, h: (52 + rnd() * 52) * r.k, d: rnd() * .45, ph: rnd() * 6, lean: (rnd() - .5) * .14, pairs: 4 + Math.floor(rnd() * 4) }); });
  const front = plants.filter(p => p.row === 2);
  front.forEach((p, i) => { p.code = `B-${String(i + 1).padStart(2, '0')}`; });
  const clouds = Array.from({ length: 6 }, () => [rnd() * WW, 30 + rnd() * 90, 30 + rnd() * 40]);
  const stones = Array.from({ length: 70 }, () => [rnd() * WW, GY + 14 + rnd() * 110, 1 + rnd() * 3]);
  const hens = [{ x: 560, y: 296, dir: 1, ph: 0, c: '#b5652b' }, { x: 625, y: 284, dir: -1, ph: 2, c: '#f1ede3' }, { x: 505, y: 290, dir: 1, ph: 4, c: '#8a4b22' }];
  const chicks = [0, 1, 2].map(i => ({ x: 545 - i * 9, y: 297 + (i % 2) * 2, ph: i * 1.3 }));
  const cow = { x: 590, dir: -1, graze: 0 };

  // measuring: the plant under the pointer, or the auto tour
  let sel = null, selT = 0, lastPointer = -1e9, tour = 0;
  function pick(e) {
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / s + pan, y = (e.clientY - r.top - offY()) / s;
    let best = null, bd = 30;
    for (const p of front) { const top = GY - p.h * pg(p); const d = Math.abs(p.x - x) + (y < top - 20 || y > GY + 10 ? 40 : 0); if (d < bd) { bd = d; best = p; } }
    if (best && pg(best) > .5) { if (best !== sel) { sel = best; selT = 0; } lastPointer = T; }
  }
  canvas.addEventListener('pointermove', pick);
  canvas.addEventListener('pointerdown', pick);

  const offY = () => (fyS ?? 0) - GY * s;
  let fyS = null;
  const pg = p => ease(clamp((grow * 1.45 - p.d) / .9)); // a plant's own growth

  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wide = W > H; edge = pocket(W, H, 59);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - (lastNow || now)) / 1000); lastNow = now;
    T += dt;
    const r = section.getBoundingClientRect();
    const enter = clamp((innerHeight - r.top) / innerHeight), u = clamp(-r.top / (r.height - innerHeight));
    const x = u * N, k = Math.min(N - 1, Math.floor(x));
    if (k !== beat) { beat = k; [...duties.children].forEach((li, i) => li.classList.toggle('on', i === beat)); }
    const kc = clamp((enter - .45) / .3);
    copy.style.opacity = kc; copy.style.translate = `0 ${((1 - kc) * 14).toFixed(1)}px`;
    // growth: from entering to the end of beat 1; the pan to the pen during the start of beat 3
    grow = clamp((enter - .6) / .4 * .25 + clamp(x / .95) * .75);
    // fit: the whole world on wide screens (right of the copy); on phones the height above the copy band, panning
    const cr = copy.getBoundingClientRect();
    const top = 70, bot = wide ? H - 20 : cr.top + 40;
    const Y0 = wide ? 0 : 150; // phones: crop most of the sky, the garden fills the space
    s = wide ? Math.min((bot - top) / WH, W * .6 / WW) : (bot - top) / (WH - Y0 - 30);
    const viewW = W / s, ox = wide ? (W * .69) / s - WW / 2 : 0;
    const panT = wide ? -ox : Math.max(0, WW - viewW) * ease(clamp((x - 2) / .55));
    pan += (panT - pan) * (rm ? 1 : 1 - Math.exp(-dt * 5));
    const fy = top + (GY - Y0) * s;
    fyS = fyS == null || rm ? fy : fyS + (fy - fyS) * (1 - Math.exp(-dt * 8));
    // the census: auto tour while no one points (in beat 2, or whenever nothing is picked)
    selT += dt;
    if (beat === 1 && T - lastPointer > 2.5) {
      tour += dt;
      if (tour > 1.5 || !sel) { tour = 0; const vis = front.filter(p => (p.x - pan) * s > 20 && (p.x - pan) * s < W - 50 && pg(p) > .6); if (vis.length) { const i = (vis.indexOf(sel) + 1) % vis.length; sel = vis[i]; selT = 0; } }
    }
    if (beat !== 1 && T - lastPointer > 2.5) sel = null;
    hint.style.opacity = beat === 1 ? Math.min(kc, 1) : 0;
    hint.style.top = `${(fyS + 14).toFixed(0)}px`; // in the soil, just under the ground line
    step(dt);
    draw();
    if (visible) raf = requestAnimationFrame(frame);
  }

  function step(dt) {
    if (rm) return;
    // the cow ambles, stops to graze, turns at the fence
    cow.graze = Math.sin(T * .35) > .2 ? 1 : 0;
    if (!cow.graze) { cow.x += cow.dir * 9 * dt; if (cow.x < 520 || cow.x > 650) cow.dir *= -1; }
    for (const h of hens) {
      if (Math.sin(T * .8 + h.ph) > 0) { h.x += h.dir * 14 * dt; if (h.x < 460 || h.x > 680) h.dir *= -1; }
    }
    const mom = hens[0];
    chicks.forEach((c, i) => { const tx = mom.x - mom.dir * (12 + i * 9), ty = mom.y + 2 + (i % 2) * 3; c.x += (tx - c.x) * dt * 2.2; c.y += (Math.min(298, ty) - c.y) * dt * 2.2; });
  }

  function draw() {
    const g = ctx, Tt = rm ? 0 : T; // reduced motion: no sway, no drifting
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#473224'; g.fillRect(0, 0, W, H);
    g.save(); trace(g, edge); g.clip();
    g.setTransform(dpr * s, 0, 0, dpr * s, -pan * s * dpr, dpr * (fyS - GY * s));
    const L = pan - 40, Rr = pan + W / s + 40;
    // sky, sun, clouds, far hills
    let gr = g.createLinearGradient(0, -200, 0, GY); gr.addColorStop(0, '#5fa6d8'); gr.addColorStop(.75, '#bfe0ef'); gr.addColorStop(1, '#f3e7c4');
    g.fillStyle = gr; g.fillRect(L, -300, Rr - L, GY + 300);
    const sx = pan + W / s * .8;
    gr = g.createRadialGradient(sx, 40, 0, sx, 40, 70); gr.addColorStop(0, 'rgba(255,245,200,1)'); gr.addColorStop(.2, 'rgba(255,236,170,.8)'); gr.addColorStop(1, 'rgba(255,236,170,0)');
    g.fillStyle = gr; g.fillRect(sx - 70, -30, 140, 140);
    for (const [cx, cy, cw] of clouds) { const x = ((cx + Tt * 4 - L) % (WW + 200) + WW + 200) % (WW + 200) + L - 100; g.fillStyle = 'rgba(255,255,255,.75)'; for (let j = 0; j < 3; j++) { g.beginPath(); g.ellipse(x + j * cw * .4, cy - (j % 2) * 6, cw * .35, 9, 0, 0, 7); g.fill(); } }
    hills(g, L, Rr, 240, '#86a96b', .3, 40); hills(g, L, Rr, 255, '#6f9a58', .55, 26);
    // the field and the pen's ground
    g.fillStyle = '#7da04f'; g.fillRect(L, 250, Rr - L, GY - 250);
    // the pen: back fence, coop, trough, hay
    pen(g, Tt);
    // beds on black mulch, plants row by row (back first)
    for (const [ri, r] of rows.entries()) {
      g.fillStyle = '#5b3d26'; g.fillRect(14 + ri * 4, r.y - 4 * r.k, 400 - ri * 4, 9 * r.k);
      g.fillStyle = '#1d1d1f'; g.fillRect(16 + ri * 4, r.y - 6 * r.k, 396 - ri * 4, 4 * r.k);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(16 + ri * 4, r.y - 6 * r.k, 396 - ri * 4, 1);
      for (const p of plants) if (p.row === ri) plant(g, p, r.y - 5 * r.k, r.k, Tt);
    }
    // the cutaway below ground: soil, stones, roots of the front row
    gr = g.createLinearGradient(0, GY, 0, WH + 60); gr.addColorStop(0, '#5e4029'); gr.addColorStop(1, '#2c1d13');
    g.fillStyle = gr; g.fillRect(L, GY + 4, Rr - L, WH + 100);
    g.fillStyle = '#3d7a34'; g.fillRect(L, GY, Rr - L, 5);
    for (const [x, y, z] of stones) { if (x < L || x > Rr) continue; g.fillStyle = 'rgba(150,120,90,.35)'; g.beginPath(); g.ellipse(x, y, z * 1.6, z, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(236,214,170,.55)'; g.lineCap = 'round';
    for (const p of front) roots(g, p);
    // the measuring tape and its tag
    if (sel) tape(g, sel);
    g.restore();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    rim(g, edge);
  }

  function hills(g, L, Rr, y, col, par, amp) {
    g.fillStyle = col; g.beginPath(); g.moveTo(L, GY);
    for (let x = L; x <= Rr; x += 10) { const wx = x - pan * par; g.lineTo(x, y - amp * (.5 + .5 * Math.sin(wx * .012) * Math.cos(wx * .005))); }
    g.lineTo(Rr, GY); g.closePath(); g.fill();
  }

  function plant(g, p, y, k, Tt) {
    const gp = pg(p); if (gp <= .01) return;
    const h = p.h * gp, sw = rm ? 0 : Math.sin(Tt * 1.4 + p.ph) * 2.2 * k * gp;
    const tipx = p.x + sw + p.lean * h;
    g.strokeStyle = '#4f8a3a'; g.lineWidth = 2.2 * k; g.lineCap = 'round';
    g.beginPath(); g.moveTo(p.x, y); g.quadraticCurveTo(p.x + p.lean * h * .3, y - h * .5, tipx, y - h); g.stroke();
    const n = Math.max(1, Math.round(p.pairs * gp));
    for (let j = 1; j <= n; j++) {
      const t = j / (p.pairs + .6), lx = p.x + (tipx - p.x) * t, ly = y - h * t, size = (7 + 5 * (1 - t)) * k * Math.min(1, gp * 1.4);
      for (const side of [-1, 1]) {
        g.fillStyle = side < 0 ? '#5fa245' : '#4d913a';
        g.beginPath(); g.ellipse(lx + side * size * .9, ly - size * .2, size, size * .38, side * (-.5 - .2 * Math.sin(Tt + j + p.ph)), 0, 7); g.fill();
      }
    }
    if (gp > .92) for (let j = 0; j < 3; j++) { g.fillStyle = '#fbf6e9'; g.beginPath(); g.arc(tipx + (j - 1) * 3.5 * k, y - h - 2 - (j % 2) * 2.5, 2 * k, 0, 7); g.fill(); g.fillStyle = '#f0c84a'; g.fillRect(tipx + (j - 1) * 3.5 * k - .6, y - h - 2.6 - (j % 2) * 2.5, 1.2, 1.2); }
  }

  function roots(g, p) {
    const gp = pg(p); if (gp <= .05) return;
    const depth = p.h * .75 * gp;
    let Rs = Math.floor(p.ph * 1000) + 3; const r2 = () => (Rs = (Rs * 16807) % 2147483647) / 2147483647;
    for (let b = 0; b < 4; b++) {
      g.lineWidth = b ? 1 : 1.6; g.beginPath(); g.moveTo(p.x, GY + 2);
      let x = p.x, y = GY + 2; const dir = (b - 1.5) * .5;
      for (let j = 0; j < 6; j++) { x += (r2() - .5) * 8 + dir * 4; y += depth / 6 * (b ? .7 : 1); g.lineTo(x, y); }
      g.stroke();
    }
  }

  function tape(g, p) {
    const gp = pg(p), y = GY - 5, top = y - p.h * gp, k = rm ? 1 : ease(clamp(selT / .35));
    const x = p.x + 13, yt = y - (y - top) * k;
    g.fillStyle = '#f2c230'; g.fillRect(x - 3, yt, 6, y - yt);
    g.fillStyle = '#2a2a2a';
    const cm = p.h * gp / 1.3, px1 = 1.3;                    // 1 cm = 1.3 world units
    for (let c = 0; c * px1 <= y - yt; c += 5) g.fillRect(x - 3, y - c * px1, c % 10 ? 3 : 5, .8);
    g.strokeStyle = 'rgba(242,194,48,.9)'; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(p.x - 10, top); g.lineTo(x + 3, top); g.stroke(); g.setLineDash([]);
    if (k < .9) return;
    const leaves = Math.max(1, Math.round(p.pairs * gp)) * 2;
    const txt = `${p.code} · ${Math.round(cm)} cm · ${(dict?.garden?.leaves || '{n} leaves').replace('{n}', leaves)}`;
    g.font = '700 9px "JetBrains Mono",ui-monospace,monospace';
    const tw = g.measureText(txt).width, bx = Math.max(pan + 16 / s, Math.min(p.x - tw / 2, pan + W / s - tw - 40)), by = top - 26;
    g.fillStyle = 'rgba(20,24,18,.88)'; g.fillRect(bx - 6, by - 11, tw + 12, 17);
    g.fillStyle = '#f2c230'; g.fillRect(bx - 6, by - 11, 2, 17);
    g.fillStyle = '#f4f1e6'; g.fillText(txt, bx, by + 1);
  }

  function pen(g, Tt) {
    g.fillStyle = '#93b35c'; g.fillRect(430, 268, WW - 430 + 60, GY - 268);
    g.fillStyle = '#7b5a3a'; for (let x = 434; x < WW + 40; x += 34) g.fillRect(x, 250, 4, 22); g.fillRect(430, 254, WW - 400, 3); g.fillRect(430, 263, WW - 400, 3);
    // coop
    g.fillStyle = '#9b6a3e'; g.fillRect(650, 236, 46, 36); g.fillStyle = '#7a3e2c'; g.beginPath(); g.moveTo(644, 238); g.lineTo(673, 218); g.lineTo(702, 238); g.closePath(); g.fill();
    g.fillStyle = '#2a1b12'; g.fillRect(666, 254, 14, 18);
    // hay and a trough
    g.fillStyle = '#e2c46c'; g.beginPath(); g.ellipse(470, 276, 20, 9, 0, Math.PI, 0); g.fill(); g.fillRect(450, 275, 40, 3);
    g.fillStyle = '#7c8389'; g.fillRect(600, 270, 34, 8); g.fillStyle = '#8fc6e8'; g.fillRect(602, 270, 30, 3);
    cowDraw(g, Tt);
    for (const h of hens) hen(g, h.x, h.y, h.dir, h.c, Tt + h.ph, 1.35);
    for (const c of chicks) { const bob = rm ? 0 : Math.abs(Math.sin(Tt * 6 + c.ph)) * 1.2; g.fillStyle = '#f5d74a'; g.beginPath(); g.arc(c.x, c.y - 3 - bob, 3, 0, 7); g.fill(); g.beginPath(); g.arc(c.x + 2.5, c.y - 6 - bob, 2, 0, 7); g.fill(); g.fillStyle = '#e08a2a'; g.fillRect(c.x + 4, c.y - 6.5 - bob, 1.6, 1); }
  }

  function cowDraw(g, Tt) {
    const x = cow.x, y = 282, d = cow.dir, walk = cow.graze || rm ? 0 : Math.sin(Tt * 4);
    g.save(); g.translate(x, y); g.scale(d, 1);
    g.strokeStyle = '#2b2622'; g.lineWidth = 3; g.lineCap = 'round';
    for (const [lx, ph] of [[-20, 0], [-12, Math.PI], [14, Math.PI], [22, 0]]) { g.beginPath(); g.moveTo(lx, -6); g.lineTo(lx + Math.sin(walk * 1 + ph) * 3, 12); g.stroke(); }
    g.fillStyle = '#f6f3ec'; g.beginPath(); g.ellipse(0, -14, 30, 14, 0, 0, 7); g.fill();
    g.fillStyle = '#1f1d1b'; for (const [sx, sy, rx, ry] of [[-12, -18, 8, 6], [8, -10, 7, 5], [16, -20, 5, 4]]) { g.beginPath(); g.ellipse(sx, sy, rx, ry, .3, 0, 7); g.fill(); }
    g.fillStyle = '#f1b7b0'; g.beginPath(); g.ellipse(-6, -1, 5, 3, 0, 0, 7); g.fill();
    // tail
    const tw = rm ? 0 : Math.sin(Tt * 3) * 4;
    g.strokeStyle = '#2b2622'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-29, -18); g.quadraticCurveTo(-36, -8, -33 + tw, 2); g.stroke();
    // head: down when grazing
    const hy = cow.graze ? 2 : -18, hx = 32;
    g.fillStyle = '#f6f3ec'; g.beginPath(); g.ellipse(hx, hy, 8, 9, cow.graze ? .5 : .1, 0, 7); g.fill();
    g.fillStyle = '#e7b9a6'; g.beginPath(); g.ellipse(hx + 5, hy + 5, 5, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#1f1d1b'; g.beginPath(); g.arc(hx + 2, hy - 3, 1.3, 0, 7); g.fill();
    g.fillStyle = '#d8cbb2'; g.fillRect(hx - 6, hy - 11, 3, 4); g.fillRect(hx + 2, hy - 11, 3, 4);
    g.restore();
  }

  function hen(g, x, y, d, col, t, k) {
    const peck = rm ? 0 : Math.max(0, Math.sin(t * 2.3)) ** 6;
    g.save(); g.translate(x, y); g.scale(d * k, k);
    g.strokeStyle = '#d98b2b'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-1, -2); g.lineTo(-1, 2); g.moveTo(2, -2); g.lineTo(2, 2); g.stroke();
    g.fillStyle = col; g.beginPath(); g.ellipse(0, -7, 8, 6, -.15, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-7, -9); g.lineTo(-12, -15); g.lineTo(-8, -6); g.closePath(); g.fill(); // tail
    const hx = 7 + peck * 2, hy = -13 + peck * 9;
    g.beginPath(); g.arc(hx, hy, 3.6, 0, 7); g.fill();
    g.fillStyle = '#d83a2a'; g.fillRect(hx - 1.5, hy - 5.5, 3, 2.4);
    g.fillStyle = '#f0b43a'; g.beginPath(); g.moveTo(hx + 3, hy - 1); g.lineTo(hx + 6, hy); g.lineTo(hx + 3, hy + 1); g.closePath(); g.fill();
    g.fillStyle = '#1b1b1b'; g.fillRect(hx + .5, hy - 1.5, 1.2, 1.2);
    g.restore();
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { lastNow = 0; raf = requestAnimationFrame(frame); } }).observe(section);
  new ResizeObserver(() => size()).observe(canvas);
  size();
  return { setLang(d) { dict = d; } };
}
