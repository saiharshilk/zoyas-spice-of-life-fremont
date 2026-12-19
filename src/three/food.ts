import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bread, rng } from './textures';
import { brass, iron, mesh } from './ware';

type V3 = [number, number, number];
const C = (h: string) => new THREE.Color(h);

/** Cheap smooth noise, about -1 to 1. */
const noise = (x: number, y: number, z: number, s: number) =>
  (Math.sin(x * 1.7 + s + Math.sin(y * 2.1 + s * 1.3)) +
    Math.sin(y * 2.3 + s * 2.1 + Math.sin(z * 1.9 + s * 0.7)) +
    Math.sin(z * 2 + s * 3.7 + Math.sin(x * 2.6 - s))) / 3;

type Lump = { size: V3; boxy?: number; amp?: number; freq?: number; seed?: number; detail?: number; base: string; dark: string; char?: number };
/** An organic lump with browning baked into vertex colours: meat, patties, coals. */
export function lump({ size, boxy = 0, amp = 0.08, freq = 2, seed = 1, detail = 3, base, dark, char = 0.5 }: Lump) {
  let geo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  geo.deleteAttribute('uv');
  geo.deleteAttribute('normal');
  geo = mergeVertices(geo, 1e-4);
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  const a = C(base);
  const b = C(dark);
  const c = new THREE.Color();
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const m = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z));
    v.multiplyScalar(1 + boxy * (1 / m - 1));
    const n = noise(v.x * freq, v.y * freq, v.z * freq, seed) + 0.5 * noise(v.x * freq * 2.7, v.y * freq * 2.7, v.z * freq * 2.7, seed + 4);
    v.multiplyScalar(1 + n * amp + noise(v.x * 9, v.y * 9, v.z * 9, seed + 2) * amp * 0.28);
    p.setXYZ(i, v.x * size[0], v.y * size[1], v.z * size[2]);
    const k = THREE.MathUtils.clamp(char + noise(v.x * freq * 1.6, v.y * freq * 1.3, v.z * freq * 1.6, seed + 9) * 0.75, 0, 1);
    c.copy(a).lerp(b, k).toArray(col, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}
const glazed = (roughness = 0.52) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness });

type Place = (i: number, o: THREE.Object3D, c: THREE.Color) => void;
export function scatter(geo: THREE.BufferGeometry, mat: THREE.Material, n: number, place: Place, tint = true, cast = false) {
  const m = new THREE.InstancedMesh(geo, mat, n);
  const o = new THREE.Object3D();
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    o.position.set(0, 0, 0);
    o.rotation.set(0, 0, 0);
    o.scale.set(1, 1, 1);
    c.set('#fff');
    place(i, o, c);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    if (tint) m.setColorAt(i, c);
  }
  m.castShadow = cast;
  m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
}

/* ── Rice ── */
const UP = new THREE.Vector3(0, 1, 0);
function moundShape(R: number, H: number, seed: number) {
  const h = (x: number, z: number) => {
    const q = Math.max(0, 1 - (x * x + z * z) / (R * R));
    return H * Math.pow(q, 0.72) * (1 + 0.1 * noise(x * 2.4, 0, z * 2.4, seed));
  };
  const normal = (x: number, z: number, out: THREE.Vector3) =>
    out.set(h(x - 0.03, z) - h(x + 0.03, z), 0.06, h(x, z - 0.03) - h(x, z + 0.03)).normalize();
  return { h, normal };
}

