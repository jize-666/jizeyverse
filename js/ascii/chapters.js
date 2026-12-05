// Drives the ASCII backgrounds from scroll (PRD §6c). The section under the middle of the screen decides:
//   no data-ascii        → above the Water Table: no background, the page shows
//   data-ascii=""        → below it, but this chapter's scene isn't built yet: black
//   data-ascii="<scene>" → that scene
// Entering: the UI of the old chapter goes first, then the background (black → dissolve in), then the new
// chapter's [data-reveal] pieces one by one, and the stats line last. A fast scroll skips the slow parts.
// Without WebGL2 each scene's pre-rendered still fades in instead.
import { AsciiBackground } from './engine.js';

const FAST = 4; // px per ms; faster scrolling skips the reveal

export function asciiChapters({ sections, scenes, canvas, still, stats, onSceneStart, forceStill = false,
  reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches }) {
  const byId = new Map(scenes.map(s => [s.id, s]));
  const engine = !forceStill && AsciiBackground.supported()
    ? new AsciiBackground(canvas, { reducedMotion, onStats: line => { stats.textContent = line; } }) : null;
  if (engine) scenes.forEach(s => engine.add(s)); else canvas.remove();
  const rm = reducedMotion;
  let active, seq = 0, lastY = scrollY, lastT = performance.now(), speed = 0, queued = 0;

  // --- UI fades, on the page clock so they stay in step with the background ---
  const anims = new Map(); let raf = 0;
  const easeOut = k => 1 - (1 - k) ** 3;
  function fade(el, to, delay, ms) {
    const a = anims.get(el), from = a ? a.val : +(el.dataset.shown || 0);
    if (from === to && !a) return;
    anims.set(el, { from, to, delay, ms, val: from, t0: null });
    el.style.visibility = 'visible';
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step(now) {
    raf = 0;
    for (const [el, a] of anims) {
      if (a.t0 == null) a.t0 = now + a.delay;
      const k = a.ms ? Math.min(1, Math.max(0, (now - a.t0) / a.ms)) : 1;
      a.val = a.from + (a.to - a.from) * easeOut(k);
      el.style.opacity = a.val;
      el.style.translate = rm ? '' : `0 ${((1 - a.val) * 8).toFixed(2)}px`;
      if (k >= 1) { anims.delete(el); el.dataset.shown = a.to; if (!a.to) el.style.visibility = 'hidden'; }
    }
    if (anims.size) raf = requestAnimationFrame(step);
  }
  // Fades a list in order; resolves when the last one is done.
  function fadeAll(els, to, fast, gap) {
    const ms = fast ? 120 : rm ? 200 : to ? 450 : 300, g = fast || rm ? 0 : gap;
    els.forEach((el, i) => fade(el, to, i * g, ms));
    return new Promise(r => setTimeout(r, els.length ? (els.length - 1) * g + ms : 0));
  }
  const pieces = sec => [...(sec?.querySelectorAll('[data-reveal]') || [])];
  const shown = el => +(el.dataset.shown || 0) > 0 || anims.has(el);
  for (const el of [...sections.flatMap(pieces), stats]) { el.style.opacity = 0; el.style.visibility = 'hidden'; }

  // --- background: the engine, or stills ---
  function stillTo(id, fast) {
    const ms = fast ? 150 : 600;
    if (id && still.dataset.id !== id) {
      const swap = () => { still.style.backgroundImage = `url("${byId.get(id).still}")`; still.dataset.id = id; };
      if (+(still.dataset.shown || 0)) return fadeAll([still], 0, fast, 0).then(swap).then(() => fadeAll([still], 1, fast, 0));
      swap();
    }
    return new Promise(r => { fade(still, id ? 1 : 0, 0, ms); setTimeout(r, ms); });
  }
  function background(id, fast, my) {
    if (!engine) return stillTo(id, fast).then(() => my === seq);
    if (id === null) return engine.hide({ fast, unveil: true });
    if (id === '') return engine.hide({ fast });
    return engine.show(id, { fast, onStart: () => onSceneStart?.(id) });
  }

  async function go(sec) {
    const my = ++seq, fast = speed > FAST;
    const id = sec && 'ascii' in sec.dataset ? sec.dataset.ascii : null;
    // 1. the old chapter's UI leaves first (newest first)
    const out = [...sections.filter(s => s !== sec).flatMap(pieces), stats].filter(shown).reverse();
    await fadeAll(out, 0, fast, 60);
    if (my !== seq) return;
    // 2. the background changes (black in between)
    if (!(await background(id, fast, my)) || my !== seq) return;
    // 3. the new chapter's UI, one piece at a time; the stats line only where a scene runs
    fadeAll([...pieces(sec), ...(id && engine ? [stats] : [])], 1, fast, 130);
  }

  function check() {
    queued = 0;
    const mid = innerHeight / 2;
    const sec = sections.find(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
    if (sec !== active) { active = sec; go(sec); }
  }
  addEventListener('scroll', () => {
    const now = performance.now(), dt = Math.max(1, now - lastT);
    speed = Math.abs(scrollY - lastY) / dt; lastY = scrollY; lastT = now;
    if (!queued) queued = requestAnimationFrame(check);
  }, { passive: true });
  addEventListener('resize', check);
  if (engine) engine.ready.then(check); else check();
  return { engine, get active() { return active; } };
}
