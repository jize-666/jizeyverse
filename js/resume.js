// Resume (PRD §5): remembers the last chapter on this device and, on the next visit, offers
// "Continue from II.4 · Little Tiam?" at the bottom of the plain first page. Act I isn't worth resuming;
// finishing the journey (the Ascend button) forgets it.
import { CHAPTERS, index, label } from './registry.js';

const KEY = 'descent:chapter';

export function createResume({ depth, el, seed }) {
  const text = el.querySelector('.resume-text');
  const saved = index(seed || localStorage.getItem(KEY) || '');
  let dict, open = false, t = 0;

  function paint() { if (dict && saved >= 0) text.textContent = dict.ui.resume.replace('{chapter}', label(CHAPTERS[saved], dict)); }
  function close() { if (!open) return; open = false; el.classList.remove('show'); setTimeout(() => { if (!open) el.hidden = true; }, 400); }

  if (saved >= 3 && CHAPTERS[saved].id !== 'ascend') {
    open = true; el.hidden = false;
    setTimeout(() => open && el.classList.add('show'), 600);
  }
  el.querySelector('.resume-yes').addEventListener('click', () => { close(); depth.jump(CHAPTERS[saved].id); });
  el.querySelector('.resume-no').addEventListener('click', close);

  depth.onChapter(c => {
    const i = index(c.id);
    if (i >= 1) close(); // the visitor started on their own
    clearTimeout(t);
    if (i >= 3 && c.id !== 'ascend') t = setTimeout(() => localStorage.setItem(KEY, c.id), 800);
  });
  document.querySelector('.ascend')?.addEventListener('click', () => { clearTimeout(t); localStorage.removeItem(KEY); });

  return { setLang(d) { dict = d; paint(); } };
}
