import * as THREE from 'three';
import { BAND_H, KILIM, band, field, type Yarn } from '../lib/kilim';

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const once = <T,>(make: () => T) => {
  let v: T | undefined;
  return () => (v ??= make());
};

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

/* ── Textile and tile atlas, drawn once. Top 640px: the cloth. Below: star tiles. ── */
const AW = 2048;
const AH = 1024;
const CLOTH_H = 640;
const TILE_Y = 656;
export const ATLAS = {
  cloth: { x: 0, y: 0, w: AW, h: CLOTH_H },
  tiles: { x: 0, y: TILE_Y, w: 1104, h: 368 },
};

export const atlas = once(() => {
  const [c, g] = canvas(AW, AH);
  const rgb = Object.fromEntries(
    Object.entries(KILIM).map(([k, v]) => [k, [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16))]),
  ) as Record<Yarn, number[]>;
  const img = g.createImageData(AW, CLOTH_H);
  const r = rng(7);
  const CELL = 5;
  const cols = Math.ceil(AW / CELL);
  const rows = CLOTH_H / CELL;
  const dye = Float32Array.from({ length: cols * rows }, () => 0.9 + r() * 0.16);
  for (let y = 0; y < CLOTH_H; y++) {
    const cy = Math.floor(y / CELL);
    const fromEdge = Math.min(cy, rows - 1 - cy);
    const abrash = 0.94 + 0.06 * Math.sin(y * 0.031);
    for (let x = 0; x < AW; x++) {
      const cx = Math.floor(x / CELL);
      let yarn: Yarn;
      if (fromEdge < 2) yarn = 'indigo';
      else if (fromEdge < 2 + BAND_H) yarn = band(cx, fromEdge - 2);
      else if (fromEdge < 20) yarn = 'brass';
      else yarn = field(cx, cy - 16);
      const thread = 0.86 + 0.14 * Math.abs(Math.sin((y * Math.PI) / 2.5)) - ((x + (y >> 1)) % 4 === 0 ? 0.09 : 0);
      const k = dye[cy * cols + cx] * thread * abrash;
      const p = rgb[yarn];
      const i = (y * AW + x) * 4;
      img.data[i] = p[0] * k;
      img.data[i + 1] = p[1] * k;
      img.data[i + 2] = p[2] * k;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);

  // Star tiles
  const { x: tx, y: ty, w: tw, h: th } = ATLAS.tiles;
  g.save();
  g.beginPath();
  g.rect(tx, ty, tw, th);
  g.clip();
  g.fillStyle = '#1c2b52';
  g.fillRect(tx, ty, tw, th);
  const S = 92;
  const star = (cx: number, cy: number, rad: number, n: number, fill: string) => {
    g.fillStyle = fill;
    for (let i = 0; i < n; i++) {
      g.save();
      g.translate(cx, cy);
      g.rotate((Math.PI / 2 / n) * i);
      const s = rad * Math.SQRT1_2;
      g.fillRect(-s, -s, s * 2, s * 2);
      g.restore();
    }
  };
  for (let j = 0; j <= 4; j++) {
    for (let i = 0; i <= 12; i++) {
      const cx = tx + i * S;
      const cy = ty + j * S;
      star(cx, cy, 45, 2, '#b98a3e');
      star(cx, cy, 41, 2, (i + j) % 2 ? '#26508f' : '#31649c');
      star(cx, cy, 19, 3, '#e9dcc0');
      star(cx + S / 2, cy + S / 2, 17, 2, '#8e3a26');
    }
  }
  g.restore();

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
});

/** Point a geometry's 0–1 UVs at one region of the atlas. */
export function useRegion(geo: THREE.BufferGeometry, reg: { x: number; y: number; w: number; h: number }) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (reg.x + 1 + uv.getX(i) * (reg.w - 2)) / AW, 1 - (reg.y + 1 + (1 - uv.getY(i)) * (reg.h - 2)) / AH);
  }
  return geo;
}

/** Hammer marks: a tileable cell-noise height field turned into normals. */
export const hammered = once(() => {
  const N = 256;
  const G = 9;
  const r = rng(21);
  const pts = Array.from({ length: G * G }, () => [r(), r()]);
  const H = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const fx = (x / N) * G;
      const fy = (y / N) * G;
      let best = 9;
      for (let j = -1; j <= 1; j++) {
        for (let i = -1; i <= 1; i++) {
          const gx = Math.floor(fx) + i;
          const gy = Math.floor(fy) + j;
          const p = pts[((gy + G) % G) * G + ((gx + G) % G)];
          best = Math.min(best, (gx + p[0] - fx) ** 2 + (gy + p[1] - fy) ** 2);
        }
      }
      H[y * N + x] = best;
    }
  }
  const [c, g] = canvas(N, N);
  const img = g.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const at = (a: number, b: number) => H[((b + N) % N) * N + ((a + N) % N)];
      const dx = (at(x - 1, y) - at(x + 1, y)) * 3.4;
      const dy = (at(x, y + 1) - at(x, y - 1)) * 3.4;
      const l = Math.hypot(dx, dy, 1);
      const i = (y * N + x) * 4;
      img.data[i] = (dx / l) * 127 + 128;
      img.data[i + 1] = (dy / l) * 127 + 128;
      img.data[i + 2] = (1 / l) * 127 + 128;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
});

export const wood = once(() => {
  const [c, g] = canvas(1024, 512);
  const r = rng(3);
  g.fillStyle = '#38271c';
  g.fillRect(0, 0, 1024, 512);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = `rgba(${r() > 0.5 ? '84,56,36' : '30,14,8'},${0.12 + r() * 0.18})`;
    g.fillRect(0, p * 128, 1024, 128);
    for (let i = 0; i < 70; i++) {
      const y = p * 128 + r() * 128;
      const bend = (r() - 0.5) * 22;
      g.strokeStyle = `rgba(${r() > 0.45 ? '24,11,6' : '112,78,50'},${0.08 + r() * 0.2})`;
      g.lineWidth = 0.5 + r() * 1.6;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(340, y + bend, 680, y - bend, 1024, y);
      g.stroke();
    }
    g.fillStyle = 'rgba(8,4,2,.85)';
    g.fillRect(0, p * 128, 1024, 2.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
});

export const bread = once(() => {
  const N = 384;
  const [c, g] = canvas(N, N);
  const r = rng(14);
  const base = g.createRadialGradient(N / 2, N / 2, 20, N / 2, N / 2, N / 2);
  base.addColorStop(0, '#e7c088');
  base.addColorStop(0.8, '#dba968');
  base.addColorStop(1, '#b87a3c');
  g.fillStyle = base;
  g.fillRect(0, 0, N, N);
  for (let i = 0; i < 110; i++) {
    const a = r() * 6.283;
    const d = Math.sqrt(r()) * N * 0.46;
    const s = 4 + r() * r() * 26;
    const x = N / 2 + Math.cos(a) * d;
    const y = N / 2 + Math.sin(a) * d;
    const q = g.createRadialGradient(x, y, 0, x, y, s);
    q.addColorStop(0, `rgba(84,40,14,${0.3 + r() * 0.5})`);
    q.addColorStop(0.55, 'rgba(140,76,30,.3)');
    q.addColorStop(1, 'rgba(160,96,44,0)');
    g.fillStyle = q;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
});
