// node render.mjs stills 1,5,9 | node render.mjs video   (run inside a style folder)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
const ROOT = process.cwd();
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
  r.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(e ? '' : d);
})).listen(0);
const browser = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
let errs = 0;
page.on('response', r => { if (r.status() >= 400 && !/vo.json|favicon/.test(r.url())) { errs++; console.log('ERROR 404:', r.url()); } });
page.on('pageerror', e => { errs++; console.log('ERROR:', e.message); });
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) { errs++; console.log('ERROR:', m.text()); } });
await page.goto(`http://localhost:${server.address().port}/index.html`);
try { await page.waitForFunction(() => window.renderAt && window.DURATION, null, { timeout: 60000 }); }
catch { console.log('ERROR: window.renderAt / window.DURATION never appeared'); process.exit(1); }
await page.waitForTimeout(500);
const [mode, a] = process.argv.slice(2);
const shot = async t => { await page.evaluate(t => window.renderAt(t), t); return page.screenshot({ type: 'jpeg', quality: 92 }); };
const dur = await page.evaluate(() => window.DURATION);
if (mode === 'check') { for (let t = 0.1; t < dur; t += 0.7) await page.evaluate(t => window.renderAt(t), t); }
else if (mode === 'stills') {
  fs.mkdirSync('stills', { recursive: true });
  for (const t of (a || Array.from({ length: 10 }, (_, i) => ((i + .5) * dur / 10).toFixed(2)).join(',')).split(',').map(Number)) fs.writeFileSync(`stills/t_${t.toFixed(2).padStart(5, '0')}.jpg`, await shot(t));
} else {
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', 'silent.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < dur * 30; f++) if (!ff.stdin.write(await shot(f / 30))) await new Promise(r => ff.stdin.once('drain', r));
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
console.log(errs ? `${errs} errors` : 'OK', 'duration', dur);
await browser.close(); server.close(); process.exit(errs ? 1 : 0);
