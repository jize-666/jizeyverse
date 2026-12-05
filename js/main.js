// The Descent: boots the page. Copy first (so nothing shows half-written), then the layers.
// ?capture: the preview recorder calls window.__start() once everything is loaded (tools/preview/record.mjs).
// ?nogl: forces the no-WebGL still fallback for the ASCII backgrounds.
import { load, apply } from './i18n.js';
import { CHAPTERS, index } from './registry.js';
import { createDepth } from './depth.js';
import { createHud } from './hud.js';
import { surface } from './surface.js';
import { asciiChapters } from './ascii/chapters.js';
import waterTable from './ascii/scenes/water-table.js';

const q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
const root = document.documentElement, capture = q.has('capture');
history.scrollRestoration = 'manual';
if (capture) root.classList.add('capture');
let dict;

async function prepare() {
  const lang = localStorage.getItem('descent:lang') === 'id' ? 'id' : 'en';
  apply(dict = await load(lang));
  await $('hello').querySelector('.photo').decode().catch(() => {});
  root.classList.add('ready');
}

function start() {
  surface();
  const depth = createDepth(CHAPTERS);
  const hud = createHud({ depth, marker: $('marker'), gaugeValue: $('gauge-value'), map: $('map') });
  hud.setLang(dict);
  const ascii = asciiChapters({
    sections: CHAPTERS.map(c => $(c.id)), scenes: [waterTable], auto: false,
    canvas: $('bg'), still: $('still'), stats: $('stats'), forceStill: q.has('nogl'),
    hud: [$('marker'), $('gauge'), $('map')],
    onSwap: sec => hud.show(index(sec.id)),
    onStart: () => {} // chapter_change (P1.3)
  });
  depth.onChapter((c, prev, { fast }) => {
    root.classList.toggle('deep', c.act > 1);
    ascii.enter($(c.id), fast);
  });
  depth.update();
}

prepare().then(() => { if (capture) window.__start = start; else start(); });
