// Searches the built site for claims that are not in the brief. Run after `npm run build`.
import { readFile, readdir } from 'node:fs/promises';
const html = await readFile('dist/index.html', 'utf8');
const js = (await Promise.all((await readdir('dist/assets')).filter((f) => f.startsWith('index') && f.endsWith('.js')).map((f) => readFile(`dist/assets/${f}`, 'utf8')))).join('\n');
const visible = html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/ style="[^"]*"/g, '').replace(/<!-- -->/g, '').replace(/&#x27;/g, "'");
// File names and pixel sizes are not claims.
const claims = visible.replace(/(?:src|srcSet|href)="\/zoyas[^"]*"/gi, '').replace(/ (?:width|height)="\d+"/g, '');
const fails = [];
const ban = (label, re, where = visible) => {
  const hit = where.match(re);
  if (hit) fails.push(`${label}: ${hit[0]}`);
};
const noDish = claims.replace(/Afghan Kabab/gi, '');
ban('cuisine label', /afghan|pakistani|\bindian\b/i, noDish);
ban('double-escaped apostrophe', /&amp;#39;|&#39;|&amp;#x27;/, html);
ban('buffet price', /\$25/);
ban('iftar / Ramadan', /iftar|ramadan/i);
ban('zabiha / certification', /zabiha|certified/i);
ban('order / Uber', /uber|order online/i);
ban('alcohol', /\b(wine|beer|cocktail|alcohol)\b/i);
ban('heritage claim', /\b(since \d{4}|est\.|established|founded|award|family[- ]owned|generations?|authentic)\b/i);
ban('root-absolute asset', /(?:src|href)="\/(?!zoyas-spice-of-life-fremont\/)/, html);
ban('API key', /AIza[0-9A-Za-z_-]{20,}|ghp_|gho_/, html + js);
const years = new Set(claims.match(/\b(19|20)\d{2}\b/g));
years.delete('2026');
if (years.size) fails.push(`years: ${[...years]}`);
const money = new Set(visible.match(/\$\d[\d–.-]*/g));
money.delete('$20–30');
if (money.size) fails.push(`prices: ${[...money]}`);
for (const must of ["Zoya's Spice of Life", '3988 Washington Blvd', '94538', 'noindex', 'Concept site']) if (!visible.includes(must)) fails.push(`missing: ${must}`);
const other = visible.match(/[A-Z][a-z]+(?: [A-Z][a-z]+)*, CA\b/g)?.filter((c) => c !== 'Fremont, CA');
if (other?.length) fails.push(`other city: ${other}`);
console.log(fails.length ? `FAIL\n${fails.join('\n')}` : 'facts check: OK');
process.exit(fails.length ? 1 : 0);