type Pile = { R: number; H: number; n: number; seed: number; base: string; tint: (x: number, z: number, r: number, c: THREE.Color) => void };
function ricePile({ R, H, n, seed, base, tint }: Pile) {
  const g = new THREE.Group();
  const s = moundShape(R, H, seed);
  const r = rng(seed);
  const under = new THREE.CircleGeometry(R, 40);
  const ring = new THREE.RingGeometry(0.001, R, 40, 10);
  under.dispose();
  ring.rotateX(-Math.PI / 2);
  const p = ring.attributes.position;
  const col = new Float32Array(p.count * 3);
  const cc = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    p.setY(i, s.h(p.getX(i), p.getZ(i)) - 0.012);
    tint(p.getX(i), p.getZ(i), 0.3, cc);
    cc.multiplyScalar(0.5 + 0.22 * noise(p.getX(i) * 9, 0, p.getZ(i) * 9, 2)).toArray(col, i * 3);
  }
  ring.setAttribute('color', new THREE.BufferAttribute(col, 3));
  ring.computeVertexNormals();
  g.add(mesh(ring, new THREE.MeshStandardMaterial({ vertexColors: true, color: base, roughness: 0.8 }), true));

  // An octahedron with rounded normals: 8 triangles that still shade like a grain.
  const grain = new THREE.OctahedronGeometry(1, 0);
  grain.setAttribute('normal', grain.attributes.position.clone());
  grain.scale(0.022, 0.02, 0.09);
  const nrm = new THREE.Vector3();
  const q = new THREE.Quaternion();
  g.add(scatter(grain, new THREE.MeshStandardMaterial({ roughness: 0.36 }), n, (_, o, c) => {
    const d = Math.pow(r(), 0.4) * R * 0.99; // denser toward the steep edge
    const a = r() * Math.PI * 2;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    s.normal(x, z, nrm);
    o.position.set(x, s.h(x, z) + r() * 0.018, z);
    q.setFromAxisAngle(UP, r() * Math.PI * 2);
    o.quaternion.setFromUnitVectors(UP, nrm).multiply(q);
    o.rotateX((r() - 0.5) * 0.7);
    o.scale.setScalar(0.8 + r() * 0.45);
    tint(x, z, r(), c);
  }));
  return { group: g, ...s };
}

const meatGeo = (seed: number) => lump({ size: [0.3, 0.2, 0.24], boxy: 0.35, amp: 0.13, seed, base: '#9c5a30', dark: '#3d1a0c', char: 0.46, detail: 4 });

export function palaw(R = 1.36, H = 0.78, n = 1450) {
  const g = new THREE.Group();
  const gold = C('#c98a3f');
  const pale = C('#f0d9a6');
  const r = rng(40);
  const pile = ricePile({
    R, H, n, seed: 11, base: '#ffffff',
    tint: (x, z, k, c) => {
      c.copy(gold).lerp(pale, THREE.MathUtils.clamp(0.25 + k * 0.75 + noise(x * 2, 0, z * 2, 5) * 0.25, 0, 1));
    },
  });
  g.add(pile.group);
  const nrm = new THREE.Vector3();
  const on = (o: THREE.Object3D, d: number, a: number, lift: number) => {
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    pile.normal(x, z, nrm);
    o.position.set(x, pile.h(x, z) + lift, z);
    o.quaternion.setFromUnitVectors(UP, nrm);
    o.rotateY(r() * 6.28);
  };
  // Lamb, nestled in
  [[0.78, 0.5], [0.84, 1.75], [0.8, 2.9], [0.86, 4.2], [0.8, 5.4]].forEach(([d, a], i) => {
    const m = mesh(meatGeo(i * 3 + 2), glazed(0.5));
    on(m, d * R * 0.8, a, 0.05);
    g.add(m);
  });
  // Julienned carrots
  const curl = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.2, 0, 0), new THREE.Vector3(-0.06, 0.035, 0.02), new THREE.Vector3(0.08, 0.02, -0.03), new THREE.Vector3(0.2, 0.045, 0.01)]);
  g.add(scatter(new THREE.TubeGeometry(curl, 4, 0.018, 3), new THREE.MeshStandardMaterial({ roughness: 0.34 }), 120, (_, o, c) => {
    on(o, Math.pow(r(), 0.75) * R * 0.6, r() * 6.28, 0.03 + r() * 0.05);
    o.rotateX((r() - 0.5) * 0.5);
    o.scale.setScalar(0.75 + r() * 0.5);
    c.set('#e8701a').lerp(C('#c94a0c'), r());
  }, true, true));
  // Raisins
  g.add(scatter(lump({ size: [0.055, 0.04, 0.04], amp: 0.2, freq: 3, detail: 1, seed: 3, base: '#3a1a12', dark: '#170806' }), glazed(0.3), 38, (_, o) => {
    on(o, Math.pow(r(), 0.7) * R * 0.78, r() * 6.28, 0.045);
    o.scale.setScalar(0.85 + r() * 0.5);
  }, false, true));
  // Slivered almonds
  const sliver = new THREE.SphereGeometry(1, 6, 4);
  sliver.scale(0.075, 0.011, 0.02);
  g.add(scatter(sliver, new THREE.MeshStandardMaterial({ roughness: 0.5 }), 60, (_, o, c) => {
    on(o, Math.pow(r(), 0.7) * R * 0.72, r() * 6.28, 0.055);
    o.rotateZ((r() - 0.5) * 0.9);
    c.set('#fbeccb').lerp(C('#e2bd84'), r());
  }));
  return g;
}

