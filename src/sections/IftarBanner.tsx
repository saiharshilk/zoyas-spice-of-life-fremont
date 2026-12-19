import { StarLattice } from '../components/Motifs';
import { business, isSet } from '../content/business';
import { t } from '../content/i18n';

/** Shown only when iftarEnabled is true. Dates and times always come from the owner. */
export function IftarBanner() {
  if (!business.iftarEnabled) return null;
  const { dates, times, price } = business.iftar;
  const details = [dates, times, price].filter((v) => isSet(v));
  return (
    <section data-iftar aria-labelledby="iftar-title" className="relative overflow-hidden bg-pomegranate text-cream">
      <StarLattice className="absolute inset-0 text-brass opacity-20" />
      <div className="wrap relative flex flex-wrap items-center justify-center gap-x-8 gap-y-1 pt-24 pb-6 text-center">
        <h2 id="iftar-title" className="font-display text-2xl font-semibold">{t.iftar.title}</h2>
        <p>{details.length ? details.join(' · ') : <a className="underline" href={business.phone.href}>{t.actions.callForDetails}</a>}</p>
      </div>
    </section>
  );
}
