import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { t } from '../content/i18n';
import type { SceneProps } from '../components/Scene3D';
import { biryani, coals, crumbs, flatbread, palaw, pomegranateHalf, pomegranateWhole, skewer } from './food';
import { coverFov, EveningLight, Lanterns, Stage, Steam, useEmber, usePointer, type Pointer } from './stage';
import { bowl, brazier, cloth, platter, table, teaGlass, teapot } from './ware';

type XZ = [number, number];
type Plan = {
  palaw: XZ; grill: XZ; biryani: XZ; bread: XZ; pomWhole: XZ; pomHalf: XZ; tea1: XZ; tea2: XZ; pot: XZ;
  tableDepth: number; tableZ: number; aspect: number; fov: number; from: THREE.Vector3Tuple; look: THREE.Vector3Tuple; top: THREE.Vector3Tuple; topLook: THREE.Vector3Tuple;
};
/** Two table settings: wide screens and portrait screens. */
const WIDE: Plan = {
  palaw: [0.35, 0.35], grill: [-3.75, 0.05], biryani: [4.0, 0.0], bread: [-1.45, -1.25], pomWhole: [2.45, -1.15], pomHalf: [2.3, 1.45],
  tea1: [-1.75, 1.5], tea2: [4.75, 1.6], pot: [1.15, -1.55],
  tableDepth: 7.4, tableZ: 0, aspect: 16 / 9, fov: 30, from: [0, 4.7, 11.2], look: [0, 1.55, 0], top: [0, 12.6, 2.2], topLook: [0, 0, 0.02],
};
const TALL: Plan = {
  palaw: [0.15, 0.95], grill: [-1.5, -1.35], biryani: [1.6, -1.1], bread: [-2.2, 0.75], pomWhole: [2.25, 0.5], pomHalf: [1.6, 2.0],
  tea1: [-1.45, 2.05], tea2: [-3.2, 0.1], pot: [0.15, -1.95],
  tableDepth: 13.4, tableZ: 2.4, aspect: 0.6, fov: 43, from: [0, 8.2, 10.2], look: [0, 3.0, 0], top: [0, 13.5, 3.5], topLook: [0, 0, 0.8],
};

