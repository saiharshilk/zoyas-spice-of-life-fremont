import { useId, useRef } from 'react';
import { useInView } from '../lib/hooks';
import { BAND_H, BAND_W, bandPaths } from '../lib/kilim';

/** Shared pattern definitions. Rendered once, at the top of the page. */
export function PatternDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="kilim" width={BAND_W * 2} height={BAND_H * 2} patternUnits="userSpaceOnUse">
          <g transform="scale(2)" shapeRendering="crispEdges">
            {bandPaths().map((p) => <path key={p.color} fill={p.color} d={p.d} />)}
          </g>
        </pattern>
        <radialGradient id="copper" cx="36%" cy="28%" r="80%">
          <stop offset="0" stopColor="#f3c19a" />
          <stop offset=".3" stopColor="#cd8050" />
          <stop offset=".68" stopColor="#9a532b" />
          <stop offset="1" stopColor="#5e2d15" />
        </radialGradient>
        <pattern id="dimples" width="14" height="12" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3" r="2.8" fill="#fff" opacity=".1" />
          <circle cx="4.3" cy="3.8" r="2.4" fill="#4a210d" opacity=".16" />
          <circle cx="10.5" cy="9" r="2.8" fill="#fff" opacity=".1" />
          <circle cx="11.3" cy="9.8" r="2.4" fill="#4a210d" opacity=".16" />
        </pattern>
      </defs>
    </svg>
  );
}

const ROWS = 5;
/** Full-width kilim band. Weft lines run back and forth to weave it in. */
export function KilimBand({ className = '' }: { className?: string }) {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const woven = useInView(ref, '0px 0px -8% 0px', true);
  const h = BAND_H * 2;
  return (
    <svg ref={ref} className={`kilim-weave ${woven ? 'is-woven' : ''} ${className}`} width="100%" height={h} aria-hidden="true" focusable="false">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height={h}>
        {Array.from({ length: ROWS }, (_, i) => (
          <line
            key={i}
            x1={i % 2 ? '100%' : '0'} x2={i % 2 ? '0' : '100%'}
            y1={(i + 0.5) * (h / ROWS)} y2={(i + 0.5) * (h / ROWS)}
            stroke="#fff" strokeWidth={h / ROWS + 0.6} pathLength={1}
            style={{ transitionDelay: `${i * 90}ms` }}
          />
        ))}
      </mask>
      <rect width="100%" height={h} fill="url(#kilim)" mask={`url(#${id})`} />
    </svg>
  );
}

/** Star built from rotated squares: 2 squares = 8 points, 3 squares = 12 points. */
export function Star({ points = 8, r = 10, ...rest }: { points?: 8 | 12; r?: number } & Omit<React.SVGProps<SVGGElement>, 'points' | 'r'>) {
  const n = points / 4;
  const s = r * Math.SQRT1_2;
  return (
    <g {...rest}>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={-s} y={-s} width={s * 2} height={s * 2} transform={`rotate(${(90 / n) * i})`} />
      ))}
    </g>
  );
}

