/** Dev only (not part of the build): renders scenes full-window so scripts/posters.mjs can photograph them. */
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import { Medallion, PatternDefs, KilimBand } from '../components/Motifs';
import { business } from '../content/business';
import '../index.css';
import type { Kebab } from '../sections/Favorites';
import GrillScene from '../three/GrillScene';
import HeroScene from '../three/HeroScene';
import TeaScene from '../three/TeaScene';
import { biryani, chapliPatty, crumbs, flatbread, palaw, skewer } from '../three/food';
import { EveningLight, Lanterns, Stage, Steam, usePointer } from '../three/stage';
import { bowl, cloth, platter, table } from '../three/ware';

const q = new URLSearchParams(location.search);
const scene = q.get('scene') ?? 'hero';
const stage = q.get('stage') ?? 'full';
const done = () => setTimeout(() => ((window as unknown as { __ready: boolean }).__ready = true), 500);

function Plate({ dish }: { dish: string }) {
  const g = useMemo(() => {
    const g = new THREE.Group();
    g.add(table(16, 9), cloth(14.5, 4.9));
    const set = new THREE.Group();
    set.position.y = 0.06;
    if (dish === 'palaw') {
      const r = palaw(1.36, 0.82, 3000);
      r.position.y = 0.06;
      set.add(platter(1.55), r);
    } else if (dish === 'biryani') {
      const b = biryani(0.98, 0.52, 2200);
      b.position.y = 0.42;
      set.add(bowl(1.04, 0.52), b);
      set.scale.setScalar(1.28);
    } else if (dish === 'chapli') {
      set.add(platter(1.5));
      [[-0.5, 0.3, 0.16], [0.52, 0.2, 0.2], [0.02, -0.42, 0.26], [0.1, 0.62, 0.34]].forEach(([x, z, y], i) => {
        const p = chapliPatty(i + 1);
        p.scale.setScalar(1.22);
        p.position.set(x, y, z);
        p.rotation.set(i === 3 ? 0.14 : 0.05, i * 1.5, 0.05);
        set.add(p);
      });
    } else {
      const lamb = dish === 'lamb-platter';
      const p = platter(1.62);
      p.scale.set(1.12, 1, 0.92);
      set.add(p);
      const b = flatbread(1.0, 2);
      b.position.y = 0.04;
      b.scale.set(1.25, 1, 0.95);
      set.add(b);
      const n = lamb ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const s = skewer(lamb ? 'lamb' : 'afghan', lamb ? 5 : 6, i + 2);
        s.position.set(0, 0.46, (i - (n - 1) / 2) * 0.46);
        s.rotation.y = Math.PI / 2 + (i % 2 ? 0.06 : -0.04);
        set.add(s);
      }
    }
    g.add(set, crumbs([[-2.1, 1.5], [2.2, 1.3]]));
    return g;
  }, [dish]);
  useFrame(({ camera, size }) => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(0.7, 4.3, 5.6);
    c.lookAt(0, 0.42, 0);
    c.fov = 32;
    c.aspect = size.width / size.height;
    c.updateProjectionMatrix();
  });
  return <><primitive object={g} /><Steam position={[0, 0.7, 0]} size={[2, 2.4]} opacity={0.3} /></>;
}

function App() {
  const pointer = usePointer();
  if (scene === 'hero' || scene === 'og') {
    const el = <HeroScene active onReady={done} progress={{ current: Number(q.get('p') ?? 0) }} stage={stage} capture />;
    if (scene === 'hero') return el;
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {el}
        <PatternDefs />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-start', gap: 34, padding: '44px 56px', color: '#fbf4e6' }}>
          <Medallion className="size-44 shrink-0" />
          <div style={{ paddingTop: 18 }}>
            <p className="font-display" style={{ fontSize: 82, lineHeight: 1, fontWeight: 600, letterSpacing: '-.02em' }}>{business.name}</p>
            <p style={{ fontSize: 31, marginTop: 16 }}>{business.foodSummary} in {business.address.city}, {business.address.region}</p>
          </div>
        </div>
        <div style={{ position: 'absolute', insetInline: 0, bottom: 0 }}><KilimBand /></div>
      </div>
    );
  }
  if (scene === 'grill') return <GrillScene active onReady={done} kebab={(q.get('kebab') ?? 'lamb') as Kebab} onSwap={() => {}} capture />;
  if (scene === 'tea') return <TeaScene active onReady={done} capture />;
  return (
    <Stage active onReady={done} pointer={pointer} capture>
      <EveningLight span={4} />
      <Lanterns z={-7} y={3} />
      <Plate dish={scene} />
    </Stage>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
