// The page breaking up where the ASCII world begins (PRD §6d, Zefan 5 Dec): going down, the brown soil on
// screen glitches (it jolts sideways, its colours spike, torn bands, red/cyan split lines and blocks of noise),
// black bands eat it, and it ends on black: the empty black before the numbers. Coming back up, the black
// breaks apart over the soil the same way, in reverse and quicker.
// Drawn on an overlay canvas above the ASCII layer, on the page clock (requestAnimationFrame).
const SOIL = ['#6a4c35', '#5c412e', '#4d3627', '#3f2c20', '#31231a', '#271b13', '#7b5a42', '#8f6c50'];
const SPARK = ['#d8b48c', '#ff2d55', '#2ef2ff', '#f1e6d8'];
const IN_MS = 750, OUT_MS = 480;

export function createGlitch({ canvas, reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches }) {
  const ctx = canvas.getContext('2d');
  let dpr = 1, W = 0, H = 0, raf = 0, moved = [], pending = null;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  };
  size(); addEventListener('resize', size);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];

  // Sections on screen that show something to break up (a painted background: the soil, not the black below).
  const onScreen = () => [...document.querySelectorAll('main > section')].filter(el => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)';
  });

  function reset() {
    for (const el of moved) { el.style.transform = ''; el.style.filter = ''; }
    moved = [];
  }
  function clear() { cancelAnimationFrame(raf); raf = 0; pending?.(false); pending = null; reset(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); }
  function black() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height); }

  // One held glitch state (glitches come in short bursts, each held for 40-110 ms). e: strength 0-1.
  // dark: how much of the screen black bands cover, 0-1.
  function state(e, dark) {
    if (rnd() < .22) e *= .35; // a calm beat between bursts
    const st = {
      x: (rnd() - .5) * 2 * e * 18, skew: rnd() < .35 * e ? (rnd() - .5) * 5 * e : 0,
      filter: rnd() < .3 * e ? `contrast(${(1.3 + rnd() * .5).toFixed(2)}) saturate(${(1.4 + rnd()).toFixed(2)}) hue-rotate(${Math.round((rnd() - .5) * 40)}deg)`
        : rnd() < .12 * e ? 'brightness(1.7) contrast(1.6)' : '',
      bands: [], lines: [], blocks: [], dark: []
    };
    for (let i = Math.floor(2 + e * 14); i > 0; i--)
      st.bands.push({ y: rnd() * H, h: 2 + rnd() ** 2 * 70 * e, dx: (rnd() - .5) * 2 * e * 70, c: pick(SOIL), a: .55 + rnd() * .45, stripes: rnd() < .5 });
    for (let i = Math.floor(e * 7); i > 0; i--) st.lines.push({ y: rnd() * H, h: 1 + rnd() * 2, dx: (rnd() - .5) * 30 });
    for (let i = Math.floor(e * 46); i > 0; i--) {
      const w = 3 + rnd() ** 2 * 26;
      st.blocks.push({ x: rnd() * W, y: rnd() * H, w, h: w * (.3 + rnd() * .9), c: rnd() < .12 ? pick(SPARK) : pick(SOIL) });
    }
    // black bands: grow from scattered tears to the whole screen
    for (let y = 0; y < H;) {
      const h = 4 + rnd() * 60;
      if (rnd() < dark) st.dark.push({ y, h: h + 1 });
      y += h;
    }
    return st;
  }

  function draw(st, dark) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const b of st.bands) {
      ctx.globalAlpha = b.a; ctx.fillStyle = b.c; ctx.fillRect(b.dx, b.y, W, b.h);
      if (b.stripes) { ctx.globalAlpha = .25; ctx.fillStyle = '#000'; for (let y = b.y; y < b.y + b.h; y += 3) ctx.fillRect(b.dx, y, W, 1); }
    }
    ctx.globalAlpha = .6;
    for (const l of st.lines) {
      ctx.fillStyle = '#ff2d55'; ctx.fillRect(l.dx - 4, l.y, W, l.h);
      ctx.fillStyle = '#2ef2ff'; ctx.fillRect(l.dx + 4, l.y + l.h + 1, W, l.h);
    }
    ctx.globalAlpha = .9;
    for (const k of st.blocks) { ctx.fillStyle = k.c; ctx.fillRect(k.x, k.y, k.w, k.h); }
    ctx.globalAlpha = 1; ctx.fillStyle = '#000';
    for (const d of st.dark) ctx.fillRect(0, d.y, W, d.h);
    if (dark >= 1) ctx.fillRect(0, 0, W, H);
  }

  // dir 'in': soil → black (resolves with the overlay black; release() once something else is black).
  // dir 'out': black → soil (resolves clear). Resolves false at once (and does nothing) when there is no
  // soil on screen, on a fast scroll, or with reduced motion.
  function run(dir, { fast = false } = {}) {
    clear();
    const els = onScreen();
    if (!els.length || fast || reducedMotion) return Promise.resolve(false);
    moved = els;
    const ms = dir === 'in' ? IN_MS : OUT_MS;
    if (dir === 'out') black();
    return new Promise(done => {
      pending = done;
      let t0, next = 0, st;
      raf = requestAnimationFrame(function step(now) {
        t0 ??= now;
        const k = Math.min(1, (now - t0) / ms), p = dir === 'in' ? k : 1 - k;
        const e = .35 + .65 * Math.min(1, p * 1.25), dark = dir === 'in' ? Math.max(0, (p - .55) / .45) ** 1.5 : p ** .7 * 1.05;
        if (now - t0 >= next || !st) { st = state(e, dark); next = now - t0 + 40 + rnd() * 70; }
        for (const el of els) { el.style.transform = `translateX(${st.x.toFixed(1)}px) skewX(${st.skew.toFixed(2)}deg)`; el.style.filter = st.filter; }
        draw(st, dir === 'in' && k >= 1 ? 1 : dark);
        if (k < 1) { raf = requestAnimationFrame(step); return; }
        raf = 0; pending = null;
        if (dir === 'in') { reset(); black(); } else clear();
        done(true);
      });
    });
  }

  // Cover the screen with black at once (before the layer underneath is swapped).
  function cover() { clear(); black(); }
  // Take the overlay away, two frames from now, once the ASCII layer has painted its black.
  function release() { requestAnimationFrame(() => requestAnimationFrame(clear)); }

  return { run, cover, release, clear };
}
