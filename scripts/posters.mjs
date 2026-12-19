// Renders every poster and the share image from the live 3D scenes.
// Usage: npm run posters            (all)
//        npm run posters -- hero    (only names containing "hero")
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { createServer } from 'vite';
import { launch } from './browser.mjs';

const only = process.argv[2] ?? '';
const D = [1920, 1080];
const M = [900, 1500];
const shots = [
  ...[['d', D], ['m', M]].flatMap(([k, size]) => [
    [`hero-cloth-${k}`, 'scene=hero&stage=cloth', size, 40],
    [`hero-full-${k}`, 'scene=hero', size, 74],
    [`hero-top-${k}`, 'scene=hero&p=1', size, 70],
  ]),
  ...['lamb', 'chapli', 'afghan'].map((k) => [`grill-${k}`, `scene=grill&kebab=${k}`, [1280, 960], 74]),
  ['tea', 'scene=tea', [1080, 1200], 74],
  ...['palaw', 'lamb-platter', 'chapli', 'afghan-kabab', 'biryani'].map((k) => [`dish-${k}`, `scene=${k}`, [960, 720], 76]),
  ['og', 'scene=og', [1200, 630], 86],
].filter(([n]) => n.includes(only));

const server = await createServer({ server: { port: 5199 }, logLevel: 'error' });
await server.listen();
const base = `http://localhost:${server.config.server.port}${server.config.base}capture.html`;
await mkdir('src/assets/posters', { recursive: true });

async function shoot(browser, [name, query, [w, h], quality]) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(name, e.message));
  page.on('console', (m) => m.type() === 'error' && console.error(name, m.text()));
  await page.setViewport({ width: w, height: h });
  await page.goto(`${base}?${query}`);
  await page.bringToFront();
  await page.waitForFunction('window.__ready', { timeout: 20_000 });
  const png = await page.screenshot({ type: 'png' });
  const img = sharp(png);
  const out = name === 'og' ? await img.jpeg({ quality, mozjpeg: true }).toBuffer() : await img.webp({ quality, effort: 6, smartSubsample: true }).toBuffer();
  await writeFile(name === 'og' ? 'public/og.jpg' : `src/assets/posters/${name}.webp`, out);
  console.log(name, `${Math.round(out.length / 1024)} KB, ${await page.evaluate(() => window.__tris)} triangles`);
  await page.close();
}
// Three browsers, one tab each: background tabs do not get animation frames.
// A shot that stalls is retried once in a fresh browser.
const failed = [];
await Promise.all(
  [0, 1, 2].map(async () => {
    let browser = await launch();
    for (let s = shots.shift(); s; s = shots.shift()) {
      try {
        await shoot(browser, s);
      } catch (e) {
        console.error(s[0], 'stalled:', e.message);
        browser.process()?.kill();
        browser = await launch();
        if (s.retried) failed.push(s[0]);
        else shots.push(Object.assign(s, { retried: true }));
      }
    }
    await browser.close();
  }),
);
if (failed.length) console.error('FAILED', failed);
process.exit(failed.length ? 1 : 0);
