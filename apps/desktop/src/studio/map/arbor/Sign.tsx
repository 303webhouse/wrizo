// ARBOR'S SIGNS FOR HER PLACES (VISUAL-B; Fable, Dec 23, 9:32 pm: "Arbor's places are yours ... her sign from the Size line ... Arbor's rings and brass pins"; the recipe, section 2; drawn from the Wrizors' own
// scripts: arbormap.py's ring, pin and town, signs.py's side view for a tower, a bridge and a ruin). A place is a plain ring in 2D and a brass pin in 3D until her Card's Size says more; then a drawn town, the
// same in both, worked out from the place's own name, so it is always the same and no two match. The sign stands on its point; it takes no press of its own (the Card's box does) and says nothing to a
// reader (the box names it).
import { useId, type ReactNode } from 'react';
import type { SignKind } from '../../../store/placeSigns';

export interface ArborSignProps {
  kind: SignKind;
  name: string;
  view?: '3d';
  /** zoomed far out: only where it is */
  dot?: boolean;
  /** half the sign's own width, as the Board lays it, and the screen's scale over the zoom */
  half: number;
  k: number;
}

const f = (v: number): string => v.toFixed(1);
/** Arbor's hand is larger than Machina's squares, as the Wrizors drew it (pins a little over, towns about half again) */
const HAND = 1.3;
/** how far to each side the drawing reaches at k = 1, so its name can stand clear of it (`half`: the sign's own box, as the Board lays it) */
export const arborReach = (kind: SignKind, half: number): number => (kind === 'plain' ? 9 : kind === 'tower' ? 8 : kind === 'bridge' || kind === 'ruin' ? half + 3 : half + 4) * HAND;
/** the same numbers for the same name, on every device */
function dice(name: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < name.length; i += 1) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619); }
  let s = h >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const HOUSES: Partial<Record<SignKind, number>> = { hamlet: 2, village: 4, town: 6, city: 9 };

interface Hand { ink: string; cream: string; roof: string }
const FLAT: Hand = { ink: '#3E2D1F', cream: '#EFE4CB', roof: '#E6D6B0' }, RAISED: Hand = { ink: '#241A10', cream: '#EFE4CB', roof: '#C9A46B' };

/** where, and nothing about what */
const ring = (P: Hand, r = 6.6) => <><circle r={r} fill={P.cream} stroke={P.ink} strokeWidth={1.9} /><circle r={r * 0.38} fill={P.ink} /></>;

