import { RatingBadge, Reveal } from '../components/ui';
import { business, type Review } from '../content/business';
import { t } from '../content/i18n';

function Panel({ review, large }: { review: Review; large?: boolean }) {
  return (
    <figure className={`kilim-panel ${large ? 'kilim-panel-lg' : ''}`}>
      <div className="kilim-strip" aria-hidden="true" />
      <div className="flex flex-1 flex-col justify-between gap-6 p-6 lg:p-8">
        <blockquote className={`font-display text-balance ${large ? 'text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.15]' : 'text-[1.375rem] leading-snug'}`}>“{review.quote}”</blockquote>
        <figcaption><span className="font-semibold">{review.author}</span><span className="text-ink-soft">, {review.source}</span></figcaption>
      </div>
      <div className="kilim-strip" aria-hidden="true" />
      <div className="fringe" aria-hidden="true" />
    </figure>
  );
}

export function Reviews() {
  const [first, ...rest] = business.reviews;
  return (
    <section id="reviews" className="day-deep section-pad" aria-labelledby="reviews-title">
      <div className="wrap">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="reviews-title" className="section-title">{t.reviews.title}</h2>
          <RatingBadge className="rating-day" />
        </Reveal>
        <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-7 lg:row-span-2"><Panel review={first} large /></Reveal>
          <Reveal className="lg:col-span-5" delay={0.06}><Panel review={rest[0]} /></Reveal>
          <Reveal className="lg:col-span-5" delay={0.1}><Panel review={rest[1]} /></Reveal>
          <Reveal className="lg:col-span-12"><Panel review={rest[2]} /></Reveal>
        </div>
        <a href={business.googleMapsUrl} target="_blank" rel="noopener" className="text-link mt-8">{t.reviews.readAll(business.rating.count)}</a>
      </div>
    </section>
  );
}
