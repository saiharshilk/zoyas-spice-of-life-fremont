import { useEffect, useState } from 'react';
import { business, halalLabel, isSet } from '../content/business';
import { t } from '../content/i18n';
import { BagIcon, MedallionMark, MirrorStitch, PhoneIcon, PinIcon } from './Motifs';

const links = [
  ['#menu', t.nav.menu],
  ['#buffet', t.nav.buffet],
  ['#about', t.nav.about],
  ['#reviews', t.nav.reviews],
  ['#visit', t.nav.visit],
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  return (
    <header className={`site-header ${solid || open ? 'is-solid' : ''}`}>
      <div className="wrap flex h-18 items-center justify-between gap-4">
        <a href="#top" className="flex min-h-11 items-center gap-3 text-cream" aria-label={`${business.name}, ${t.nav.home}`} onClick={() => setOpen(false)}>
          <MedallionMark className="size-11 shrink-0" />
          <span className="font-display text-lg leading-none font-semibold whitespace-nowrap sm:text-xl">{business.name}</span>
        </a>
        <nav aria-label={t.nav.label} className="hidden items-center gap-1 lg:flex">
          {links.map(([href, label]) => <a key={href} href={href} className="nav-link">{label}</a>)}
          <span className="ms-4 inline-flex items-center gap-2 font-semibold text-cream">
            <MirrorStitch className="size-8" />{halalLabel()}
          </span>
        </nav>
        <div className="flex items-center gap-1 lg:hidden">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-cream max-[359px]:hidden">
            <MirrorStitch className="size-7" />{halalLabel()}
          </span>
          <button type="button" className="grid size-11 place-items-center text-cream" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t.nav.close : t.nav.open} onClick={() => setOpen(!open)}>
            <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
      <nav id="mobile-nav" aria-label={t.nav.label} hidden={!open} className="wrap pb-5 lg:hidden">
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)} className="block border-t border-cream/15 py-3 font-display text-2xl text-cream">{label}</a>
        ))}
      </nav>
    </header>
  );
}

/** Sticky bottom bar on phones. */
export function ActionBar() {
  const item = 'flex min-h-14 flex-1 items-center justify-center gap-2 font-semibold';
  return (
    <nav aria-label={t.actions.label} className="action-bar lg:hidden">
      <a href={business.phone.href} className={`${item} bg-pomegranate text-cream`}><PhoneIcon />{t.actions.call}</a>
      <a href={business.directionsUrl} target="_blank" rel="noopener" className={`${item} text-cream`}><PinIcon />{t.actions.directions}</a>
      {isSet(business.orderUrl) && (
        <a href={business.orderUrl} target="_blank" rel="noopener" className={`${item} bg-copper-deep text-cream`}><BagIcon />{t.actions.order}</a>
      )}
    </nav>
  );
}
