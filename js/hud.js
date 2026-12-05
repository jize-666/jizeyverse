// The HUD (PRD §5 "always on screen"), which appears from Act II on:
//   chapter marker (in the bar, where "Zefan" was) · depth gauge · journey minimap (tap to open, tap a chapter to go).
// The skip-to-contact link and other [data-jump] links jump through the depth engine.
import { CHAPTERS, label, formatDepth } from './registry.js';

export function createHud({ depth, marker, gauge, gaugeValue, map }) {
  let dict = null, shownIndex = -1, lastText = '';
  const list = map.querySelector('ol'), toggle = map.querySelector('button');

  // --- minimap: one row per chapter, a gap between acts ---
  list.replaceChildren(...CHAPTERS.map((c, i) => {
    const li = document.createElement('li');
    if (i && c.act !== CHAPTERS[i - 1].act) li.className = 'act-start';
    const a = Object.assign(document.createElement('a'), { href: `#${c.id}` });
    a.append(Object.assign(document.createElement('span'), { className: 'lbl' }));
    li.append(a);
    return li;
  }));
  const rows = [...list.children];
  const setOpen = open => {
    map.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    rows.forEach(li => li.firstChild.tabIndex = open ? 0 : -1);
  };
  setOpen(false);
  toggle.addEventListener('click', () => setOpen(!map.classList.contains('open')));
  list.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault(); setOpen(false); depth.jump(a.hash.slice(1));
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  addEventListener('pointerdown', e => { if (!map.contains(e.target)) setOpen(false); });

  // --- every [data-jump] link (skip to contact, brand, ascend) ---
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-jump]');
    if (!a) return;
    e.preventDefault(); depth.jump(a.hash.slice(1));
  });

  function paintGauge(st) {
    const t = formatDepth(st.metres, dict?.lang);
    if (t !== lastText) gaugeValue.textContent = lastText = t;
  }
  depth.onFrame(paintGauge);

  return {
    // Language changed: relabel the map and the marker.
    setLang(d) {
      dict = d;
      rows.forEach((li, i) => { li.querySelector('.lbl').textContent = label(CHAPTERS[i], d); });
      if (shownIndex >= 0) marker.textContent = label(CHAPTERS[shownIndex], d);
      lastText = ''; paintGauge(depth.state);
    },
    // The marker and the map's "you are here" change once the old chapter's UI has gone (chapters.js onSwap).
    show(i) {
      shownIndex = i;
      if (dict) marker.textContent = label(CHAPTERS[i], dict);
      rows.forEach((li, j) => {
        li.classList.toggle('here', j === i);
        li.classList.toggle('past', j < i);
        if (j === i) li.firstChild.setAttribute('aria-current', 'location'); else li.firstChild.removeAttribute('aria-current');
      });
    }
  };
}
