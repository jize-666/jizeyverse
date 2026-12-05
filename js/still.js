// II.6 · Cultivia · The Still (PRD §5): steam distillation as a cutaway, driven by scroll. Leaves from the garden
// fill the still; the fire is lit and the water boils; steam rises through the leaves, carries the oil up the
// gooseneck and down the condenser coil (hot orange at the top, cooled blue at the bottom, cold water in at the
// bottom of the drum); the distillate settles in the separator, oil floating on water; the oil drips, drop by drop
// with scroll, into an amber bottle. Each part is named (EN/ID) as it starts working. Scrolling up runs it back.
// World: 400 × 460, floor at y 430. A workshop in a pocket of the soil: woven-bamboo wall, plank floor, firewood.
import { pocket, trace, rim } from './pocket.js';
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k * k * (3 - 2 * k);
const WW = 400, WH = 460, FL = 430, DROPS = 36;

export function still({ section, canvas, copy }) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, s = 1, ox = 0, oy = 0, wide = false, visible = false, raf = 0, lastNow = 0, T = 0, dict = null;
  let edge = [], shown = 0, st = {};
  let R = 13; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
  const leaves = Array.from({ length: 90 }, () => [44 + rnd() * 112, rnd(), rnd() * 6, rnd()]);
  const bubbles = Array.from({ length: 26 }, () => [48 + rnd() * 104, rnd(), .5 + rnd()]);
  const steam = Array.from({ length: 22 }, () => [50 + rnd() * 100, rnd(), rnd()]);
  const falling = []; // drops on their way to the bottle: [t]

  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wide = W > H; edge = pocket(W, H, 71);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - (lastNow || now)) / 1000); lastNow = now;
    T += dt;
    const r = section.getBoundingClientRect();
    const enter = clamp((innerHeight - r.top) / innerHeight), u = clamp(-r.top / (r.height - innerHeight));
    const kc = clamp((enter - .45) / .3);
    copy.style.opacity = kc; copy.style.translate = `0 ${((1 - kc) * 14).toFixed(1)}px`;
    // the process, step by step along the pinned scroll (the leaves start falling in as the scene arrives)
    const p = clamp(u * .92 + clamp((enter - .7) / .3) * .08);
    st = {
      load: ease(clamp(p / .2)), fire: ease(clamp((p - .14) / .1)), boil: ease(clamp((p - .24) / .14)),
      vapor: ease(clamp((p - .36) / .12)), cool: ease(clamp((p - .44) / .1)), drip: clamp((p - .52) / .46)
    };
    // drops: one falls each time the scroll adds one; scrolling back up takes them out of the bottle
    const want = Math.floor(st.drip * DROPS);
    if (want > shown) { const n = want - shown; for (let i = 0; i < Math.min(3, n); i++) falling.push(-i * .12); shown = want; }
    else if (want < shown) { shown = want; falling.length = 0; }
    for (let i = falling.length - 1; i >= 0; i--) { falling[i] += rm ? 1 : dt / .42; if (falling[i] >= 1) falling.splice(i, 1); }
    // fit: phones use the space above the copy band; wide screens sit right of the copy column
    const cr = copy.getBoundingClientRect(), top = 70, bot = wide ? H - 24 : cr.top + 30;
    s = Math.min((bot - top) / WH, (wide ? W * .52 : W - 10) / WW);
    ox = wide ? W * .7 - WW * s / 2 : (W - WW * s) / 2; oy = top + (bot - top - WH * s) / 2;
    draw(rm ? 0 : T);
    if (visible) raf = requestAnimationFrame(frame);
  }

  function draw(t) {
    const g = ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#3f2d20'; g.fillRect(0, 0, W, H);
    g.save(); trace(g, edge); g.clip();
    // the workshop: woven bamboo wall, a beam, the plank floor
    g.fillStyle = '#2a1e15'; g.fillRect(0, 0, W, H);
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
    const L = -ox / s, Rr = (W - ox) / s, Tp = -oy / s;
    for (let y = Math.floor(Tp / 12) * 12; y < FL; y += 12) for (let x = Math.floor(L / 12) * 12; x < Rr; x += 12) {
      g.fillStyle = ((x + y) / 12) % 2 ? '#8f7048' : '#7d6040'; g.fillRect(x, y, 12, 12);
      g.fillStyle = 'rgba(0,0,0,.12)'; ((x + y) / 12) % 2 ? g.fillRect(x, y + 5, 12, 2) : g.fillRect(x + 5, y, 2, 12);
    }
    g.fillStyle = 'rgba(20,12,6,.45)'; g.fillRect(L, Tp, Rr - L, FL - Tp);
    g.fillStyle = '#4a3424'; g.fillRect(L, 52, Rr - L, 10);
    g.fillStyle = '#5b3f29'; g.fillRect(L, FL, Rr - L, 60);
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; for (let x = Math.floor(L / 40) * 40; x < Rr; x += 40) { g.beginPath(); g.moveTo(x, FL); g.lineTo(x, FL + 60); g.stroke(); }
    // firewood
    for (let i = 0; i < 9; i++) { const x = -4 + (i % 3) * 11 - Math.floor(i / 3) * 2, y = FL - 8 - Math.floor(i / 3) * 10; g.fillStyle = '#6e4a2c'; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); g.fillStyle = '#b08a5e'; g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); }
    furnace(g, t); tank(g, t); pipes(g, t); condenser(g, t); separator(g, t);
    // a warm glow from the fire over the room
    if (st.fire > 0) {
      g.globalCompositeOperation = 'lighter';
      const fl = st.fire * (.85 + .15 * Math.sin(t * 11) * Math.sin(t * 3.7)), gr = g.createRadialGradient(100, 405, 0, 100, 405, 200);
      gr.addColorStop(0, `rgba(255,140,50,${.28 * fl})`); gr.addColorStop(1, 'rgba(255,140,50,0)');
      g.fillStyle = gr; g.fillRect(-100, 200, 400, 300); g.globalCompositeOperation = 'source-over';
    }
    labels(g);
    g.restore();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    rim(g, edge);
  }

  function furnace(g, t) {
    for (let y = 336; y < FL; y += 9) for (let x = 30 + (y / 9 % 2) * 7; x < 170; x += 14) { g.fillStyle = (x * 7 + y) % 3 ? '#8e4a33' : '#7d3f2b'; g.fillRect(x, y, 13, 8); }
    g.fillStyle = '#140b07'; g.beginPath(); g.moveTo(72, FL); g.lineTo(72, 392); g.arc(100, 392, 28, Math.PI, 0); g.lineTo(128, FL); g.closePath(); g.fill();
    if (st.fire > 0) for (let i = 0; i < 9; i++) {
      const h = (14 + 16 * Math.abs(Math.sin(t * 7 + i * 1.9))) * st.fire, x = 78 + i * 5.5;
      g.fillStyle = i % 3 === 1 ? 'rgba(255,220,90,.95)' : 'rgba(255,120,30,.9)';
      g.beginPath(); g.moveTo(x - 4, FL - 4); g.quadraticCurveTo(x + Math.sin(t * 9 + i) * 3, FL - 4 - h * 1.2, x + 4, FL - 4); g.fill();
    }
    g.fillStyle = '#3a2418'; g.fillRect(76, FL - 6, 48, 5);
  }

  function tank(g, t) {
    // a cutaway stainless still: water at the bottom, a perforated grid, the leaves packed above it
    const x0 = 40, x1 = 160, y0 = 156, y1 = 336;
    g.fillStyle = '#a9b1b8'; g.fillRect(x0 - 6, y0, 6, y1 - y0); g.fillRect(x1, y0, 6, y1 - y0); g.fillRect(x0 - 6, y1, x1 - x0 + 12, 6);
    g.fillStyle = '#3b3f44'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    // water, bubbling once boiling
    g.fillStyle = '#5d8fb0'; g.fillRect(x0, 304, x1 - x0, y1 - 304);
    for (const [bx, b, sp] of bubbles) { if (st.boil <= 0) break; const ph = (b + t * sp) % 1; g.fillStyle = `rgba(230,245,255,${.7 * st.boil * (1 - ph)})`; g.beginPath(); g.arc(bx + Math.sin(ph * 9 + bx) * 2, 334 - ph * 30, 1.6 + ph * 1.4, 0, 7); g.fill(); }
    g.fillStyle = '#8e969d'; g.fillRect(x0, 298, x1 - x0, 5);
    for (let x = x0 + 4; x < x1; x += 8) { g.fillStyle = '#3b3f44'; g.fillRect(x, 299, 3, 3); }
    // leaves: fall in from the open top as the still is loaded, then sit packed
    const lvl = 298 - 118 * st.load;
    for (const [lx, ly, rot, c] of leaves) {
      const tgt = 298 - ly * 118;
      if (tgt < lvl - 2) { // still falling in
        const k = clamp((st.load - (1 - ly) * .85) / .15); if (k <= 0) continue;
        const y = 120 + (tgt - 120) * k; leaf(g, lx, y, rot + k * 3, c, .9); continue;
      }
      leaf(g, lx, tgt, rot, c, 1);
    }
    // steam rising through the leaves
    if (st.boil > 0) for (const [sx, a, b] of steam) { const ph = (a + t * (.35 + b * .3)) % 1; g.fillStyle = `rgba(240,240,240,${.32 * st.boil * Math.sin(ph * Math.PI)})`; g.beginPath(); g.arc(sx + Math.sin(ph * 6 + b * 9) * 5, 298 - ph * 140, 3 + ph * 5, 0, 7); g.fill(); }
    // the domed lid, lifted while loading, and the cutaway edge
    const lift = (1 - st.load) * 26 * (st.load < 1 ? 1 : 0);
    g.fillStyle = '#b9c1c8'; g.beginPath(); g.ellipse(100, y0 - lift, 66, 22, 0, Math.PI, 0); g.fill(); g.fillRect(34, y0 - 3 - lift, 132, 6);
    g.fillStyle = '#9aa2a9'; for (const cx of [44, 156]) g.fillRect(cx - 3, y0 - 6 - lift, 6, 12);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(100, y0 - lift, 60, 18, 0, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
    // a pressure gauge on the dome
    g.fillStyle = '#f2efe6'; g.beginPath(); g.arc(140, 146 - lift, 7, 0, 7); g.fill(); g.strokeStyle = '#2b2b2b'; g.lineWidth = 1.2; g.stroke();
    const a = -2.3 + st.boil * 2.2 + (rm ? 0 : Math.sin(t * 6) * .04 * st.boil);
    g.beginPath(); g.moveTo(140, 146 - lift); g.lineTo(140 + Math.sin(a) * 5, 146 - lift - Math.cos(a) * 5); g.stroke();
  }

  function leaf(g, x, y, rot, c, a) {
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a;
    g.fillStyle = c < .5 ? '#4f7a33' : c < .8 ? '#3e6a2a' : '#6b7d34'; g.beginPath(); g.ellipse(0, 0, 7, 3, 0, 0, 7); g.fill();
    g.restore();
  }

  // the gooseneck from the dome to the condenser; a hot pulse runs along it while vapour flows
  const neck = [[100, 132], [100, 92], [118, 76], [262, 76], [280, 92], [280, 150]];
  function pipes(g, t) {
    const lift = (1 - st.load) * 26 * (st.load < 1 ? 1 : 0);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#8f979e'; g.lineWidth = 9; g.beginPath(); neck.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y - (i ? 0 : lift))); g.stroke();
    g.strokeStyle = '#c2c9cf'; g.lineWidth = 2; g.beginPath(); neck.forEach(([x, y], i) => i ? g.lineTo(x, y - 3) : g.moveTo(x - 3, y - lift)); g.stroke();
    if (st.vapor > 0) {
      const len = neck.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - neck[i][0], p[1] - neck[i][1]), 0);
      for (let j = 0; j < 3; j++) {
        let d = ((t * 120 + j * len / 3) % len), i = 0;
        while (i < neck.length - 2 && d > Math.hypot(neck[i + 1][0] - neck[i][0], neck[i + 1][1] - neck[i][1])) { d -= Math.hypot(neck[i + 1][0] - neck[i][0], neck[i + 1][1] - neck[i][1]); i++; }
        const [ax, ay] = neck[i], [bx, by] = neck[i + 1], k = d / Math.hypot(bx - ax, by - ay);
        g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(ax + (bx - ax) * k, ay + (by - ay) * k, 0, ax + (bx - ax) * k, ay + (by - ay) * k, 10);
        gr.addColorStop(0, `rgba(255,170,90,${.75 * st.vapor})`); gr.addColorStop(1, 'rgba(255,170,90,0)');
        g.fillStyle = gr; g.fillRect(ax + (bx - ax) * k - 10, ay + (by - ay) * k - 10, 20, 20);
        g.globalCompositeOperation = 'source-over';
      }
    }
    // a wisp from the safety valve once it boils
    if (st.boil > .5 && !rm) for (let j = 0; j < 2; j++) { const ph = (t * .5 + j / 2) % 1; g.fillStyle = `rgba(235,235,235,${.35 * (1 - ph) * st.boil})`; g.beginPath(); g.arc(70 + Math.sin(ph * 7) * 3, 128 - ph * 34, 3 + ph * 6, 0, 7); g.fill(); }
    if (st.boil > .5) { g.fillStyle = '#7d858b'; g.fillRect(67, 130, 6, 8); }
  }

  function condenser(g, t) {
    // a glass-sided drum of water; cold water in at the bottom, warm out at the top; the coil inside
    const x0 = 236, x1 = 324, y0 = 150, y1 = 318;
    g.fillStyle = '#6f777e'; g.fillRect(x0 - 4, y0 - 4, x1 - x0 + 8, 4); g.fillRect(x0 - 4, y1, x1 - x0 + 8, 5);
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, `rgba(${Math.round(90 + 90 * st.cool)},${Math.round(150 - 30 * st.cool)},190,.55)`); gr.addColorStop(1, 'rgba(70,140,215,.6)');
    g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    // the coil: hot at the top, cooled by the bottom
    const turns = 7;
    for (let i = 0; i < turns; i++) {
      const ya = y0 + 12 + i * 21, k = i / (turns - 1), hot = st.vapor * (1 - k * st.cool);
      g.strokeStyle = `rgb(${Math.round(150 + 105 * hot)},${Math.round(150 - 40 * hot)},${Math.round(160 - 110 * hot)})`; g.lineWidth = 4;
      g.beginPath(); g.moveTo(x0 + 10, ya); g.quadraticCurveTo((x0 + x1) / 2, ya + 12, x1 - 10, ya + 6); g.quadraticCurveTo((x0 + x1) / 2, ya + 18, x0 + 10, ya + 21); g.stroke();
    }
    // water pipes: in (blue) at the bottom, out (warmer) at the top; little arrows move while it runs
    g.strokeStyle = '#4b82b8'; g.lineWidth = 5; g.beginPath(); g.moveTo(x1, y1 - 14); g.lineTo(x1 + 30, y1 - 14); g.lineTo(x1 + 30, FL); g.stroke();
    g.strokeStyle = '#b8714b'; g.beginPath(); g.moveTo(x1, y0 + 14); g.lineTo(x1 + 22, y0 + 14); g.lineTo(x1 + 22, y0 - 30); g.stroke();
    if (st.cool > 0) {
      const ph = (t * .8) % 1;
      g.fillStyle = `rgba(210,235,255,${st.cool})`; g.fillRect(x1 + 28, FL - 10 - ph * 80, 4, 4);
      g.fillStyle = `rgba(255,220,190,${st.cool})`; g.fillRect(x1 + 20, y0 + 10 - ph * 34, 4, 4);
      for (let j = 0; j < 4; j++) { const q = (t * .25 + j / 4) % 1; g.fillStyle = `rgba(255,255,255,${.25 * st.cool * (1 - q)})`; g.beginPath(); g.arc(x0 + 12 + j * 20, y1 - 6 - q * (y1 - y0 - 12), 1.6, 0, 7); g.fill(); }
    }
    // the outlet down to the separator
    g.strokeStyle = '#8f979e'; g.lineWidth = 5; g.beginPath(); g.moveTo(280, y1 + 4); g.lineTo(280, 344); g.stroke();
    if (st.drip > 0 && !rm) { const ph = (t * 2.2) % 1; g.fillStyle = 'rgba(220,235,240,.85)'; g.beginPath(); g.arc(280, 346 + ph * 10, 1.8, 0, 7); g.fill(); }
  }

  function separator(g, t) {
    // a glass separator: water below, the oil floats on top and leaves through the side tap
    const x0 = 262, x1 = 300, y0 = 352, y1 = 404, oil = st.drip;
    g.fillStyle = 'rgba(210,230,235,.25)'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const water = st.drip > 0 ? 34 : 0, oilH = 3 + oil * 9;
    g.fillStyle = 'rgba(150,200,225,.7)'; g.fillRect(x0, y1 - water, x1 - x0, water);
    if (st.drip > 0) { g.fillStyle = 'rgba(236,178,52,.95)'; g.fillRect(x0, y1 - water - oilH, x1 - x0, oilH); }
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.2; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = '#6f777e'; g.fillRect(x0 + 8, y1, 4, FL - y1); g.fillRect(x1 - 12, y1, 4, FL - y1);
    // the oil tap and the bottle
    const tapY = y1 - water - oilH / 2 || y1 - 38;
    g.fillStyle = '#8f979e'; g.fillRect(x1, tapY - 2, 20, 4); g.fillRect(x1 + 16, tapY - 2, 4, 10);
    const bx = 318, by = FL;
    g.fillStyle = 'rgba(120,60,20,.55)'; g.fillRect(bx - 12, by - 40, 24, 40); g.fillRect(bx - 5, by - 50, 10, 10);
    const fill = shown / DROPS;
    g.fillStyle = 'rgba(240,180,50,.95)'; g.fillRect(bx - 11, by - 1 - 37 * fill, 22, 37 * fill);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.strokeRect(bx - 12, by - 40, 24, 40);
    g.fillStyle = '#f4f1e6'; g.fillRect(bx - 9, by - 28, 18, 11); g.fillStyle = '#4f7a33'; g.fillRect(bx - 6, by - 24, 12, 3);
    // falling drops, and one swelling at the tap
    for (const f of falling) { if (f < 0) continue; const y = tapY + 8 + (by - 46 - tapY - 8) * f * f; g.fillStyle = 'rgba(245,190,60,1)'; g.beginPath(); g.ellipse(bx + 0, y, 2, 3, 0, 0, 7); g.fill(); }
    if (st.drip > 0 && st.drip < 1) { const sw = rm ? .6 : (t * 1.5) % 1; g.fillStyle = 'rgba(245,190,60,.95)'; g.beginPath(); g.ellipse(bx, tapY + 9 + sw * 2, 1.2 + sw * 1.3, 1.5 + sw * 2, 0, 0, 7); g.fill(); }
    if (fill > .02) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(bx, by - 20, 0, bx, by - 20, 30); gr.addColorStop(0, `rgba(255,190,60,${.25 * fill})`); gr.addColorStop(1, 'rgba(255,190,60,0)'); g.fillStyle = gr; g.fillRect(bx - 30, by - 50, 60, 60); g.globalCompositeOperation = 'source-over'; }
  }

  // each part named as it starts working
  function labels(g) {
    const P = dict?.still?.parts || { still: 'Still', condenser: 'Condenser', separator: 'Separator', oil: 'Essential oil' };
    g.font = '700 10px "JetBrains Mono",ui-monospace,monospace';
    for (const [txt, x, y, a, al] of [[P.still, 50, 118, st.load, 'center'], [P.condenser, 280, 140, st.cool, 'center'], [P.separator, 258, 380, clamp(st.drip * 5), 'right'], [P.oil, 318, FL + 16, clamp(st.drip * 3 - .3), 'center']]) {
      if (a <= 0) continue;
      g.globalAlpha = a; g.textAlign = al;
      const w = g.measureText(txt).width, lx = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
      g.fillStyle = 'rgba(16,10,6,.8)'; g.fillRect(lx - 5, y - 10, w + 10, 15);
      g.fillStyle = '#f1e6d8'; g.fillText(txt, x, y + 1);
    }
    g.globalAlpha = 1; g.textAlign = 'left';
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { lastNow = 0; raf = requestAnimationFrame(frame); } }).observe(section);
  new ResizeObserver(() => size()).observe(canvas);
  size();
  return { setLang(d) { dict = d; } };
}
