// Act I · Surface (PRD §5): a plain page with three small hints of what lies below.
//   I.2: one letter flickers once.  I.3: the cursor leaves a faint trail, and a hairline crack spreads along
//   the bottom of the page as you scroll toward Act II. Visual only, no sounds.
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function surface() {
  flicker();
  trail();
  crack();
}

// I.2: once per visit, when the paragraph sits in the middle of the screen. Opacity stutters like a failing
// bulb, then for two frames the letter becomes a crimson glyph from the depths.
function flicker() {
  if (rm) return;
  const para = document.querySelector('[data-i18n-html="about.p1"]');
  const io = new IntersectionObserver(es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    setTimeout(() => {
      const el = para.querySelector('.flicker');
      if (!el) return;
      const orig = el.textContent, w = el.getBoundingClientRect().width;
      el.style.width = `${w}px`; el.style.textAlign = 'center';
      const steps = [[.15, 0, 60], [1, 0, 90], [.25, 0, 45], [1, '#', 80], [.7, '%', 55], [1, 0, 0]];
      let i = 0;
      (function next() {
        const [op, g, ms] = steps[i++];
        el.style.opacity = op;
        el.textContent = g || orig;
        el.style.color = g ? '#b3122e' : '';
        if (i < steps.length) setTimeout(next, ms); else { el.style.width = ''; el.style.textAlign = ''; }
      })();
    }, 700);
  }, { rootMargin: '-25% 0px -25% 0px' });
  io.observe(para);
}

// I.3: mouse and pen only (on touch the finger is already the trail).
function trail() {
  const cv = document.getElementById('trail'), ctx = cv.getContext('2d');
  const LIFE = 520;
  let on = false, pts = [], raf = 0, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
  size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: '-30% 0px -30% 0px' })
    .observe(document.getElementById('now'));
  addEventListener('pointermove', e => {
    if (!on || rm || e.pointerType === 'touch') return;
    pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (!raf) raf = requestAnimationFrame(draw);
  }, { passive: true });
  function draw(now) {
    raf = 0;
    pts = pts.filter(p => now - p.t < LIFE);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = 'round'; ctx.lineWidth = 1.25;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], k = 1 - (now - b.t) / LIFE;
      ctx.strokeStyle = `rgba(0,0,0,${(.2 * k).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    if (pts.length) raf = requestAnimationFrame(draw);
  }
}

// I.3: a jagged hairline that starts left of centre and runs out to both edges, with small forks.
// It starts as the bottom of I.3 comes into view and reaches the edges when it is 55% up the screen.
function crack() {
  const svg = document.getElementById('hairline'), sec = document.getElementById('now');
  const NS = 'http://www.w3.org/2000/svg', H = 56;
  let lines = [], reach = 1, queued = 0;
  function path(pts) {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'));
    svg.append(el);
    const len = el.getTotalLength();
    el.style.strokeDasharray = `${len} ${len}`;
    return { el, len };
  }
  function build() {
    const w = svg.clientWidth;
    svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
    svg.replaceChildren();
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const ox = w * .38, oy = H * .6;
    reach = Math.max(ox, w - ox);
    lines = [];
    for (const dir of [1, -1]) {
      const pts = [[ox, oy]]; let x = ox, y = oy;
      while (dir > 0 ? x < w : x > 0) { // stops at the page edge (no sideways scroll)
        x = clamp(x + dir * (9 + rnd() * 24), 0, w); y = clamp(y + (rnd() - .5) * 10, 10, H - 4); pts.push([x, y]);
      }
      lines.push({ ...path(pts), from: 0, span: Math.abs(x - ox) });
      for (let i = 3; i < pts.length - 2; i += 4 + Math.floor(rnd() * 5)) { // forks
        const [bx, by] = pts[i], up = rnd() < .65 ? -1 : 1, f = [[bx, by]]; let fx = bx, fy = by;
        for (let j = 2 + Math.floor(rnd() * 3); j > 0; j--) { fx = clamp(fx + dir * (3 + rnd() * 9), 0, w); fy += up * (3 + rnd() * 6); f.push([fx, fy]); }
        lines.push({ ...path(f), from: Math.abs(bx - ox), span: Math.abs(fx - bx) * 1.6 + 8 });
      }
    }
    update();
  }
  function update() {
    queued = 0;
    const b = sec.getBoundingClientRect().bottom;
    const p = clamp((innerHeight - b) / (innerHeight * .45));
    const d = p * reach; // how far the crack has run from its origin, in px
    for (const l of lines) l.el.style.strokeDashoffset = l.len * (1 - clamp((d - l.from) / l.span));
  }
  build();
  addEventListener('resize', () => { clearTimeout(build.t); build.t = setTimeout(build, 150); });
  addEventListener('scroll', () => { if (!queued) queued = requestAnimationFrame(update); }, { passive: true });
}
