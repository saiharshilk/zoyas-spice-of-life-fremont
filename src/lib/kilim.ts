/**
 * One original kilim design on a cell grid, used for the SVG bands and the 3D cloth.
 * Kilims are slit-woven, so every diagonal is a staircase. Working in cells keeps that true.
 */
export const KILIM = {
  cream: '#f3e7cf',
  indigo: '#17213a',
  madder: '#c0392b',
  pomegranate: '#8e1a2c',
  lapis: '#26508f',
  brass: '#c9a050',
  cardamom: '#7a9a5a',
} as const;
export type Yarn = keyof typeof KILIM;

/** Border band: stepped diamonds with hooks between them. 32 x 15 cells, repeats along x. */
export const BAND_W = 32;
export const BAND_H = 15;
export function band(cx: number, cy: number): Yarn {
  const x = ((cx % BAND_W) + BAND_W) % BAND_W;
  const y = Math.abs(cy - 7);
  if (y === 7) return 'indigo';
  if (y === 6) return x % 4 < 2 ? 'brass' : 'indigo';
  const d = Math.abs(x - 8) + y; // main diamond
  if (d <= 1) return 'brass';
  if (d <= 3) return 'indigo';
  if (d === 4) return 'cream';
  if (d <= 6) return 'lapis';
  if (d === 7) return 'cream';
  const hx = Math.abs(x - 24); // hooked motif
  if (hx + y <= 1) return 'cream';
  if (hx + y <= 3) return 'cardamom';
  if (hx === 5 && y <= 3) return 'cream';
  if (y === 3 && hx >= 3 && hx <= 5) return 'cream';
  if (hx === 3 && y === 2) return 'cream';
  return 'madder';
}

/** Field of the cloth: large nested medallions with stepped edges. 48 x 48 cells. */
export const FIELD = 48;
export function field(cx: number, cy: number): Yarn {
  const x = Math.abs((((cx % FIELD) + FIELD) % FIELD) - 24);
  const y = Math.abs((((cy % FIELD) + FIELD) % FIELD) - 24);
  const step = (n: number) => Math.floor(n / 2) * 2;
  const d = step(x) + step(y);
  if (d <= 2) return 'brass';
  if (d <= 6) return 'indigo';
  if (d <= 8) return 'cream';
  if (d <= 14) return 'madder';
  if (d <= 16) return 'cream';
  if (d <= 20) return 'lapis';
  if (d <= 22) return 'brass';
  const e = step(24 - x) + step(24 - y); // quarter medallions in the corners
  if (e <= 4) return 'brass';
  if (e <= 8) return 'cream';
  if (e <= 14) return 'cardamom';
  if (e <= 16) return 'indigo';
  if (x % 8 < 2 && y % 8 < 2) return 'cream';
  return 'pomegranate';
}

type Run = { x: number; y: number; w: number; yarn: Yarn };
/** Horizontal runs of one colour, so the SVG stays small. */
export function bandRuns(): Run[] {
  const runs: Run[] = [];
  for (let y = 0; y < BAND_H; y++) {
    for (let x = 0; x < BAND_W; x++) {
      const yarn = band(x, y);
      const last = runs[runs.length - 1];
      if (last && last.y === y && last.yarn === yarn) last.w++;
      else runs.push({ x, y, w: 1, yarn });
    }
  }
  return runs;
}

/** One path per yarn colour. */
export function bandPaths(): { color: string; d: string }[] {
  const by = new Map<Yarn, string>();
  for (const r of bandRuns()) by.set(r.yarn, `${by.get(r.yarn) ?? ''}M${r.x} ${r.y}h${r.w}v1h-${r.w}z`);
  return [...by].map(([yarn, d]) => ({ color: KILIM[yarn], d }));
}

/** The same band as a CSS background image. */
export function bandDataUri(): string {
  const body = bandPaths().map((p) => `<path fill='${p.color}' d='${p.d}'/>`).join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='30' viewBox='0 0 ${BAND_W} ${BAND_H}' shape-rendering='crispEdges'>${body}</svg>`;
  return `url("data:image/svg+xml,${svg.replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}")`;
}