export function biryani(R = 0.98, H = 0.5, n = 760) {
  const g = new THREE.Group();
  const r = rng(77);
  const white = C('#fbf1dc');
  const orange = C('#ee8a1d');
  const yellow = C('#f4c244');
  const brown = C('#b9702c');
  const pile = ricePile({
    R, H, n, seed: 23, base: '#ffffff',
    tint: (x, z, k, c) => {
      const s = noise(x * 2.6, 1, z * 2.6, 8) + (k - 0.5) * 0.5;
      c.copy(s > 0.3 ? orange : s > 0.06 ? yellow : s > -0.36 ? white : brown);
    },
  });
  g.add(pile.group);
  const nrm = new THREE.Vector3();
  const on = (o: THREE.Object3D, d: number, a: number, lift: number) => {
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    pile.normal(x, z, nrm);
    o.position.set(x, pile.h(x, z) + lift, z);
    o.quaternion.setFromUnitVectors(UP, nrm);
    o.rotateY(r() * 6.28);
  };
  [[0.35, 0.7], [0.5, 2.6], [0.45, 4.7]].forEach(([d, a], i) => {
    const m = mesh(lump({ size: [0.24, 0.15, 0.19], boxy: 0.2, amp: 0.14, seed: i + 31, base: '#b2602a', dark: '#4f200d', char: 0.42, detail: 4 }), glazed(0.5));
    on(m, d, a, 0.05);
    g.add(m);
  });
  // Browned onion curls
  const curl = new THREE.TorusGeometry(0.09, 0.013, 4, 8, 3.6);
  curl.rotateX(Math.PI / 2);
  g.add(scatter(curl, new THREE.MeshStandardMaterial({ roughness: 0.5 }), 34, (_, o, c) => {
    on(o, Math.sqrt(r()) * R * 0.7, r() * 6.28, 0.045);
    o.rotateX((r() - 0.5) * 0.8);
    c.set('#7a3b14').lerp(C('#4a1f0a'), r());
  }, true, true));
  g.add(herbs(44, (o) => on(o, Math.sqrt(r()) * R * 0.85, r() * 6.28, 0.05), 9));
  return g;
}

function herbs(n: number, put: (o: THREE.Object3D) => void, seed: number) {
  const r = rng(seed);
  const leaf = new THREE.CircleGeometry(0.04, 5);
  leaf.rotateX(-Math.PI / 2);
  return scatter(leaf, new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), n, (_, o, c) => {
    put(o);
    o.rotateX((r() - 0.5) * 1.1);
    o.scale.set(0.7 + r() * 0.6, 1, 0.45 + r() * 0.4);
    c.set('#5f8a35').lerp(C('#2f5a1e'), r());
  });
}

