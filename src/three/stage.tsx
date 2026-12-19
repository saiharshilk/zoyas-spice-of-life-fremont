import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { rng } from './textures';

export type Pointer = { x: number; y: number; moved: number };

/** Bloom on pointer devices only. Phones get the same scene without post-processing. */
export const fancy = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const GLOW = /* glsl */ `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ return .5*vnoise(p) + .27*vnoise(p*2.1+3.) + .15*vnoise(p*4.3+7.); }
`;

/** Drives `frameloop="demand"`: 30fps for steam and embers, 60fps while the visitor moves, nothing offscreen. */
function Ticker({ active, pointer }: { active: boolean; pointer: React.RefObject<Pointer> }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!active) return;
    let id = 0;
    let last = 0;
    const loop = (t: number) => {
      id = requestAnimationFrame(loop);
      const busy = performance.now() - pointer.current.moved < 700;
      if (busy || t - last > 31) {
        last = t;
        invalidate();
      }
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active, invalidate, pointer]);
  return null;
}

/** For the 80k budget check in scripts/posters.mjs. */
function countTriangles(scene: THREE.Scene) {
  let n = 0;
  scene.traverseVisible((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const g = o.geometry as THREE.BufferGeometry;
    n += ((g.index?.count ?? g.attributes.position?.count ?? 0) / 3) * (o instanceof THREE.InstancedMesh ? o.count : 1);
  });
  return Math.round(n);
}

function Ready({ onReady }: { onReady: () => void }) {
  const n = useRef(0);
  const { gl, scene, invalidate } = useThree();
  useFrame(() => {
    n.current++;
    if (n.current < 5) invalidate();
    if (n.current === 4) {
      gl.shadowMap.autoUpdate = false; // nothing that casts a visible shadow moves after this
      if (import.meta.env.DEV) (window as unknown as { __tris: number }).__tris = countTriangles(scene);
      onReady();
    }
  });
  return null;
}

export function usePointer() {
  const ref = useRef<Pointer>({ x: 0, y: 0, moved: 0 });
  useEffect(() => {
    const p = ref.current;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      p.x = (e.clientX / innerWidth) * 2 - 1;
      p.y = (e.clientY / innerHeight) * 2 - 1;
      p.moved = performance.now();
    };
    const tilt = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      p.x = THREE.MathUtils.clamp(e.gamma / 28, -1, 1);
      p.y = THREE.MathUtils.clamp((e.beta - 45) / 28, -1, 1);
      p.moved = performance.now();
    };
    const scroll = () => {
      p.moved = performance.now();
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('deviceorientation', tilt);
    addEventListener('scroll', scroll, { passive: true });
    return () => {
      removeEventListener('pointermove', move);
      removeEventListener('deviceorientation', tilt);
      removeEventListener('scroll', scroll);
    };
  }, []);
  return ref;
}

/** Same crop as a CSS `object-fit: cover` poster of the given aspect, so the cross-fade lines up. */
export function coverFov(fov: number, posterAspect: number, aspect: number) {
  const t = Math.tan((fov * Math.PI) / 360);
  return (Math.atan(aspect > posterAspect ? (t * posterAspect) / aspect : t) * 360) / Math.PI;
}

