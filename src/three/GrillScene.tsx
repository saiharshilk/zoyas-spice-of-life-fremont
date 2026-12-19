import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import type { SceneProps } from '../components/Scene3D';
import type { Kebab } from '../sections/Favorites';
import { chapliPatty, coals, griddle, skewer } from './food';
import { coverFov, EveningLight, Lanterns, Stage, Steam, useEmber, usePointer, type Pointer } from './stage';
import { rng } from './textures';
import { brazier, table } from './ware';

function Rig({ pointer }: { pointer: RefObject<Pointer> }) {
  const s = useRef({ x: 0, y: 0 });
  const size = useThree((st) => st.size);
  useFrame(({ camera }, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 5);
    s.current.x += (pointer.current.x - s.current.x) * k;
    s.current.y += (pointer.current.y - s.current.y) * k;
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(1.9 + s.current.x * 0.5, 3.9 - s.current.y * 0.25, 5.9);
    cam.lookAt(0.05, 0.72, 0);
    cam.fov = coverFov(33, 4 / 3, size.width / size.height);
    cam.updateProjectionMatrix();
  });
  return null;
}

const N = 70;
/** A short burst of sparks each time `burst` changes. */
function Sparks({ burst }: { burst: number }) {
  const start = useRef(-10);
  const first = useRef(true);
  const clock = useThree((s) => s.clock);
  const { geo, mat } = useMemo(() => {
    const r = rng(8);
    const pos = new Float32Array(N * 3);
    const vel = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      pos.set([(r() - 0.5) * 3, 0.62, (r() - 0.5) * 1.1], i * 3);
      vel.set([(r() - 0.5) * 1.5, 1.5 + r() * 2.6, (r() - 0.5) * 1.5, 0.45 + r() * 0.55], i * 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('vel', new THREE.BufferAttribute(vel, 4));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { a: { value: 10 }, px: { value: 1 } },
      vertexShader: `
        attribute vec4 vel; uniform float a, px; varying float l;
        void main(){
          l = 1. - clamp(a / vel.w, 0., 1.);
          vec3 p = position + vel.xyz * a + vec3(sin(a * 9. + position.x * 7.) * .05, -1.3 * a * a, 0.);
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = l > 0. ? px * (5. + 22. * l) / -mv.z : 0.;
        }`,
      fragmentShader: `
        varying float l;
        void main(){
          float d = length(gl_PointCoord - .5);
          gl_FragColor = vec4(vec3(3.5, 1.4, .35) * l, smoothstep(.5, .05, d) * l);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    return { geo: g, mat: m };
  }, []);
  useEffect(() => {
    if (first.current) first.current = false;
    else start.current = clock.elapsedTime;
  }, [burst, clock]);
  useFrame(({ clock: c, gl }) => {
    mat.uniforms.a.value = c.elapsedTime - start.current;
    mat.uniforms.px.value = gl.getPixelRatio() * 1.6;
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

const XS = [-1.32, -0.44, 0.44, 1.32];

function Grill({ kebab, onSwap }: { kebab: Kebab; onSwap: () => void }) {
  const ember = useEmber();
  const last = useRef(0);
  const o = useMemo(() => {
    const bed = coals(130, 3.5, 1.4, ember, 0.17);
    bed.position.y = 0.46;
    const g = griddle(1.3);
    g.scale.set(1.32, 1, 0.78);
    g.position.y = 0.86;
    const patties = [[-0.95, 0.1], [0.05, 0.38], [0.98, -0.05], [0.0, -0.5]].map(([x, z], i) => {
      const p = chapliPatty(i + 1);
      p.position.set(x, 0.97, z);
      p.rotation.y = i * 1.7;
      return p;
    });
    const flat = new THREE.Group();
    flat.add(g, ...patties);
    const set = (k: 'lamb' | 'afghan') => {
      const group = new THREE.Group();
      XS.forEach((x, i) => {
        const s = skewer(k, k === 'lamb' ? 5 : 6, i + 3);
        s.position.set(x, 0.98, 0.1);
        group.add(s);
      });
      return group;
    };
    return { trough: brazier(3.9, 1.75, 0.6), bed, table: table(16, 8), sets: { chapli: flat, lamb: set('lamb'), afghan: set('afghan') } };
  }, [ember]);

  const shown = useRef<Record<Kebab, number>>({ lamb: 0, chapli: 0, afghan: 0, [kebab]: 1 });
  useFrame(({ clock, gl }, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 11);
    let moving = false;
    for (const key of ['lamb', 'chapli', 'afghan'] as const) {
      const target = key === kebab ? 1 : 0;
      const v = shown.current[key] + (target - shown.current[key]) * k;
      moving ||= Math.abs(target - v) > 0.002;
      shown.current[key] = Math.abs(target - v) < 0.002 ? target : v;
      const g = o.sets[key];
      const s = THREE.MathUtils.smoothstep(v, 0.35, 1);
      g.visible = s > 0.01;
      g.scale.setScalar(Math.max(s, 0.001));
      g.position.y = (1 - s) * 1.1;
      if (key !== 'chapli') g.children.forEach((c, i) => (c.rotation.z = clock.elapsedTime * 0.55 + i * 0.9));
    }
    if (moving) gl.shadowMap.needsUpdate = true;
  });

  const swap = () => {
    const now = performance.now();
    if (now - last.current < 650) return;
    last.current = now;
    onSwap();
  };
  return (
    <group rotation-y={0.16}>
      <primitive object={o.trough} />
      <primitive object={o.bed} />
      {Object.values(o.sets).map((s) => <primitive key={s.uuid} object={s} />)}
      {XS.map((x) => (
        <mesh
          key={x} position={[x, 0.98, 0.1]} visible={false}
          onPointerEnter={(e) => e.pointerType === 'mouse' && swap()}
          onClick={(e) => { e.stopPropagation(); swap(); }}
        >
          <boxGeometry args={[0.62, 0.5, 2.5]} />
        </mesh>
      ))}
      <pointLight position={[0, 0.85, 0.2]} color="#ff5d17" intensity={9} distance={5} decay={2} />
      <Sparks burst={['lamb', 'chapli', 'afghan'].indexOf(kebab)} />
      <Steam position={[-0.7, 1.0, 0]} size={[2.4, 3]} color="#e9b990" opacity={0.36} speed={1.5} />
      <Steam position={[0.9, 1.0, -0.2]} size={[2.2, 2.8]} color="#e9b990" opacity={0.3} speed={1.7} offset={4} />
      <primitive object={o.table} />
    </group>
  );
}

type Props = SceneProps & { kebab: Kebab; onSwap: () => void; capture?: boolean };
export default function GrillScene({ active, onReady, kebab, onSwap, capture }: Props) {
  const pointer = usePointer();
  return (
    <Stage active={active} onReady={onReady} pointer={pointer} capture={capture}>
      <fog attach="fog" args={['#0b1124', 9, 20]} />
      <EveningLight span={4.5} strength={0.85} />
      <Lanterns z={-7} y={2.5} width={26} height={12} seed={3} />
      <Rig pointer={pointer} />
      <Grill kebab={kebab} onSwap={onSwap} />
    </Stage>
  );
}
