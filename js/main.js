// The Descent: boots the page. Copy first (so nothing shows half-written), then the layers.
// ?capture: the preview recorder calls window.__start() once everything is loaded (tools/preview/record.mjs).
// ?nogl: forces the no-WebGL still fallback for the ASCII backgrounds.
import { load, apply } from './i18n.js';
import { surface } from './surface.js';
import { asciiChapters } from './ascii/chapters.js';
import waterTable from './ascii/scenes/water-table.js';

const q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
const capture = q.has('capture');
history.scrollRestoration = 'manual';
if (capture) document.documentElement.classList.add('capture');

async function prepare() {
  const lang = localStorage.getItem('descent:lang') === 'id' ? 'id' : 'en';
  apply(await load(lang));
  await $('hello').querySelector('.photo').decode().catch(() => {});
  document.documentElement.classList.add('ready');
}

function start() {
  surface();
  asciiChapters({
    sections: [...document.querySelectorAll('main > section')], scenes: [waterTable],
    canvas: $('bg'), still: $('still'), stats: $('stats'), forceStill: q.has('nogl')
  });
}

prepare().then(() => { if (capture) window.__start = start; else start(); });