function Rig({ plan, progress, pointer }: { plan: Plan; progress: RefObject<number>; pointer: RefObject<Pointer> }) {
  const s = useRef({ x: 0, y: 0, p: progress.current });
  const a = useMemo(() => [plan.from, plan.look, plan.top, plan.topLook].map((v) => new THREE.Vector3(...v)), [plan]);
  const look = useMemo(() => new THREE.Vector3(), []);
  const size = useThree((st) => st.size);
  useFrame(({ camera }, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 5);
    const c = s.current;
    c.x += (pointer.current.x - c.x) * k;
    c.y += (pointer.current.y - c.y) * k;
    c.p += (progress.current - c.p) * (1 - Math.exp(-Math.min(dt, 0.1) * 10));
    const e = THREE.MathUtils.smootherstep(c.p, 0.05, 0.9);
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.lerpVectors(a[0], a[2], e);
    cam.position.x += c.x * 0.55;
    cam.position.y -= c.y * 0.25;
    look.lerpVectors(a[1], a[3], e);
    cam.lookAt(look);
    const aspect = size.width / size.height;
    if (plan === TALL && aspect > plan.aspect) {
      // Tablets: crop from the top, like the poster's object-position, so the palaw stays in view.
      const full = size.width / plan.aspect;
      cam.fov = plan.fov;
      cam.setViewOffset(size.width, full, 0, (full - size.height) * (1 - e / 2), size.width, size.height);
      return;
    }
    if (cam.view) cam.clearViewOffset();
    const fov = coverFov(plan.fov, plan.aspect, aspect);
    if (Math.abs(cam.fov - fov) > 0.001) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

type Labels = RefObject<(HTMLSpanElement | null)[]>;
const NAMES = [t.hero.dishLabels.palaw, t.hero.dishLabels.kebab, t.hero.dishLabels.biryani];
const v = new THREE.Vector3();

/** A dish plus its name tag. The tag is plain HTML over the canvas, moved to follow the dish. */
function Dish({ at, index, r, h, show, labels, children }: { at: XZ; index: number; r: number; h: number; show: RefObject<boolean>; labels: Labels; children: React.ReactNode }) {
  const hover = useRef(false);
  const invalidate = useThree((s) => s.invalidate);
  const over = (on: boolean) => {
    hover.current = on;
    invalidate();
  };
  useFrame(({ camera, size }) => {
    const el = labels.current[index];
    if (!el) return;
    const on = hover.current || show.current;
    el.classList.toggle('is-on', on);
    if (!on) return;
    v.set(at[0], h + 0.1, at[1]).project(camera);
    el.style.left = `${((v.x + 1) / 2) * size.width}px`;
    el.style.top = `${((1 - v.y) / 2) * size.height}px`;
  });
  return (
    <group position={[at[0], 0, at[1]]}>
      {children}
      <mesh position={[0, h / 2, 0]} visible={false} onPointerOver={(e) => { e.stopPropagation(); over(true); }} onPointerOut={() => over(false)}>
        <cylinderGeometry args={[r, r, h, 16]} />
      </mesh>
    </group>
  );
}

function Spread({ plan, progress, stage, labels }: { plan: Plan; progress: RefObject<number>; stage: string; labels: Labels }) {
  const ember = useEmber();
  const fade = useRef(1);
  const top = useRef(false);
  const o = useMemo(() => {
    const at = (g: THREE.Object3D, [x, z]: XZ, y = 0.06, ry = 0) => {
      g.position.x = x;
      g.position.z = z;
      g.position.y += y;
      g.rotation.y = ry;
      return g;
    };
    const grill = new THREE.Group();
    const trough = brazier(2.5, 1.25, 0.46);
    const bed = coals(64, 2.2, 0.95, ember);
    bed.position.y = 0.36;
    grill.add(trough, bed);
    for (let i = 0; i < 5; i++) {
      const s = skewer('lamb', 4, i + 1);
      s.position.set(-0.92 + i * 0.46, 0.83, 0.02 * (i % 2));
      s.rotation.y = (i % 2 ? 1 : -1) * 0.03;
      grill.add(s);
    }
    grill.position.y = 0.05;
    const riceDish = new THREE.Group();
    const rice = palaw();
    rice.position.y = 0.06;
    riceDish.add(platter(1.55), rice);
    riceDish.position.y = 0.06;
    const bowlDish = new THREE.Group();
    const bir = biryani();
    bir.position.y = 0.42;
    bowlDish.add(bowl(1.04, 0.52), bir);
    bowlDish.position.y = 0.06;
    const half = pomegranateHalf();
    half.position.y = 0.36;
    const halfTilt = at(half, plan.pomHalf, 0, 0.2);
    halfTilt.rotation.set(0.62, 0.2, -0.16);
    return {
      table: at(table(22, plan.tableDepth), [0, plan.tableZ], 0),
      cloth: cloth(14.5, 4.9),
      grill, riceDish, bowlDish,
      extras: [
        at(flatbread(), plan.bread),
        at(pomegranateWhole(), plan.pomWhole, 0.03, 0.5),
        halfTilt,
        at(teaGlass(0.82).group, plan.tea1),
        at(teaGlass(0.7).group, plan.tea2),
        at(teapot().group, plan.pot, 0.06, 0.35),
        crumbs([plan.pomHalf, plan.tea1, [plan.palaw[0] - 1.6, plan.palaw[1] + 1.3], plan.bread]),
      ],
    };
  }, [plan, ember]);

  useFrame(() => {
    const p = progress.current;
    fade.current = 1 - THREE.MathUtils.smoothstep(p, 0.15, 0.6);
    top.current = p > 0.72;
  });

  const full = stage === 'full';
  const { palaw: P, grill: G, biryani: B, tea1: T } = plan;
  return (
    <>
      <primitive object={o.table} />
      {stage !== 'table' && <primitive object={o.cloth} />}
      {full && (
        <>
          <Dish at={P} r={1.6} h={1.0} index={0} show={top} labels={labels}><primitive object={o.riceDish} /></Dish>
          <Dish at={G} r={1.35} h={1.1} index={1} show={top} labels={labels}><primitive object={o.grill} /></Dish>
          <Dish at={B} r={1.15} h={1.0} index={2} show={top} labels={labels}><primitive object={o.bowlDish} /></Dish>
          {o.extras.map((x) => <primitive key={x.uuid} object={x} />)}
          <pointLight position={[G[0], 1.3, G[1] + 0.2]} color="#ff6a1f" intensity={7} distance={4.5} decay={2} />
          <Steam position={[P[0] - 0.2, 0.75, P[1]]} size={[2.1, 2.5]} opacity={0.4} fade={fade} />
          <Steam position={[P[0] + 0.5, 0.7, P[1] - 0.3]} size={[1.5, 2.1]} opacity={0.3} offset={3} fade={fade} />
          <Steam position={[B[0], 0.75, B[1]]} size={[1.5, 1.9]} opacity={0.3} offset={5} fade={fade} />
          <Steam position={[T[0], 0.75, T[1]]} size={[0.45, 0.9]} opacity={0.34} offset={8} fade={fade} />
          <Steam position={[G[0], 0.9, G[1]]} size={[2.3, 2.7]} color="#e9b990" opacity={0.36} speed={1.5} offset={11} fade={fade} />
        </>
      )}
    </>
  );
}

type Props = SceneProps & { progress: RefObject<number>; stage?: string; capture?: boolean };
export default function HeroScene({ active, onReady, progress, stage = 'full', capture }: Props) {
  const pointer = usePointer();
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  return (
    <>
      <Stage active={active} onReady={onReady} pointer={pointer} capture={capture}>
        <Setting progress={progress} pointer={pointer} stage={stage} labels={labels} />
      </Stage>
      {!capture && NAMES.map((name, i) => (
        <span key={name} ref={(el) => { labels.current[i] = el; }} className="dish-label">{name}</span>
      ))}
    </>
  );
}

function Setting({ progress, pointer, stage, labels }: { progress: RefObject<number>; pointer: RefObject<Pointer>; stage: string; labels: Labels }) {
  // Same breakpoint as the poster <picture>.
  const tall = useThree((s) => s.size.width / s.size.height <= 0.9);
  const plan = tall ? TALL : WIDE;
  return (
    <>
      <fog attach="fog" args={['#0b1124', 15, 30]} />
      <EveningLight span={7.5} />
      <Lanterns z={-7} y={4.2} width={30} height={13} />
      <Rig plan={plan} progress={progress} pointer={pointer} />
      <Spread key={tall ? 'tall' : 'wide'} plan={plan} progress={progress} stage={stage} labels={labels} />
    </>
  );
}
