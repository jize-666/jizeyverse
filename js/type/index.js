// Text animation by depth (Zefan, 5 Dec: "minimalis → maksimalis sesuai tema; dari tengah ke titik terendah pakai
// GSAP"). The deeper the chapter, the more the words do. All effects are our own.
//   Acts I–II (above the middle):  js/type/shallow.js, plain JS: ink (I), sediment (II).
//   Water Table → Core (middle down): js/type/deep.js on GSAP: bits (III), shaft (IV), signal (V), gravity well (VI).
// GSAP (vendor/gsap/gsap.min.js, 3.15.1, core only) is fetched on the way down (from II.6 on), so the shallow
// acts never load it. From Act IV the titles are 3D particle text on Three.js (js/type/glyphs3d.js), fetched
// from the Water Table on. The deep chapters' text is revealed by js/ascii/chapters.js, which calls reveal()/hide().
import { shallow } from './shallow.js';
import { deep } from './deep.js';

const SRC = new URL('../../vendor/gsap/gsap.min.js', import.meta.url).href;
const THREE_SRC = new URL('../../vendor/three/three.module.js', import.meta.url).href;
let loading = null, threeLoading = null, THREE = null;
// Three.js (vendor/three, 0.187.0) for the 3D particle titles from Act IV down; fetched on the way down too.
// Without WebGL the titles fall back to a plain decode.
export function loadThree() {
  return threeLoading ??= import(THREE_SRC).then(m => (THREE = m)).catch(() => null);
}
export function loadGsap() {
  if (window.gsap) return Promise.resolve(window.gsap);
  return loading ??= new Promise((res, rej) => {
    const s = Object.assign(document.createElement('script'), { src: SRC, async: true });
    s.onload = () => res(window.gsap); s.onerror = rej;
    document.head.append(s);
  });
}

// chapters: the registry list; section(id) finds a chapter's section.
export function createType({ chapters, section, cue = () => {}, reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches }) {
  const copyOf = sec => sec.querySelector('.wrap, #crack-copy, .scene-copy, .stub-in');
  const top = chapters.filter(c => c.act <= 2 && section(c.id) && !('ascii' in section(c.id).dataset))
    .map(c => ({ section: section(c.id), copy: copyOf(section(c.id)), act: c.act })).filter(c => c.copy);
  const near = shallow(top, { reducedMotion });
  const actOf = new Map(chapters.map(c => [c.id, c.act]));
  let fx = null;
  const ready = () => loadGsap().then(g => (fx ??= deep(g, { reducedMotion, three: () => THREE, sound: cue })));
  return {
    preload() { ready().catch(() => {}); },
    preload3d() { if (!reducedMotion) loadThree(); },
    // a [data-reveal] piece of a deep chapter is fading in; delay (ms) = when its turn comes
    reveal(el, { fast = false, delay = 0 } = {}) {
      const act = actOf.get(el.closest('section')?.id) ?? 3;
      const need3d = act >= 4 && !reducedMotion && !fast;
      if (fx && (!need3d || THREE)) { fx.play(el, act, { fast, delay }); return; }
      if (fast) return;
      el.classList.add('tx-wait'); // keep the plain text out of sight until GSAP (and Three.js) are here
      const t0 = performance.now();
      Promise.all([ready(), need3d ? loadThree() : null])
        .then(([f]) => f.play(el, act, { delay: Math.max(0, delay - (performance.now() - t0)) }))
        .catch(() => el.classList.remove('tx-wait'));
    },
    hide(el) { fx?.end(el); el.classList.remove('tx-wait'); },
    setLang() { near.setLang(); fx?.endAll(); }
  };
}