/* ── Kebabs ── */
export type SkewerKind = 'lamb' | 'afghan';
const CHUNK: Record<SkewerKind, Lump> = {
  lamb: { size: [0.19, 0.18, 0.2], boxy: 0.55, amp: 0.09, freq: 2.2, seed: 6, detail: 3, base: '#a35a2c', dark: '#2e1208', char: 0.5 },
  afghan: { size: [0.155, 0.15, 0.17], boxy: 0.25, amp: 0.1, freq: 2, seed: 12, detail: 3, base: '#d98a2e', dark: '#6b2a0c', char: 0.36 },
};
const chunkCache = new Map<SkewerKind, THREE.BufferGeometry>();
const chunkGeo = (k: SkewerKind) => {
  if (!chunkCache.has(k)) chunkCache.set(k, lump(CHUNK[k]));
  return chunkCache.get(k)!;
};

/** A skewer along z, centred on the origin. */
export function skewer(kind: SkewerKind, pieces = 5, seed = 1, handle = true) {
  const g = new THREE.Group();
  const step = kind === 'lamb' ? 0.37 : 0.31;
  const len = pieces * step + 1.1;
  const rod = mesh(new THREE.BoxGeometry(0.045, 0.02, len), new THREE.MeshStandardMaterial({ color: '#cfc8bd', metalness: 1, roughness: 0.3 }));
  g.add(rod);
  if (handle) {
    const knob = mesh(new THREE.SphereGeometry(0.075, 12, 8), brass());
    knob.scale.set(1, 0.7, 1.5);
    knob.position.z = len / 2 + 0.04;
    g.add(knob);
  }
  const r = rng(seed * 17);
  g.add(scatter(chunkGeo(kind), glazed(0.5), pieces, (i, o) => {
    o.position.z = (i - (pieces - 1) / 2) * step;
    o.rotation.set((r() - 0.5) * 0.3, Math.floor(r() * 4) * (Math.PI / 2), r() * 6.28);
    o.scale.setScalar(0.92 + r() * 0.2);
  }, false, true));
  return g;
}

export function chapliPatty(seed = 1) {
  const g = new THREE.Group();
  g.add(mesh(lump({ size: [0.5, 0.085, 0.47], amp: 0.1, freq: 2.6, seed: seed * 2.3, detail: 9, base: '#8f4a22', dark: '#2b1108', char: 0.52 }), glazed(0.6)));
  const r = rng(seed * 31);
  const spot = (o: THREE.Object3D) => {
    const a = r() * 6.28;
    const d = Math.sqrt(r()) * 0.38;
    o.position.set(Math.cos(a) * d, 0.088, Math.sin(a) * d * 0.94);
  };
  g.add(herbs(13, spot, seed + 60));
  g.add(scatter(new THREE.IcosahedronGeometry(0.026, 0), new THREE.MeshStandardMaterial({ roughness: 0.5 }), 8, (_, o, c) => {
    spot(o);
    c.set('#9c2f1c');
  }));
  return g;
}

export function griddle(R = 1.2) {
  const g = new THREE.Group();
  const pan = mesh(new THREE.CylinderGeometry(R, R * 0.96, 0.09, 56), iron());
  const rim = mesh(new THREE.TorusGeometry(R, 0.045, 8, 56), iron());
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.05;
  g.add(pan, rim);
  return g;
}

export function coals(n: number, L: number, D: number, mat: THREE.Material, size = 0.15) {
  const r = rng(99);
  const geo = lump({ size: [size, size * 0.8, size * 0.9], boxy: 0.3, amp: 0.22, freq: 2.2, seed: 8, detail: 1, base: '#fff', dark: '#fff' });
  return scatter(geo, mat, n, (_, o) => {
    o.position.set((r() - 0.5) * L, r() * 0.14, (r() - 0.5) * D);
    o.rotation.set(r() * 6, r() * 6, r() * 6);
    o.scale.setScalar(0.75 + r() * 0.6);
  }, false);
}

/* ── Bread, pomegranate ── */
export function flatbread(R = 0.8, count = 4) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ map: bread(), roughness: 0.78 });
  for (let k = 0; k < count; k++) {
    const geo = new THREE.SphereGeometry(1, 36, 8);
    const p = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      const w = 1 + 0.04 * noise(x * 2, 0, z * 2, k * 3 + 1);
      uv.setXY(i, 0.5 + x * 0.49, 0.5 + z * 0.49);
      p.setXYZ(i, x * R * w, Math.sign(p.getY(i)) * Math.pow(Math.abs(p.getY(i)), 0.6) * 0.055 + 0.03 * noise(x * 3, 1, z * 3, k * 5) , z * R * w);
    }
    geo.computeVertexNormals();
    const m = mesh(geo, mat);
    m.position.set(Math.sin(k * 2.4) * 0.09, 0.07 + k * 0.1, Math.cos(k * 2.4) * 0.07);
    m.rotation.y = k * 1.9;
    g.add(m);
  }
  return g;
}

