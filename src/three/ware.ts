import * as THREE from 'three';
import { ATLAS, atlas, hammered, rng, useRegion, wood } from './textures';

const v2 = (pts: number[][]) => pts.map(([x, y]) => new THREE.Vector2(x, y));
const lathe = (pts: number[][], seg = 48) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(v2(pts)).getPoints(pts.length * 2), seg);

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, cast = true, receive = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

export function copper(repeatU = 6, repeatV = 2, color = '#cf7a48', roughness = 0.3) {
  const n = hammered().clone();
  n.repeat.set(repeatU, repeatV);
  n.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    color, metalness: 1, roughness, normalMap: n, normalScale: new THREE.Vector2(0.55, 0.55), side: THREE.DoubleSide,
  });
}
export const brass = () => new THREE.MeshStandardMaterial({ color: '#d3a24e', metalness: 1, roughness: 0.28 });
export const iron = () => new THREE.MeshStandardMaterial({ color: '#2a2625', metalness: 0.75, roughness: 0.55 });

export function platter(R: number) {
  const g = new THREE.Group();
  const p = mesh(lathe([[0.001, 0.05], [R * 0.5, 0.05], [R * 0.84, 0.07], [R * 0.93, 0.16], [R * 1.06, 0.2], [R * 1.07, 0.17], [R * 0.95, 0.1], [R * 0.85, 0.0], [R * 0.5, 0]], 64), copper(9, 3));
  const rim = mesh(new THREE.TorusGeometry(R * 1.065, 0.022, 5, 56), brass());
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.19;
  g.add(p, rim);
  return g;
}

/** Karahi-style bowl with two ring handles. */
export function bowl(R: number, H: number) {
  const g = new THREE.Group();
  g.add(mesh(lathe([[0.001, 0], [R * 0.5, 0.01], [R * 0.82, H * 0.35], [R, H * 0.85], [R * 1.07, H], [R * 1.04, H], [R * 0.95, H * 0.85], [R * 0.78, H * 0.38], [R * 0.4, 0.06], [0.001, 0.05]], 52), copper(9, 3, '#c9713f')));
  for (const s of [-1, 1]) {
    const h = mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 20), brass());
    h.position.set(s * (R * 1.12), H * 0.9, 0);
    g.add(h);
  }
  return g;
}

/** Waisted tea glass on a small copper saucer. `level` is 0–1. */
export function teaGlass(level = 0.8) {
  const g = new THREE.Group();
  const wall = (h: number) => 0.2 + 0.1 * Math.pow(h, 1.6) - 0.045 * Math.sin(h * Math.PI);
  const outer: number[][] = [[0.001, 0.04], [0.15, 0.04]];
  for (let i = 0; i <= 6; i++) outer.push([wall(i / 6), 0.05 + (i / 6) * 0.72]);
  const glass = mesh(lathe(outer, 32), new THREE.MeshPhysicalMaterial({
    color: '#fff4e2', transparent: true, opacity: 0.13, roughness: 0.04, metalness: 0, clearcoat: 1, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false,
  }), false, false);
  glass.renderOrder = 3;
  const tea = mesh(new THREE.BufferGeometry(), new THREE.MeshPhysicalMaterial({
    color: '#7d3a08', roughness: 0.55, emissive: '#4a2200', emissiveIntensity: 0.4,
  }), false, false);
  const fill = (lv: number) => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0.001, 0.075)];
    for (let i = 0; i <= 6; i++) pts.push(new THREE.Vector2(wall((i / 6) * lv) - 0.018, 0.075 + (i / 6) * 0.7 * lv));
    pts.push(new THREE.Vector2(0.001, 0.075 + 0.7 * lv));
    tea.geometry.dispose();
    tea.geometry = new THREE.LatheGeometry(pts, 24);
  };
  fill(level);
  const rim = mesh(new THREE.TorusGeometry(wall(1), 0.009, 6, 32), brass(), false);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.77;
  const saucer = mesh(lathe([[0.001, 0.02], [0.26, 0.02], [0.42, 0.07], [0.43, 0.05], [0.28, 0], [0.001, 0]], 40), copper(6, 2));
  g.add(saucer, tea, glass, rim);
  return { group: g, fill };
}

