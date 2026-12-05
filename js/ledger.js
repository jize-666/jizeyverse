// II.7 · Cultivia · Field Ledger (PRD §5): a top-spiral field notebook on a work table in the soil. Three pages,
// one per duty, turned by scroll over the spiral (a CSS 3D flip): daily garden progress (documenter), the
// shopping list (purchasing), the cash book (finance assistant). Every page is a BLANK template (Zefan's rule:
// never real Cultivia data); the daily-progress layout follows the garden-notes case study. Index tabs under the
// notebook jump to a page. The current duty is marked in the copy (phones show only that one).
import { pocket, trace, rim } from './pocket.js';
const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = k => k * k * (3 - 2 * k);
const N = 3, BW = 240, BH = 300; // notebook size before scaling (CSS px)

export function ledger({ section, canvas, copy, duties, book }) {
  const ctx = canvas.getContext('2d');
  const pages = [...book.querySelectorAll('.page')], tabs = [...book.querySelectorAll('.tabs button')];
  let W = 0, H = 0, dpr = 1, wide = false, visible = false, raf = 0, lastNow = 0, beat = -1, edge = [];
  let k = null, by = null, fl = [0, 0];
  let R = 17; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
  const grain = Array.from({ length: 120 }, () => [rnd(), rnd(), rnd()]);

  // tabs: scroll to the middle of that page's share of the pinned scroll
  tabs.forEach((b, i) => b.addEventListener('click', () => {
    const span = section.offsetHeight - innerHeight;
    scrollTo({ top: section.offsetTop + span * (i + .55) / N, behavior: rm ? 'auto' : 'smooth' });
  }));

  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wide = W > H; edge = pocket(W, H, 83);
    drawTable();
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - (lastNow || now)) / 1000); lastNow = now;
    const r = section.getBoundingClientRect();
    const enter = clamp((innerHeight - r.top) / innerHeight), u = clamp(-r.top / (r.height - innerHeight));
    const x = u * N, b = Math.min(N - 1, Math.floor(x));
    if (b !== beat) {
      beat = b;
      [...duties.children].forEach((li, i) => li.classList.toggle('on', i === beat));
      tabs.forEach((t, i) => t.setAttribute('aria-current', String(i === beat)));
      pages.forEach((p, i) => p.setAttribute('aria-hidden', String(i !== beat)));
    }
    const kc = clamp((enter - .45) / .3);
    copy.style.opacity = kc; copy.style.translate = `0 ${((1 - kc) * 14).toFixed(1)}px`;
    // the page turns at the start of the next duty's share
    const want = [0, 1].map(i => ease(clamp((x - (i + 1)) / .4)));
    fl = fl.map((f, i) => rm ? want[i] : f + (want[i] - f) * (1 - Math.exp(-dt * 10)));
    pages.forEach((p, i) => {
      const f = fl[i] ?? 0, a = f * 180;
      p.style.transform = `rotateX(${a.toFixed(2)}deg)`;
      p.style.opacity = f > .75 ? (1 - (f - .75) / .25).toFixed(3) : '1';
      p.style.visibility = f >= .999 ? 'hidden' : 'visible';
      const sh = p.querySelector('.shade'); if (sh) sh.style.opacity = (i > 0 ? .4 * Math.sin((fl[i - 1] ?? 0) * Math.PI) : 0).toFixed(3);
    });
    // fit: phones above the copy band, wide screens right of the copy column (eased, the band changes height)
    const cr = copy.getBoundingClientRect();
    const top = wide ? 74 : 108, bot = wide ? H - 40 : cr.top + 40, areaW = wide ? W * .5 : W - 110; // phones: below the depth gauge
    const kk = Math.min(areaW / BW, (bot - top - 30) / BH, wide ? 1.7 : 1.2);
    const yy = top + (bot - top - 30 - BH * kk) / 2;
    k = k == null || rm ? kk : k + (kk - k) * (1 - Math.exp(-dt * 8));
    by = by == null || rm ? yy : by + (yy - by) * (1 - Math.exp(-dt * 8));
    const bx = wide ? W * .7 - BW * k / 2 : (W - BW * k) / 2 - 10;
    book.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px) scale(${k.toFixed(4)})`;
    book.style.opacity = clamp((enter - .3) / .3).toFixed(3);
    if (visible) raf = requestAnimationFrame(frame);
  }

  // the table under the notebook: drawn once per size (nothing on it moves)
  function drawTable() {
    const g = ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#38281d'; g.fillRect(0, 0, W, H);
    g.save(); trace(g, edge); g.clip();
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#6d4a2e'); gr.addColorStop(1, '#4d321f');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let y = 60; y < H; y += 44) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y, W, 2); }
    for (const [a, b, c] of grain) { g.strokeStyle = `rgba(30,18,10,${.1 + c * .12})`; g.lineWidth = 1; g.beginPath(); const y = 60 + b * H; g.moveTo(a * W, y); g.bezierCurveTo(a * W + 40, y + 3, a * W + 80, y - 3, a * W + 120 + c * 80, y + 1); g.stroke(); }
    // props around the notebook: a pencil, a phone (photos for the documenter), a calculator, receipts
    const cx = wide ? W * .7 : W / 2, cy = wide ? H * .5 : H * .32;
    const prop = (x, y, rot, fn) => { g.save(); g.translate(x, y); g.rotate(rot); fn(); g.restore(); };
    prop(cx + (wide ? 230 : 150), cy - 70, .5, () => { g.fillStyle = '#f2c230'; g.fillRect(-60, -4, 110, 8); g.fillStyle = '#f2d9b0'; g.beginPath(); g.moveTo(50, -4); g.lineTo(64, 0); g.lineTo(50, 4); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.moveTo(59, -1.5); g.lineTo(64, 0); g.lineTo(59, 1.5); g.fill(); g.fillStyle = '#d46a6a'; g.fillRect(-66, -4, 7, 8); });
    prop(cx - (wide ? 250 : 165), cy + 40, -.25, () => { g.fillStyle = '#1d1f22'; g.fillRect(-26, -50, 52, 100); g.fillStyle = '#2d3640'; g.fillRect(-22, -44, 44, 86); g.fillStyle = '#3a4a56'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.strokeStyle = '#9fb3c2'; g.lineWidth = 1.5; g.stroke(); });
    prop(cx + (wide ? 240 : 160), cy + 120, .15, () => { g.fillStyle = '#2b2b2e'; g.fillRect(-30, -42, 60, 84); g.fillStyle = '#a8c0a0'; g.fillRect(-24, -36, 48, 16); for (let i = 0; i < 12; i++) { g.fillStyle = i % 4 === 3 ? '#d46a3a' : '#55585e'; g.fillRect(-24 + (i % 4) * 12.5, -14 + Math.floor(i / 4) * 17, 10, 13); } });
    prop(cx - (wide ? 230 : 150), cy - 110, .12, () => { for (let j = 0; j < 2; j++) { g.fillStyle = j ? '#f4f1e6' : '#e9e3d2'; g.fillRect(-30 + j * 8, -40 + j * 6, 60, 80); g.fillStyle = 'rgba(0,0,0,.25)'; for (let l = 0; l < 6; l++) g.fillRect(-24 + j * 8, -30 + j * 6 + l * 10, 30 + (l * 13) % 18, 2); } });
    g.restore();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    rim(g, edge);
  }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { lastNow = 0; raf = requestAnimationFrame(frame); } }).observe(section);
  new ResizeObserver(() => size()).observe(canvas);
  size();
}