const skin = () => new THREE.MeshPhysicalMaterial({ color: '#a3182f', roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3 });
function crown() {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const c = mesh(new THREE.ConeGeometry(0.055, 0.2, 5), skin());
    const a = (i / 6) * 6.28;
    c.position.set(Math.cos(a) * 0.07, 0.07, Math.sin(a) * 0.07);
    c.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    g.add(c);
  }
  return g;
}
export function pomegranateWhole(R = 0.42) {
  const g = new THREE.Group();
  const body = mesh(new THREE.SphereGeometry(R, 28, 20), skin());
  body.scale.y = 0.94;
  const k = crown();
  k.position.y = R * 0.93;
  g.add(body, k);
  g.position.y = R * 0.92;
  return g;
}
/** Half fruit, cut face toward +y, with jewel-like seeds. */
export function pomegranateHalf(R = 0.46) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(R, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skin()));
  const pith = mesh(new THREE.CircleGeometry(R * 0.99, 36), new THREE.MeshStandardMaterial({ color: '#f3dfb8', roughness: 0.8 }));
  pith.rotation.x = -Math.PI / 2;
  g.add(pith);
  const seed = new THREE.SphereGeometry(1, 6, 4);
  seed.scale(0.05, 0.045, 0.062);
  const r = rng(52);
  const spots: [number, number][] = [];
  for (let tries = 0; spots.length < 64 && tries < 5000; tries++) {
    const a = r() * 6.283;
    const d = Math.sqrt(r()) * R * 0.86;
    const wedge = Math.abs(((a / 6.283) * 6) % 1 - 0.5);
    if (d > 0.12 && (0.5 - wedge) * d < 0.032) continue; // thin walls of pith
    const p: [number, number] = [Math.cos(a) * d, Math.sin(a) * d];
    if (spots.every((s) => Math.hypot(s[0] - p[0], s[1] - p[1]) > 0.068)) spots.push(p);
  }
  g.add(scatter(seed, new THREE.MeshPhysicalMaterial({ roughness: 0.1, clearcoat: 1, emissive: '#5c0312', emissiveIntensity: 0.5 }), spots.length, (i, o, c) => {
    o.position.set(spots[i][0], 0.022, spots[i][1]);
    o.rotation.set(r() * 0.8, r() * 6.28, r() * 0.8);
    c.set('#c3122f').lerp(C('#7d0820'), r());
  }));
  return g;
}

/** Loose raisins, almonds and saffron threads on the cloth. */
export function crumbs(spots: [number, number][]) {
  const g = new THREE.Group();
  const r = rng(64);
  const near = (o: THREE.Object3D, y: number) => {
    const s = spots[Math.floor(r() * spots.length)];
    o.position.set(s[0] + (r() - 0.5) * 0.9, y, s[1] + (r() - 0.5) * 0.5);
    o.rotation.y = r() * 6.28;
  };
  g.add(scatter(lump({ size: [0.06, 0.04, 0.045], amp: 0.2, freq: 3, detail: 1, seed: 3, base: '#4a2116', dark: '#1c0a07' }), glazed(0.35), 18, (_, o) => near(o, 0.09), false, true));
  const almond = new THREE.SphereGeometry(1, 8, 6);
  almond.scale(0.1, 0.03, 0.055);
  g.add(scatter(almond, new THREE.MeshStandardMaterial({ roughness: 0.6 }), 16, (_, o, c) => {
    near(o, 0.085);
    c.set('#a86a35').lerp(C('#d9a56a'), r());
  }, true, true));
  return g;
}
