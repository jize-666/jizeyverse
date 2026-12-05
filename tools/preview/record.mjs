// Records a dev page into an mp4 preview, frame by frame on a fake clock, so the video plays at true speed
// however slow the renderer is. Usage:
//   node tools/preview/record.mjs <page path> <out.mp4> <seconds> [phone|tall|desktop] [actions json]
// phone (default) = 9:16, 360×640 CSS px at 2× → 720×1280; tall = 390×844; desktop = 1280×720.
// Zefan's rule for task previews (5 Dec): 9:16, 15–30 s, compressed (CRF 28, ≤ 2.5 Mbit/s, AAC 96k).
// Frames are clean: whatever the page shows, so dev pages carry no buttons (Zefan: only a stats/fps line).
// An out path ending in .webp saves the last frame as a still instead.
// The page must expose window.__start() when opened with ?capture. Actions json, times in s:
//   [t0, y0, t1, y1]                  scroll from y0 to y1 (px, or "<section id>" / "<id>+<px>" / "<id>-<px>")
//   {"t0", "t1", "mouse": [[x,y],…]}  move the mouse along a path
//   {"t", "click": "<selector>"} · {"t", "hover": "<selector>"} · {"t", "eval": "<js>"}
//   {"t0", "t1", "drag": "<selector>", "to": "<selector>"}  press on the first match inside the screen, carry it
//                                     to the target's centre, let go; {key} in "to" = the picked one's data-key
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)('playwright'); // the global install, found via NODE_PATH

const [page_, out, secs = '8', mode = 'phone', scrollJson = '[]'] = process.argv.slice(2);
const root = resolve(new URL('../..', import.meta.url).pathname);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.png': 'image/png', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
  try {
    const p = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(root)) throw new Error('outside');
    res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }).end(await readFile(p));
  } catch { res.writeHead(404).end(); }
}).listen(0);
const port = server.address().port;

