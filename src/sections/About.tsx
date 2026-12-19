import { Medallion, StarLattice } from '../components/Motifs';
import { HalalBadge, Reveal } from '../components/ui';
import { business, isSet } from '../content/business';
import { t } from '../content/i18n';

export function About() {
  const photos = isSet(business.photos) ? business.photos : [];
  return (
    <section id="about" className="evening section-pad relative" aria-labelledby="about-title">
      <StarLattice className="absolute inset-0 text-brass opacity-[.11]" />
      <div className="wrap relative grid items-center gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
        <Reveal>
          <h2 id="about-title" className="section-title text-balance">{t.about.title}</h2>
          <div className="mt-7 max-w-[54ch] space-y-5 text-xl leading-relaxed text-cream-soft">
            {t.about.body.map((p) => <p key={p}>{p}</p>)}
            {isSet(business.ownerStory) && <p>{business.ownerStory}</p>}
          </div>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <HalalBadge />
            {business.asianOwnedDisplayConfirmed && <span className="inline-flex items-center font-semibold">{t.footer.asianOwned}</span>}
            {isSet(business.halalCertifier) && <span className="inline-flex items-center">{t.footer.certifiedBy} {business.halalCertifier}</span>}
          </div>
        </Reveal>
        <Reveal delay={0.1} className="medallion-wrap mx-auto w-full max-w-[26rem]">
          <Medallion className="w-full" title={business.name} />
          <span className="light-sweep rounded-full" aria-hidden="true" />
        </Reveal>
        {photos.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
            {photos.map((p) => (
              <li key={p.file}><img src={`${import.meta.env.BASE_URL}photos/${p.file}`} alt={p.alt} loading="lazy" className="aspect-[4/3] w-full rounded-card object-cover" /></li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
