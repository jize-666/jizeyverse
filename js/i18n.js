// Copy lives in one file per language (PRD §4): content/en.json, content/id.json.
// The page holds keys only: data-i18n (text), data-i18n-html (text with the {x} flicker mark),
// data-i18n-attr ("attr:key;attr:key") and data-list (an array → <li> items).
const cache = new Map();
export const LANGS = ['en', 'id'];

export function load(lang) {
  if (!cache.has(lang)) cache.set(lang, fetch(new URL(`../content/${lang}.json`, import.meta.url)).then(r => r.json()));
  return cache.get(lang);
}

export const get = (d, path) => path.split('.').reduce((o, k) => o?.[k], d);

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// {o} → the letter that flickers once in I.2
const rich = s => esc(s).replace(/\{(.)\}/g, '<span class="flicker">$1</span>');

// One list item: a string, or [title, ...details] (title in <b>, details in <span>s).
function li(item) {
  const el = document.createElement('li');
  if (Array.isArray(item)) {
    const [head, ...rest] = item;
    el.append(Object.assign(document.createElement('b'), { textContent: head }));
    for (const r of rest) el.append(' ', Object.assign(document.createElement('span'), { textContent: r }));
  } else el.textContent = item;
  return el;
}

export function apply(d, root = document) {
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = get(d, el.dataset.i18n) ?? '';
  for (const el of root.querySelectorAll('[data-i18n-html]')) el.innerHTML = rich(get(d, el.dataset.i18nHtml) ?? '');
  for (const el of root.querySelectorAll('[data-i18n-attr]'))
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attr, key] = pair.split(':');
      el.setAttribute(attr, get(d, key) ?? '');
    }
  for (const el of root.querySelectorAll('[data-list]')) el.replaceChildren(...(get(d, el.dataset.list) || []).map(li));
  document.documentElement.lang = d.lang;
  document.title = d.meta.title;
  document.querySelector('meta[name=description]')?.setAttribute('content', d.meta.description);
}