const log = m => process.env.REC_DEBUG && console.log(new Date().toISOString().slice(11, 19), m);
const vp = mode === 'desktop' ? { width: 1280, height: 720 } : mode === 'tall' ? { width: 390, height: 844 } : { width: 360, height: 640 };
if (!/\.webp$/.test(out) && (+secs < 15 || +secs > 30)) console.warn(`warning: ${secs} s; task previews are 15–30 s`);
const fps = 30, n = Math.round(+secs * fps), actions = JSON.parse(scrollJson);
const dir = await mkdtemp(join(tmpdir(), 'rec-'));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.clock.install();
await page.goto(`http://localhost:${port}/${page_}${page_.includes('?') ? '&' : '?'}capture`);
// Poll from Node: page-side waits use rAF, which the fake clock owns.
for (let i = 0; !(await page.evaluate(() => typeof window.__start === 'function' && document.fonts.status === 'loaded')); i++) {
  if (i > 100) throw new Error('page never exposed window.__start');
  await new Promise(r => setTimeout(r, 100));
}
await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50));
// Scroll targets may name a section: "seed", "seed+200", "seed-100".
const yOf = v => typeof v === 'number' ? v : page.evaluate(v => {
  const [, id, sign, px] = v.match(/^(.+?)(?:([+-])(\d+))?$/);
  return document.getElementById(id).offsetTop + (sign === '-' ? -1 : 1) * (+px || 0);
}, v);
const scroll = [];
for (const a of actions) if (Array.isArray(a)) scroll.push([a[0], await yOf(a[1]), a[2], await yOf(a[3])]);
await page.evaluate(() => { window.__t0 = performance.now(); window.__start(); });
log('started');
const ease = k => (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
const cursor = (x, y) => page.evaluate(([x, y]) => { // headless screenshots have no cursor: draw a plain arrow where it is
  let c = document.getElementById('__cursor');
  if (!c) {
    c = Object.assign(document.createElement('div'), { id: '__cursor' });
    c.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:14px;height:20px';
    c.innerHTML = '<svg width="14" height="20" viewBox="0 0 14 20"><path d="M1 1v15l4-3.6 2.6 6 2.4-1-2.6-5.9H13z" fill="#000" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';
    document.body.append(c);
  }
  c.style.transform = `translate(${x - 1}px,${y - 1}px)`;
}, [x, y]);
const done = new Set();
for (let i = 0; i < n; i++) {
  const t = i / fps;
  for (const [t0, y0, t1, y1] of scroll) if (t >= t0 && t <= t1 + 1 / fps) {
    const y = y0 + (y1 - y0) * ease(Math.min(1, (t - t0) / (t1 - t0)));
    await page.evaluate(y => window.scrollTo(0, y), y);
  }
  for (const a of actions) {
    if (Array.isArray(a)) continue;
    if (a.mouse && t >= a.t0 && t <= a.t1 + 1 / fps) { // constant speed along the path
      const pts = a.mouse, segs = pts.slice(1).map((p, j) => Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1]));
      let d = Math.min(1, (t - a.t0) / (a.t1 - a.t0)) * segs.reduce((x, y) => x + y, 0), j = 0;
      while (j < segs.length - 1 && d > segs[j]) d -= segs[j++];
      const k = segs[j] ? Math.min(1, d / segs[j]) : 0, [x0, y0] = pts[j], [x1, y1] = pts[j + 1] || pts[j];
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      await page.mouse.move(x, y);
      await cursor(x, y);
    } else if (a.drag && t >= a.t0 && t <= a.t1 + 1 / fps) {
      if (!a.from) { // pick now: the first match whose centre is on screen, and its target
        const r = await page.evaluate(([sel, to]) => {
          const el = [...document.querySelectorAll(sel)].find(e => { const b = e.getBoundingClientRect(), x = b.x + b.width / 2;
            return x > 30 && x < innerWidth - 50 && b.y > 0 && b.y + b.height < innerHeight; });
          if (!el) return null;
          const b = el.getBoundingClientRect(), tgt = document.querySelector(to.replace(/\{(\w+)\}/g, (_, k) => el.dataset[k]));
          const c = tgt.getBoundingClientRect();
          return [b.x + b.width / 2, b.y + b.height / 2, c.x + c.width / 2, c.y + c.height * .45];
        }, [a.drag, a.to]);
        if (!r) { if (t >= a.t1) console.warn(`drag: nothing matched ${a.drag}`); continue; }
        a.from = r.slice(0, 2); a.dest = r.slice(2); a.ts = t;
        await page.mouse.move(...a.from); await cursor(...a.from); await page.mouse.down(); continue;
      }
      const k = ease(Math.min(1, (t - a.ts) / Math.max(1 / fps, a.t1 - a.ts)));
      const x = a.from[0] + (a.dest[0] - a.from[0]) * k, y = a.from[1] + (a.dest[1] - a.from[1]) * k - Math.sin(k * Math.PI) * 30;
      await page.mouse.move(x, y, { steps: 2 }); await cursor(x, y);
      if (k >= 1 && !a.up) { a.up = true; await page.mouse.up(); }
    } else if (a.t != null && t >= a.t && !done.has(a)) {
      done.add(a);
      if (a.click) await page.click(a.click, { timeout: 5000, force: true }); // force: actionability checks wait on rAF, which the fake clock owns
      if (a.hover) await page.hover(a.hover, { timeout: 5000, force: true });
      if (a.eval) await page.evaluate(a.eval);
    }
  }
  await page.clock.runFor(1000 / fps);
  await page.screenshot({ path: join(dir, `f${String(i).padStart(4, '0')}.png`), timeout: 20000 });
  if (i % 30 === 0) log(`frame ${i}/${n}`);
}
// Sounds the page logged (capture mode logs instead of playing) become the video's audio track.
const sounds = await page.evaluate(() => (window.__soundLog || []).map(e => ({ key: e.key, ms: Math.max(0, Math.round(e.t - window.__t0)) })));
await browser.close(); server.close();
if (/\.webp$/.test(out)) // a still: the last frame, 1600 px wide
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(dir, `f${String(n - 1).padStart(4, '0')}.png`),
    '-vf', 'scale=1600:-1', '-quality', '72', out]);
else {
  const video = sounds.length ? join(dir, 'v.mp4') : out;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', join(dir, 'f%04d.png'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-maxrate', '2500k', '-bufsize', '5000k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video]);
  if (sounds.length) { // each sound at its moment and its audio.json gain, mixed without normalising
    const cfg = JSON.parse(await readFile(join(root, 'assets/audio/audio.json'), 'utf8'));
    const ent = k => cfg.sfx[k] || cfg.voice[k], inputs = [], parts = [];
    sounds.forEach(({ key, ms }, i) => {
      inputs.push('-i', join(root, 'assets/audio', ent(key).file));
      parts.push(`[${i + 1}:a]volume=${ent(key).gain ?? 1},adelay=${ms}:all=1[a${i}]`);
    });
    const mix = `${parts.join(';')};${sounds.map((_, i) => `[a${i}]`).join('')}amix=inputs=${sounds.length}:normalize=0:duration=longest,atrim=end=${secs}[aout]`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, ...inputs, '-filter_complex', mix,
      '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', out]);
    console.log('sounds:', sounds.map(s => `${s.key}@${(s.ms / 1000).toFixed(2)}s`).join(' '));
  }
}
await rm(dir, { recursive: true });
console.log(out, errors.length ? `errors: ${errors.join(' | ')}` : 'no page errors');
