import { KilimBand, MedallionMark } from '../components/Motifs';
import { addressLine, business, isSet } from '../content/business';
import { t } from '../content/i18n';

export function Footer() {
  return (
    <footer className="bg-indigo-deep text-cream-soft">
      <KilimBand />
      <div className="wrap flex flex-col gap-6 py-12 pb-32 sm:flex-row sm:items-start lg:pb-12">
        <MedallionMark className="size-16 shrink-0" />
        <div className="space-y-2">
          <p className="text-lg text-cream">
            {business.name} · <a className="foot-link" href={business.directionsUrl} target="_blank" rel="noopener">{addressLine()}</a> · <a className="foot-link whitespace-nowrap" href={business.phone.href}><span dir="ltr">{business.phone.display}</span></a>
          </p>
          {isSet(business.socials) && (
            <ul className="flex flex-wrap gap-5">{business.socials.map((s) => <li key={s.url}><a className="foot-link" href={s.url} target="_blank" rel="noopener">{s.label}</a></li>)}</ul>
          )}
          <p><a className="foot-link" href={business.googleMapsUrl} target="_blank" rel="noopener">{t.footer.listing}</a>. {t.footer.pictures}</p>
          {!business.isApprovedByOwner && <p data-concept>{t.footer.concept(business.name)}</p>}
        </div>
      </div>
    </footer>
  );
}
