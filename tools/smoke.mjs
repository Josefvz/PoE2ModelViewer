// Smoke test: loads models in headless Chrome and reports failures, warnings and page errors.
// Needs `npm run serve` running in another terminal.
//   npm run smoke                       → 40 random models of each listed type (.ao .sm .fmt .tgt)
//   npm run smoke -- 100                → 100 per type
//   npm run smoke -- <path> [<path>…]   → specific files, with screenshots in tools/out/
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { CHROME_PATH, SERVED_URL, OUT, GPU_ARGS } from './config.mjs';

const args = process.argv.slice(2);
const explicit = args.filter(a => a.includes('/'));
const perType = +(args.find(a => /^\d+$/.test(a)) || 40);
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true, args: GPU_ARGS, defaultViewport: { width: 1600, height: 900 } });
const page = await browser.newPage();
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(e.message));
page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) pageErrors.push(m.text()); });

await page.goto(SERVED_URL);
await page.waitForFunction(() => window.__viewer && window.__viewer.IDX.entries.length > 0, { timeout: 180000 });
console.log(await page.$eval('#status', e => e.textContent));

const list = explicit.length ? explicit : await page.evaluate(n => {
  const E = window.__viewer.IDX.entries, out = [];
  let seed = Date.now() % 2147483647;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const t of ['ao', 'sm', 'fmt', 'tgt']) { const l = E.filter(e => e.t === t); for (let i = 0; i < n; i++) out.push(l[Math.floor(rnd() * l.length)].p); }
  return out;
}, perType);

const stats = { ok: 0, empty: 0, failed: 0, withNotes: 0 }, failures = [];
for (const p of list) {
  const errorsBefore = pageErrors.length;
  await page.evaluate(p => window.__viewer.loadModel(p), p);
  const r = await page.waitForFunction(p => {
    const M = window.__viewer.MODEL;
    if (M && M.path === p) return { ok: true, parts: M.ctx.parts.length, notes: M.ctx.warnings };
    const err = document.querySelector('#info .warn[style]');
    if (err && document.querySelector('#info .path')?.textContent === p) return { ok: false, err: err.textContent };
    return null;
  }, { timeout: 60000, polling: 50 }, p).then(h => h.jsonValue()).catch(() => ({ ok: false, err: 'timeout' }));
  if (!r.ok) { stats.failed++; failures.push([p, r.err]); }
  else {
    r.parts ? stats.ok++ : stats.empty++;
    if (r.notes.length) { stats.withNotes++; if (explicit.length) r.notes.forEach(n => console.log('   note:', n)); }
  }
  if (pageErrors.length > errorsBefore) failures.push([p, 'page error: ' + pageErrors.slice(errorsBefore).join(' | ')]);
  if (explicit.length) {
    await new Promise(r => setTimeout(r, 1200));
    const file = path.join(OUT, p.split('/').pop() + '.png');
    await page.screenshot({ path: file });
    console.log(`${r.ok ? 'OK  ' : 'FAIL'} ${p} → ${file}`);
  }
}
console.log(stats);
if (failures.length) { console.log('Failures:'); for (const f of failures) console.log(' ', ...f); }
await browser.close();
process.exit(failures.length ? 1 : 0);
