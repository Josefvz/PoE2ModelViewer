// Performance check in the real user setup: index.html opened from file:// with the folder <input>.
// Opens a visible Chrome window (GPU rendering), loads the game folder, then measures frame times and
// main-thread long tasks for a few typical scenes.   npm run perf
import puppeteer from 'puppeteer-core';
import { CHROME_PATH, FILE_URL, BUNDLES2, GPU_ARGS } from './config.mjs';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const SCENES = [
  ['static weapon (.fmt)', 'art/models/items/weapons/onehandweapons/onehandmaces/oraith1hmace.fmt'],
  ['animated monster (.ao)', 'metadata/monsters/zombies/upperprison/prisonzombie2.ao'],
  ['character + attachments (.ao)', 'metadata/characters/strint/strintfour.ao'],
  ['terrain tile (.tgt)', 'art/models/terrain/maps/waywardisle/unwalkablebonecliff_cvmm_04.tgt'],
];

const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: false, args: [...GPU_ARGS, '--window-size=1920,1080'], defaultViewport: null });
const page = await browser.newPage();
await page.setViewport({ width: 1900, height: 980 });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.evaluateOnNewDocument(() => {
  window.__perf = { long: [], frames: [] };
  new PerformanceObserver(l => { for (const e of l.getEntries()) window.__perf.long.push(e.duration); }).observe({ type: 'longtask', buffered: true });
  let last = 0;
  const loop = t => { if (last) window.__perf.frames.push(t - last); last = t; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
const reset = () => page.evaluate(() => { window.__perf.long = []; window.__perf.frames = []; });
async function report(name) {
  const r = await page.evaluate(() => {
    const f = window.__perf.frames.slice().sort((a, b) => a - b), L = window.__perf.long;
    const avg = f.reduce((a, b) => a + b, 0) / (f.length || 1);
    return { fps: 1000 / avg, p95: f[Math.floor(f.length * 0.95)] || 0, max: f[f.length - 1] || 0, longTasks: L.length, longMax: Math.max(0, ...L) };
  });
  console.log(name.padEnd(42), `fps≈${r.fps.toFixed(0).padStart(3)}  p95=${r.p95.toFixed(1)}ms  worst=${r.max.toFixed(0)}ms  | long tasks: ${r.longTasks} (worst ${r.longMax.toFixed(0)}ms)`);
}

await page.goto(FILE_URL);
await sleep(1000);
console.log('GPU:', await page.evaluate(() => { const gl = document.createElement('canvas').getContext('webgl2'); const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; }));
const t0 = Date.now();
await (await page.$('#dirInput')).uploadFile(BUNDLES2);
await page.waitForFunction(() => window.__viewer.IDX.entries.length > 0, { timeout: 300000 });
console.log(`Folder + index ready in ${((Date.now() - t0) / 1000).toFixed(1)} s (Chrome's own file listing included)`);

for (const [label, p] of SCENES) {
  await reset();
  const t = Date.now();
  await page.evaluate(p => window.__viewer.loadModel(p), p);
  await page.waitForFunction(p => window.__viewer.MODEL && window.__viewer.MODEL.path === p, { timeout: 60000 }, p);
  console.log(`load ${label}: ${Date.now() - t} ms`);
  await reset(); await sleep(3000);
  await report(`  running: ${label}`);
}
await reset();
await page.evaluate(() => { const q = document.querySelector('#q'); q.value = 'monsters/zombies'; q.dispatchEvent(new Event('input')); });
await sleep(800);
await page.focus('#list');
for (let i = 0; i < 25; i++) { await page.keyboard.press('ArrowDown'); await sleep(120); }
await sleep(2000);
await report('arrow-key browsing ×25');
await browser.close();