export function StarLattice({ className = '' }: { className?: string }) {
  const id = useId();
  return (
    <svg className={className} width="100%" height="100%" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="120" height="120" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            {[[0, 0], [120, 0], [0, 120], [120, 120]].map(([x, y]) => (
              <Star key={`${x}-${y}`} points={8} r={38} transform={`translate(${x} ${y})`} />
            ))}
            <Star points={12} r={38} transform="translate(60 60)" />
            <circle cx="60" cy="60" r="13" />
            <path d="M38 0H82M38 120H82M0 38V82M120 38V82" />
            <path d="M27 27 33 33M93 27 87 33M27 93 33 87M93 93 87 87" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function PomegranateMark(props: React.SVGProps<SVGGElement>) {
  return (
    <g {...props}>
      <path d="M-5-17-7.5-25-2.8-21 0-27 2.8-21 7.5-25 5-17Z" fill="#7d1022" />
      <path d="M0-18C12-18 18-9 18 1 18 12 10 19 0 19S-18 12-18 1C-18-9-12-18 0-18Z" fill="#a3182f" />
      <path d="M1-11C9-11 13-5 13 2S8 14 1 14C-5 11-7 6-7 1S-5-8 1-11Z" fill="#fbf4e6" />
      {[[2, -6], [7, -3], [-1, -1], [4, 1], [9, 3], [0, 5], [5, 7], [2, 11]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="2.4" fill="#c0392b" />
      ))}
      <path d="M-12-6C-10-11-7-13-4-14" stroke="#e8798a" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Small medallion for the nav: copper, star and pomegranate only, so it reads at 44px. */
export function MedallionMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true" focusable="false">
      <circle r="49" fill="url(#copper)" />
      <circle r="49" fill="url(#dimples)" />
      <circle r="42" fill="none" stroke="#f3d9a0" strokeWidth="1.5" strokeDasharray="2.5 2.6" />
      <Star points={8} r={37} fill="#17213a" />
      <PomegranateMark transform="translate(0 2) scale(1.02)" />
    </svg>
  );
}

/** Full logo medallion. */
export function Medallion({ className = '', title }: { className?: string; title?: string }) {
  const id = useId();
  return (
    <svg viewBox="-200 -200 400 400" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <path id={id} d="M-148 0A148 148 0 0 0 148 0" />
      </defs>
      <circle r="198" fill="#4a210d" />
      <circle r="194" fill="url(#copper)" />
      <circle r="194" fill="url(#dimples)" />
      <circle r="184" fill="none" stroke="#f3d9a0" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
      <circle r="124" fill="#17213a" stroke="#f3d9a0" strokeWidth="2.5" />
      <circle r="116" fill="none" stroke="#c9a050" strokeWidth="1" opacity=".7" />
      <Star points={12} r={113} fill="none" stroke="#c9a050" strokeWidth="1" opacity=".38" />
      <PomegranateMark transform="translate(0 -52) scale(1.45)" />
      <text textAnchor="middle" y="40" fontFamily="var(--font-display)" fontStyle="italic" fontWeight="600" fontSize="68" fill="#fbf4e6">Zoya’s</text>
      <Star points={8} r={10} fill="#c9a050" transform="translate(0 74)" />
      <text fontFamily="var(--font-display)" fontWeight="700" fontSize="31" letterSpacing="7" fill="#fff3dc">
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle" dominantBaseline="middle">SPICE OF LIFE</textPath>
      </text>
      <g fill="#f3d9a0">
        {[-150, -120, -90, -60, -30].map((a, i) => (
          <Star key={a} points={8} r={i === 2 ? 12 : 7} transform={`rotate(${a}) translate(154 0)`} />
        ))}
      </g>
    </svg>
  );
}

/** Mirror-and-thread embroidery: a small mirror held by stitched rings. */
export function MirrorStitch({ className = '', tone = '#c9a050' }: { className?: string; tone?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true" focusable="false">
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="0" cy="-14" rx="2.5" ry="4.6" fill={i % 2 ? '#c0392b' : tone} transform={`rotate(${i * 30})`} />
      ))}
      <circle r="9.5" fill="#26508f" />
      <circle r="8" fill="none" stroke="#fbf4e6" strokeWidth="1.6" strokeDasharray="1.8 1.6" />
      <circle r="5.4" fill="#e8edf3" />
      <path d="M-3 1.5 1.5-3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

type IconProps = { className?: string };
const icon = (children: React.ReactNode) =>
  function Icon({ className = 'size-5' }: IconProps) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        {children}
      </svg>
    );
  };
export const PhoneIcon = icon(<path d="M6.5 3.5h3l1.6 4.2-2.1 1.5a12 12 0 0 0 5.8 5.8l1.5-2.1 4.2 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" />);
export const PinIcon = icon(<><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.800 12 21 12 21Z" /><circle cx="12" cy="9.500" r="2.5" /></>);
export const BagIcon = icon(<><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></>);
export const ChaiIcon = icon(<><path d="M7 10h10l-1.200 10H8.200L7 10Z" /><path d="M7.500 14h9M10 7c-1-1.300 1-2 0-3.500M14 7c-1-1.300 1-2 0-3.500" /></>);
export const PlateIcon = icon(<><path d="M3 15h18M5 15c.5 3 3 4.500 7 4.500s6.500-1.500 7-4.500" /><path d="M6.500 12a5.500 4.500 0 0 1 11 0" /></>);
