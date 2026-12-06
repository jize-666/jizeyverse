// Text from the middle down (Water Table → Core): GSAP (core only, vendored, loaded on the way down). Every effect
// here is our own; GSAP only runs the tweens and the frame clock. The ladder gets heavier with every act:
//   III · Bedrock, "bits": the title's letters stand up out of the rock like tiles flipping over, each one a 0/1
//        until it lands (the ASCII world's numbers turning into words); the lines below rise out of their own slots.
//   From IV down the titles are 3D particle text on Three.js (js/type/glyphs3d.js: the title is drawn to a canvas,
//   sampled into points, and each act has its own vertex shader; GSAP tweens the uniforms). The DOM title takes
//   over once the particles have landed, so the text stays real text.
//   IV · Deep, "shaft": a tunnel of ASCII-cell rings rushes past; the title's cells climb up the shaft with two
//        motion-trail echoes and gather into the title, which lies flat and swings up to face you in one smooth
//        move; the cells crossfade into the page title (they sit exactly on its letters); a headlamp sweeps down;
//        rows tilt up softly from the same depth, each drawing its own rule, their names running the ramp.
//   V · Abyss, "signal": a transmission. A carrier line in red/cyan/white passes; static on it tunes into a wave,
//        then torn bands of points snap into the letters one band at a time; the red/blue split closes; each row
//        is typed in behind a block cursor, every letter noise first. While on screen the signal drops out now and
//        then (a short tear of DOM bands).
//   VI · Core, "gravity well": a tilted accretion disk of glyph dust spirals into the centre; the name's points
//        fall in on their own spirals and land as crisp cells; the disk collapses into a white flash (the page name
//        takes over under it) and a double shockwave ring
//        that knocks the letters out and back; after a silence the line below is whispered out word by word, and
//        its last word ("basic?") cuts in red and never keeps still again (it shivers, ink drips off it, the line
//        flickers out now and then like a failing light); the name keeps a heartbeat inside a faint halo of dust.
//   Without WebGL (or Three.js) the deep titles fall back to a plain decode.
// Reduced motion: each block only fades in. A fast skip shows the text at once.
import { split } from './split.js';
import { glyphs3d } from './glyphs3d.js';

// sound cues from the text (the closing voice); set by deep()
let cue = () => {};
// word onsets (s) in assets/audio/voice/closing.mp3, "You scrolled this deep… Still think it's basic?", read off its
// loudness envelope: the line is written in time with the voice (the long pause after "deep" is the voice's own)
const VO = [0, .65, 1.25, 1.7, 4.05, 4.55, 4.95, 5.15];
const BITS = '01', RAMP = ' .:-=+*#%@', NOISE = '#%&@$*+=<>/\\|~^', CORE = '@%#*+=-:.';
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

// ---------------- III · Bedrock ----------------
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

// the title handed to the 3D particle text (js/type/glyphs3d.js); the page title hides until the points land
function title3d(gsap, THREE, el, h, mode, color) {
  const st = split(h, { chars: true });
  if (!THREE) return { st, g: null };
  let g = null;
  try { g = glyphs3d(THREE, { el, h, mode, color }); } catch { g = null; }
  if (!g || !g.count) { g?.dispose(); return { st, g: null }; }
  h.style.opacity = 0;
  const tick = time => g.render(time);
  gsap.ticker.add(tick);
  return { st, g, stop: () => { gsap.ticker.remove(tick); g.dispose(); } };
}
// no WebGL: the title still decodes in, plainly
function plainTitle(gsap, tl, cs, set) {
  tl.from(cs, { opacity: 0, yPercent: 40, duration: .6, ease: 'power3.out', stagger: .03 }, 0);
  tl.add(decoder(gsap, cs, { set, starts: cs.map(() => 0), locks: cs.map((_, i) => .3 + i * .04), ramp: true }), 0);
}

