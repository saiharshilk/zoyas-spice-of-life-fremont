import { lazy, type ReactNode } from 'react';
import teaPoster from '../assets/posters/tea.webp';
import { BagIcon, KilimBand, PinIcon, PlateIcon } from '../components/Motifs';
import { Scene3D } from '../components/Scene3D';
import { Button, CopyButton, Phone, Reveal } from '../components/ui';
import { addressLine, business, cityLine, isSet, mapEmbedUrl, type WeeklyHours } from '../content/business';
import { t } from '../content/i18n';
import { useOpenStatus } from '../lib/hooks';
import { DAYS, formatTime, type OpenStatus } from '../lib/hours';

const TeaScene = lazy(() => import('../three/TeaScene'));

function StatusBadge({ status }: { status: OpenStatus }) {
  const text = status.open
    ? `${t.visit.openNow} ${t.visit.until} ${formatTime(status.until)}`
    : status.next
      ? `${t.visit.closedNow}, ${t.visit.opens} ${status.next.today ? '' : `${t.visit.days[status.next.day]} `}${formatTime(status.next.time)}`
      : t.visit.closedNow;
  return <p data-open-status className={`mb-3 inline-block rounded-md px-3 py-1 font-semibold ${status.open ? 'bg-cardamom text-ink' : 'bg-cream/15'}`}>{text}</p>;
}

function HoursTable({ hours }: { hours: WeeklyHours }) {
  const order = [...DAYS.slice(1), DAYS[0]];
  return (
    <table className="w-full max-w-sm text-start">
      <thead className="sr-only"><tr><th scope="col">{t.visit.day}</th><th scope="col">{t.visit.hours}</th></tr></thead>
      <tbody>
        {order.map((d) => {
          const r = hours[d];
          return (
            <tr key={d} className="border-b border-cream/15">
              <th scope="row" className="py-1.5 pe-6 text-start font-normal">{t.visit.days[d]}</th>
              <td className="py-1.5">{r === 'closed' ? t.visit.closed : r.map((x) => `${formatTime(x.open)} – ${formatTime(x.close)}`).join(', ')}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="border-t border-cream/20 py-6">
    <dt className="mb-1.5 text-copper-light">{label}</dt>
    <dd>{children}</dd>
  </div>
);

const serviceIcon = [PlateIcon, BagIcon, PinIcon];

export function Visit() {
  const status = useOpenStatus();
  return (
    <section id="visit" className="evening" aria-labelledby="visit-title">
      <KilimBand />
      <div className="grid lg:grid-cols-2">
        <Scene3D
          scene={TeaScene}
          sceneProps={{}}
          poster={<img src={teaPoster} alt="" width={1080} height={1200} loading="lazy" decoding="async" className="size-full object-cover" />}
          label={t.visit.sceneLabel}
          className="aspect-square w-full lg:aspect-auto lg:min-h-[46rem]"
          steam={[{ x: 58, y: 52 }]}
        >
          {status?.open && <p className="open-plaque">{t.visit.openNow}</p>}
        </Scene3D>
        <Reveal className="visit-details">
          <h2 id="visit-title" className="section-title">{t.visit.title}</h2>
          <dl className="mt-8">
            <Row label={t.visit.address}>
              <a href={business.directionsUrl} target="_blank" rel="noopener" className="font-display text-dish leading-tight font-semibold underline-offset-8 hover:underline">
                {business.address.street},<br />{cityLine()}
              </a>
              {business.landmarkConfirmed && <p className="mt-2 text-cream-soft">{business.landmark}</p>}
              {isSet(business.neighborhood) && <p className="mt-2 text-cream-soft">{business.neighborhood}</p>}
              <p className="mt-3 text-cream-soft">{t.visit.plusCode}: <span dir="ltr">{business.plusCode}</span></p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button href={business.directionsUrl} external><PinIcon />{t.actions.getDirections}</Button>
                <CopyButton text={addressLine()} />
              </div>
            </Row>
            <Row label={t.visit.hours}>
              {status && <StatusBadge status={status} />}
              {isSet(business.hours) ? <HoursTable hours={business.hours} /> : <p className="text-xl font-medium">{business.hoursFallback}</p>}
            </Row>
            <Row label={t.visit.phone}>
              <Phone className="inline-flex min-h-11 items-center font-display text-3xl font-semibold underline-offset-8 hover:underline" />
              <p className="font-hand text-2xl text-copper-light">{t.visit.callAhead}</p>
            </Row>
            <Row label={t.visit.services}>
              <ul className="mt-1 flex flex-wrap gap-x-7 gap-y-3">
                {business.services.map((s, i) => {
                  const Icon = serviceIcon[i] ?? PlateIcon;
                  return <li key={s} className="inline-flex items-center gap-2 font-medium"><Icon className="size-6 text-brass" />{s}</li>;
                })}
              </ul>
            </Row>
          </dl>
        </Reveal>
      </div>
      <iframe
        title={`${t.visit.mapTitle} ${business.name}, ${addressLine()}`}
        src={mapEmbedUrl()}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-[26rem] w-full border-0 bg-indigo-raised"
        allowFullScreen
      />
    </section>
  );
}
