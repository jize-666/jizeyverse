// The Descent: boots the page. Copy first (so nothing shows half-written), then the layers.
// ?capture: the preview recorder calls window.__start() once everything is loaded (tools/preview/record.mjs);
//   with capture, ?sound turns sound on (logged, not played) and ?resume=<chapter> seeds the resume prompt.
// ?nogl: forces the no-WebGL still fallback for the ASCII backgrounds.
import { load, apply, LANGS } from './i18n.js';
import { CHAPTERS, index } from './registry.js';
import { createDepth } from './depth.js';
import { createHud } from './hud.js';
import { createSound } from './sound.js';
import { createResume } from './resume.js';
import { surface } from './surface.js';
import { crack } from './crack.js';
import { burjo } from './burjo.js';
import { jnt } from './jnt.js';
import { tiam } from './tiam.js';
import { garden } from './garden.js';
import { still } from './still.js';
import { ledger } from './ledger.js';
import { fossils } from './fossils.js';
import { asciiChapters } from './ascii/chapters.js';
import { createType } from './type/index.js';
import { createGlitch } from './glitch.js';
import waterTable from './ascii/scenes/water-table.js';

const q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
const section = id => document.querySelector(`main > section#${CSS.escape(id)}`);
const root = document.documentElement, capture = q.has('capture');
const LANG_KEY = 'descent:lang';
history.scrollRestoration = 'manual';
if (capture) root.classList.add('capture');
let dict, lang = localStorage.getItem(LANG_KEY) === 'id' ? 'id' : 'en';

async function prepare() {
  apply(dict = await load(lang));
  load(LANGS.find(l => l !== lang)); // the other language, ready for the toggle
  await $('hello').querySelector('.photo').decode().catch(() => {});
  root.classList.add('ready');
}

function start() {
  surface();
  crack({ section: section('crack'), canvas: $('crack-cv'), copy: $('crack-copy') });
  burjo({ section: section('burjo'), canvas: $('burjo-cv'), copy: $('burjo-copy'), toggle: $('burjo-toggle') });
  const sorting = jnt({ section: section('jnt'), canvas: $('jnt-cv'), copy: $('jnt-copy'), game: $('jnt-game') });
  tiam({ section: section('little-tiam'), canvas: $('tiam-cv'), copy: $('tiam-copy'), steps: $('tiam-steps') });
  const farm = garden({ section: section('garden'), canvas: $('garden-cv'), copy: $('garden-copy'), duties: $('garden-duties'), hint: $('garden-hint') });
  const distil = still({ section: section('still'), canvas: $('still-cv'), copy: $('still-copy') });
  ledger({ section: section('ledger'), canvas: $('ledger-cv'), copy: $('ledger-copy'), duties: $('ledger-duties'), book: $('ledger-book') });
  fossils({ section: section('fossils'), canvas: $('fossils-cv'), copy: $('fossils-copy'), digs: $('fossils-digs'), list: $('fossils-list') });
  const type = createType({ chapters: CHAPTERS, section, cue: k => sound.play(k) }); // text animation by depth (js/type); the closing voice is cued from it
  const depth = createDepth(CHAPTERS, { curtain: $('curtain') });
  const hud = createHud({ depth, marker: $('marker'), gaugeValue: $('gauge-value'), map: $('map') });
  const sound = createSound({ button: $('sound'), capture, forceOn: capture && q.has('sound') });
  const resume = createResume({ depth, el: $('resume'), seed: capture ? q.get('resume') : null });
  const parts = [hud, sound, resume, sorting, farm, distil, type];
  parts.forEach(p => p.setLang(dict));

  // EN/ID: every text swaps in place (reveal states stay as they are); the choice is remembered.
  $('lang').addEventListener('click', async () => {
    lang = lang === 'en' ? 'id' : 'en';
    if (!capture) localStorage.setItem(LANG_KEY, lang);
    apply(dict = await load(lang));
    parts.forEach(p => p.setLang(dict));
  });

  // chapter_change plays when a chapter starts: as its scene begins to dissolve in, or at once without one.
  // Act I stays silent (it is the plain page); never more than one whoosh per 0.7 s.
  let lastWhoosh = -1e9, first = true;
  const ascii = asciiChapters({
    glitch: createGlitch({ canvas: $('glitch') }), type,
    sections: CHAPTERS.map(c => section(c.id)), scenes: [waterTable], auto: false,
    canvas: $('bg'), still: $('ascii-still'), stats: $('stats'), forceStill: q.has('nogl'),
    hud: [$('marker'), $('gauge'), $('map')],
    onSwap: sec => hud.show(index(sec.id)),
    onStart: sec => {
      const now = performance.now(), c = CHAPTERS[index(sec.id)];
      if (first) { first = false; return; }
      if (c.act > 1 && now - lastWhoosh > 700) { lastWhoosh = now; sound.play('chapter_change'); }
    }
  });
  const nearCore = index('mantle'), nearMiddle = index('still');
  depth.onChapter((c, prev, { fast }) => {
    root.classList.toggle('deep', c.act > 1);
    ascii.enter(section(c.id), fast);
    if (index(c.id) >= nearCore) sound.preloadEye();
    if (index(c.id) >= nearMiddle) type.preload(); // GSAP, for the text below the Water Table
    if (index(c.id) >= index('water-table')) type.preload3d(); // Three.js, for the 3D titles from Act IV
  });
  depth.update();
  return { depth, sound };
}

prepare().then(() => { if (capture) window.__start = start; else start(); });
