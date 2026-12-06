// Sound (PRD §6b), kept sparse: ui_click, chapter_change, and the Eye's sounds + closing VO (Phase 4).
// Nothing plays until the visitor turns sound on (the bar's "Sound on", or Phase 4's first click at the Core).
// The choice is remembered; a remembered "on" still waits for the first tap or key, as browsers require.
// Files and gains: assets/audio/audio.json. The Eye's files load only when the journey nears Act VI.
// Capture mode (preview recorder) plays nothing and logs { key, t } to window.__soundLog instead.
const KEY = 'descent:sound';
const EYE = ['eye_tension_loop', 'eye_open', 'blink', 'overdrive', 'pupil_snap', 'closing'];

export function createSound({ button, capture = false, forceOn = false }) {
  const base = new URL('../assets/audio/', import.meta.url);
  const buffers = new Map(), loading = new Map();
  let cfg, ctx, master, dict, eyeWanted = false;
  let on = forceOn || localStorage.getItem(KEY) === 'on';
  if (capture) window.__soundLog = [];

  const config = () => (cfg ??= fetch(new URL('audio.json', base)).then(r => r.json()));
  const entry = (c, key) => c.sfx[key] || c.voice[key];

  function load(key) {
    if (capture || !ctx) return Promise.resolve(null);
    if (!loading.has(key)) loading.set(key, config()
      .then(c => fetch(new URL(entry(c, key).file, base)))
      .then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b))
      .then(buf => (buffers.set(key, buf), buf)).catch(() => null));
    return loading.get(key);
  }

  // Needs a user gesture: the tap on "Sound on", or the first tap after a remembered "on".
  function unlock() {
    if (capture || !on) return;
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain(); master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    load('ui_click'); load('chapter_change');
    if (eyeWanted) EYE.forEach(load);
  }
  addEventListener('pointerdown', unlock, { capture: true });
  addEventListener('keydown', unlock, { capture: true });

  async function play(key) {
    if (!on) return;
    if (capture) { window.__soundLog.push({ key, t: performance.now() }); return; }
    if (!ctx || ctx.state !== 'running') return;
    const t0 = ctx.currentTime, c = await config();
    let buf = buffers.get(key);
    if (!buf) {
      if (!c.voice[key]) { load(key); return; } // a one-shot that is too early: it will be ready next time
      buf = await load(key); if (!buf) return; // the voice waits for its file, then starts where it should be by now
    }
    const late = Math.max(0, ctx.currentTime - t0);
    if (late > 1.2) return; // too far behind the words it goes with
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.loop = !!entry(c, key).loop; g.gain.value = entry(c, key).gain ?? 1;
    src.connect(g).connect(master); src.start(0, late);
    return { src, gain: g };
  }

  function paint() {
    button.setAttribute('aria-pressed', on);
    if (!dict) return;
    button.querySelector('.long').textContent = on ? dict.ui.soundOff : dict.ui.soundOn;
    button.setAttribute('aria-label', on ? dict.ui.soundLabelOn : dict.ui.soundLabelOff);
  }
  function set(v) {
    on = v;
    if (!capture) localStorage.setItem(KEY, v ? 'on' : 'off');
    if (v) unlock(); else if (ctx) ctx.suspend();
    paint();
  }
  button.addEventListener('click', () => set(!on));

  // Every interactive element clicks (the sound button itself too, once sound is on).
  document.addEventListener('click', e => {
    if (e.target.closest('a, button, [role="button"], summary, label')) play('ui_click');
  });

  return {
    play,
    enable: () => { if (!on) set(true); },
    get on() { return on; },
    setLang(d) { dict = d; paint(); },
    // Called as the journey nears Act VI: fetch the Eye's sounds and the closing voice in the background.
    preloadEye() { if (!eyeWanted) { eyeWanted = true; if (ctx) EYE.forEach(load); } }
  };
}
