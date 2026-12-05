// Scroll → one journey state that every layer reads (PRD §8):
//   depth   0–1 over the whole page          index / chapter   the section under the middle of the screen
//   local   0–1 through that chapter          metres            the depth gauge value
// onChapter(fn) fires when the chapter changes: fn(chapter, previous, { fast }). fast = the visitor is skipping
// (scrolling faster than 4 px/ms, or passing more than one chapter at once), so reveals cut short.
// onFrame(fn) fires on every scroll frame with the state.
// jump(id) dips to black (the curtain), moves, and fades back; the chapter it lands on gets its full reveal.
const FAST = 4;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function createDepth(chapters, { curtain, reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) {
  const els = chapters.map(c => {
    const el = document.querySelector(`main > section#${CSS.escape(c.id)}`);
    if (!el) throw new Error(`No section for chapter ${c.id}`);
    return el;
  });
  const st = { depth: 0, index: -1, chapter: null, local: 0, metres: 0, speed: 0 };
  const frameFns = [], chapterFns = [];
  let tops = [], hs = [], max = 1, queued = 0, lastY = scrollY, lastT = performance.now(), landing = false, jumping = false;

  function measure() {
    tops = els.map(e => e.getBoundingClientRect().top + scrollY);
    hs = els.map(e => e.offsetHeight);
    max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  }

  // Speed is measured here, once per frame on the frame clock, not in the scroll event: event times can bunch
  // up (and under the preview recorder's fake clock they do), which made a normal scroll read as a skip.
  // dt is capped so a jump after a long pause still reads as fast.
  function update(now = performance.now()) {
    queued = 0;
    const y = scrollY, mid = y + innerHeight / 2;
    st.speed = Math.abs(y - lastY) / clamp(now - lastT, 1, 100); lastY = y; lastT = now;
    let i = 0;
    while (i < els.length - 1 && tops[i + 1] <= mid) i++;
    const c = chapters[i];
    st.depth = clamp(y / max);
    st.local = clamp((mid - tops[i]) / hs[i]);
    st.metres = c.m[0] + (c.m[1] - c.m[0]) * clamp(st.local / (c.reach || 1));
    if (i !== st.index) {
      const prev = st.chapter, skipped = st.index >= 0 && Math.abs(i - st.index) > 1;
      st.index = i; st.chapter = c;
      const fast = !landing && (skipped || st.speed > FAST);
      landing = false;
      for (const fn of chapterFns) fn(c, prev, { fast });
    }
    for (const fn of frameFns) fn(st);
  }

  addEventListener('scroll', () => { if (!queued) queued = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', () => { measure(); update(); });
  new ResizeObserver(() => { measure(); if (!queued) queued = requestAnimationFrame(update); }).observe(document.body);
  measure();

  return {
    state: st,
    onFrame: fn => frameFns.push(fn),
    onChapter: fn => chapterFns.push(fn),
    update, measure,
    // Jump straight to a chapter (minimap, skip link, resume). The chapters in between are never entered.
    async jump(id) {
      const i = chapters.findIndex(c => c.id === id);
      if (i < 0 || jumping) return;
      jumping = true;
      if (curtain) await fade(curtain, 1, reducedMotion ? 100 : 200);
      measure();
      landing = true;
      scrollTo({ top: tops[i], behavior: 'instant' });
      lastY = scrollY;
      update();
      landing = false;
      if (curtain) await fade(curtain, 0, reducedMotion ? 150 : 350);
      jumping = false;
    }
  };
}

// Opacity tween on the page clock (requestAnimationFrame), so previews record it at true speed.
function fade(el, to, ms) {
  const from = +(el.style.opacity || 0);
  el.style.visibility = 'visible';
  return new Promise(done => {
    let t0;
    requestAnimationFrame(function step(now) {
      t0 ??= now;
      const k = Math.min(1, (now - t0) / ms);
      el.style.opacity = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(step);
      else { if (!to) el.style.visibility = 'hidden'; done(); }
    });
  });
}
