// Full-page review screenshots. Usage: node scripts/shots.mjs <url> [outDir] [--rtl]
// Three widths run side by side, each in its own browser.
import { mkdir } from 'node:fs/promises';
import { launch } from './browser.mjs';
const [url, out = '.shots'] = process.argv.slice(2);
const rtl = process.argv.includes('--rtl');
await mkdir(out, { recursive: true });
await Promise.all([[375, 812], [768, 1024], [1440, 900]].map(async ([w, h]) => {
  const b = await launch();
  const p = await b.newPage();
  const bad = [];
  p.on('pageerror', (e) => bad.push(`error ${e.message}`));
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && bad.push(`${m.type()} ${m.text()}`));
  p.on('response', (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  await p.setViewport({ width: w, height: h, isMobile: w < 1000, hasTouch: w < 1000 });
  await p.goto(url, { waitUntil: 'load' });
  if (rtl) await p.evaluate(() => (document.documentElement.dir = 'rtl'));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(3500);
  const tag = `${w}${rtl ? '-rtl' : ''}`;
  await p.screenshot({ path: `${out}/${tag}-00.jpg`, type: 'jpeg', quality: 80 });
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  let i = 1;
  for (let y = h * 0.8; y < total; y += h * 0.9) {
    await p.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y);
    await wait(1100);
    await p.screenshot({ path: `${out}/${tag}-${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 });
  }
  const info = await p.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    scenes: [...document.querySelectorAll('[data-scene]')].map((e) => e.dataset.scene),
    smallTargets: [...document.querySelectorAll('a,button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 44); }).map((e) => `${e.textContent.trim().slice(0, 30)} ${Math.round(e.getBoundingClientRect().height)}`),
  }));
  console.log(w, JSON.stringify({ shots: i, ...info, bad: [...new Set(bad)] }));
  await b.close();
}));
process.exit(0);