// ---------------- IV · Deep ----------------
function shaft(gsap, el, THREE) {
  const h = el.querySelector('h2'), rows = [...el.querySelectorAll('li')], ps = [...el.querySelectorAll('p')];
  const T = title3d(gsap, THREE, el, h, 'shaft', '#9fd0d0');
  const sp = ps.map(e => split(e, { mask: true }));
  const sb = rows.map(r => [...r.querySelectorAll('b')].map(b => split(b, { chars: true })));
  const ss = rows.map(r => [...r.querySelectorAll('span')].map(s => split(s, { mask: true })));
  const rules = rows.map(r => { const x = document.createElement('tx-rule'); r.append(x); r.classList.add('tx-row'); return x; });
  const sweep = document.createElement('tx-sweep'); el.append(sweep);
  const tl = gsap.timeline();
  const LAND = 2.45;
  if (T.g) {
    const { u, group } = T.g;
    // the points climb the shaft while the block they land in swings up from lying flat, and comes forward
    tl.fromTo(u.uP, { value: 0 }, { value: 1.45, duration: LAND, ease: 'power1.in' }, 0);
    // the drop: rings of cells rush past (the shaft's walls), braking hard as the block lands
    tl.fromTo(u.uWall, { value: 0 }, { value: 1, duration: .4 }, 0);
    tl.fromTo(u.uRun, { value: 0 }, { value: u.uDeep.value * 2.2, duration: LAND + .3, ease: 'power3.out' }, 0);
    tl.to(u.uWall, { value: 0, duration: .6, ease: 'power2.inOut' }, LAND - .55);
    // one long, smooth swing from lying flat to standing (it slows right down into place, no snap)
    tl.fromTo(group.rotation, { x: -1.3 }, { x: 0, duration: LAND + .1, ease: 'power3.inOut' }, 0);
    tl.fromTo(group.position, { z: -700 }, { z: 0, duration: LAND + .1, ease: 'power3.inOut' }, 0);
    // the page title takes over in one clean crossfade: the cells sit exactly on its letters, so nothing doubles
    tl.to(h, { opacity: 1, duration: .45, ease: 'power1.inOut' }, LAND + .1);
    tl.to(u.uFade, { value: 0, duration: .45, ease: 'power1.inOut' }, LAND + .1);
    tl.add(() => T.stop(), LAND + .7);
  } else plainTitle(gsap, tl, T.st.chars, RAMP);
  // the landing jolt runs through the whole block
  tl.to(el, { keyframes: [{ y: 3, duration: .08 }, { y: -1, duration: .1 }, { y: 0, duration: .14 }], clearProps: 'transform' }, LAND + .05);
  // paragraphs: line by line out of their slots
  let at = LAND - .7;
  for (const s of sp) for (const row of s.lines()) { tl.from(row.map(x => x.firstChild), { yPercent: 115, duration: .6, ease: 'power3.out', stagger: .012 }, at); at += .07; }
  // the rows: floors passing — each hinges up, draws its rule, its name decodes, its lines rise
  rows.forEach((r, i) => {
    const t0 = LAND - .8 + i * .22;
    tl.from(r, { rotationX: -38, y: 18, transformPerspective: 1400, transformOrigin: '50% 100%', duration: 1.4, ease: 'power4.out' }, t0);
    tl.from(r, { opacity: 0, duration: .7, ease: 'power1.out' }, t0);
    tl.fromTo(rules[i], { scaleX: 0 }, { scaleX: 1, duration: .7, ease: 'expo.inOut' }, t0 + .05);
    for (const s of sb[i]) tl.add(decoder(gsap, s.chars, { set: RAMP, starts: s.chars.map((_, j) => j * .012), locks: s.chars.map((_, j) => .25 + j * .02), ramp: true }), t0 + .1);
    for (const s of ss[i]) tl.from(s.inner, { yPercent: 115, duration: .55, ease: 'power3.out', stagger: .01 }, t0 + .25);
  });
  // a headlamp sweeps down over the block once it stands
  tl.fromTo(sweep, { yPercent: -60, opacity: 1 }, { yPercent: 260, duration: 1.3, ease: 'power2.inOut', immediateRender: false }, LAND + .2);
  tl.set(sweep, { opacity: 0 }, LAND + 1.5);
  if (rules.length) tl.to(rules, { opacity: .35, duration: .6 }, LAND + 1.2);
  return {
    tl, splits: [T.st, ...sp, ...sb.flat(), ...ss.flat()],
    cleanup() {
      T.stop?.(); h.style.opacity = '';
      rules.forEach(x => x.remove()); sweep.remove();
      rows.forEach(r => { r.classList.remove('tx-row'); gsap.set(r, { clearProps: 'transform,opacity' }); });
    }
  };
}

