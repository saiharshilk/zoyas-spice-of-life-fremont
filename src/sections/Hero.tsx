import { useMotionValue, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { lazy, useCallback, useEffect, useRef, useState } from 'react';
import { HeroPoster } from '../components/HeroPoster';
import { PhoneIcon, PinIcon } from '../components/Motifs';
import { Scene3D } from '../components/Scene3D';
import { Button, RatingBadge } from '../components/ui';
import { business, confirmedCuisine, halalLabel, isSet } from '../content/business';
import { t } from '../content/i18n';

const HeroScene = lazy(() => import('../three/HeroScene'));

type IOSOrientation = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const scrollYProgress = useMotionValue(0);
  useEffect(() => {
    const on = () => {
      const el = ref.current!;
      const run = el.offsetHeight - innerHeight; // 0 when the hero is not pinned (reduced motion)
      const v = run > 1 ? Math.min(1, Math.max(0, (scrollY - el.offsetTop) / run)) : 0;
      progress.current = v;
      scrollYProgress.set(v);
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => {
      removeEventListener('scroll', on);
      removeEventListener('resize', on);
    };
  }, [scrollYProgress]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.45], [0, -60]);
  const textVisibility = useTransform(scrollYProgress, (v) => (v > 0.45 ? 'hidden' : 'visible'));
  const topOpacity = useTransform(scrollYProgress, [0.25, 0.8], [0, 1]);

  const [askTilt, setAskTilt] = useState(false);
  const onLive = useCallback(() => {
    if (!('DeviceOrientationEvent' in window) || !matchMedia('(pointer: coarse)').matches) return;
    setAskTilt(typeof (DeviceOrientationEvent as IOSOrientation).requestPermission === 'function');
  }, []);

  const cuisine = confirmedCuisine();
  const line = cuisine ? `${cuisine} · ${business.foodSummary}` : business.foodSummary;
  const sub = [
    ...business.services.map((s) => (/delivery/i.test(s) ? t.hero.delivery : s)),
    business.price,
    halalLabel(),
  ];

  return (
    <section ref={ref} id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero-stage">
        <Scene3D
          scene={HeroScene}
          sceneProps={{ progress }}
          poster={<HeroPoster topOpacity={topOpacity} />}
          label={t.hero.sceneLabel}
          className="h-full w-full"
          steam={[{ x: 52, y: 52 }, { x: 30, y: 56 }, { x: 70, y: 54 }]}
          onLive={onLive}
        />
        <m.div style={{ opacity: textOpacity, y: textY, visibility: textVisibility }} className="hero-copy">
          <div className="wrap">
            <h1 id="hero-title" className="hero-title">{business.name}</h1>
            {business.nativeScriptConfirmed && isSet(business.nativeScriptName) && (
              <p lang={business.nativeScriptName.lang} dir={business.nativeScriptName.dir} className="mt-2 text-2xl text-copper-light">
                {business.nativeScriptName.text}
              </p>
            )}
            <div className="mt-4 flex flex-col gap-3 lg:mt-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xl font-medium text-cream sm:text-2xl">{line} {t.hero.inCity} {business.address.city}</p>
                <p className="mt-1.5 text-cream-soft">
                  {sub.map((s, i) => <span key={s}>{i > 0 && ' · '}<span className="whitespace-nowrap">{s}</span></span>)}
                </p>
                <RatingBadge className="pointer-events-auto mt-1 lg:mt-2" />
              </div>
              <div className="pointer-events-auto flex flex-wrap items-center gap-3">
                <Button href={business.directionsUrl} external><PinIcon />{t.actions.getDirections}</Button>
                <Button href={business.phone.href} tone="ghost"><PhoneIcon />{t.actions.call} <span dir="ltr" className="whitespace-nowrap max-sm:sr-only">{business.phone.display}</span></Button>
                {isSet(business.orderUrl) && <Button href={business.orderUrl} tone="copper" external>{t.actions.orderOnline}</Button>}
              </div>
            </div>
          </div>
        </m.div>
        {askTilt && (
          <button
            type="button"
            className="btn btn-ghost absolute end-5 bottom-24"
            onClick={async () => {
              await (DeviceOrientationEvent as IOSOrientation).requestPermission?.().catch(() => 'denied');
              setAskTilt(false);
            }}
          >
            {t.hero.tilt}
          </button>
        )}
      </div>
    </section>
  );
}