export function teapot() {
  const g = new THREE.Group();
  const skin = copper(8, 3, '#cb7443', 0.26);
  g.add(mesh(lathe([[0.001, 0], [0.5, 0.0], [0.56, 0.05], [0.5, 0.12], [0.78, 0.38], [0.92, 0.72], [0.82, 1.08], [0.5, 1.32], [0.4, 1.42], [0.43, 1.5]], 52), skin));
  g.add(mesh(lathe([[0.46, 1.48], [0.42, 1.56], [0.26, 1.7], [0.1, 1.76], [0.07, 1.82], [0.12, 1.9], [0.07, 1.99], [0.001, 2.03]], 40), skin));
  for (const [y, r] of [[0.1, 0.5], [1.46, 0.43]]) {
    const ring = mesh(new THREE.TorusGeometry(r, 0.028, 8, 48), brass());
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    g.add(ring);
  }
  // Spout: a tube that narrows toward the lip.
  const curve = new THREE.CatmullRomCurve3([[0.74, 0.5], [1.12, 0.62], [1.3, 1.0], [1.46, 1.4], [1.66, 1.5]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const spout = new THREE.TubeGeometry(curve, 28, 0.17, 14);
  const pos = spout.attributes.position;
  for (let i = 0; i <= 28; i++) {
    const c = curve.getPointAt(i / 28);
    const k = 1.05 - 0.62 * (i / 28);
    for (let j = 0; j <= 14; j++) {
      const n = i * 15 + j;
      pos.setXYZ(n, c.x + (pos.getX(n) - c.x) * k, c.y + (pos.getY(n) - c.y) * k, pos.getZ(n) * k);
    }
  }
  spout.computeVertexNormals();
  g.add(mesh(spout, copper(2, 4, '#cb7443', 0.26)));
  const hc = new THREE.CatmullRomCurve3([[-0.46, 1.3], [-0.95, 1.5], [-1.36, 1.2], [-1.3, 0.72], [-0.86, 0.5]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  g.add(mesh(new THREE.TubeGeometry(hc, 32, 0.06, 10), brass()));
  return { group: g, lip: new THREE.Vector3(1.68, 1.5, 0) };
}

export function cloth(w: number, d: number) {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(w, d, 100, 24);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const edge = Math.abs(z) / (d / 2);
    const fold = Math.sin(x * 1.9 + Math.sin(z * 1.3) * 1.1) * Math.sin(x * 0.63 + z * 0.8 + 1);
    p.setY(i, 0.03 + Math.max(0, fold) * 0.05 * (0.25 + edge * edge * 1.1) + 0.006 * Math.sin(x * 7 + z * 5));
    p.setZ(i, z + Math.sin(x * 0.9) * 0.05 * edge * Math.sign(z));
  }
  geo.computeVertexNormals();
  useRegion(geo, ATLAS.cloth);
  g.add(mesh(geo, new THREE.MeshStandardMaterial({ map: atlas(), color: '#cfc3b6', roughness: 0.95, side: THREE.DoubleSide }), false, true));
  const n = 90;
  const fringe = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.014, 0.02), new THREE.MeshStandardMaterial({ color: '#dcc79d', roughness: 1 }), n);
  const o = new THREE.Object3D();
  const r = rng(5);
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    o.position.set(s * (w / 2 + 0.15), 0.025, -d / 2 + (d * (i >> 1)) / (n / 2 - 1));
    o.rotation.y = (r() - 0.5) * 0.35;
    o.updateMatrix();
    fringe.setMatrixAt(i, o.matrix);
  }
  g.add(fringe);
  return g;
}

export function table(w: number, d: number) {
  const t = wood().clone();
  t.repeat.set(w / 7, d / 3.5);
  t.needsUpdate = true;
  const m = mesh(new THREE.BoxGeometry(w, 0.5, d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.52, metalness: 0.05 }), false, true);
  m.position.y = -0.25;
  return m;
}

export function tileWall(w: number, h: number) {
  const geo = useRegion(new THREE.PlaneGeometry(w, h), ATLAS.tiles);
  return mesh(geo, new THREE.MeshStandardMaterial({ map: atlas(), color: '#9b96a0', roughness: 0.42, metalness: 0.1 }), false, true);
}

/** Open trough for coals. */
export function brazier(L: number, D: number, H: number) {
  const g = new THREE.Group();
  const side = copper(5, 1, '#cf8a58', 0.4);
  const wall = (w: number, d: number, x: number, z: number) => {
    const m = mesh(new THREE.BoxGeometry(w, H, d), side);
    m.position.set(x, H / 2 + 0.12, z);
    const r = mesh(new THREE.BoxGeometry(w + 0.05, 0.05, d + 0.05), brass());
    r.position.set(x, H + 0.13, z);
    g.add(m, r);
  };
  wall(L, 0.06, 0, D / 2);
  wall(L, 0.06, 0, -D / 2);
  wall(0.06, D, L / 2, 0);
  wall(0.06, D, -L / 2, 0);
  const floor = mesh(new THREE.BoxGeometry(L, 0.05, D), iron());
  floor.position.y = 0.14;
  g.add(floor);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const f = mesh(new THREE.SphereGeometry(0.085, 12, 8), brass());
      f.position.set((x * (L - 0.2)) / 2, 0.07, (z * (D - 0.16)) / 2);
      g.add(f);
    }
  }
  return g;
}
