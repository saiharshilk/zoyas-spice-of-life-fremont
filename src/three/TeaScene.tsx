import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import type { SceneProps } from '../components/Scene3D';
import { crumbs, pomegranateWhole } from './food';
import { coverFov, EveningLight, Stage, Steam, usePointer, type Pointer } from './stage';
import { cloth, platter, table, teaGlass, teapot, tileWall } from './ware';

function Rig({ pointer }: { pointer: RefObject<Pointer> }) {
  const s = useRef({ x: 0, y: 0 });
  const size = useThree((st) => st.size);
  useFrame(({ camera }, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 5);
    s.current.x += (pointer.current.x - s.current.x) * k;
    s.current.y += (pointer.current.y - s.current.y) * k;
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(0.7 + s.current.x * 0.45, 2.5 - s.current.y * 0.2, 7.2);
    cam.lookAt(0.36, 1.32, 0);
    cam.fov = coverFov(33, 0.9, size.width / size.height);
    cam.updateProjectionMatrix();
  });
  return null;
}

const CYCLE = 11;
const GLASS_X = 1.32;
/** Pour, pause, slide the full glass away, bring an empty one. */
function pourAt(time: number) {
  const s = time % CYCLE;
  const ss = THREE.MathUtils.smoothstep;
  return {
    tilt: ss(s, 0, 0.9) * (1 - ss(s, 6.2, 7.1)),
    stream: s > 0.85 && s < 6.35,
    level: 0.06 + 0.8 * ss(s, 1, 6.6),
    slide: s < 9.4 ? ss(s, 8.2, 9.4) * 4 : (1 - ss(s, 9.6, 10.8)) * 4,
    empty: s > 9.5,
  };
}

function Pour({ freeze }: { freeze?: number }) {
  const o = useMemo(() => {
    const pot = teapot();
    const glass = teaGlass(0.5);
    const stream = new THREE.Mesh(
      new THREE.BufferGeometry(),
      new THREE.MeshPhysicalMaterial({ color: '#7d3a08', emissive: '#4a2200', emissiveIntensity: 0.5, roughness: 0.4, transparent: true, opacity: 0.94 }),
    );
    const tray = platter(1.02);
    tray.position.set(GLASS_X, 0.05, 0.2);
    const pom = pomegranateWhole(0.5);
    pom.position.set(-1.9, 0.5, 1.0);
    const spread = cloth(9, 4.4);
    const wall = tileWall(13.8, 4.6);
    wall.position.set(0, 2.1, -3.1);
    return { pot, glass, stream, tray, pom, spread, wall, table: table(16, 6.2), bits: crumbs([[-0.7, 1.5], [2.5, 1.3]]) };
  }, []);
  const level = useRef(-1);
  const lip = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const p = pourAt(freeze ?? clock.elapsedTime);
    const g = o.pot.group;
    g.position.set(-0.92, 1.02, 0.2);
    g.rotation.z = -0.04 - p.tilt * 0.44;
    const lv = p.empty ? 0.06 : p.level;
    if (Math.abs(lv - level.current) > 0.012) {
      level.current = lv;
      o.glass.fill(lv);
    }
    o.glass.group.position.set(GLASS_X + p.slide, 0.13, 0.2);
    o.stream.visible = p.stream;
    if (p.stream) {
      g.updateMatrixWorld();
      lip.copy(o.pot.lip).applyMatrix4(g.matrix);
      const end = new THREE.Vector3(GLASS_X, 0.2 + 0.7 * lv, 0.2);
      const t = freeze ?? clock.elapsedTime;
      const mid = new THREE.Vector3(end.x - 0.012, lip.y - 0.16, 0.2 + Math.sin(t * 5) * 0.005);
      const curve = new THREE.QuadraticBezierCurve3(lip.clone(), mid, end);
      o.stream.geometry.dispose();
      o.stream.geometry = new THREE.TubeGeometry(curve, 18, 0.026 + Math.sin(t * 11) * 0.002, 8);
    }
  });
  return (
    <>
      <primitive object={o.wall} />
      <primitive object={o.table} />
      <primitive object={o.spread} />
      <primitive object={o.pot.group} />
      <primitive object={o.tray} />
      <primitive object={o.glass.group} />
      <primitive object={o.stream} />
      <primitive object={o.pom} />
      <primitive object={o.bits} />
      <Steam position={[GLASS_X, 0.85, 0.25]} size={[0.9, 1.5]} opacity={0.42} />
    </>
  );
}

type Props = SceneProps & { capture?: boolean };
export default function TeaScene({ active, onReady, capture }: Props) {
  const pointer = usePointer();
  return (
    <Stage active={active} onReady={onReady} pointer={pointer} capture={capture}>
      <EveningLight span={4.5} strength={0.9} />
      <Rig pointer={pointer} />
      <Pour freeze={capture ? 4.2 : undefined} />
    </Stage>
  );
}
