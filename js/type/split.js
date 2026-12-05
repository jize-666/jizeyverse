// Our own text splitter for the type animations (js/type/). Walks the text nodes of an element (so <b>, <span>,
// <a> inside stay where they are) and wraps every word in <tx-w> (inline-block, never breaks), and with chars
// every letter in <tx-c>. Words also get an inner <tx-i> when masked: the word clips its own box so the inner
// part can rise out of it, like a line coming out of the ground. Own tag names, so no page rule for span
// (`.pairs span{display:block}`, `.contact span`) ever catches the pieces.
// The pieces are hidden from screen readers; the element carries the whole text as its aria-label meanwhile.
// revert() puts the original markup back (only if the text was not swapped by EN/ID in between).
export function split(el, { chars = false, mask = false } = {}) {
  const orig = el.innerHTML, label = el.getAttribute('aria-label');
  const text = el.textContent.replace(/\s+/g, ' ').trim();
  const words = [], letters = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = []; for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.nodeValue.trim()) nodes.push(n);
  for (const node of nodes) {
    const frag = document.createDocumentFragment();
    for (const part of node.nodeValue.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { frag.append(' '); continue; }
      const w = document.createElement('tx-w'); w.setAttribute('aria-hidden', 'true');
      const host = mask ? w.appendChild(document.createElement('tx-i')) : w;
      if (chars) for (const ch of Array.from(part)) {
        const c = document.createElement('tx-c'); c.textContent = ch; c.dataset.ch = ch;
        host.append(c); letters.push(c);
      } else host.textContent = part;
      if (mask) w.className = 'tm';
      frag.append(w); words.push(w);
    }
    node.replaceWith(frag);
  }
  if (text) el.setAttribute('aria-label', text);
  // letters keep their width while their glyph is swapped (no jitter in proportional fonts); measured now,
  // before anything moves (a 3D transform would shrink what getBoundingClientRect sees)
  if (chars && letters.length) {
    const ws = letters.map(c => c.getBoundingClientRect().width);
    letters.forEach((c, i) => { c.style.width = `${ws[i]}px`; });
    // letter-spacing: a lone letter in its own box may not get the space after it (Chrome); give it back
    const ls = parseFloat(getComputedStyle(letters[0]).letterSpacing) || 0;
    if (ls) {
      const p = letters[0], w1 = ws[0];
      p.style.width = ''; p.style.letterSpacing = '0'; const w0 = p.getBoundingClientRect().width;
      p.style.letterSpacing = ''; p.style.width = `${w1}px`;
      const missing = ls - (w1 - w0);
      if (Math.abs(missing) > .5) letters.forEach(c => { c.style.marginRight = `${missing.toFixed(2)}px`; });
    }
  }
  const swapped = () => el.textContent.replace(/\s+/g, ' ').trim() !== text;
  return {
    el, words, chars: letters,
    inner: mask ? words.map(w => w.firstChild) : words,
    // words grouped by the line they sit on (for line-by-line staggers)
    lines() {
      const rows = [];
      let top = null;
      for (const w of words) {
        const t = Math.round(w.offsetTop);
        if (top === null || Math.abs(t - top) > 4) { rows.push([]); top = t; }
        rows[rows.length - 1].push(w);
      }
      return rows;
    },
    revert() {
      if (!el.isConnected) return;
      if (!swapped()) el.innerHTML = orig;
      if (label == null) el.removeAttribute('aria-label'); else el.setAttribute('aria-label', label);
    }
  };
}
