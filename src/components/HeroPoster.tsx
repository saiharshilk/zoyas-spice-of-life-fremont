import type { MotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useState } from 'react';
import clothD from '../assets/posters/hero-cloth-d.webp';
import clothM from '../assets/posters/hero-cloth-m.webp';
import fullD from '../assets/posters/hero-full-d.webp';
import fullM from '../assets/posters/hero-full-m.webp';
import topD from '../assets/posters/hero-top-d.webp';
import topM from '../assets/posters/hero-top-m.webp';

export const PORTRAIT = '(max-aspect-ratio: 9/10)';

function Layer({ d, mob, className, priority }: { d: string; mob: string; className: string; priority?: boolean }) {
  return (
    <picture>
      <source media={PORTRAIT} srcSet={mob} width={900} height={1500} />
      <img src={d} width={1920} height={1080} alt="" className={`hero-layer ${className}`} fetchPriority={priority ? 'high' : 'auto'} decoding={priority ? 'sync' : 'async'} />
    </picture>
  );
}

/**
 * The load choreography, from stills of the real 3D scene: the cloth wipes in, then each dish
 * opens in turn. It runs on every device without waiting for WebGL.
 */
export function HeroPoster({ topOpacity }: { topOpacity: MotionValue<number> }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(true);
    window.addEventListener('scroll', on, { once: true, passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className="hero-poster">
      <Layer d={clothD} mob={clothM} className="hero-cloth" />
      <Layer d={fullD} mob={fullM} className="hero-dishes" priority />
      {scrolled && (
        <m.div style={{ opacity: topOpacity }} className="absolute inset-0">
          <Layer d={topD} mob={topM} className="" />
        </m.div>
      )}
    </div>
  );
}