/** a brass pin seen from above and a little in front: its point is the place */
function Pin({ id }: { id: string }) {
  const R = 7.6, hx = -3.2, hy = -19;
  return (<>
    <defs>
      <radialGradient id={`${id}b`} cx="0.36" cy="0.3" r="0.78"><stop offset="0" stopColor="#FFEFB4" /><stop offset="0.3" stopColor="#E2B557" /><stop offset="0.66" stopColor="#A97524" /><stop offset="0.9" stopColor="#6A440F" /><stop offset="1" stopColor="#94671F" /></radialGradient>
      <linearGradient id={`${id}s`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#7A5417" /><stop offset="0.42" stopColor="#F3D892" /><stop offset="1" stopColor="#5E3B0D" /></linearGradient>
    </defs>
    <path d="M0 0L21 8.6" stroke="#140A04" strokeWidth={3.4} strokeLinecap="round" opacity={0.3} />
    <ellipse cx={24} cy={9.8} rx={8} ry={4.8} fill="#140A04" opacity={0.3} transform="rotate(18 24 9.8)" />
    <path d={`M${f(hx - 1.5)} ${f(hy + 5)}L0 0L${f(hx + 1.7)} ${f(hy + 5)}Z`} fill={`url(#${id}s)`} stroke="#3A2208" strokeWidth={0.5} />
    <ellipse cx={0} cy={0.3} rx={2.2} ry={1.2} fill="#1D0F05" opacity={0.7} />
    <ellipse cx={hx + 0.3} cy={hy + R * 0.74} rx={4.3} ry={2.4} fill="#8A5E1C" stroke="#4A2E0A" strokeWidth={0.6} />
    <circle cx={hx} cy={hy} r={R} fill={`url(#${id}b)`} stroke="#4A2E0A" strokeWidth={0.8} />
    <ellipse cx={hx - 2.5} cy={hy - 3} rx={2.3} ry={1.6} fill="#FFF8DC" opacity={0.92} transform={`rotate(-32 ${f(hx - 2.5)} ${f(hy - 3)})`} />
  </>);
}

/** a tower drawn from the side: a spire, or battlements */
function tower(P: Hand, x: number, base: number, w: number, high: number, spire: boolean, key: string): ReactNode {
  const q = (w * 2.5) / 5;
  return (
    <g key={key} stroke={P.ink} strokeWidth={0.95} strokeLinejoin="round">
      <path d={`M${f(x - w)} ${f(base)}L${f(x - w * 0.86)} ${f(base - high)}H${f(x + w * 0.86)}L${f(x + w)} ${f(base)}Z`} fill={P.cream} />
      <path d={`M${f(x + w * 0.1)} ${f(base)}V${f(base - high)}H${f(x + w * 0.86)}L${f(x + w)} ${f(base)}Z`} fill={P.ink} fillOpacity={0.6} stroke="none" />
      {spire ? (<>
        <path d={`M${f(x - w * 1.25)} ${f(base - high)}L${f(x)} ${f(base - high - w * 3.5)}L${f(x + w * 1.25)} ${f(base - high)}Z`} fill={P.roof} />
        <path d={`M${f(x + w * 0.1)} ${f(base - high)}V${f(base - high - w * 3.3)}L${f(x + w * 1.25)} ${f(base - high)}Z`} fill={P.ink} fillOpacity={0.6} stroke="none" />
      </>) : <path d={`M${f(x - w * 1.25)} ${f(base - high)}v${f(-w * 0.95)}h${f(q)}v${f(w * 0.5)}h${f(q)}v${f(-w * 0.5)}h${f(q)}v${f(w * 0.5)}h${f(q)}v${f(-w * 0.5)}h${f(q)}v${f(w * 0.95)}Z`} fill={P.cream} />}
    </g>
  );
}

/** a town of houses from the side, worked out from its own name; a tower from village up. Its width, and what to draw */
function town(P: Hand, kind: SignKind, name: string): { wide: number; drawing: ReactNode } {
  const r = dice(name), n = HOUSES[kind] ?? 2, widths = Array.from({ length: n }, () => 6.2 + r() * 2.6), wide = widths.reduce((a, b) => a + b, 0) * 0.86;
  const tw = kind === 'hamlet' ? -1 : 1 + Math.floor(r() * (n - 1)), base = -5.5;
  const bits: { depth: number; node: ReactNode }[] = [];
  let q = -wide / 2;
  widths.forEach((w, i) => {
    const h = 5.2 + r() * 2.2, g = 4 + r() * 1.6, x0 = q, x1 = q + w, mid = x0 + w * 0.42, top = base - h, dy = -1.6 + r() * 2.2;
    if (i === tw) bits.push({ depth: -40, node: tower(P, x0 + w * 0.5, base + dy - 1.5, 2.5, 13.5 + r() * 3, r() < 0.62, `t${i}`) });
    bits.push({ depth: dy, node: (
      <g key={i} stroke={P.ink} strokeWidth={0.9} strokeLinejoin="round">
        <path d={`M${f(x0)} ${f(base + dy)}V${f(top + dy)}L${f(x0 + w * 0.21)} ${f(top + dy - g)}L${f(mid)} ${f(top + dy)}V${f(base + dy)}Z`} fill={P.cream} />
        <path d={`M${f(x0 + w * 0.21)} ${f(top + dy - g)}H${f(x1 - w * 0.12)}L${f(x1)} ${f(top + dy)}H${f(mid)}Z`} fill={P.roof} />
        <path d={`M${f(mid)} ${f(top + dy)}H${f(x1)}V${f(base + dy)}H${f(mid)}Z`} fill={P.cream} />
        <path d={[0.22, 0.42, 0.62, 0.82].map((t) => `M${f(mid + (x1 - mid) * t)} ${f(top + dy + 0.6)}V${f(base + dy - 0.4)}`).join('')} strokeWidth={0.62} />
      </g>
    ) });
    q += w * 0.86;
  });
  const drawing = <>
    {bits.sort((a, b) => a.depth - b.depth).map((b) => b.node)}
    <path d={[0, 1, 2, 3].map((i) => `M${f(wide * 0.46 + i * 1.7)} ${f(base - (3.4 - i * 0.7))}l3.4 ${f(3.6 - i * 0.5)}`).join('')} stroke={P.ink} strokeWidth={0.7} strokeLinecap="round" />
    <circle r={2.7} fill={P.cream} stroke={P.ink} strokeWidth={1.4} /><circle r={0.9} fill={P.ink} />
  </>;
  return { wide, drawing };
}

const bridge = (P: Hand) => <g stroke={P.ink} strokeWidth={0.95} strokeLinejoin="round" strokeLinecap="round">
  <path d="M-23 3V-3.5Q0 -14.5 23 -3.5V3H17.5A7 7.5 0 0 0 3.3 1H-3.3A7 7.5 0 0 0 -17.5 3Z" fill={P.cream} />
  <path d="M-23 -.8Q0 -11.6 23 -.8" fill="none" strokeWidth={0.76} />
  <path d="M3.3 1A7 7.5 0 0 1 17.5 3H15A5.6 6 0 0 0 5.2 1ZM-17.5 3A7 7.5 0 0 1 -3.3 1H-5.2A5.6 6 0 0 0 -15 3Z" fill={P.ink} fillOpacity={0.6} stroke="none" />
</g>;
const ruin = (P: Hand) => <g stroke={P.ink} strokeWidth={0.95} strokeLinejoin="round">
  <path d="M-17 -5V-12.5L-14.8 -16.5L-12.8 -13L-11 -19.5L-8.5 -21.5L-7 -18.5V-5Z" fill={P.cream} />
  <path d="M-10.5 -5V-19.8L-8.5 -21.5L-7 -18.5V-5Z" fill={P.ink} fillOpacity={0.6} stroke="none" />
  <path d="M-7 -14.5Q-2.5 -21 2.3 -16.5L1 -14.2Q-2.6 -17.4 -7 -10.5Z" fill={P.cream} />
  <path d="M7.5 -5V-20L9.3 -25.5L11 -22L12.8 -24V-5Z" fill={P.cream} />
  <path d="M10.6 -5V-22.6L11 -22L12.8 -24V-5Z" fill={P.ink} fillOpacity={0.6} stroke="none" />
  <circle r={2.7} fill={P.cream} strokeWidth={1.4} />
</g>;

export default function ArborSign({ kind, name, view, dot, half, k }: ArborSignProps) {
  const id = `wzpin${useId().replace(/[^a-zA-Z0-9]/g, '')}`, P = view === '3d' ? RAISED : FLAT, side = half * 2 * k;
  let drawing: ReactNode, scale = 1;
  if (dot) drawing = ring(P, 3.8);
  else if (kind === 'plain') drawing = view === '3d' ? <Pin id={id} /> : ring(P);
  else if (kind === 'tower') drawing = <>{tower(P, 0, -5, 5.4, 25, false, 't')}<path d="M-1.7 -5V-9.2a1.7 1.7 0 0 1 3.4 0V-5Z" fill={P.ink} /><circle r={2.7} fill={P.cream} stroke={P.ink} strokeWidth={1.4} /></>;
  else if (kind === 'bridge') { drawing = bridge(P); scale = (half * 2 + 6) / 46; }
  else if (kind === 'ruin') { drawing = ruin(P); scale = (half * 2 + 6) / 30; }
  else { const t = town(P, kind, name); drawing = t.drawing; scale = (half * 2 + 8) / Math.max(t.wide, 16); }
  return (
    <svg className="wz-place-sign wz-place-sign--arbor" data-sign-hand="arbor" viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`} width={side} height={side} aria-hidden="true" style={{ overflow: 'visible' }}>
      <g transform={`scale(${(scale * (dot ? 1 : HAND)).toFixed(3)})`}>{drawing}</g>
    </svg>
  );
}
