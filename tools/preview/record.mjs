// Records a dev page into an mp4 preview, frame by frame on a fake clock, so the video plays at true speed
// however slow the renderer is. Usage:
//   node tools/preview/record.mjs <page path> <out.mp4> <seconds> [phone|desktop] [scroll json]
// Frames are clean: whatever the page shows, so dev pages carry no buttons (Zefan: only a stats/fps line).
// An out path ending in .webp saves the last frame as a still instead.
// The page must expose window.__start() when opened with ?capture. Scroll json: [[t0,y0,t1,y1], ...] in s / px.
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
const vp = mode === 'desktop' ? { width: 1280, height: 720 } : { width: 390, height: 844 };
const fps = 30, n = Math.round(+secs * fps), scroll = JSON.parse(scrollJson);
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
await page.evaluate(() => { window.__start(); });
log('started');
const ease = k => (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
for (let i = 0; i < n; i++) {
  const t = i / fps;
  for (const [t0, y0, t1, y1] of scroll) if (t >= t0 && t <= t1 + 1 / fps) {
    const y = y0 + (y1 - y0) * ease(Math.min(1, (t - t0) / (t1 - t0)));
    await page.evaluate(y => window.scrollTo(0, y), y);
  }
  await page.clock.runFor(1000 / fps);
  await page.screenshot({ path: join(dir, `f${String(i).padStart(4, '0')}.png`), timeout: 20000 });
  if (i % 30 === 0) log(`frame ${i}/${n}`);
}
await browser.close(); server.close();
if (/\.webp$/.test(out)) // a still: the last frame, 1600 px wide
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(dir, `f${String(n - 1).padStart(4, '0')}.png`),
    '-vf', 'scale=1600:-1', '-quality', '72', out]);
else execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', join(dir, 'f%04d.png'),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
await rm(dir, { recursive: true });
console.log(out, errors.length ? `errors: ${errors.join(' | ')}` : 'no page errors');
