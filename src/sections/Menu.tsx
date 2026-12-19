import { MirrorStitch, PhoneIcon } from '../components/Motifs';
import { Button, Phone, Reveal } from '../components/ui';
import { business, isSet } from '../content/business';
import { t } from '../content/i18n';

const orCall = (v: string) => (isSet(v) ? v : t.actions.callForDetails);

function BuffetConfirmed() {
  const { days, times, price } = business.sundayBuffet;
  const rows = [[t.buffet.days, days], [t.buffet.times, times], [t.buffet.price, price]];
  return (
    <section id="buffet" className="day section-pad" aria-labelledby="buffet-title">
      <div className="wrap grid gap-10 lg:grid-cols-2 lg:items-center">
        <Reveal>
          <h2 id="buffet-title" className="section-title">{t.buffet.title}</h2>
          <p className="mt-5 text-lg text-ink-soft">{t.buffet.confirmedBody}</p>
          <Button href={business.phone.href} className="mt-8"><PhoneIcon />{t.actions.call} {business.phone.display}</Button>
        </Reveal>
        <dl className="border-t border-copper/50">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-wrap items-baseline justify-between gap-4 border-b border-copper/50 py-5">
              <dt className="text-ink-soft">{k}</dt><dd className="font-display text-3xl font-semibold">{orCall(v)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function BuffetReported() {
  return (
    <section id="buffet" className="buffet-card" aria-labelledby="buffet-title">
      <div className="kilim-strip" aria-hidden="true" />
      <div className="p-7 lg:p-9">
        <MirrorStitch className="size-12" />
        <h2 id="buffet-title" className="mt-4 font-display text-dish leading-tight font-semibold">{t.buffet.title}</h2>
        <p className="mt-2 font-hand text-2xl text-pomegranate">{t.buffet.reported}</p>
        <p className="mt-4 text-ink-soft">{t.buffet.body}</p>
        <Button href={business.phone.href} tone="copper" className="mt-6"><PhoneIcon />{t.actions.call} <span dir="ltr" className="whitespace-nowrap">{business.phone.display}</span></Button>
      </div>
    </section>
  );
}

function MenuSection({ className = '' }: { className?: string }) {
  const categories = Object.entries(business.menu).filter(([, items]) => items.length > 0);
  return (
    <section id="menu" aria-labelledby="menu-title" className={className}>
      <h2 id="menu-title" className="section-title">{t.menu.title}</h2>
      {categories.length > 0 ? (
        <div className="mt-8 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {categories.map(([name, items]) => (
            <div key={name}>
              <h3 className="border-b border-copper/50 pb-3 font-display text-2xl font-semibold">{name}</h3>
              <ul>
                {items.map((i) => (
                  <li key={i.name} className="py-3">
                    <div className="flex justify-between gap-4 font-semibold"><span>{i.name}</span><span>{i.price}</span></div>
                    {i.description && <p className="text-ink-soft">{i.description}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-5 max-w-[46ch] text-lg text-ink-soft">{t.menu.body}</p>
      )}
      <p className="mt-9 text-lg font-semibold">{t.menu.full} — {t.actions.call.toLowerCase()}</p>
      <Phone className="menu-phone" />
      <p className="mt-5 text-ink-soft"><strong className="font-semibold text-ink">{business.price}</strong> {t.menu.perPerson}</p>
    </section>
  );
}

export function MenuAndBuffet() {
  if (business.sundayBuffetConfirmed) {
    return (
      <>
        <BuffetConfirmed />
        <div className="day-deep section-pad"><Reveal className="wrap"><MenuSection /></Reveal></div>
      </>
    );
  }
  return (
    <div className="day section-pad">
      <div className="wrap grid gap-14 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)] lg:items-center lg:gap-20">
        <Reveal><MenuSection /></Reveal>
        <Reveal delay={0.08}><BuffetReported /></Reveal>
      </div>
    </div>
  );
}
