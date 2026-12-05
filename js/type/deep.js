// Text from the middle down (Water Table → Core): GSAP (core only, vendored, loaded on the way down). Every effect
// here is our own; GSAP only runs the tweens. The ladder gets heavier with every act (js/type/index.js):
//   III · Bedrock, "bits": the title's letters stand up out of the rock like tiles flipping over, each one a 0/1
//        until it lands (the ASCII world's numbers turning into words); the lines below rise out of their own slots.
//   IV · Deep, "shaft": the whole text block lies flat in the depth and swings up to face you (the perspective shift);
//        the letters come up out of the dark at random, running through the ASCII ramp ( .:-=+*#%@) as the
//        pressure builds before they become letters; list rows hinge up one by one.
//   V · Abyss, "signal": a weak signal being tuned in: letters jitter sideways and skew in steps, red and blue
//        ghosts split off and come back together, the rows are wiped in line by line while their text decodes.
//   VI · Core, "gravity well": the letters are pulled in from everywhere in 3D (spinning, blurred, huge) and
//        collapse into the name; a shockwave runs out from the centre; then the name keeps a slow heartbeat.
// Reduced motion: each block only fades in. A fast skip shows the text at once.
import { split } from './split.js';

const BITS = '01', RAMP = ' .:-=+*#%@', NOISE = '#%&@$*+=<>/\\|~^';
const R = (a, b) => a + Math.random() * (b - a);

// glyph decode, ours: each letter shows glyphs from `set` between its start and its lock time, then itself.
// ramp: the glyph follows the set in order over that span (light → heavy) instead of at random.
function decoder(gsap, chars, { set, starts, locks, ramp = false, rate = 18 }) {
  const seeds = chars.map(() => Math.random() * 100 | 0);
  const proxy = { t: 0 }, end = Math.max(...locks) + .05;
  const draw = () => {
    const t = proxy.t;
    chars.forEach((c, i) => {
      const s = starts[i], l = locks[i];
      let g;
      if (t >= l) g = c.dataset.ch;
      else if (t < s) g = set[0] === ' ' ? ' ' : set[seeds[i] % set.length];
      else if (ramp) g = set[Math.min(set.length - 1, Math.floor((t - s) / (l - s) * set.length))];
      else g = set[(seeds[i] + Math.floor(t * rate)) % set.length];
      if (c.textContent !== g) c.textContent = g;
    });
  };
  draw();
  return gsap.to(proxy, { t: end, duration: end, ease: 'none', onUpdate: draw, onComplete: draw });
}

function bedrock(gsap, el) {
  const h = el.querySelector('h2'), body = [...el.querySelectorAll('p, li')];
  const st = split(h, { chars: true }), sb = body.map(e => split(e, { mask: true }));
  const tl = gsap.timeline();
  const each = .035, n = st.chars.length;
  tl.from(st.chars, { rotationX: -95, transformPerspective: 500, transformOrigin: '50% 100%', opacity: 0, duration: .7, ease: 'power3.out', stagger: each }, 0);
  tl.add(decoder(gsap, st.chars, { set: BITS, starts: st.chars.map((_, i) => i * each), locks: st.chars.map((_, i) => i * each + .55), rate: 22 }), 0);
  let at = .25 + n * each * .5;
  for (const s of sb) for (const row of s.lines()) {
    tl.from(row.map(w => w.firstChild), { yPercent: 115, duration: .6, ease: 'power3.out', stagger: .015 }, at); at += .08;
  }
  return { tl, splits: [st, ...sb] };
}

function shaft(gsap, el) {
  const h = el.querySelector('h2'), rows = [...el.querySelectorAll('li')], ps = [...el.querySelectorAll('p')];
  const st = split(h, { chars: true }), sp = ps.map(e => split(e, { mask: true })), sr = rows.map(e => split(e, { mask: true }));
  const tl = gsap.timeline();
  tl.from(el, { rotationX: 62, z: -320, y: 90, transformPerspective: 900, transformOrigin: '50% 100%', duration: 1.7, ease: 'expo.out', clearProps: 'transform' }, 0);
  const starts = st.chars.map(() => R(0, .55)), dur = .9;
  st.chars.forEach((c, i) => tl.from(c, { z: -900, opacity: 0, transformPerspective: 700, duration: dur, ease: 'expo.out' }, starts[i]));
  tl.add(decoder(gsap, st.chars, { set: RAMP, starts, locks: starts.map(s => s + .75), ramp: true }), 0);
  let at = .55;
  for (const s of sp) for (const row of s.lines()) { tl.from(row.map(w => w.firstChild), { yPercent: 110, duration: .6, ease: 'power3.out', stagger: .012 }, at); at += .07; }
  rows.forEach((r, i) => {
    tl.from(r, { rotationX: -80, z: -120, opacity: 0, transformPerspective: 600, transformOrigin: '50% 0%', duration: .8, ease: 'back.out(1.6)', clearProps: 'transform' }, .6 + i * .13);
    tl.from(sr[i].inner, { yPercent: 110, duration: .5, ease: 'power3.out', stagger: .02 }, .7 + i * .13);
  });
  return { tl, splits: [st, ...sp, ...sr] };
}

