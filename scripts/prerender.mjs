// Writes the rendered page into dist/index.html so text shows before any script runs.
import { readFile, rm, writeFile } from 'node:fs/promises';
const { render } = await import(new URL('../.ssr/entry-server.js', import.meta.url));
const file = new URL('../dist/index.html', import.meta.url);
const html = await readFile(file, 'utf8');
if (!html.includes('<!--app-->')) throw new Error('prerender: placeholder not found');
await writeFile(file, html.replace('<!--app-->', () => render()));
await rm(new URL('../.ssr', import.meta.url), { recursive: true, force: true });
console.log('prerendered dist/index.html');