/** Evening light: lantern key, copper bounce, indigo fill. */
export function EveningLight({ span = 7, strength = 1 }: { span?: number; strength?: number }) {
  return (
    <>
      <ambientLight color="#5a5f86" intensity={0.5 * strength} />
      <directionalLight
        position={[-4.5, 7.5, 4]} color="#ffb86b" intensity={3.6 * strength} castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={5}
        shadow-camera-left={-span} shadow-camera-right={span} shadow-camera-top={span} shadow-camera-bottom={-span} shadow-camera-far={24}
      />
      <directionalLight position={[6, 4, -5]} color="#7f93d8" intensity={1.5 * strength} />
      <directionalLight position={[2, 1, 7]} color="#e0905c" intensity={0.7 * strength} />
      <Environment frames={1} resolution={128}>
        <color attach="background" args={['#3b2f3c']} />
        <Lightformer form="rect" intensity={1.5} color="#ffb27a" position={[0, 6, 0]} scale={[12, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={5} color="#ffc27d" position={[-4, 5, 3]} scale={[5, 2.4, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={7} color="#ffd9a0" position={[3, 6, -2]} scale={1.8} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#5d74b8" position={[6, 2, 4]} scale={[3, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#ffcfa2" position={[0, -3, 5]} scale={[10, 2, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

/** Soft lantern glows behind the table, painted once to a small canvas. */
export function Lanterns({ z = -9, y = 3, width = 26, height = 12, seed = 1 }: { z?: number; y?: number; width?: number; height?: number; seed?: number }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1536;
    c.height = Math.round((1536 * height) / width);
    const g = c.getContext('2d')!;
    const sky = g.createLinearGradient(0, 0, 0, c.height);
    sky.addColorStop(0, '#0a1024');
    sky.addColorStop(0.55, '#141a33');
    sky.addColorStop(0.86, '#3a2530');
    sky.addColorStop(1, '#2a1a22');
    g.fillStyle = sky;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'lighter';
    const r = rng(seed * 101);
    for (let i = 0; i < 26; i++) {
      const x = r() * c.width;
      const cy = c.height * (0.86 - 0.36 * r() * r());
      const rad = c.height * (0.014 + 0.04 * r());
      const a = 0.1 + 0.34 * r() * r();
      const halo = g.createRadialGradient(x, cy, 0, x, cy, rad * 4);
      halo.addColorStop(0, `rgba(255,150,70,${a * 0.34})`);
      halo.addColorStop(1, 'rgba(255,120,50,0)');
      g.fillStyle = halo;
      g.fillRect(x - rad * 4, cy - rad * 4, rad * 8, rad * 8);
      const disc = g.createRadialGradient(x, cy, 0, x, cy, rad);
      disc.addColorStop(0, `rgba(255,186,104,${a * 0.7})`);
      disc.addColorStop(0.82, `rgba(255,176,92,${a})`);
      disc.addColorStop(1, 'rgba(255,160,80,0)');
      g.fillStyle = disc;
      g.fillRect(x - rad, cy - rad, rad * 2, rad * 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [seed, width, height]);
  return (
    <mesh position={[0, y, z]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={map} fog={false} depthWrite={false} />
    </mesh>
  );
}

type SteamProps = { position: [number, number, number]; size?: [number, number]; color?: string; opacity?: number; speed?: number; offset?: number; fade?: React.RefObject<number> };
/** Rising vapour on a card that turns to face the camera. */
export function Steam({ position, size = [1.5, 2.2], color = '#ffe6c8', opacity = 0.32, speed = 1, offset = 0, fade }: SteamProps) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { t: { value: 0 }, o: { value: opacity }, c: { value: new THREE.Color(color) }, s: { value: offset } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: `
          varying vec2 vUv; uniform float t, o, s; uniform vec3 c;
          ${GLOW}
          void main(){
            vec2 p = vUv;
            p.x += (fbm(vec2(p.y * 2.2 - t * .35, s)) - .46) * .55 * p.y;
            float n = fbm(vec2(p.x * 3.4 + s * 5., p.y * 2.1 - t * .42));
            float wisps = smoothstep(.36, .82, n);
            float body = smoothstep(.5, .06, abs(p.x - .5)) * smoothstep(0., .16, p.y) * smoothstep(1., .25, p.y);
            gl_FragColor = vec4(c, wisps * body * o);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [color, opacity, offset],
  );
  useFrame(({ clock, camera }) => {
    mat.uniforms.t.value = (clock.elapsedTime + 20) * speed;
    if (fade) mat.uniforms.o.value = opacity * fade.current;
    ref.current?.rotation.set(0, Math.atan2(camera.position.x - position[0], camera.position.z - position[2]), 0);
  });
  return (
    <mesh ref={ref} position={[position[0], position[1] + size[1] / 2, position[2]]} material={mat} renderOrder={5}>
      <planeGeometry args={size} />
    </mesh>
  );
}

/** Ember shader for instanced coals: dark ash crust over a pulsing glow. */
export function useEmber() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { t: { value: 0 }, boost: { value: 1 } },
        vertexShader: `
          varying vec3 vP; varying vec3 vN;
          void main(){
            vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.);
            vP = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: `
          varying vec3 vP; varying vec3 vN; uniform float t, boost;
          ${GLOW}
          void main(){
            float n = fbm(vP.xz * 5. + vP.y * 4.);
            float pulse = .75 + .25 * sin(t * 1.3 + n * 14. + vP.x * 3.);
            float heat = smoothstep(.3, .66, n) * pulse + .3 * clamp(.35 - vN.y, 0., 1.);
            vec3 ash = vec3(.02, .012, .01) + .045 * max(vN.y, 0.) * vec3(1., .7, .55);
            vec3 hot = mix(vec3(.95, .07, .004), vec3(2.7, .72, .06), smoothstep(.35, 1., heat));
            gl_FragColor = vec4(mix(ash, hot, clamp(heat * 1.25, 0., 1.)) * boost, 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  useFrame(({ clock }) => {
    mat.uniforms.t.value = clock.elapsedTime;
  });
  return mat;
}

type StageProps = {
  active: boolean;
  onReady: () => void;
  pointer: React.RefObject<Pointer>;
  children: ReactNode;
  /** Forces full quality when posters are rendered. */
  capture?: boolean;
  background?: string;
};
export function Stage({ active, onReady, pointer, children, capture, background = '#0b1124' }: StageProps) {
  const bloom = capture || fancy();
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.75]}
      shadows="soft"
      gl={{ antialias: !bloom, powerPreference: 'high-performance', preserveDrawingBuffer: capture, toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ near: 0.1, far: 60 }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <color attach="background" args={[background]} />
      {children}
      {bloom && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1.05} luminanceSmoothing={0.3} radius={0.7} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
      <Ticker active={active} pointer={pointer} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