function signal(gsap, el) {
  const h = el.querySelector('h2'), rows = [...el.querySelectorAll('li')];
  const st = split(h, { chars: true }), sr = rows.map(e => split(e, { chars: true }));
  const tl = gsap.timeline();
  h.classList.add('tx-rgb');
  tl.fromTo(h, { '--split': 12 }, { '--split': 0, duration: 1.6, ease: 'steps(9)' }, 0);
  const starts = st.chars.map(() => R(0, .5));
  st.chars.forEach((c, i) => tl.fromTo(c, { x: R(-46, 46), skewX: R(-50, 50), opacity: 0 },
    { x: 0, skewX: 0, opacity: 1, duration: .8, ease: 'steps(7)' }, starts[i]));
  tl.add(decoder(gsap, st.chars, { set: NOISE, starts, locks: starts.map(s => s + .8), rate: 26 }), 0);
  rows.forEach((r, i) => {
    const at = .7 + i * .22, cs = sr[i].chars;
    tl.fromTo(r, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .45, ease: 'steps(12)', clearProps: 'clipPath' }, at);
    tl.add(decoder(gsap, cs, { set: NOISE, starts: cs.map(() => 0), locks: cs.map((_, j) => .25 + j * .018), rate: 30 }), at);
  });
  tl.add(() => h.classList.remove('tx-rgb'));
  return { tl, splits: [st, ...sr] };
}

function core(gsap, el) {
  const h = el.querySelector('h2'), ps = [...el.querySelectorAll('p')], link = el.querySelector('a');
  const tl = gsap.timeline(), splits = [];
  let beat = null;
  if (h) {
    const st = split(h, { chars: true }); splits.push(st);
    const W = innerWidth, H = innerHeight, cs = st.chars;
    tl.from(cs, {
      x: () => R(-.55, .55) * W, y: () => R(-.45, .45) * H, z: () => R(-1600, 450),
      rotationX: () => R(-360, 360), rotationY: () => R(-360, 360), rotationZ: () => R(-180, 180),
      scale: 3, opacity: 0, filter: 'blur(14px)', transformPerspective: 800,
      duration: 2.2, ease: 'expo.inOut', stagger: { each: .07, from: 'random' }
    }, 0);
    const span = 2.2 + .07 * cs.length;
    tl.add(decoder(gsap, cs, { set: '@%#*+=-:.', starts: cs.map(() => 0), locks: cs.map(() => R(span * .6, span * .9)), ramp: true }), 0);
    const col = getComputedStyle(h).color;
    tl.to(cs, { scale: 1.4, color: '#fff', duration: .16, ease: 'power2.out', stagger: { each: .05, from: 'center' } }, span);
    tl.to(cs, { scale: 1, color: col, duration: .6, ease: 'elastic.out(1,.4)', stagger: { each: .05, from: 'center' }, clearProps: 'color,filter' }, span + .16);
    // the heartbeat: two quick beats, a rest; it runs while the chapter is on screen
    tl.add(() => {
      beat = gsap.timeline({ repeat: -1, repeatDelay: 1.3 })
        .to(cs, { scale: 1.07, duration: .11, ease: 'power1.out', stagger: { each: .015, from: 'center' } })
        .to(cs, { scale: 1, duration: .25, ease: 'power2.in', stagger: { each: .015, from: 'center' } })
        .to(cs, { scale: 1.05, duration: .1, ease: 'power1.out', stagger: { each: .015, from: 'center' } })
        .to(cs, { scale: 1, duration: .4, ease: 'power2.in', stagger: { each: .015, from: 'center' } });
    });
  }
  ps.forEach((p, k) => {
    const s = split(p, { chars: true }), cs = s.chars; splits.push(s);
    const at = 1.4 + k * .3;
    tl.from(cs, { opacity: 0, filter: 'blur(6px)', duration: .6, ease: 'power2.out', stagger: { each: .02, from: 'center' }, clearProps: 'filter' }, at);
    tl.add(decoder(gsap, cs, { set: '@%#*+=-:.', starts: cs.map(() => 0), locks: cs.map((_, j) => .4 + Math.abs(j - cs.length / 2) * .03), ramp: true }), at);
  });
  if (link) {
    const s = split(link, { chars: true }), cs = s.chars; splits.push(s);
    tl.from(cs, { yPercent: 140, rotationZ: () => R(-120, 120), scale: 0, opacity: 0, duration: 1, ease: 'back.out(2)', stagger: { each: .04, from: 'edges' } }, .2);
    tl.add(decoder(gsap, cs, { set: BITS, starts: cs.map(() => 0), locks: cs.map((_, j) => .7 + j * .03), rate: 24 }), .2);
  }
  return { tl, splits, kill: () => beat?.kill(), keep: true };
}

const FX = { 3: bedrock, 4: shaft, 5: signal, 6: core };

export function deep(gsap, { reducedMotion = false } = {}) {
  const live = new Map();
  function end(el) {
    const a = live.get(el); if (!a) return;
    live.delete(el);
    a.kill?.(); a.tl.kill();
    a.splits.forEach(s => s.revert());
    el.classList.remove('tx-wait');
    el.querySelectorAll('.tx-rgb').forEach(e => e.classList.remove('tx-rgb'));
    gsap.set([el, ...el.querySelectorAll('li')], { clearProps: 'transform,opacity,clipPath' });
  }
  return {
    play(el, act, { fast = false, delay = 0 } = {}) {
      end(el);
      el.classList.remove('tx-wait');
      const fx = FX[Math.min(6, Math.max(3, act))];
      if (fast || !el.textContent.trim()) return;
      if (reducedMotion) {
        const tl = gsap.timeline({ delay: delay / 1000 }).from(el.children, { opacity: 0, duration: .5, stagger: .1, clearProps: 'opacity' });
        live.set(el, { tl, splits: [] }); return;
      }
      const a = fx(gsap, el);
      a.tl.delay(delay / 1000);
      if (!a.keep) a.tl.eventCallback('onComplete', () => end(el));
      live.set(el, a);
    },
    end,
    endAll() { [...live.keys()].forEach(end); }
  };
}