// ---------------- V · Abyss ----------------
// a torn copy of the title: clones laid exactly over it, each showing one horizontal strip
function bands(h, el, n) {
  return Array.from({ length: n }, (_, k) => {
    const b = h.cloneNode(true);
    b.removeAttribute('data-i18n'); b.setAttribute('aria-hidden', 'true'); b.className = 'tx-band';
    Object.assign(b.style, { left: `${h.offsetLeft}px`, top: `${h.offsetTop}px`, width: `${h.offsetWidth}px`, opacity: '',
      clipPath: `inset(${(k / n * 100).toFixed(2)}% 0 ${(100 - (k + 1) / n * 100).toFixed(2)}% 0)` });
    b.style.setProperty('--tint', k % 2 ? '40,220,255' : '255,40,80');
    el.append(b); return b;
  });
}
function signal(gsap, el, THREE) {
  const h = el.querySelector('h2'), rows = [...el.querySelectorAll('li')];
  const T = title3d(gsap, THREE, el, h, 'signal', '#e9f7f6');
  const sr = rows.map(r => split(r, { chars: true }));
  const tl = gsap.timeline();
  const LOCK = 2.75;
  if (T.g) {
    const { u } = T.g, sp = { v: 12 };
    // static on the carrier, tuned down to a clean wave, then the letters jump up out of it band by band
    tl.to(u.uAmp, { value: 34, duration: .8, ease: 'power2.out' }, 0);
    tl.to(u.uNoise, { value: 0, duration: .7, ease: 'power2.inOut' }, .8);
    tl.to(u.uTune, { value: 1, duration: .7, ease: 'power2.inOut' }, .8);
    tl.fromTo(u.uSnap, { value: 0 }, { value: 1.06, duration: 1.25, ease: 'none' }, 1.5);
    tl.fromTo(u.uTear, { value: 1 }, { value: 0, duration: 1.25, ease: 'steps(8)' }, 1.5);
    u.split(sp.v);
    tl.to(sp, { v: 0, duration: 1.2, ease: 'steps(10)', onUpdate: () => u.split(sp.v) }, 1.55);
    // the page title takes over, its red/blue ghosts still settling
    h.classList.add('tx-rgb');
    tl.set(h, { opacity: 1 }, LOCK);
    tl.fromTo(h, { '--split': 6 }, { '--split': 0, duration: .6, ease: 'steps(6)' }, LOCK);
    tl.to(u.uFade, { value: 0, duration: .35, ease: 'steps(4)' }, LOCK);
    tl.add(() => { T.stop(); h.classList.remove('tx-rgb'); }, LOCK + .65);
  } else plainTitle(gsap, tl, T.st.chars, NOISE);
  // the rows: typed in behind a block cursor, each letter noise first
  const cur = document.createElement('tx-cur'); cur.setAttribute('aria-hidden', 'true'); el.append(cur);
  gsap.set(cur, { opacity: 0 });
  const eb = el.getBoundingClientRect();
  let at = LOCK - .35;
  sr.forEach(sp => {
    const cs = sp.chars, per = .022, rect = cs.map(c => c.getBoundingClientRect());
    gsap.set(cs, { opacity: 0 });
    const t0 = at, dur = cs.length * per, p = { i: 0 };
    tl.set(cur, { opacity: 1 }, t0);
    tl.to(p, { i: cs.length, duration: dur, ease: 'none', onUpdate() {
      const n = Math.floor(p.i);
      for (let j = 0; j < cs.length; j++) cs[j].style.opacity = j < n ? 1 : 0;
      const r = rect[Math.min(cs.length - 1, n)];
      cur.style.transform = `translate(${(r.left - eb.left + (n >= cs.length ? r.width : 0)).toFixed(1)}px,${(r.top - eb.top).toFixed(1)}px)`;
      cur.style.height = `${r.height.toFixed(1)}px`;
    } }, t0);
    tl.add(decoder(gsap, cs, { set: NOISE, starts: cs.map((_, j) => j * per), locks: cs.map((_, j) => j * per + .16), rate: 30 }), t0);
    at += dur + .12;
  });
  tl.to(cur, { keyframes: [{ opacity: 0, duration: .01 }, { opacity: 1, duration: .01, delay: .25 }, { opacity: 0, duration: .01, delay: .25 }] }, at);
  // while on screen the signal drops out now and then: a short tear of the title
  let idle = null;
  const tear = () => {
    const bs = bands(h, el, 3 + (Math.random() * 3 | 0));
    h.style.visibility = 'hidden';
    const t = gsap.timeline({ onComplete: () => { bs.forEach(b => b.remove()); h.style.visibility = ''; } });
    bs.forEach(b => t.fromTo(b, { x: R(-46, 46), '--split': R(3, 8) }, { x: 0, '--split': 0, duration: R(.12, .28), ease: 'steps(3)' }, 0));
    idle = gsap.delayedCall(R(2.6, 4.8), tear);
  };
  tl.add(() => { idle = gsap.delayedCall(R(1.6, 2.6), tear); });
  return {
    tl, splits: [T.st, ...sr], keep: true,
    kill() { idle?.kill(); },
    cleanup() {
      T.stop?.(); cur.remove(); h.style.opacity = ''; h.style.visibility = ''; h.classList.remove('tx-rgb');
      el.querySelectorAll('.tx-band').forEach(b => b.remove());
    }
  };
}

