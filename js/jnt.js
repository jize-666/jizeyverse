// II.3 · J&T · 2024 (PRD §5): a parcel-sorting mini-game in a pocket of the soil. Parcels drop out of a hatch,
// slide down a chute onto a conveyor and ride it past a scanner arch; the visitor drags each one into the cart
// of its city (the code and colour on its label). Unsorted parcels fall off the end. The score is optional and
// nothing waits for it: scrolling on skips the game.
// The hall (wall, racks, lights, chute, belt, scanner) is drawn on the canvas; parcels and carts are buttons
// over it, so dragging a parcel never scrolls the page while a swipe anywhere else still does (touch-action).
// Also playable by tapping (tap a parcel, then a cart) and by keyboard (Enter on a parcel, then on a cart; Esc
// lets go). Reduced motion: the belt stands still, three parcels wait on it, a sorted one is replaced in place.
import { pocket, trace, rim } from './pocket.js';
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const DESTS = [
  { id: 'slo', code: 'SLO', name: 'SOLO', c: '#d8432f' },
  { id: 'kts', code: 'KTS', name: 'KARTASURA', c: '#e8b02f' },
  { id: 'byl', code: 'BYL', name: 'BOYOLALI', c: '#3a7bd5' }
];

export function jnt({ section, canvas, copy, game }) {
  const ctx = canvas.getContext('2d');
  const stage = canvas.parentElement, belt = game.querySelector('.sort-parcels');
  const hint = game.querySelector('.sort-hint'), score = game.querySelector('.sort-score');
  let W = 0, H = 0, dpr = 1, visible = false, raf = 0, lastNow = 0, T = 0, off = 0, spawnIn = 0, wide = false;
  let G, P0, P1, P2, Lc, Lt, v = 40, edge = [], dict = null, right = 0, wrong = 0, sel = null, n = 0;
  let R = 11; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
  const racks = Array.from({ length: 60 }, () => ({ w: 14 + rnd() * 22, h: 10 + rnd() * 16, c: ['#b98a55', '#a7784a', '#c99d66', '#8f6a43', '#d8c4a0'][Math.floor(rnd() * 5)] }));
  const parcels = [];

  // ---- the carts (buttons) ----
  const bins = DESTS.map(d => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bin'; b.dataset.dest = d.id; b.style.setProperty('--c', d.c);
    b.innerHTML = `<span class="plate"><b>${d.code}</b><small>${d.name}</small></span><span class="pile"></span>`;
    b.addEventListener('click', () => { if (sel) drop(sel, b); });
    game.querySelector('.sort-bins').append(b);
    return { el: b, d, pile: b.querySelector('.pile'), x: 0, y: 0, w: 0, h: 0 };
  });

  // ---- layout: the game sits above the copy band (phones) or right of the copy column (wide) ----
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wide = W > H;
    edge = pocket(W, H, 33);
    const x0 = wide ? Math.min(W * .42, 30 * 16 + 24) : 18, x1 = W - (wide ? 70 : 50);
    const y0 = wide ? 120 : 96, y1 = wide ? H - 48 : Math.max(y0 + 220, H - copy.offsetHeight + 40);
    const by = y0 + (wide ? (y1 - y0) * .36 : 74); // belt top
    G = { x0, x1, y0, y1, by, floor: by + (wide ? 70 : 46) };
    P0 = [x0 + 18, y0 + 34]; P1 = [x0 + (wide ? 100 : 70), by]; P2 = [x1 - 6, by];
    Lc = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]); Lt = Lc + P2[0] - P1[0];
    v = wide ? 62 : 40;
    const gap = wide ? 26 : 10, bw = Math.min(wide ? 150 : 999, (x1 - x0 - gap * 2) / 3);
    const top = by + (wide ? 70 : 44), bh = Math.min(wide ? 150 : 104, y1 - top - 24);
    const bx0 = (x0 + x1) / 2 - (bw * 3 + gap * 2) / 2;
    bins.forEach((b, i) => {
      Object.assign(b, { x: bx0 + i * (bw + gap), y: top, w: bw, h: bh });
      Object.assign(b.el.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${bw}px`, height: `${bh}px` });
    });
    // the hint under the carts, the score just above them
    Object.assign(hint.style, { left: `${bx0}px`, top: `${top + bh + 8}px`, width: `${bw * 3 + gap * 2}px` });
    Object.assign(score.style, { left: `${bx0}px`, top: `${top - 20}px`, width: `${bw * 3 + gap * 2}px` });
    parcels.forEach(place);
  }

  // where a parcel is at distance s along the hatch → chute → belt (its anchor: bottom centre)
  function at(s) {
    if (s < Lc) { const k = s / Lc; return [P0[0] + (P1[0] - P0[0]) * k, P0[1] + (P1[1] - P0[1]) * k, Math.atan2(P1[1] - P0[1], P1[0] - P0[0])]; }
    return [P1[0] + Math.min(s, Lt) - Lc, P1[1], 0];
  }

  // ---- parcels ----
  function spawn(s = 0) {
    const d = DESTS[Math.floor(rnd() * 3)], w = Math.round(wide ? 50 + rnd() * 18 : 42 + rnd() * 14), h = Math.round(w * (.62 + rnd() * .16));
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'parcel'; el.dataset.dest = d.id;
    el.style.cssText = `--c:${d.c};width:${w}px;height:${h}px`;
    el.innerHTML = `<span class="lbl"><b>${d.code}</b></span>`;
    const p = { el, d, w, h, s, mode: 'belt', x: 0, y: 0, r: 0, k: 1, a: 1, vy: 0, tw: null, id: ++n };
    label(p);
    el.addEventListener('pointerdown', e => grab(p, e));
    el.addEventListener('click', e => { if (e.detail === 0) tap(p); }); // keyboard (pointer taps are handled on pointerup)
    belt.append(el); parcels.push(p); place(p);
    return p;
  }
  const label = p => p.el.setAttribute('aria-label', (dict?.jnt?.parcel || 'Parcel for {name}').replace('{name}', p.d.name));

  function place(p) {
    if (p.mode === 'belt') [p.x, p.y, p.r] = at(p.s);
    p.el.style.transform = `translate(${(p.x - p.w / 2).toFixed(1)}px,${(p.y - p.h).toFixed(1)}px) rotate(${p.r.toFixed(3)}rad) scale(${p.k.toFixed(3)})`;
    p.el.style.opacity = p.a.toFixed(3);
  }
  function remove(p) { p.el.remove(); parcels.splice(parcels.indexOf(p), 1); if (sel === p) sel = null; }

  // a tween from where the parcel is now to (x, y, r, k, a) over ms, then done()
  const tween = (p, to, ms, done) => { p.tw = { from: { x: p.x, y: p.y, r: p.r, k: p.k, a: p.a }, to, t: 0, ms, done }; };

  // ---- input: drag, tap-then-cart, keyboard ----
  let drag = null;
  const local = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const binAt = (x, y) => bins.find(b => x >= b.x - 8 && x <= b.x + b.w + 8 && y >= b.y - 24 && y <= b.y + b.h);

  function grab(p, e) {
    if (!['belt', 'sel', 'back'].includes(p.mode)) return;
    e.preventDefault(); p.el.setPointerCapture(e.pointerId);
    const [x, y] = local(e);
    drag = { p, ox: x - p.x, oy: y - p.y, x0: x, y0: y, moved: false, was: p.mode };
    p.tw = null; p.mode = 'held'; p.el.classList.add('held');
    p.el.onpointermove = ev => {
      const [mx, my] = local(ev);
      if (!drag.moved && Math.hypot(mx - drag.x0, my - drag.y0) > 6) { drag.moved = true; if (sel === p) sel = null; p.el.classList.remove('sel'); }
      if (!drag.moved) return;
      p.x = mx - drag.ox; p.y = my - drag.oy; p.r = 0; p.k = 1.08;
      const b = binAt(mx, my); bins.forEach(o => o.el.classList.toggle('hot', o === b));
    };
    p.el.onpointerup = ev => { const d = drag; release(p); if (!d.moved) { p.mode = d.was === 'sel' ? 'sel' : 'belt'; tap(p); } else { const [mx, my] = local(ev); const b = binAt(mx, my); b ? drop(p, b.el) : back(p); } };
    p.el.onpointercancel = () => { release(p); back(p); };
  }
  function release(p) { p.el.onpointermove = p.el.onpointerup = p.el.onpointercancel = null; p.el.classList.remove('held'); bins.forEach(o => o.el.classList.remove('hot')); drag = null; }

  function tap(p) {
    if (sel === p) { sel = null; p.el.classList.remove('sel'); back(p); return; }
    if (sel) { const o = sel; sel = null; o.el.classList.remove('sel'); back(o); }
    if (!['belt', 'back'].includes(p.mode)) return;
    sel = p; p.el.classList.add('sel'); p.mode = 'sel';
    const [x, y] = at(p.s); tween(p, { x, y: y - 12, r: 0, k: 1.08, a: 1 }, 160);
  }

  function back(p) {
    p.el.classList.remove('sel'); p.mode = 'back';
    const [x, y, r] = at(p.s); tween(p, { x, y, r, k: 1, a: 1 }, 260, () => { p.mode = 'belt'; });
  }

  function drop(p, binEl) {
    const b = bins.find(o => o.el === binEl);
    p.el.classList.remove('sel'); if (sel === p) sel = null;
    if (b.d === p.d) {
      right++; p.mode = 'in';
      tween(p, { x: b.x + b.w / 2, y: b.y + b.h * .72, r: (rnd() - .5) * .6, k: .35, a: 0 }, 300, () => { remove(p); addMini(b); if (rm) refill(); });
      flash(b.el, 'ok');
    } else { wrong++; flash(b.el, 'no'); back(p); }
    tally();
  }
  function flash(el, cls) { el.classList.remove('ok', 'no'); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 450); }
  function addMini(b) {
    if (b.pile.children.length >= 12) b.pile.firstElementChild.remove();
    const m = document.createElement('i'); m.style.rotate = `${((rnd() - .5) * 14).toFixed(0)}deg`; b.pile.append(m);
  }
  function tally() {
    score.textContent = (dict?.jnt?.score || 'sorted {right} · wrong {wrong}').replace('{right}', right).replace('{wrong}', wrong);
    score.classList.toggle('on', right + wrong > 0);
  }

  addEventListener('keydown', e => { if (e.key === 'Escape' && sel) tap(sel); });

  // reduced motion: three parcels wait on a still belt; a sorted one is replaced in its slot
  const slots = () => [.18, .5, .82].map(k => Lc + (Lt - Lc) * k);
  function refill() {
    const free = slots().filter(s => !parcels.some(p => Math.abs(p.s - s) < 1));
    free.forEach(s => { const p = spawn(s); p.a = 0; tween(p, { ...pos(p), a: 1 }, 400, () => { p.mode = 'belt'; }); p.mode = 'back'; });
  }
  const pos = p => { const [x, y, r] = at(p.s); return { x, y, r, k: 1 }; };

  // ---- the loop ----
  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - (lastNow || now)) / 1000); lastNow = now;
    T += dt;
    const rect = section.getBoundingClientRect();
    const prog = clamp((innerHeight - rect.top) / (rect.height + innerHeight));
    const k = clamp((prog - .28) / .12);
    copy.style.opacity = k; copy.style.translate = `0 ${((1 - k) * 14).toFixed(1)}px`;
    if (!rm) step(dt);
    for (const p of [...parcels]) {
      if (p.tw) {
        const tw = p.tw; tw.t += dt * 1000;
        const e = clamp(tw.t / tw.ms), f = 1 - (1 - e) ** 3;
        for (const key of ['x', 'y', 'r', 'k', 'a']) p[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * f;
        if (e >= 1) { p.tw = null; tw.done?.(); }
      }
      if (parcels.includes(p)) place(p);
    }
    draw(rm ? 0 : prog - .5);
    if (visible) raf = requestAnimationFrame(frame);
  }

  function step(dt) {
    off += v * dt;
    if (!parcels.some(p => p.mode === 'belt' || p.mode === 'back' || p.mode === 'sel')) spawnIn = Math.min(spawnIn, .5); // never idle for long
    if ((spawnIn -= dt) <= 0) {
      const last = parcels.filter(p => p.mode === 'belt' || p.mode === 'back').reduce((m, p) => Math.min(m, p.s), Infinity);
      if (last > 72) { spawn(); spawnIn = 2.1 + rnd() * 1.4; } else spawnIn = .2;
    }
    for (const p of [...parcels]) {
      if (p.mode === 'belt' || p.mode === 'back') {
        // don't ride into the parcel ahead (one that came back from a cart can land close behind another)
        const ahead = parcels.filter(o => o !== p && o.s > p.s && (o.mode === 'belt' || o.mode === 'back')).reduce((m, o) => Math.min(m, o.s - o.w / 2), Infinity);
        const sp = p.s < Lc ? v * 1.7 : v;
        p.s = Math.min(p.s + sp * dt, Math.max(p.s, ahead - p.w / 2 - 4));
        if (p.mode === 'belt' && p.s >= Lt) { p.mode = 'fall'; p.vy = 0; if (sel === p) sel = null; }
      } else if (p.mode === 'fall') { // off the end, down the return slot
        p.vy += 900 * dt; p.x += v * .8 * dt; p.y += p.vy * dt; p.r += 2.4 * dt; p.a = clamp(p.a - dt * 2.2);
        if (p.a <= 0) remove(p);
      }
    }
  }

  // ---- the hall ----
  function draw(q) {
    const c = ctx, { x0, x1, y0, by, floor } = G, lay = k => q * k * 60;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#573e2c'; c.fillRect(0, 0, W, H);
    c.save(); trace(c, edge); c.clip();
    // back wall: corrugated panels, cool and dim
    c.save(); c.translate(0, lay(.15));
    let g = c.createLinearGradient(0, 64, 0, floor);
    g.addColorStop(0, '#1d2026'); g.addColorStop(1, '#2d3138'); c.fillStyle = g; c.fillRect(0, 0, W, floor + 80);
    for (let x = 8; x < W; x += 9) { c.fillStyle = x % 18 < 9 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.12)'; c.fillRect(x, 60, 4, floor + 20 - 60); }
    // steel columns with a hazard band, a beam across the top
    for (let x = x0 - 40; x < W; x += wide ? 230 : 170) {
      c.fillStyle = '#383d46'; c.fillRect(x, 60, 16, floor - 60 + 20); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x, 60, 3, floor - 40);
      for (let y = floor - 22; y < floor + 20; y += 8) { c.fillStyle = (y / 8) % 2 < 1 ? '#e3b62c' : '#1a1a1a'; c.fillRect(x, y, 16, 8); }
    }
    c.fillStyle = '#2b2f36'; c.fillRect(0, 76, W, 9); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, 76, W, 2);
    c.restore();
    // racks of parcels behind the belt
    c.save(); c.translate(0, lay(.3));
    const r0 = wide ? floor - 150 : floor - 84;
    for (const [i, y] of [[0, r0], [1, r0 + (wide ? 50 : 30)], [2, r0 + (wide ? 100 : 60)]]) {
      let x = 10 + i * 13;
      for (const b of racks) { if (x > W) break; const bh = Math.min(b.h, wide ? 40 : 24); c.fillStyle = b.c; c.globalAlpha = .55; c.fillRect(x, y - bh, b.w, bh); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + b.w - 3, y - bh, 3, bh); x += b.w + 3; }
      c.globalAlpha = 1; c.fillStyle = '#4a4f58'; c.fillRect(0, y, W, 3);
    }
    c.restore();
    // floor: concrete, a lane line, reflections under the lights
    g = c.createLinearGradient(0, floor, 0, H); g.addColorStop(0, '#34363c'); g.addColorStop(1, '#1d1e22');
    c.fillStyle = g; c.fillRect(0, floor, W, H - floor);
    c.strokeStyle = 'rgba(255,255,255,.04)'; c.lineWidth = 1;
    for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(W / 2 + i * 30, floor); c.lineTo(W / 2 + i * 140, H); c.stroke(); }
    c.fillStyle = 'rgba(227,182,44,.55)'; for (let x = 0; x < W; x += 26) c.fillRect(x, floor + 8, 16, 3);
    // lights: fluorescent tubes, one flickers now and then
    c.save(); c.translate(0, lay(.1));
    const ly = 98, lights = [];
    for (let x = x0 + 20; x < W; x += wide ? 210 : 150) lights.push(x);
    lights.forEach((x, i) => {
      const fl = i === 1 && Math.sin(T * 1.7) > .93 ? .35 + .65 * (Math.sin(T * 60) > 0) : 1;
      c.strokeStyle = '#111'; c.beginPath(); c.moveTo(x + 6, 85); c.lineTo(x + 6, ly); c.moveTo(x + 48, 85); c.lineTo(x + 48, ly); c.stroke();
      c.fillStyle = '#3b3f46'; c.fillRect(x, ly, 54, 5); c.fillStyle = `rgba(235,245,255,${.95 * fl})`; c.fillRect(x + 3, ly + 4, 48, 3);
      c.globalCompositeOperation = 'lighter';
      const lg = c.createRadialGradient(x + 27, ly + 6, 0, x + 27, ly + 6, wide ? 220 : 150);
      lg.addColorStop(0, `rgba(170,200,230,${.22 * fl})`); lg.addColorStop(1, 'rgba(170,200,230,0)');
      c.fillStyle = lg; c.fillRect(x - 200, ly - 200, 454, 420);
      c.fillStyle = `rgba(200,220,240,${.05 * fl})`; c.fillRect(x + 10, floor + 4, 34, H - floor); // its reflection on the floor
      c.globalCompositeOperation = 'source-over';
    });
    c.restore();
    // the hatch and the chute
    c.fillStyle = '#121317'; c.fillRect(P0[0] - 30, P0[1] - 40, 60, 42);
    c.fillStyle = '#4a4f58'; c.fillRect(P0[0] - 34, P0[1] - 44, 68, 5);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#1e2024' : '#25272c'; c.fillRect(P0[0] - 28 + i * 9.5, P0[1] - 38, 8, 18 + Math.sin(T * 3 + i) * 1.5); } // rubber flaps
    const ang = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]);
    c.save(); c.translate(P0[0], P0[1]); c.rotate(ang);
    c.fillStyle = '#7d848e'; c.fillRect(-6, 0, Lc + 8, 6); c.fillStyle = '#a9b0b9'; c.fillRect(-6, 0, Lc + 8, 1.5);
    c.fillStyle = '#5b6169'; c.fillRect(-6, 6, Lc + 8, 4);
    c.restore();
    // the belt: legs, frame, a red guard, a dark rubber belt with ribs that move, end rollers
    const bx0 = P1[0] - 8, bx1 = P2[0] + 8;
    c.fillStyle = '#4b5059';
    for (let x = bx0 + 14; x < bx1 - 4; x += 64) { c.fillRect(x, by + 14, 5, floor + 26 - by - 14); c.fillRect(x - 4, floor + 24, 13, 4); }
    c.fillStyle = '#151619'; c.fillRect(bx0, by, bx1 - bx0, 9);
    c.fillStyle = '#2a2c31';
    for (let x = bx0 + ((off % 12) + 12) % 12; x < bx1; x += 12) c.fillRect(x, by + 1, 2, 7);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(bx0, by, bx1 - bx0, 1);
    c.fillStyle = '#7d848e'; c.fillRect(bx0, by + 9, bx1 - bx0, 6);
    c.fillStyle = '#c8352b'; c.fillRect(bx0, by + 11, bx1 - bx0, 2.5);
    for (const x of [bx0, bx1]) {
      c.fillStyle = '#5b6169'; c.beginPath(); c.arc(x, by + 6, 7, 0, 7); c.fill();
      c.strokeStyle = '#2a2c31'; c.lineWidth = 1.5; const a = off / 7;
      c.beginPath(); c.moveTo(x + Math.cos(a) * 5, by + 6 + Math.sin(a) * 5); c.lineTo(x - Math.cos(a) * 5, by + 6 - Math.sin(a) * 5); c.stroke();
    }
    // the return slot at the end
    c.fillStyle = '#0d0e11'; c.fillRect(bx1 + 4, by + 4, 16, floor - by + 6); c.fillStyle = '#4b5059'; c.fillRect(bx1 + 2, by + 2, 20, 3);
    // the scanner arch over the belt, its red line sweeping
    const sx = P1[0] + (P2[0] - P1[0]) * .55, ah = wide ? 86 : 64;
    c.fillStyle = '#2f333a'; c.fillRect(sx - 30, by - ah, 6, ah + 14); c.fillRect(sx + 24, by - ah, 6, ah + 14); c.fillRect(sx - 34, by - ah - 8, 68, 10);
    c.fillStyle = '#e3b62c'; c.fillRect(sx - 34, by - ah - 8, 68, 2);
    const sw = Math.sin(T * 5) * 18;
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = 'rgba(255,50,40,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, by - ah + 2); c.lineTo(sx + sw, by); c.stroke();
    const dg = c.createRadialGradient(sx + sw, by, 0, sx + sw, by, 8); dg.addColorStop(0, 'rgba(255,60,40,.9)'); dg.addColorStop(1, 'rgba(255,60,40,0)');
    c.fillStyle = dg; c.fillRect(sx + sw - 8, by - 8, 16, 16);
    c.fillStyle = `rgba(80,255,140,${.6 + .4 * Math.sin(T * 8)})`; c.fillRect(sx + 22, by - ah - 4, 3, 3);
    c.globalCompositeOperation = 'source-over';
    // cool light over everything, darker at the edges
    const vg = c.createRadialGradient(W * (wide ? .65 : .5), H * .35, 50, W * .5, H * .4, Math.max(W, H) * .8);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,8,.45)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    c.restore();
    rim(c, edge);
  }

  function run() { if (!raf && visible) { lastNow = 0; raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(section);
  new ResizeObserver(() => size()).observe(canvas);
  size();
  // the belt is never empty when the hall comes into view
  if (rm) refill(); else { spawn(Lc + (Lt - Lc) * .62); spawn(Lc + (Lt - Lc) * .22); spawnIn = 1.2; }
  tally();

  return {
    setLang(d) {
      dict = d; parcels.forEach(label); tally();
      bins.forEach(b => b.el.setAttribute('aria-label', (d?.jnt?.bin || 'Cart for {name}').replace('{name}', b.d.name)));
    }
  };
}
