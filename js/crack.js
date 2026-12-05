// II.1 · The Crack (PRD §5, §6d): the transition into Act II. The white page of Act I carries on as a sheet of
// paper; as you scroll, the hairline crack from I.3 runs down into it and splits it into shards, the shards come
// loose one after another (nearest the crack first) and drop toward you, turning over as they go, and the soil
// shows behind them. Then the chapter's text comes up on the soil. Driven by scroll, so it runs backwards too.
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = k => k * k * (3 - 2 * k);

export function crack({ section, canvas, copy }) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, soil = null, shards = [], edges = [], queued = 0, visible = false, last = -1;

  // --- the soil behind the paper: drawn once per size ---
  function paintSoil() {
    soil = document.createElement('canvas');
    soil.width = Math.round(W * dpr); soil.height = Math.round(H * dpr);
    const c = soil.getContext('2d'); c.scale(dpr, dpr);
    let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#5a3f2b'); g.addColorStop(.12, '#6a4c35'); g.addColorStop(1, '#5d4230');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // strata: soft wavy bands
    for (let i = 0; i < 7; i++) {
      const y0 = H * (.15 + i * .13 + r() * .05), th = 10 + r() * 40, a = 4 + r() * 10, f = .004 + r() * .01, ph = r() * 9;
      c.beginPath(); c.moveTo(0, y0);
      for (let x = 0; x <= W; x += 8) c.lineTo(x, y0 + Math.sin(x * f + ph) * a + Math.sin(x * f * 2.7 + ph) * a * .4);
      for (let x = W; x >= 0; x -= 8) c.lineTo(x, y0 + th + Math.sin(x * f + ph + .6) * a);
      c.fillStyle = r() < .5 ? 'rgba(40,25,15,.22)' : 'rgba(140,105,75,.16)'; c.fill();
    }
    // grains
    for (let i = 0; i < W * H / 90; i++) {
      const v = r(); c.fillStyle = v < .5 ? `rgba(25,15,8,${.15 + r() * .3})` : `rgba(190,150,110,${.08 + r() * .2})`;
      c.fillRect(r() * W, r() * H, 1 + r() * 1.6, 1 + r() * 1.6);
    }
    // pebbles
    for (let i = 0; i < W * H / 9000; i++) {
      const x = r() * W, y = H * (.08 + r() * .92), rx = 2 + r() ** 2 * 9, ry = rx * (.5 + r() * .4), ro = r() * 3;
      c.fillStyle = `hsl(${25 + r() * 15},${12 + r() * 14}%,${22 + r() * 18}%)`;
      c.beginPath(); c.ellipse(x, y, rx, ry, ro, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,235,210,.13)'; c.beginPath(); c.ellipse(x - rx * .3, y - ry * .35, rx * .45, ry * .35, ro, 0, 7); c.fill();
    }
    // fine roots hanging from just under the surface
    c.lineCap = 'round';
    for (let i = 0; i < Math.max(6, W / 50); i++) {
      let x = r() * W, y = -4, a = Math.PI / 2 + (r() - .5) * .5;
      const len = H * (.12 + r() * .3); c.strokeStyle = `rgba(214,182,140,${.22 + r() * .2})`;
      for (let d = 0, w = 1.6; d < len; d += 6, w *= .985) {
        const nx = x + Math.cos(a) * 6, ny = y + Math.sin(a) * 6;
        c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
        x = nx; y = ny; a += (r() - .5) * .35;
        if (r() < .04) { // a side root
          let bx = x, by = y, ba = a + (r() < .5 ? -.9 : .9);
          for (let e = 0; e < 8 + r() * 14; e++) { const mx = bx + Math.cos(ba) * 5, my = by + Math.sin(ba) * 5; c.lineWidth = w * .6; c.beginPath(); c.moveTo(bx, by); c.lineTo(mx, my); c.stroke(); bx = mx; by = my; ba += (r() - .5) * .4; }
        }
      }
    }
    // the dark just under the surface
    const t = c.createLinearGradient(0, 0, 0, H * .1);
    t.addColorStop(0, 'rgba(20,12,6,.55)'); t.addColorStop(1, 'rgba(20,12,6,0)');
    c.fillStyle = t; c.fillRect(0, 0, W, H * .1);
  }

  // --- the paper: a jittered mesh cut into shards ---
  function cut() {
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cell = W < 700 ? 54 : 78, cols = Math.max(4, Math.round(W / cell)), rows = Math.max(6, Math.round(H / cell));
    const P = [];
    for (let y = 0; y <= rows; y++) for (let x = 0; x <= cols; x++) {
      const jx = x > 0 && x < cols ? (r() - .5) * .7 : 0, jy = y > 0 && y < rows ? (r() - .5) * .7 : 0;
      P.push([(x + jx) * W / cols, (y + jy) * H / rows]);
    }
    const id = (x, y) => y * (cols + 1) + x;
    const O = [W * .38, 0], maxD = Math.hypot(Math.max(O[0], W - O[0]), H);
    shards = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const q = [id(x, y), id(x + 1, y), id(x + 1, y + 1), id(x, y + 1)];
      const polys = r() < .6 ? (r() < .5 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) : [q];
      for (const pi of polys) {
        const cx = pi.reduce((a, i) => a + P[i][0], 0) / pi.length, cy = pi.reduce((a, i) => a + P[i][1], 0) / pi.length;
        const d = clamp(Math.hypot(cx - O[0], cy - O[1]) / maxD * .9 + r() * .12);
        shards.push({
          pi, cx, cy, pts: pi.map(i => [P[i][0] - cx, P[i][1] - cy]),
          tf: .34 + .36 * d + r() * .05, tb: 0,
          vx: (Math.sign(cx - O[0]) || 1) * (.2 + r() * .8), vr: (r() - .5) * 4, vt: .5 + r() * 1.4
        });
        const sh = shards[shards.length - 1];
        sh.tb = Math.max(.01 + .2 * d, sh.tf - .12 - r() * .08); // a crack runs ahead of each shard coming loose
      }
    }
    // the cracks: every inner edge, opening from its end nearer the origin when the first shard beside it breaks
    const map = new Map();
    shards.forEach((sh, k) => sh.pi.forEach((a, i) => {
      const b = sh.pi[(i + 1) % sh.pi.length], key = a < b ? `${a},${b}` : `${b},${a}`;
      const e = map.get(key) || { a: P[a], b: P[b], sh: [] }; e.sh.push(k); map.set(key, e);
    }));
    // Not every seam shows: some pieces hold together until they drop. Each crack is a jagged line, not straight.
    edges = [...map.values()].filter(e => e.sh.length === 2 && r() < .68).map(e => {
      const [s1, s2] = e.sh.map(k => shards[k]);
      const near = Math.hypot(e.a[0] - O[0], e.a[1] - O[1]) <= Math.hypot(e.b[0] - O[0], e.b[1] - O[1]);
      const a = near ? e.a : e.b, b = near ? e.b : e.a, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, pts = [a];
      for (let i = 1; i < 5; i++) { const k = i / 5, j = (r() - .5) * len * .14; pts.push([a[0] + (b[0] - a[0]) * k + nx * j, a[1] + (b[1] - a[1]) * k + ny * j]); }
      pts.push(b);
      return { pts, t: Math.min(s1.tb, s2.tb), w: .5 + r() * .7, s1, s2 };
    });
  }

  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    paintSoil(); cut(); last = -1; draw();
  }

  const poly = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };

  function draw() {
    queued = 0;
    const rect = section.getBoundingClientRect();
    const p = clamp((innerHeight - rect.top) / rect.height);
    copy.style.opacity = smooth(clamp((p - .72) / .12));
    copy.style.translate = `0 ${((1 - clamp((p - .72) / .12)) * 14).toFixed(1)}px`;
    if (!visible || Math.abs(p - last) < 1e-4) return;
    last = p;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(soil, 0, 0, W, H);
    const still = [], falling = [];
    for (const s of shards) (p < s.tf ? still : falling).push(s);
    // shadows of the paper still in place (they show only where a neighbour has gone)
    ctx.fillStyle = 'rgba(15,8,3,.45)';
    for (const s of still) { ctx.setTransform(dpr, 0, 0, dpr, (s.cx + 3) * dpr, (s.cy + 6) * dpr); poly(s.pts); ctx.fill(); }
    ctx.fillStyle = '#fff';
    for (const s of still) { ctx.setTransform(dpr, 0, 0, dpr, s.cx * dpr, s.cy * dpr); poly(s.pts); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = .8; ctx.stroke(); }
    // the cracks
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = '#262422'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const e of edges) {
      if (p >= e.s1.tf || p >= e.s2.tf || p < e.t) continue;
      const k = clamp((p - e.t) / .05) * (e.pts.length - 1), n = Math.floor(k);
      ctx.lineWidth = e.w + clamp((p - e.t) / .12) * .8;
      ctx.beginPath(); ctx.moveTo(...e.pts[0]);
      for (let i = 1; i <= n; i++) ctx.lineTo(...e.pts[i]);
      if (n < e.pts.length - 1) { const f = k - n, A = e.pts[n], B = e.pts[n + 1]; ctx.lineTo(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f); }
      ctx.stroke();
    }
    // the shards coming loose: they drop toward you (growing), drift outward, spin and turn over
    falling.sort((a, b) => b.tf - a.tf);
    for (const s of falling) {
      const t = (p - s.tf) / .22;
      if (t > 1.9) continue;
      if (rm) { ctx.globalAlpha = clamp(1 - t * 2); ctx.setTransform(dpr, 0, 0, dpr, s.cx * dpr, s.cy * dpr); ctx.fillStyle = '#fff'; poly(s.pts); ctx.fill(); ctx.globalAlpha = 1; continue; }
      const sc = 1 + .5 * t, flip = Math.cos(s.vt * t * 2.6), rot = s.vr * t * .8;
      const x = s.cx + s.vx * t * W * .22, y = s.cy + (t * t * 1.25 + t * .06) * H;
      const shade = Math.abs(flip);
      ctx.globalAlpha = clamp((1.9 - t) / .5) * .35;
      ctx.fillStyle = '#140904';
      ctx.setTransform(sc * dpr * Math.cos(rot), sc * dpr * Math.sin(rot), -sc * flip * dpr * Math.sin(rot), sc * flip * dpr * Math.cos(rot), (x + 10 + t * 40) * dpr, (y + 16 + t * 50) * dpr);
      poly(s.pts); ctx.fill();
      ctx.globalAlpha = clamp((1.9 - t) / .5);
      const l = flip >= 0 ? 88 + 12 * shade : 74 + 14 * shade; // the back of the paper is a little greyer
      ctx.fillStyle = `hsl(36,${flip >= 0 ? 6 : 10}%,${l}%)`;
      ctx.setTransform(sc * dpr * Math.cos(rot), sc * dpr * Math.sin(rot), -sc * flip * dpr * Math.sin(rot), sc * flip * dpr * Math.cos(rot), x * dpr, y * dpr);
      poly(s.pts); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = .8 / sc; ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  const ask = () => { if (!queued) queued = requestAnimationFrame(draw); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = -1; ask(); } }).observe(section);
  new ResizeObserver(() => { clearTimeout(size.t); size.t = setTimeout(size, 100); }).observe(canvas);
  addEventListener('scroll', ask, { passive: true });
  size();
}
