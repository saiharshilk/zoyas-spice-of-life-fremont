import * as m from 'motion/react-m';
import { useState, type ReactNode } from 'react';
import { business, halalLabel } from '../content/business';
import { t } from '../content/i18n';
import { MirrorStitch } from './Motifs';

type ButtonProps = {
  href: string;
  tone?: 'pomegranate' | 'copper' | 'ghost';
  external?: boolean;
  children: ReactNode;
  className?: string;
};
export function Button({ href, tone = 'pomegranate', external, children, className = '' }: ButtonProps) {
  return (
    <a href={href} className={`btn btn-${tone} ${className}`} {...(external && { target: '_blank', rel: 'noopener' })}>
      {children}
    </a>
  );
}

/** Rises 24px and fades in, once. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <m.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}

export function RatingBadge({ className = '' }: { className?: string }) {
  const { value, count, asOf } = business.rating;
  return (
    <a href={business.googleMapsUrl} target="_blank" rel="noopener" className={`rating ${className}`} aria-label={t.reviews.ratingLabel(value, count, asOf)}>
      {t.reviews.ratingText(value, count, asOf)}
    </a>
  );
}

export function HalalBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold ${className}`}>
      <MirrorStitch className="size-8 shrink-0" />
      {halalLabel()}
    </span>
  );
}

export function Phone({ className = '' }: { className?: string }) {
  return (
    <a href={business.phone.href} className={className}>
      <span dir="ltr" className="whitespace-nowrap">{business.phone.display}</span>
    </a>
  );
}

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('ok');
    } catch {
      setState('fail');
    }
    setTimeout(() => setState('idle'), 2400);
  };
  const label = { idle: t.visit.copy, ok: t.visit.copied, fail: t.visit.copyFailed }[state];
  return (
    <button type="button" onClick={copy} className="btn btn-ghost">
      <span aria-live="polite">{label}</span>
    </button>
  );
}
