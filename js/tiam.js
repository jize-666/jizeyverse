// II.4 · Little Tiam · 2024–25 (PRD §5): a ladder you climb by scrolling, one rung per role. A three-storey
// cutaway of the restaurant stands in a cave in the soil, a ladder up its left side; a small crew figure climbs
// it as the visitor scrolls down (the site descends, the career climbs). Each floor is a role and its lights come
// on when the figure gets there: the dining room (waiter), the coffee counter with a pulled-coffee pour that fills
// the glass as you scroll (barista), the wok station (kitchen). (Vice captain is left out: Zefan, 5 Dec.)
// The roles' names come from the copy's list (.steps li), so they follow the language; the current one is marked.
// Drawn in world units: each floor 300 tall, floor i at y = -300·i, x from -195 to 205.
import { pocket, trace, rim } from './pocket.js';
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k * k * (3 - 2 * k);
const FLOOR = 300, LX = -160, N = 3; // floor height, ladder centre, floors (roles)

export function tiam({ section, canvas, copy, steps }) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, s = 1, ox = 0, wide = false, visible = false, raf = 0, lastNow = 0, T = 0;
  let c = 0, cam = 0, edge = [], rung = -1, open = 0, fyS = null;
  const more = copy.querySelector('.more'), moreIn = more.firstElementChild;
  let R = 5; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
  const specks = Array.from({ length: 140 }, () => [rnd(), rnd(), rnd()]);

  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wide = W > H;
    s = wide ? Math.min(H / 560, W * .55 / 400) : W / 400;
    ox = wide ? W * .7 / s - 5 : 195 + (W / s - 400) / 2;
    edge = pocket(W, H, 47);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - (lastNow || now)) / 1000); lastNow = now;
    if (!rm) T += dt;
    const r = section.getBoundingClientRect();
    const enter = clamp((innerHeight - r.top) / innerHeight), u = clamp(-r.top / (r.height - innerHeight));
    // one rung per role over the pinned scroll: hold on each, climb at the start of the next share
    const x = u * N, k = Math.floor(x), f = x - k;
    const target = x >= N ? N - 1 : k === 0 ? 0 : Math.min(N - 1, k - 1 + ease(clamp(f / .5)));
    c += (target - c) * (rm ? 1 : 1 - Math.exp(-dt * 6));
    const now_ = Math.round(c);
    if (now_ !== rung) { rung = now_; [...steps.children].forEach((li, i) => li.classList.toggle('on', i === rung)); }
    // phones: the paragraph and tags open only once the figure has arrived on the top rung, over ~0.6 s,
    // and close again before it climbs back down (driven here, so the camera can glide with it)
    if (!wide) {
      const want = c > N - 1.04 ? 1 : 0;
      open = rm ? want : clamp(open + Math.sign(want - open) * dt / .6);
      const e = ease(open);
      more.style.height = `${(e * moreIn.offsetHeight).toFixed(1)}px`; more.style.opacity = e.toFixed(3);
    } else if (more.style.height) { more.style.height = more.style.opacity = ''; }
    // the glass fills while holding on the barista rung
    const fill = x >= 2 ? 1 : k === 1 ? clamp((f - .5) / .42) : 0;
    const kc = clamp((enter - .45) / .3);
    copy.style.opacity = kc; copy.style.translate = `0 ${((1 - kc) * 14).toFixed(1)}px`;
    // the camera keeps the figure's floor above the copy band (phones) or low on the screen (wide)
    const cr = copy.getBoundingClientRect();
    const fy = wide ? H * .74 : Math.min(H * .74, cr.top + 52);
    fyS = fyS == null || rm ? fy : fyS + (fy - fyS) * (1 - Math.exp(-dt * 8)); // the camera glides as the band grows
    const want = -c * FLOOR;
    cam += (want - cam) * (rm ? 1 : 1 - Math.exp(-dt * 5));
    draw(fyS, fill);
    if (visible) raf = requestAnimationFrame(frame);
  }

  function draw(fy, fill) {
    const g = ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#4f3828'; g.fillRect(0, 0, W, H);
    g.save(); trace(g, edge); g.clip();
    // the cave: dark soil, specks, a parallax of its own
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#24180f'); gr.addColorStop(1, '#16100a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (const [a, b, z] of specks) { g.fillStyle = `rgba(160,120,80,${.08 + z * .12})`; g.fillRect(a * W, ((b * H * 1.6 - cam * s * .25 * (.4 + z)) % (H * 1.6) + H * 1.6) % (H * 1.6) - H * .3, 1.5 + z * 2, 1.5 + z * 2); }
    g.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox * s, dpr * (fy - cam * s));
    // roof and lanterns
    const top = -N * FLOOR;
    g.fillStyle = '#5a2e22'; g.beginPath(); g.moveTo(-150, top + 4); g.lineTo(210, top + 4); g.lineTo(190, top - 22); g.lineTo(-130, top - 22); g.closePath(); g.fill();
    g.fillStyle = '#7a3e2c'; g.fillRect(-150, top - 2, 360, 6);
    for (const lx of [-100, 160]) lantern(g, lx, top + 6);
    for (let i = 0; i < N; i++) room(g, i, fill);
    // the ground the building stands on
    g.fillStyle = '#2e2117'; g.fillRect(-260, 0, 520, 40);
    ladder(g);
    figure(g);
    g.restore();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    rim(g, edge);
  }

  const lit = i => clamp((c - i + .7) / .7);

  function room(g, i, fill) {
    const F = -i * FLOOR, RT = F - FLOOR + 14, L = lit(i);
    const wall = [['#efe3c8', '#d9c7a1'], ['#e9dcc0', '#cdb791'], ['#dfe3e2', '#bfc6c6']][i];
    let gr = g.createLinearGradient(0, RT, 0, F); gr.addColorStop(0, wall[0]); gr.addColorStop(1, wall[1]);
    g.fillStyle = gr; g.fillRect(-130, RT, 320, F - RT);
    // tiled wainscot, the kopitiam green and white (the kitchen: plain steel tiles)
    for (let x = -130; x < 190; x += 10) for (let y = F - 70; y < F; y += 10) {
      g.fillStyle = i === 2 ? ((x + y) % 20 ? '#c9cfd2' : '#b3babf') : ((x / 10 + y / 10) % 2 ? '#2f7d5b' : '#eef0e8'); g.fillRect(x, y, 10, 10);
    }
    g.fillStyle = '#6b4a2f'; g.fillRect(-130, F - 72, 320, 3);
    [dining, coffee, kitchen][i](g, F, RT, fill);
    // the role's sign, hung from the ceiling
    const name = steps.children[i]?.textContent || '';
    g.font = '700 11px "JetBrains Mono",ui-monospace,monospace';
    const tw = g.measureText(`${i + 1} · ${name}`).width;
    g.strokeStyle = '#3a2a1c'; g.lineWidth = 1; g.beginPath(); g.moveTo(-108, RT); g.lineTo(-108, RT + 14); g.moveTo(-92 + tw, RT); g.lineTo(-92 + tw, RT + 14); g.stroke();
    g.fillStyle = rung === i ? '#1f1611' : '#3b2c20'; g.fillRect(-114, RT + 14, tw + 28, 22);
    g.fillStyle = rung === i ? '#ffd98a' : '#d9c7a8'; g.fillText(`${i + 1} · ${name}`, -100, RT + 29);
    // floor slab and outer walls
    g.fillStyle = '#7a5434'; g.fillRect(-136, F, 332, 10); g.fillStyle = '#4b3220'; g.fillRect(-136, F + 10, 332, 4);
    g.fillStyle = '#8c6a4c'; g.fillRect(-136, RT - 14, 6, FLOOR); g.fillRect(190, RT - 14, 6, FLOOR);
    // lights off until the figure gets here
    if (L < 1) { g.fillStyle = `rgba(8,6,14,${.62 * (1 - L)})`; g.fillRect(-130, RT, 320, F - RT); }
    else { g.globalCompositeOperation = 'lighter'; gr = g.createRadialGradient(40, RT + 30, 0, 40, RT + 30, 260); gr.addColorStop(0, 'rgba(255,200,120,.12)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(-130, RT, 320, F - RT); g.globalCompositeOperation = 'source-over'; }
  }

  function dining(g, F, RT) {
    // ceiling fan
    g.fillStyle = '#3a3a3a'; g.fillRect(48, RT, 3, 26); g.beginPath(); g.ellipse(50, RT + 28, 7, 4, 0, 0, 7); g.fill();
    for (let b = 0; b < 3; b++) { const a = T * 7 + b * 2.094, w = Math.cos(a) * 46; g.fillStyle = '#5b4a3a'; g.beginPath(); g.ellipse(50 + w / 2, RT + 28, Math.abs(w / 2) + 1, 3, 0, 0, 7); g.fill(); }
    // menu board and clock
    g.fillStyle = '#26332c'; g.fillRect(90, RT + 56, 80, 60); g.strokeStyle = 'rgba(240,235,220,.7)'; g.lineWidth = 1.2;
    for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(97, RT + 70 + j * 12); g.lineTo(140 - (j * 7) % 20, RT + 70 + j * 12); g.moveTo(152, RT + 70 + j * 12); g.lineTo(164, RT + 70 + j * 12); g.stroke(); }
    // two marble tables, stools, iced tea
    for (const tx of [-40, 90]) {
      g.fillStyle = '#5a4030'; g.fillRect(tx - 3, F - 58, 6, 58); g.fillRect(tx - 16, F - 4, 32, 4);
      g.fillStyle = '#f2f0ea'; g.beginPath(); g.ellipse(tx, F - 60, 34, 7, 0, 0, 7); g.fill(); g.strokeStyle = '#c9c5bb'; g.stroke();
      for (const sx of [tx - 44, tx + 44]) { g.fillStyle = '#7a3a2a'; g.beginPath(); g.ellipse(sx, F - 34, 11, 4, 0, 0, 7); g.fill(); g.fillRect(sx - 2, F - 34, 4, 34); }
      for (const gx of [tx - 10, tx + 8]) { g.fillStyle = 'rgba(220,230,235,.6)'; g.fillRect(gx - 4, F - 78, 8, 15); g.fillStyle = '#d0762e'; g.fillRect(gx - 3, F - 73, 6, 9); }
    }
  }

  function coffee(g, F, RT, fill) {
    // shelf of jars and cups
    g.fillStyle = '#6b4a2f'; g.fillRect(0, RT + 70, 180, 4);
    for (let j = 0; j < 7; j++) { g.fillStyle = 'rgba(230,240,240,.55)'; g.fillRect(6 + j * 25, RT + 44, 16, 26); g.fillStyle = ['#4a2a18', '#7a4a26', '#c8a26a'][j % 3]; g.fillRect(8 + j * 25, RT + 54, 12, 15); }
    // the counter
    g.fillStyle = '#3f2a1c'; g.fillRect(-20, F - 82, 210, 8);
    for (let x = -20; x < 190; x += 12) for (let y = F - 74; y < F; y += 12) { g.fillStyle = (x / 12 + y / 12) % 2 ? '#2f7d5b' : '#e6e8de'; g.fillRect(x, y, 12, 12); }
    // the coffee sock on its stand, cups waiting
    g.fillStyle = '#555'; g.fillRect(140, F - 150, 3, 68); g.fillRect(126, F - 150, 30, 3);
    g.fillStyle = '#d9c9a8'; g.beginPath(); g.moveTo(130, F - 147); g.lineTo(152, F - 147); g.lineTo(141, F - 112); g.closePath(); g.fill();
    for (const cx of [10, 26]) { g.fillStyle = '#f4f1ea'; g.fillRect(cx - 6, F - 96, 12, 14); }
    // the pour: a tall kettle tilted high above the glass, a long thin stream, the glass filling with scroll
    const gx = 80, gy = F - 82, pouring = fill > 0 && fill < 1, hold = rung === 1;
    const tilt = hold || pouring ? .55 : .1, kx = 54, ky = F - 210;
    g.save(); g.translate(kx, ky); g.rotate(tilt);
    g.fillStyle = '#b9bfc5'; g.beginPath(); g.moveTo(-14, -18); g.lineTo(14, -18); g.lineTo(18, 16); g.lineTo(-18, 16); g.closePath(); g.fill();
    g.fillStyle = '#9aa1a8'; g.fillRect(-18, 12, 36, 4);
    g.strokeStyle = '#9aa1a8'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, 10); g.quadraticCurveTo(34, 2, 40, -16); g.stroke(); // spout
    g.beginPath(); g.moveTo(-16, -10); g.quadraticCurveTo(-34, 0, -16, 12); g.stroke();                           // handle
    g.restore();
    const sx = kx + Math.cos(tilt) * 40 - Math.sin(tilt) * -16, sy = ky + Math.sin(tilt) * 40 + Math.cos(tilt) * -16;
    if ((hold && fill < 1) || pouring) {
      g.strokeStyle = 'rgba(122,70,36,.95)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(sx, sy);
      for (let j = 1; j <= 12; j++) { const k = j / 12; g.lineTo(sx + (gx - sx) * k * k + Math.sin(T * 14 + j) * .6 * k, sy + (gy - 18 + 18 * (1 - fill) * .6 - sy) * k); }
      g.stroke();
      if (!rm) for (let j = 0; j < 3; j++) { const ph = (T * 3 + j / 3) % 1; g.fillStyle = `rgba(200,150,100,${.8 * (1 - ph)})`; g.fillRect(gx - 4 + Math.sin(j * 7 + T) * 6 * ph, gy - 22 + (1 - fill) * 10 - ph * 8, 2, 2); }
    }
    // the glass, filling
    g.fillStyle = 'rgba(220,235,240,.45)'; g.beginPath(); g.moveTo(gx - 10, gy - 30); g.lineTo(gx + 10, gy - 30); g.lineTo(gx + 8, gy); g.lineTo(gx - 8, gy); g.closePath(); g.fill();
    if (fill > 0) { const h = 27 * fill; g.fillStyle = '#7a4524'; g.fillRect(gx - 8 + (1 - h / 30) * .1, gy - h, 16, h); g.fillStyle = '#e9d3a8'; g.fillRect(gx - 8.5, gy - h - 3, 17, 4); }
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(gx - 10, gy - 30); g.lineTo(gx - 8, gy); g.lineTo(gx + 8, gy); g.lineTo(gx + 10, gy - 30); g.stroke();
    if (fill >= 1) steam(g, gx, gy - 34, .5);
  }

  function kitchen(g, F, RT) {
    // hood and utensil rail
    g.fillStyle = '#9aa2a8'; g.beginPath(); g.moveTo(30, RT + 40); g.lineTo(150, RT + 40); g.lineTo(166, RT + 84); g.lineTo(14, RT + 84); g.closePath(); g.fill();
    g.fillStyle = '#7d858b'; g.fillRect(14, RT + 84, 152, 4); g.fillRect(84, RT, 12, 40);
    g.fillStyle = '#555'; g.fillRect(-100, RT + 70, 90, 3);
    for (let j = 0; j < 4; j++) { const x = -92 + j * 22; g.fillStyle = '#80878d'; g.fillRect(x, RT + 73, 2, 30); g.beginPath(); g.ellipse(x + 1, RT + 106, 6, 4, 0, 0, 7); g.fill(); }
    // the range
    g.fillStyle = '#5d6469'; g.fillRect(-10, F - 70, 200, 70); g.fillStyle = '#3c4246'; g.fillRect(-10, F - 74, 200, 6);
    // the wok and its flame
    const wx = 70, wy = F - 76, toss = rm ? 0 : Math.max(0, Math.sin(T * 3.2)) ** 3;
    for (let j = 0; j < 7; j++) {
      const h = 10 + 9 * Math.abs(Math.sin(T * 9 + j * 1.7)) * (rm ? .5 : 1);
      g.fillStyle = j % 2 ? 'rgba(255,170,40,.9)' : 'rgba(80,140,255,.85)';
      g.beginPath(); g.moveTo(wx - 22 + j * 7, wy + 2); g.lineTo(wx - 19 + j * 7, wy + 2 - h); g.lineTo(wx - 16 + j * 7, wy + 2); g.closePath(); g.fill();
    }
    g.save(); g.translate(wx, wy - 6 - toss * 3); g.rotate(-toss * .12);
    g.fillStyle = '#2b2b2b'; g.beginPath(); g.ellipse(0, 0, 30, 10, 0, 0, Math.PI); g.fill(); g.fillRect(28, -3, 26, 4);
    g.restore();
    for (let j = 0; j < 6; j++) { const a = j * 1.3, h = toss * (14 + j * 3); g.fillStyle = ['#e8c36b', '#c9702d', '#7ab55c'][j % 3]; g.fillRect(wx - 14 + j * 5 + Math.sin(a) * 3, wy - 10 - h, 4, 3); }
    steam(g, wx, wy - 16, .4);
    // a stock pot
    g.fillStyle = '#a9b0b6'; g.fillRect(132, F - 104, 40, 30); g.fillStyle = '#8e959b'; g.fillRect(128, F - 106, 48, 4);
    steam(g, 152, F - 110, .35);
  }


  function ladder(g) {
    const top = -N * FLOOR + 10;
    g.fillStyle = '#8a6a44'; g.fillRect(LX - 18, top, 5, -top + 10); g.fillRect(LX + 13, top, 5, -top + 10);
    for (let y = -6; y > top; y -= 30) {
      const role = Math.abs(y + 6) % FLOOR < 1 && y > top + 20;
      g.fillStyle = role ? '#d9a441' : '#a07c52'; g.fillRect(LX - 14, y, 28, role ? 5 : 4);
    }
  }

  function figure(g) {
    // a small crew member on the ladder; the outfit and what they hold change with the role
    const y = -c * FLOOR - 6, ph = c * FLOOR / 30 * Math.PI, climbing = Math.abs(c - Math.round(c)) > .02;
    const sw = climbing ? Math.sin(ph) : 0, i = Math.round(c);
    const apron = ['#1f1f1f', '#6b3f22', '#f2f2f2'][i];
    g.save(); g.translate(LX, y); g.scale(1.3, 1.3);
    g.strokeStyle = '#2b2b2b'; g.lineWidth = 3.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-4, -26); g.lineTo(-8, -8 - sw * 6); g.lineTo(-8, 0 - sw * 6); g.moveTo(4, -26); g.lineTo(8, -8 + sw * 6); g.lineTo(8, 0 + sw * 6); g.stroke(); // legs
    g.fillStyle = '#e9e4da'; g.fillRect(-8, -52, 16, 28);                       // shirt
    g.fillStyle = apron; g.fillRect(-7, -42, 14, 20);                           // apron
    g.strokeStyle = '#e0b48c'; g.beginPath(); g.moveTo(-7, -48); g.lineTo(-12, -62 + sw * 8); g.stroke(); // the arm on the ladder
    if (climbing) { g.beginPath(); g.moveTo(7, -48); g.lineTo(12, -62 - sw * 8); g.stroke(); }
    else {
      g.beginPath(); g.moveTo(7, -48); g.lineTo(22, -46); g.stroke();
      if (i === 0) { g.fillStyle = '#9aa1a8'; g.fillRect(16, -50, 22, 3); g.fillStyle = '#d0762e'; g.fillRect(20, -59, 5, 9); g.fillRect(29, -59, 5, 9); } // tray
      if (i === 1) { g.fillStyle = '#f4f1ea'; g.fillRect(20, -55, 9, 10); g.fillStyle = '#7a4524'; g.fillRect(21, -53, 7, 3); }        // a cup
      if (i === 2) { g.strokeStyle = '#80878d'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, -46); g.lineTo(30, -62); g.stroke(); g.fillStyle = '#80878d'; g.beginPath(); g.ellipse(31, -64, 5, 3, 0, 0, 7); g.fill(); } // ladle
    }
    g.fillStyle = '#e0b48c'; g.beginPath(); g.arc(0, -60, 8, 0, 7); g.fill();  // head
    g.fillStyle = '#1b1410'; g.beginPath(); g.arc(0, -63, 8, Math.PI, 0); g.fill();
    if (i === 2) { g.fillStyle = '#f7f7f7'; g.fillRect(-7, -76, 14, 9); g.beginPath(); g.arc(0, -76, 7, Math.PI, 0); g.fill(); } // kitchen cap
    g.restore();
  }

  function lantern(g, x, y) {
    g.strokeStyle = '#2b1a12'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 14); g.stroke();
    g.fillStyle = '#c8352b'; g.beginPath(); g.ellipse(x, y + 26, 11, 13, 0, 0, 7); g.fill();
    g.fillStyle = '#e8b02f'; g.fillRect(x - 5, y + 12, 10, 3); g.fillRect(x - 5, y + 37, 10, 3);
    g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y + 26, 0, x, y + 26, 40); gr.addColorStop(0, 'rgba(255,90,60,.35)'); gr.addColorStop(1, 'rgba(255,90,60,0)');
    g.fillStyle = gr; g.fillRect(x - 40, y - 14, 80, 80); g.globalCompositeOperation = 'source-over';
  }


  function steam(g, x, y, a) {
    g.lineCap = 'round';
    for (let j = 0; j < 2; j++) {
      const ph = (T * .45 + j / 2) % 1;
      g.strokeStyle = `rgba(240,240,240,${a * Math.sin(ph * Math.PI)})`; g.lineWidth = 2 - ph;
      g.beginPath();
      for (let n = 0; n <= 8; n++) { const yy = y - ph * 22 - n * 2.4, xx = x + Math.sin(yy * .2 + T * 2 + j) * (1.5 + n * .5); n ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
      g.stroke();
    }
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { lastNow = 0; raf = requestAnimationFrame(frame); } }).observe(section);
  new ResizeObserver(() => size()).observe(canvas);
  size();
}
