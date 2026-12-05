// Scroll → one journey state that every layer reads (PRD §8):
//   depth   0–1 over the whole page          index / chapter   the section under the middle of the screen
//   local   0–1 through that chapter          metres            the depth gauge value
// onChapter(fn) fires when the chapter changes: fn(chapter, previous, { fast }). fast = the visitor is skipping
// (scrolling faster than 4 px/ms, jumping, or passing more than one chapter at once), so reveals cut short.
// onFrame(fn) fires on every scroll frame with the state.
const FAST = 4;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function createDepth(chapters) {
  const els = chapters.map(c => {
    const el = document.querySelector(`main > section#${CSS.escape(c.id)}`);
    if (!el) throw new Error(`No section for chapter ${c.id}`);
    return el;
  });
  const st = { depth: 0, index: -1, chapter: null, local: 0, metres: 0, speed: 0 };
  const frameFns = [], chapterFns = [];
  let tops = [], hs = [], max = 1, queued = 0, lastY = scrollY, lastT = performance.now(), forceFast = false;

  function measure() {
    tops = els.map(e => e.getBoundingClientRect().top + scrollY);
    hs = els.map(e => e.offsetHeight);
    max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  }

  function update() {
    queued = 0;
    const y = scrollY, mid = y + innerHeight / 2;
    let i = 0;
    while (i < els.length - 1 && tops[i + 1] <= mid) i++;
    const c = chapters[i];
    st.depth = clamp(y / max);
    st.local = clamp((mid - tops[i]) / hs[i]);
    st.metres = c.m[0] + (c.m[1] - c.m[0]) * clamp(st.local / (c.reach || 1));
    if (i !== st.index) {
      const prev = st.chapter, jumped = st.index >= 0 && Math.abs(i - st.index) > 1;
      st.index = i; st.chapter = c;
      const fast = forceFast || jumped || st.speed > FAST;
      forceFast = false;
      for (const fn of chapterFns) fn(c, prev, { fast });
    }
    for (const fn of frameFns) fn(st);
  }

  addEventListener('scroll', () => {
    // dt is capped so a jump after a long pause still reads as fast
    const now = performance.now(), dt = clamp(now - lastT, 1, 100);
    st.speed = Math.abs(scrollY - lastY) / dt; lastY = scrollY; lastT = now;
    if (!queued) queued = requestAnimationFrame(update);
  }, { passive: true });
  addEventListener('resize', () => { measure(); update(); });
  new ResizeObserver(() => { measure(); if (!queued) queued = requestAnimationFrame(update); }).observe(document.body);
  measure();

  return {
    state: st,
    onFrame: fn => frameFns.push(fn),
    onChapter: fn => chapterFns.push(fn),
    update, measure,
    // Jump straight to a chapter (minimap, skip link, resume). Reveals on the way are skipped.
    jump(id) {
      const i = chapters.findIndex(c => c.id === id);
      if (i < 0) return;
      measure();
      forceFast = i !== st.index;
      scrollTo({ top: tops[i], behavior: 'instant' });
      update();
    }
  };
}
