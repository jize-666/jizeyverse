// II.2 · Burjo · 2021 (PRD §5): a pocket in the soil opens on a night warung: a warm bulb, steam off the
// kettle and the bowls, plastic stools, the street and the city behind. Layers move at different speeds as you
// scroll (2D parallax). The Morning / Night switch turns the same corner into the morning: lamp off, sun up,
// a phone on the table running the online class. Drawn on a canvas in design units (700 tall, ground at 470).
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const col = (n, d, t, a = 1) => { const A = hex(n), B = hex(d); return `rgba(${A.map((v, i) => Math.round(mix(v, B[i], t))).join(',')},${a})`; };

export function burjo({ section, canvas, copy, toggle }) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, s = 1, cx = 0, visible = false, raf = 0, t = 0, target = 0, t0 = null, lastNow = 0;
  let R = 7; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 70 }, () => [rnd() * 2 - 1, rnd() * 150, rnd(), rnd()]);
  const blds = Array.from({ length: 40 }, (_, i) => ({ x: (i - 20) * 46 + rnd() * 10, w: 34 + rnd() * 20, h: 90 + rnd() * 150, win: Array.from({ length: 24 }, () => rnd()) }));
  const sachets = Array.from({ length: 22 }, () => ['#d9452b', '#f2c230', '#3b7dd8', '#f5f0e6', '#e07b2a', '#58a55c'][Math.floor(rnd() * 6)]);
  let edge = [];

  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    // wide: the whole picture, right of the copy; tall: the stools reach 60% down, above the copy band
    s = W > H ? H / 700 : H * .6 / 545; cx = W / s * (W > H ? .66 : .5);
    // the pocket's outline in screen px: jagged soil edges, below the HUD at the top
    R = 21; edge = [];
    const top = 64, bot = H - 6, side = 8;
    for (let x = side; x <= W - side; x += 14) edge.push([x, top + (rnd() - .5) * 12]);
    for (let y = top; y <= bot; y += 18) edge.push([W - side + (rnd() - .5) * 6, y]);
    for (let x = W - side; x >= side; x -= 14) edge.push([x, bot + (rnd() - .5) * 8]);
    for (let y = bot; y >= top; y -= 18) edge.push([side + (rnd() - .5) * 6, y]);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(50, now - (lastNow || now)); lastNow = now;
    t0 ??= now;
    const T = rm ? 0 : (now - t0) / 1000;
    t += clamp(dt / 700) * Math.sign(target - t) * Math.min(1, Math.abs(target - t) * 8); t = clamp(t);
    const rect = section.getBoundingClientRect();
    const p = clamp((innerHeight - rect.top) / (rect.height + innerHeight)); // 0 entering → 1 gone
    const k = clamp((p - .3) / .14);
    copy.style.opacity = k; copy.style.translate = `0 ${((1 - k) * 14).toFixed(1)}px`;
    draw(T, rm ? 0 : (p - .5));
    if (visible) raf = requestAnimationFrame(frame);
  }

  function draw(T, q) {
    const c = ctx, d = t; // d: 0 night → 1 morning
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#604431'; c.fillRect(0, 0, W, H);
    c.save();
    c.beginPath(); edge.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
    c.setTransform(dpr * s, 0, 0, dpr * s, cx * dpr * s, 0);
    const vw = W / s, L = -cx, Rr = vw - cx; // visible design x range
    const lay = k => q * k * 70; // parallax offset per layer
    // sky
    const g = c.createLinearGradient(0, 0, 0, 470);
    g.addColorStop(0, col('#070b1f', '#7cc4f2', d)); g.addColorStop(.7, col('#1b2350', '#cfe8f5', d)); g.addColorStop(1, col('#3a2f52', '#ffe6bd', d));
    c.fillStyle = g; c.fillRect(L, 0, vw, 470);
    for (const [x, y, a, ph] of stars) { c.fillStyle = `rgba(255,248,230,${(1 - d) * (.35 + .6 * a) * (.7 + .3 * Math.sin(T * 2 + ph * 9))})`; c.fillRect(L + (x + 1) / 2 * vw, y + lay(.1), 1.3, 1.3); }
    // moon / sun
    c.fillStyle = col('#f3ecd2', '#fff3c4', d, 1 - d * .9); c.beginPath(); c.arc(L + vw * .18, 70 + lay(.1), 15, 0, 7); c.fill();
    if (d > 0) {
      const sg = c.createRadialGradient(Rr - vw * .2, 75, 0, Rr - vw * .2, 75, 90);
      sg.addColorStop(0, `rgba(255,236,170,${d})`); sg.addColorStop(.25, `rgba(255,220,140,${d * .6})`); sg.addColorStop(1, 'rgba(255,220,140,0)');
      c.fillStyle = sg; c.fillRect(L, 0, vw, 200);
    }
    // the city behind
    c.save(); c.translate(0, lay(.25));
    for (const b of blds) {
      if (b.x + b.w < L - 20 || b.x > Rr + 20) continue;
      c.fillStyle = col('#11162e', '#a9bccd', d); c.fillRect(b.x, 470 - b.h, b.w, b.h + 20);
      for (let i = 0; i < b.win.length; i++) {
        const wx = b.x + 5 + (i % 3) * 10, wy = 470 - b.h + 8 + Math.floor(i / 3) * 16;
        if (wx > b.x + b.w - 7 || wy > 455) continue;
        const on = b.win[i] < .38;
        c.fillStyle = on ? col('#ffcf6e', '#d9e7f2', d, .9) : col('#1b2140', '#c3d3e0', d); c.fillRect(wx, wy, 5, 8);
      }
    }
    c.restore();
    // power lines + a street lamp
    c.save(); c.translate(0, lay(.4));
    c.strokeStyle = col('#05070f', '#4a5560', d, .8); c.lineWidth = 1;
    for (const y0 of [150, 162]) { c.beginPath(); c.moveTo(L, y0); c.quadraticCurveTo(0, y0 + 30, Rr, y0); c.stroke(); }
    const lx = -175;
    c.fillStyle = col('#1a1d26', '#59606a', d); c.fillRect(lx, 230, 4, 240); c.fillRect(lx, 230, 22, 4);
    c.fillStyle = col('#ffe2a0', '#cfd5da', d); c.fillRect(lx + 16, 233, 10, 4);
    if (d < 1) { const lg = c.createRadialGradient(lx + 21, 240, 0, lx + 21, 240, 120); lg.addColorStop(0, `rgba(255,214,140,${.45 * (1 - d)})`); lg.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = lg; c.fillRect(lx - 100, 120, 240, 360); }
    c.restore();
    // street
    c.fillStyle = col('#15151c', '#8d8b86', d); c.fillRect(L, 470, vw, 700);
    c.fillStyle = col('#24232b', '#a9a59b', d); c.fillRect(L, 455, vw, 18);
    c.fillStyle = col('#2c2b33', '#c9c4b6', d, .6); for (let x = Math.floor(L / 60) * 60; x < Rr; x += 60) c.fillRect(x, 580, 30, 4);
    // the warung
    c.save(); c.translate(0, lay(.55));
    c.fillStyle = col('#a8946c', '#efe6cf', d); c.fillRect(-145, 200, 290, 260);            // back wall
    c.fillStyle = col('#7d6c4e', '#d9ccae', d); c.fillRect(-145, 200, 290, 8);
    for (const y of [238, 274]) {                                                         // shelves + sachets
      c.fillStyle = col('#4a3b28', '#8b6f4e', d); c.fillRect(-130, y, 120, 3);
      for (let i = 0; i < 11; i++) { c.fillStyle = sachets[(i + y) % sachets.length]; c.globalAlpha = mix(.7, 1, d); c.fillRect(-127 + i * 10.5, y - 15, 8, 15); }
      c.globalAlpha = 1;
    }
    c.fillStyle = col('#1c2420', '#2d3a33', d); c.fillRect(40, 222, 78, 56);                // menu board
    c.strokeStyle = 'rgba(240,240,230,.65)'; c.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(47, 236 + i * 11); c.lineTo(47 + 30 + (i * 13) % 25, 236 + i * 11); c.moveTo(92, 236 + i * 11); c.lineTo(110, 236 + i * 11); c.stroke(); }
    c.fillStyle = '#f5f0e6'; c.font = '700 8px system-ui,sans-serif'; c.fillText('MENU', 66, 231);
    // wall clock: 23.40 at night, 07.00 in the morning
    c.fillStyle = '#f7f3ea'; c.beginPath(); c.arc(10, 252, 13, 0, 7); c.fill(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 1.5; c.stroke();
    const hr = d > .5 ? 7 : 23.67, mn = d > .5 ? 0 : 40;
    c.lineWidth = 2; c.beginPath(); c.moveTo(10, 252); c.lineTo(10 + Math.sin(hr / 12 * 6.283) * 6.5, 252 - Math.cos(hr / 12 * 6.283) * 6.5); c.stroke();
    c.lineWidth = 1.2; c.beginPath(); c.moveTo(10, 252); c.lineTo(10 + Math.sin(mn / 60 * 6.283) * 10, 252 - Math.cos(mn / 60 * 6.283) * 10); c.stroke();
    // sign + awning
    c.fillStyle = '#1f7a3f'; c.fillRect(-135, 128, 270, 50);
    c.fillStyle = '#f4f1e6'; c.fillRect(-135, 128, 270, 5); c.fillRect(-135, 173, 270, 5);
    c.textAlign = 'center'; c.font = '900 30px system-ui,"Arial Black",sans-serif'; c.fillText('BURJO', 0, 163);
    c.font = '700 7.5px system-ui,sans-serif'; c.fillStyle = '#cfe9d7'; c.fillText('WARUNG MAKAN · BUKA 24 JAM', 0, 172 - 2); c.textAlign = 'left';
    c.fillStyle = col('#6c7178', '#b8bec4', d); c.beginPath(); c.moveTo(-160, 178); c.lineTo(160, 178); c.lineTo(150, 202); c.lineTo(-150, 202); c.closePath(); c.fill();
    c.strokeStyle = col('#565a60', '#9aa1a8', d); c.lineWidth = 1; for (let x = -156; x < 160; x += 8) { c.beginPath(); c.moveTo(x, 179); c.lineTo(x * .94, 201); c.stroke(); }
    // hanging snack strips
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { c.fillStyle = sachets[(i * 3 + j * 5) % sachets.length]; c.fillRect(-140 + j * 9 + Math.sin(T * 1.3 + j) * .6, 205 + i * 9, 7, 8); }
    // counter with a glass display
    c.fillStyle = '#1f7a3f'; c.fillRect(-125, 365, 250, 92);
    c.strokeStyle = 'rgba(255,255,255,.18)'; for (let x = -125; x <= 125; x += 25) { c.beginPath(); c.moveTo(x, 365); c.lineTo(x, 457); c.stroke(); }
    for (let y = 365; y <= 457; y += 23) { c.beginPath(); c.moveTo(-125, y); c.lineTo(125, y); c.stroke(); }
    c.fillStyle = '#e9e1cd'; c.fillRect(-130, 359, 260, 7);
    c.fillStyle = 'rgba(200,230,240,.35)'; c.fillRect(-110, 318, 92, 41); c.strokeStyle = 'rgba(255,255,255,.5)'; c.strokeRect(-110, 318, 92, 41);
    for (let i = 0; i < 6; i++) { c.fillStyle = ['#d99a3d', '#c9702d', '#e8c36b'][i % 3]; c.beginPath(); c.ellipse(-100 + i * 14, 350, 6, 4, 0, 0, 7); c.fill(); }
    // kettle with steam
    c.fillStyle = col('#9aa3ab', '#c9d0d6', d); c.beginPath(); c.ellipse(80, 345, 15, 14, 0, 0, 7); c.fill(); c.fillRect(92, 336, 12, 4); c.fillRect(74, 328, 12, 5);
    steam(c, 103, 330, T, .55, 3);
    // the bulb: warm light at night, off in the morning
    c.strokeStyle = '#1a1a1a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-40, 202); c.lineTo(-40, 236); c.stroke();
    c.fillStyle = col('#ffd98a', '#e8e4da', d); c.beginPath(); c.arc(-40, 241, 6, 0, 7); c.fill();
    c.restore();
    // foreground: table, bowls or the phone, stools
    c.save(); c.translate(0, lay(.95));
    c.fillStyle = col('#5a3c22', '#8a5d36', d); c.fillRect(-160, 470, 320, 9); c.fillRect(-150, 479, 6, 50); c.fillRect(144, 479, 6, 50);
    const night = 1 - d;
    if (night > .02) {
      c.globalAlpha = night;
      for (const bx of [-60, 30]) { c.fillStyle = '#f4f1ea'; c.beginPath(); c.ellipse(bx, 466, 16, 6, 0, 0, 7); c.fill(); c.fillStyle = '#e3b04b'; c.beginPath(); c.ellipse(bx, 465, 12, 3.5, 0, 0, 7); c.fill(); steam(c, bx, 458, T + bx, .45 * night, 2); }
      c.fillStyle = '#b8bcc2'; c.fillRect(85, 462, 40, 5);
      c.globalAlpha = 1;
    }
    if (d > .02) {
      c.globalAlpha = d;
      c.fillStyle = '#26292e'; c.fillRect(-20, 430, 44, 34); c.fillStyle = '#9ad1ff'; c.fillRect(-17, 433, 38, 26); // phone on a stand: the class
      for (let i = 0; i < 4; i++) { c.fillStyle = ['#ffd6a5', '#cdeac0', '#ffc8dd', '#bde0fe'][i]; c.fillRect(-16 + (i % 2) * 19, 434 + Math.floor(i / 2) * 13, 17, 11); }
      c.fillStyle = '#f2efe6'; c.fillRect(40, 461, 46, 7); c.fillStyle = '#c94f3d'; c.fillRect(40, 458, 46, 3); // a book
      c.globalAlpha = 1;
    }
    for (const [x, y, cl] of [[-120, 520, '#c9342f'], [-30, 540, '#2f6fc9'], [95, 528, '#c9342f']]) {
      c.fillStyle = cl; c.beginPath(); c.moveTo(x - 17, y); c.lineTo(x + 17, y); c.lineTo(x + 13, y + 40); c.lineTo(x - 13, y + 40); c.closePath(); c.fill();
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - 17, y, 34, 4);
    }
    c.restore();
    // night: the dark, and the bulb's warm pool of light
    c.setTransform(dpr * s, 0, 0, dpr * s, cx * dpr * s, 0);
    if (night > 0) {
      c.fillStyle = `rgba(4,6,18,${.38 * night})`; c.fillRect(L, 0, vw, 1200);
      c.globalCompositeOperation = 'lighter';
      const by = 241 + lay(.55), fl = .92 + .08 * Math.sin(T * 13) * Math.sin(T * 3.1);
      const lg = c.createRadialGradient(-40, by, 0, -40, by, 230);
      lg.addColorStop(0, `rgba(255,190,100,${.55 * night * fl})`); lg.addColorStop(.35, `rgba(255,160,70,${.2 * night * fl})`); lg.addColorStop(1, 'rgba(255,160,70,0)');
      c.fillStyle = lg; c.fillRect(-270, by - 230, 460, 460);
      c.globalCompositeOperation = 'source-over';
      const mx = -40 + Math.cos(T * 3.3) * 18, my = by + Math.sin(T * 4.7) * 10; // a moth
      c.fillStyle = `rgba(250,235,200,${.8 * night})`; c.fillRect(mx, my, 2, 1.5);
    } else { c.fillStyle = 'rgba(255,240,210,.08)'; c.fillRect(L, 0, vw, 1200); }
    c.restore();
    // the pocket's rim: a soft dark edge on the soil
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.strokeStyle = 'rgba(30,18,10,.85)'; c.lineWidth = 3; c.beginPath(); edge.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.stroke();
  }

  function steam(c, x, y, T, a, n) {
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const ph = (T * .45 + i / n) % 1;
      c.strokeStyle = `rgba(240,240,240,${a * Math.sin(ph * Math.PI)})`; c.lineWidth = 2.2 - ph;
      c.beginPath();
      for (let j = 0; j <= 10; j++) { const yy = y - ph * 26 - j * 2.4, xx = x + Math.sin(yy * .18 + T * 2 + i) * (2 + j * .5); j ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
      c.stroke();
    }
  }

  // Morning / Night
  const buttons = [...toggle.querySelectorAll('button')];
  const set = m => { target = m === 'day' ? 1 : 0; buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); if (rm) t = target; if (!raf && visible) raf = requestAnimationFrame(frame); };
  buttons.forEach(b => b.addEventListener('click', () => set(b.dataset.mode)));
  set('night');

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { lastNow = 0; raf = requestAnimationFrame(frame); } }).observe(section);
  new ResizeObserver(() => { size(); }).observe(canvas);
  size();
}
