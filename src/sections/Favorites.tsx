import { lazy, useState } from 'react';
import grillAfghan from '../assets/posters/grill-afghan.webp';
import grillChapli from '../assets/posters/grill-chapli.webp';
import grillLamb from '../assets/posters/grill-lamb.webp';
import afghan from '../assets/posters/dish-afghan-kabab.webp';
import biryani from '../assets/posters/dish-biryani.webp';
import chapli from '../assets/posters/dish-chapli.webp';
import platter from '../assets/posters/dish-lamb-platter.webp';
import palaw from '../assets/posters/dish-palaw.webp';
import { KilimBand, MirrorStitch, PhoneIcon } from '../components/Motifs';
import { Scene3D } from '../components/Scene3D';
import { Button, Reveal } from '../components/ui';
import { business, isSet, type Dish, type DishId } from '../content/business';
import { t } from '../content/i18n';

const GrillScene = lazy(() => import('../three/GrillScene'));
const art: Record<DishId, string> = { palaw, 'lamb-platter': platter, chapli, 'afghan-kabab': afghan, biryani };

function DishCard({ dish, wide }: { dish: Dish; wide?: boolean }) {
  const photo = isSet(dish.photo) ? `${import.meta.env.BASE_URL}photos/${dish.photo}` : null;
  return (
    <article className="dish-card group h-full">
      <div className="kilim-strip" aria-hidden="true" />
      <div className={`relative overflow-hidden bg-indigo-deep ${wide ? 'aspect-[4/3] lg:aspect-auto lg:h-[26rem]' : 'aspect-[4/3]'}`}>
        <img src={photo ?? art[dish.id]} alt={photo ? dish.name : ''} width={960} height={720} loading="lazy" decoding="async" className="dish-art" />
        {!photo && <span className="absolute start-4 bottom-3 rounded-md bg-indigo-deep/80 px-2.5 py-1 text-sm text-cream">{t.favorites.photoSoon}</span>}
        <span className="light-sweep" aria-hidden="true" />
      </div>
      <div className="p-6 lg:p-7">
        {dish.signature && (
          <p className="mb-2 flex items-center gap-2 font-caps text-sm font-bold text-copper-deep">
            <MirrorStitch className="size-7" />{t.favorites.signature}
          </p>
        )}
        <h3 className="font-display text-dish leading-tight font-semibold text-balance">{dish.name}</h3>
        <p className="mt-2 max-w-[44ch] text-ink-soft">{dish.descriptor}</p>
        {dish.madeToOrderNote && <p className="mt-3 font-hand text-2xl text-pomegranate">{t.favorites.madeToOrder}</p>}
      </div>
    </article>
  );
}

export type Kebab = 'lamb' | 'chapli' | 'afghan';
const KEBABS: Kebab[] = ['lamb', 'chapli', 'afghan'];
const grillPoster: Record<Kebab, string> = { lamb: grillLamb, chapli: grillChapli, afghan: grillAfghan };

function Grill() {
  const [kebab, setKebab] = useState<Kebab>('lamb');
  const next = () => setKebab((k) => KEBABS[(KEBABS.indexOf(k) + 1) % KEBABS.length]);
  return (
    <section className="evening" aria-labelledby="grill-title">
      <KilimBand />
      <div className="grid items-stretch lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="grill-copy">
          <h2 id="grill-title" className="section-title">{t.grill.title}</h2>
          <p className="mt-5 max-w-[34ch] text-lg text-cream-soft">{t.grill.body}</p>
          <fieldset className="mt-8">
            <legend className="mb-3 font-semibold">{t.grill.choose}</legend>
            <div className="flex flex-wrap gap-2">
              {KEBABS.map((k) => (
                <button key={k} type="button" aria-pressed={kebab === k} onClick={() => setKebab(k)} className="btn btn-toggle">{t.grill[k]}</button>
              ))}
            </div>
          </fieldset>
          <Button href={business.phone.href} className="mt-8"><PhoneIcon />{t.actions.call} <span dir="ltr" className="whitespace-nowrap">{business.phone.display}</span></Button>
        </div>
        <Scene3D
          scene={GrillScene}
          sceneProps={{ kebab, onSwap: next }}
          poster={<img src={grillPoster[kebab]} alt="" width={1280} height={960} loading="lazy" decoding="async" className="size-full object-cover" />}
          label={`${t.grill.sceneLabel} ${t.grill[kebab]}.`}
          className="aspect-[4/3] w-full lg:aspect-auto lg:min-h-[40rem]"
          steam={[{ x: 30, y: 30 }, { x: 55, y: 26 }, { x: 72, y: 34 }]}
        />
      </div>
      <KilimBand />
    </section>
  );
}

export function Favorites() {
  const [first, second, ...rest] = business.dishes;
  return (
    <>
      <section className="day section-pad" aria-labelledby="favorites-title">
        <div className="wrap">
          <Reveal className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
            <div>
              <p className="font-hand text-3xl text-copper-deep">{t.favorites.eyebrow}</p>
              <h2 id="favorites-title" className="section-title">{t.favorites.title}</h2>
            </div>
            <p className="max-w-[46ch] text-lg text-ink-soft">{t.favorites.intro}</p>
          </Reveal>
          <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-12">
            <Reveal className="lg:col-span-7"><DishCard dish={first} wide /></Reveal>
            <Reveal className="lg:col-span-5" delay={0.08}><DishCard dish={second} wide /></Reveal>
            {rest.map((d, i) => <Reveal key={d.id} className="lg:col-span-4" delay={i * 0.06}><DishCard dish={d} /></Reveal>)}
          </div>
          <p className="mt-8 text-ink-soft">{t.favorites.also}: {business.alsoMentioned.join(', ')}.</p>
        </div>
      </section>
      <Grill />
    </>
  );
}
