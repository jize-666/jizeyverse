// Text above the middle (Acts I–II): plain JS on rAF, no library. The minimal end of the ladder (js/type/index.js).
//   Act I · Surface, "ink": each line settles like ink on paper (a short fade out of a soft blur). Basic on purpose.
//   Act II · Soil, "sediment": the title's words drop in one by one and settle like clods of soil landing, a touch
//   crooked; the meta line's letters pack together like a compacting layer; the rest comes in layer by layer.
// Each chapter plays when its copy is on screen and resets once the chapter has left the screen, so it plays
// again on the way back.
import { split } from './split.js';

const easeOut = k => 1 - (1 - k) ** 3;
const easeBack = k => { const s = 1.9; k -= 1; return 1 + k * k * ((s + 1) * k + s); };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// a tiny tween runner on rAF (the preview recorder's fake clock owns rAF, so the videos keep true speed)
const runs = new Set(); let raf = 0;
function tween(dur, delay, fn, done) {
  const r = { t0: null, dur, delay, fn, done }; runs.add(r);
  if (!raf) raf = requestAnimationFrame(tick);
  return r;
}
function tick(now) {
  raf = 0;
  for (const r of runs) {
    if (r.t0 == null) r.t0 = now + r.delay;
    const k = clamp((now - r.t0) / r.dur);
    if (now >= r.t0) r.fn(k);
    if (k >= 1) { runs.delete(r); r.done?.(); }
  }
  if (runs.size) raf = requestAnimationFrame(tick);
}
const stop = list => { for (const r of list) runs.delete(r); list.length = 0; };

// --- Act I · ink ---
function ink(copy) {
  const els = [...copy.querySelectorAll('h1,h2,p,li')];
  return {
    hide() { for (const e of els) { e.style.opacity = 0; e.style.filter = 'blur(4px)'; e.style.translate = '0 6px'; } },
    play(rs) {
      els.forEach((e, i) => rs.push(tween(520, i * 90, k => {
        const v = easeOut(k);
        e.style.opacity = v; e.style.filter = `blur(${(4 * (1 - v)).toFixed(2)}px)`; e.style.translate = `0 ${(6 * (1 - v)).toFixed(2)}px`;
      }, () => { e.style.filter = e.style.translate = ''; })));
    },
    show() { for (const e of els) { e.style.opacity = ''; e.style.filter = e.style.translate = ''; } }
  };
}

// --- Act II · sediment ---
function sediment(copy) {
  const title = copy.querySelector('h2'), meta = copy.querySelector('.meta');
  const rest = [...copy.querySelectorAll('.daynight, p:not(.meta), .tags, .pairs > li, .steps > li')].filter(e => e !== meta);
  let sp = null;
  const layer = e => { e.style.opacity = 0; e.style.translate = '-12px 0'; };
  return {
    hide() {
      sp?.revert(); sp = null;
      title.style.opacity = 0;
      if (meta) { meta.style.opacity = 0; meta.style.letterSpacing = '.5em'; }
      rest.forEach(layer);
    },
    play(rs) {
      sp = split(title);
      const seed = sp.words.map((_, i) => ((i * 7919) % 13) / 13 - .5); // crooked, the same each time
      for (const w of sp.words) { w.style.opacity = 0; w.style.transform = 'translateY(-.7em)'; }
      title.style.opacity = '';
      sp.words.forEach((w, i) => rs.push(tween(640, i * 70, k => {
        const y = 1 - easeBack(k), r = seed[i] * 16 * (1 - easeOut(k));
        w.style.opacity = clamp(k * 3); w.style.transform = `translateY(${(-.7 * y).toFixed(3)}em) rotate(${r.toFixed(2)}deg)`;
      }, () => { w.style.transform = ''; })));
      const after = sp.words.length * 70 + 200;
      if (meta) rs.push(tween(800, after - 150, k => {
        const v = easeOut(k); meta.style.opacity = v; meta.style.letterSpacing = `${(.5 * (1 - v)).toFixed(3)}em`;
      }, () => { meta.style.letterSpacing = ''; }));
      rest.forEach((e, i) => rs.push(tween(480, after + 90 * i, k => {
        const v = easeOut(k); e.style.opacity = v; e.style.translate = `${(-12 * (1 - v)).toFixed(2)}px 0`;
      }, () => { e.style.opacity = e.style.translate = ''; })));
      rs.push(tween(1, after + 90 * rest.length + 600, () => {}, () => { sp?.revert(); sp = null; }));
    },
    show() {
      sp?.revert(); sp = null;
      title.style.opacity = '';
      if (meta) { meta.style.opacity = ''; meta.style.letterSpacing = ''; }
      for (const e of rest) e.style.opacity = e.style.translate = '';
    }
  };
}

// chapters: [{ section, copy, act }]. In reduced motion nothing moves (the text just stays).
export function shallow(chapters, { reducedMotion = false } = {}) {
  if (reducedMotion) return { setLang() {} };
  const list = chapters.map(c => ({ ...c, fx: c.act === 1 ? ink(c.copy) : sediment(c.copy), state: 'hidden', rs: [] }));
  for (const c of list) c.fx.hide();
  const opacity = el => { const o = el.style.opacity; return o === '' ? 1 : +o; };
  function check() {
    queued = 0;
    const H = innerHeight;
    for (const c of list) {
      const r = c.section.getBoundingClientRect();
      if (c.state !== 'hidden' && (r.bottom < 0 || r.top > H)) { stop(c.rs); c.fx.hide(); c.state = 'hidden'; continue; }
      if (c.state !== 'hidden') continue;
      const q = c.copy.getBoundingClientRect();
      if (q.top < H * .92 && q.bottom > H * .08 && opacity(c.copy) >= .5) { c.state = 'playing'; c.fx.play(c.rs); }
    }
  }
  let queued = 0;
  const later = () => { if (!queued) queued = requestAnimationFrame(check); };
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);
  // scene copies fade in by their own frame loop, after the scroll event: look again a little later
  setInterval(later, 250);
  check();
  return {
    // EN/ID swapped the text: whatever was mid-way ends shown
    setLang() { for (const c of list) if (c.state === 'playing') { stop(c.rs); c.fx.show(); c.state = 'shown'; } }
  };
}
