// FLUX'S SIGNS FOR HER PLACES (VISUAL-B; Fable, Dec 23, 9:32 pm: "Flux's points as the Wrizors drew them"; the Wrizors' own scripts: ways.py's flat Flux and maps.py's raised one for a point, signs.py's lit
// wire for the rest). A place with no size is a point of light: a lit diamond in 2D, a diamond on the ground with a lit stem in 3D. Where her Size line says more, small buildings of lit wire seen from
// above and a little to one side, the same every time. It takes no press of its own (the Card's box does) and says nothing to a reader (the box names it).
import type { ReactNode } from 'react';
import type { SignKind } from '../../../store/placeSigns';

export interface FluxSignProps {
  kind: SignKind;
  view?: '3d';
  /** zoomed far out: only where it is */
  dot?: boolean;
  /** half the sign's own width, as the Board lays it, and the screen's scale over the zoom */
  half: number;
  k: number;
}

const HI = '#A9ECFF', WIRE = '#7FE3FF', DARK = '#0B1624';
const f = (v: number): string => v.toFixed(1);

/** how far to each side the drawing reaches at k = 1, so its name can stand clear of it */
export const fluxReach = (kind: SignKind): number => (kind === 'city' ? 34 : kind === 'town' ? 32 : kind === 'bridge' ? 20 : kind === 'village' ? 20 : kind === 'hamlet' ? 15 : 9);

const glow = (r: number) => <circle r={r} fill={HI} fillOpacity={0.5} style={{ filter: 'blur(2.4px)' }} />;
/** where, and nothing about what */
function point(view: '3d' | undefined, dot: boolean): ReactNode {
  if (dot) return <>{glow(6)}<circle r={2.4} fill="#FFFFFF" /></>;
  if (view !== '3d') return <>{glow(11.9)}<path d="M-7 0L0 -7L7 0L0 7Z" fill={DARK} stroke={HI} strokeWidth={1.8} /><circle r={2.2} fill="#FFFFFF" /></>;
  return <>{glow(10.2)}<path d="M0 0V-30" stroke={HI} strokeWidth={1.4} opacity={0.9} /><path d="M-6 0L0 -3.7L6 0L0 3.7Z" fill={DARK} stroke={HI} strokeWidth={1.8} /><circle cy={-32} r={3.2} fill="#FFFFFF" /></>;
}

/** a building of lit wire: its foot w square and h high, seen from above and a little to one side */
const project = (a: number, b: number, z: number): [number, number] => [a * 0.87 - b * 0.87, (a + b) * 0.5 - z];
function block(x: number, y: number, w: number, h: number, key: number, broken = false): ReactNode {
  const c = [[0, 0, 0], [w, 0, 0], [w, w, 0], [0, w, 0]].map(([a, b, z]) => project(a, b, z)), t = [[0, 0, h], [w, 0, h], [w, w, h], [0, w, h]].map(([a, b, z]) => project(a, b, z));
  const at = (q: [number, number]) => `${f(x + q[0])} ${f(y + q[1])}`;
  if (broken) return <g key={key} fill="none" stroke={WIRE} strokeWidth={1.3}>
    <path d={`M${at(c[1])}L${at(c[2])}L${at(c[3])}`} />
    <path d={`M${at(c[2])}V${f(y + c[2][1] - h * 0.9)}M${at(c[1])}V${f(y + c[1][1] - h * 0.45)}M${at(c[3])}V${f(y + c[3][1] - h * 0.28)}`} />
  </g>;
  return <g key={key} stroke={WIRE} strokeWidth={1.3} strokeLinejoin="round">
    <path d={`M${at(t[0])}L${at(t[1])}L${at(c[1])}L${at(c[2])}L${at(c[3])}L${at(t[3])}Z`} fill="#0B2436" stroke="none" />
    <path d={`M${at(t[0])}L${at(t[1])}L${at(t[2])}L${at(t[3])}Z`} fill="rgba(127,227,255,.26)" />
    <path d={`M${at(t[1])}L${at(c[1])}L${at(c[2])}L${at(c[3])}L${at(t[3])}M${at(t[2])}L${at(c[2])}`} fill="none" />
  </g>;
}

const BLOCKS: Partial<Record<SignKind, [number, number, number, number][]>> = {
  hamlet: [[-7, -3, 8, 6], [6, 1, 8, 8]],
  village: [[0, -11, 8, 10], [-12, -4, 8, 7], [12, -4, 8, 8], [0, 3, 8, 6]],
  town: [[0, -14, 8, 20], [-12, -8, 8, 9], [12, -8, 8, 13], [-23, -2, 8, 6], [0, -1, 8, 10], [23, -2, 8, 7]],
  city: [[0, -14, 7, 17], [-11, -8, 7, 11], [11, -8, 7, 21], [-22, -2, 7, 7], [0, -2, 7, 14], [22, -2, 7, 9], [-11, 4, 7, 8], [11, 4, 7, 5.5], [0, 10, 7, 4]],
  tower: [[0, -2, 8, 30]],
};

export default function FluxSign({ kind, view, dot, half, k }: FluxSignProps) {
  const side = half * 2 * k;
  let drawing: ReactNode;
  if (dot || kind === 'plain') drawing = point(view, !!dot);
  else if (kind === 'bridge') drawing = <g fill="none" stroke={WIRE}><path d="M-20 4Q0 -13 20 4M-20 8Q0 -9 20 8" strokeWidth={1.5} /><path d={[-20, -13, -6.5, 0, 6.5, 13, 20].map((x) => `M${x} ${f(4 - (1 - (x / 20) * (x / 20)) * 8.5)}v4`).join('')} strokeWidth={1.1} /></g>;
  else if (kind === 'ruin') drawing = <>{block(-7, -3, 8, 14, 0, true)}{block(9, -1, 8, 9, 1, true)}</>;
  else drawing = (BLOCKS[kind] ?? []).map((b, i) => block(b[0], b[1], b[2], b[3], i));
  return (
    <svg className="wz-place-sign wz-place-sign--flux" data-sign-hand="flux" viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`} width={side} height={side} aria-hidden="true" style={{ overflow: 'visible' }}>
      <g style={kind === 'plain' || dot ? undefined : { filter: 'drop-shadow(0 0 2.5px #2AB8F0)' }}>{drawing}</g>
    </svg>
  );
}