// ---------------- VI · Core ----------------
function core(gsap, el, THREE) {
  const h = el.querySelector('h2'), ps = [...el.querySelectorAll('p')], link = el.querySelector('a');
  const tl = gsap.timeline(), splits = [];
  if (!h) { // VI.2: the way back up; letters pulled up out of the core one by one
    if (link) {
      const s = split(link, { chars: true }), cs = s.chars; splits.push(s);
      tl.from(link, { opacity: 0, scale: .6, duration: .8, ease: 'expo.out', clearProps: 'transform,opacity' }, 0);
      tl.from(cs, { yPercent: 260, scale: 0, rotationZ: () => R(-120, 120), opacity: 0, duration: 1.1, ease: 'back.out(2)', stagger: { each: .045, from: 'edges' } }, .2);
      tl.add(decoder(gsap, cs, { set: CORE, starts: cs.map(() => 0), locks: cs.map((_, j) => .7 + j * .03), ramp: true }), .2);
    }
    return { tl, splits };
  }
  const T = title3d(gsap, THREE, el, h, 'core', getComputedStyle(h).color); splits.push(T.st);
  const cs = T.st.chars;
  const sr = el.parentElement.getBoundingClientRect(), hb = h.getBoundingClientRect();
  const C = { x: hb.left + hb.width / 2, y: hb.top + hb.height / 2 };
  const sp = ps.map(p => split(p, { chars: true })); splits.push(...sp);
  const cslots = cs.map(c => { const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const LAND = 2.9;
  let beat = null;
  if (T.g) {
    const { u, camera } = T.g;
    // the camera drifts around the disk until the letters land, then settles square on
    const cam = { k: 1 };
    const drift = time => { camera.position.x = Math.sin(time * .5) * 60 * cam.k; camera.position.y = 40 * cam.k; camera.lookAt(0, 0, 0); };
    gsap.ticker.add(drift);
    T.stopDrift = () => gsap.ticker.remove(drift);
    tl.to(u.uDisk, { value: 1, duration: .9, ease: 'power2.out' }, 0);
    tl.fromTo(u.uP, { value: 0 }, { value: 2.85, duration: LAND, ease: 'none' }, 0);
    tl.fromTo(u.uFall, { value: 1 }, { value: .04, duration: LAND - .3, ease: 'power3.in' }, .3);
    tl.to(cam, { k: 0, duration: LAND, ease: 'power2.inOut' }, 0);
    // collapse: the disk is swallowed, a white flash, the shockwave ring
    tl.to(u.uDisk, { value: 0, duration: .2, ease: 'power2.in' }, LAND - .15);
    tl.fromTo(u.uFlash, { value: 0 }, { keyframes: [{ value: 1, duration: .07 }, { value: 0, duration: .75, ease: 'power2.out' }] }, LAND);
    tl.fromTo(u.uShock, { value: 0 }, { value: 1, duration: 1.2, ease: 'power2.out' }, LAND);
    tl.to(u.uLand, { value: 1, duration: .6 }, LAND);
    // the page name takes over under the flash (crisp); the landed points go with the flash, so nothing doubles
    tl.set(h, { opacity: 1 }, LAND + .02);
    tl.to(u.uFade, { value: 0, duration: .3, ease: 'power1.in' }, LAND + .04);
    // afterwards the dust comes back as a slow halo around the name
    tl.to(u.uHalo, { value: 1, duration: 1.6, ease: 'power1.inOut' }, LAND + .5);
    T.beatU = u.uBeat;
  } else plainTitle(gsap, tl, cs, CORE);
  // the shockwave knocks the page letters out and back
  const col = getComputedStyle(h).color;
  tl.to(cs, { x: i => (cslots[i].x - C.x) * .2 + R(-4, 4), y: i => (cslots[i].y - C.y) * .6 + R(-10, 10), scale: 1.45, color: '#fff', duration: .1, ease: 'power3.out' }, LAND + .02);
  tl.to(cs, { x: 0, y: 0, scale: 1, color: col, duration: 1.1, ease: 'elastic.out(1.1,.32)', stagger: { each: .025, from: 'center' } }, LAND + .12);
  tl.to(el, { keyframes: [{ x: 7, y: -5, duration: .04 }, { x: -6, y: 4, duration: .05 }, { x: 3, y: -2, duration: .05 }, { x: 0, y: 0, duration: .08 }] }, LAND);
  // the line below: after a silence it is whispered out of the dark, word by word and unevenly (each word comes up
  // dark red and blurred, then clears); a long pause, then the last word ("basic?") cuts in hard, red, with a jolt,
  // and never keeps still again: its letters shiver, red ink drips off them, and now and then the whole line
  // flickers out like a failing light, a wrong glyph showing for an instant and a red afterimage drifting off it.
  const loops = [], extras = [];
  sp.forEach((s, k) => {
    const p = s.el, words = s.words, last = words[words.length - 1], base = getComputedStyle(p).color;
    const lastChars = [...last.querySelectorAll('tx-c')];
    tl.set(words, { opacity: 0 }, 0);
    const at0 = LAND + 1.4 + k * 6.5, n = words.length;
    // when word j is spoken (the voice's onsets; another word count is spread over them)
    const when = j => { const f = n > 1 ? j * (VO.length - 1) / (n - 1) : 0, i = Math.floor(f), r = f - i; return VO[i] + ((VO[i + 1] ?? VO[i]) - VO[i]) * r; };
    if (k === 0) tl.add(() => cue('closing'), at0);
    words.forEach((w, j) => {
      if (w === last) return;
      tl.fromTo(w, { opacity: 0, color: '#5a0a12', filter: 'blur(6px)', y: 2 },
        { opacity: 1, color: base, filter: 'blur(0px)', y: 0, duration: .9, ease: 'power2.out', clearProps: 'filter' }, at0 + when(j) - .04);
    });
    const at = at0 + when(n - 1); // "basic?" cuts in as it is said
    // on its own line, big: it is the question that stays
    tl.set(last, { opacity: 1, color: '#ff2a3a', display: 'block', scale: 1.9, transformOrigin: '50% 0%', marginTop: '.15em', fontWeight: 700 }, at);
    tl.set(lastChars, { width: 'auto', marginRight: 0 }, at); // bolder now: let the letters take their own width
    tl.add(() => last.classList.add('tx-rgb'), at);
    tl.fromTo(last, { '--split': 9 }, { '--split': .5, duration: .9, ease: 'expo.out' }, at);
    tl.from(lastChars, { scale: 1.9, y: -4, duration: .35, ease: 'expo.out', stagger: .025 }, at);
    tl.to(el, { keyframes: [{ x: -5, duration: .03 }, { x: 4, duration: .04 }, { x: -2, duration: .04 }, { x: 0, duration: .06 }] }, at);
    tl.to(last, { color: '#e0303a', duration: 1.2 }, at + .3);
    tl.add(() => {
      // it shivers: every letter in small stepped jumps, never in the same place twice
      loops.push(gsap.to(lastChars, { x: () => R(-.9, .9), y: () => R(-.9, .9), rotation: () => R(-2.5, 2.5), duration: .06, ease: 'steps(1)', repeat: -1, repeatRefresh: true }));
      // ink drips off a few of its letters, swells into a drop, lets go
      lastChars.filter((_, i) => i % 2 === 1 || i === 0).forEach((c, i) => {
        c.style.position = 'relative';
        const d = document.createElement('tx-drip'); d.style.left = `${R(25, 70)}%`; c.append(d); extras.push(d);
        loops.push(gsap.timeline({ repeat: -1, repeatDelay: R(.6, 2.4), delay: i * .7 + R(0, .8) })
          .fromTo(d, { scaleY: 0, y: 0, opacity: .95 }, { scaleY: 1, duration: R(1.6, 2.6), ease: 'power1.in' })
          .to(d, { y: R(14, 26), opacity: 0, duration: .45, ease: 'power2.in' }));
      });
      // the failing light
      const all = [...p.querySelectorAll('tx-c')];
      const flicker = () => {
        const c = all[Math.floor(Math.random() * all.length)], ch = c.dataset.ch;
        const ghost = p.cloneNode(true); ghost.setAttribute('aria-hidden', 'true'); ghost.removeAttribute('aria-label'); ghost.className = 'tx-ghost';
        Object.assign(ghost.style, { left: `${p.offsetLeft}px`, top: `${p.offsetTop}px`, width: `${p.offsetWidth}px` });
        el.append(ghost); extras.push(ghost);
        loops.push(gsap.timeline()
          .to(p, { keyframes: [{ opacity: .05, duration: .04 }, { opacity: 1, duration: .05 }, { opacity: 0, duration: .07 }, { opacity: 1, duration: .04 }] })
          .add(() => { if (ch.trim()) c.textContent = NOISE[Math.floor(Math.random() * NOISE.length)]; }, .08)
          .add(() => { c.textContent = ch; }, .34)
          .fromTo(ghost, { opacity: .55, x: 0, y: 0, filter: 'blur(0px)' }, { opacity: 0, x: R(-10, 10), y: R(-6, 2), filter: 'blur(3px)', duration: 1.4, ease: 'power2.out', onComplete: () => ghost.remove() }, .05));
        loops.push(gsap.delayedCall(R(2.6, 5.2), flicker));
      };
      loops.push(gsap.delayedCall(R(1.6, 2.6), flicker));
    }, at + .5);
  });
  // the heartbeat: two beats and a rest, the name and its particles swell together
  tl.add(() => {
    const b = { v: 0 }, set = () => { if (T.beatU) T.beatU.value = b.v; };
    beat = gsap.timeline({ repeat: -1, repeatDelay: 1.25 })
      .to(cs, { scale: 1.08, duration: .11, ease: 'power1.out', stagger: { each: .015, from: 'center' } }, 0)
      .to(b, { v: 1, duration: .11, ease: 'power1.out', onUpdate: set }, 0)
      .to(cs, { scale: 1, duration: .25, ease: 'power2.in', stagger: { each: .015, from: 'center' } }, .14)
      .to(b, { v: 0, duration: .25, ease: 'power2.in', onUpdate: set }, .14)
      .to(cs, { scale: 1.05, duration: .1, ease: 'power1.out', stagger: { each: .015, from: 'center' } }, .42)
      .to(b, { v: .7, duration: .1, ease: 'power1.out', onUpdate: set }, .42)
      .to(cs, { scale: 1, duration: .4, ease: 'power2.in', stagger: { each: .015, from: 'center' } }, .55)
      .to(b, { v: 0, duration: .4, ease: 'power2.in', onUpdate: set }, .55);
  }, LAND + 1.4);
  return {
    tl, splits, keep: true,
    kill() { beat?.kill(); loops.forEach(l => l.kill()); },
    cleanup() { T.stopDrift?.(); T.stop?.(); h.style.opacity = ''; extras.forEach(x => x.remove()); gsap.set(ps, { clearProps: 'opacity' }); gsap.set(el, { clearProps: 'x,y,transform' }); }
  };
}

const FX = { 3: bedrock, 4: shaft, 5: signal, 6: core };

export function deep(gsap, { reducedMotion = false, three = () => null, sound = () => {} } = {}) {
  cue = sound;
  const live = new Map();
  function end(el) {
    const a = live.get(el); if (!a) return;
    live.delete(el);
    a.kill?.(); a.tl.kill();
    a.cleanup?.();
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
      const a = fx(gsap, el, three());
      a.tl.delay(delay / 1000);
      if (!a.keep) a.tl.eventCallback('onComplete', () => end(el));
      live.set(el, a);
    },
    end,
    endAll() { [...live.keys()].forEach(end); }
  };
}
