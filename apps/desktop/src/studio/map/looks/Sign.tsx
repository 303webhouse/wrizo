// HER PLACES' SIGNS IN INK AND WASH, SEA CHART AND HEX (MAPS; Fable, Dec 23, 10:24 pm; terrain brief, part F; the Wrizors' 8-looks signs.py and their three maps). A place is a ring until her
// Card's Size line says more; then drawn from the side with a pen and a brush in Ink and Wash, from straight above in the Sea Chart, cut in black in Hex. The same every time: a town of houses is
// worked out from the place's own name. The sign stands on its point; it takes no press of its own (the Card's box does) and says nothing to a reader (the box names it).
import { useId, type ReactNode } from 'react';
import type { SignKind } from '../../../store/placeSigns';

export type Hand = 'ink' | 'chart' | 'hex';
export const lookHand = (look: string | undefined): Hand | null => (look === 'ink' || look === 'chart' || look === 'hex' ? look : null);
/** the recipe's names, at a 2560 screen; their faces and colours are in map-looks.css */
export const lookLettering = (hand: Hand): number => (hand === 'ink' ? 23 : hand === 'chart' ? 21 : 20);

/** how far each drawing reaches from its point at k = 1: to each side, and above */
const REACH: Record<Hand, Record<SignKind, readonly [number, number]>> = {
  ink: { plain: [6.6, 6.6], hamlet: [10, 19], village: [18, 31], town: [27, 31], city: [42, 34], tower: [10, 36], bridge: [23, 13], ruin: [19, 27] },
  chart: { plain: [5.5, 5.5], hamlet: [8, 7], village: [16, 9], town: [19, 15], city: [32, 25], tower: [5, 22], bridge: [19, 7], ruin: [15, 12] },
  hex: { plain: [6.6, 6.6], hamlet: [10, 10], village: [14, 15], town: [20, 19], city: [24, 28], tower: [6, 11], bridge: [18, 8], ruin: [17, 11] },
};
/** how much further a name stands than the plan put it, so that it clears the drawing: beside one wider than its press, and over a tall one (at k = 1; `half`: the press's own, as the Board lays it) */
export function lookClear(hand: Hand, kind: SignKind, half: number, name: { anchor: string; dy: number }): { x: number; y: number } {
  const [side, up] = REACH[hand][kind], out = Math.max(0, side - half), over = Math.max(0, up - half);
  return { x: name.anchor === 'start' ? out : name.anchor === 'end' ? -out : 0, y: name.anchor === 'middle' && name.dy < 0 ? -over : 0 };
}

const f = (v: number): string => v.toFixed(1);
/** the same numbers for the same name, on every device */
function dice(name: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < name.length; i += 1) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619); }
  let s = h >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** where, and nothing about what: a ring with its middle, as their maps drew every place (on Hex's wooden board a little larger) */
function ring(hand: Hand, solid: boolean, s: number): ReactNode {
  const [r, dot, paper, ink, line] = hand === 'ink' ? [5.6, 2, '#F7F1E3', '#2B2320', 2] : hand === 'chart' ? [4.6, 1.5, '#F6F4EA', '#1F2428', 1.7] : [solid ? 6.6 : 5.6, 2.3, '#F8F4E8', '#2C2A24', 2];
  return <g data-ring=""><circle r={r * s} fill={paper} stroke={ink} strokeWidth={line * s} /><circle r={dot * s} fill={ink} /></g>;
}

// ---- Ink and Wash: from the side, in pen and thin wash ----
const INK = '#2B2320', WALL = '#F7F0E0', ROOF = '#B98B6C', SHADE = 'rgba(96,98,104,.42)', SW = 0.95;
type Pt = readonly [number, number];
/** a closed shape whose corners waver a little, as their pen did: each by where it is, so it is the same every time */
const pen = (pts: readonly Pt[]): string => `M${pts.map(([x, y]) => `${f(x + 0.7 * Math.sin(x * 0.29 + y * 0.17))} ${f(y + 0.7 * Math.sin(x * 0.13 - y * 0.31 + 1.7))}`).join('L')}Z`;
const inkDot = <g><circle r={2.7} fill="#F8F2E3" stroke={INK} strokeWidth={1.4} /><circle r={0.9} fill={INK} /></g>;
function inkTower(x: number, base: number, w: number, high: number, spire: boolean, key: string): ReactNode {
  const top = base - high, q = w / 2, m = top - w * 0.95;
  return (
    <g key={key} data-tower="" stroke={INK} strokeWidth={SW} strokeLinejoin="round">
      <path d={pen([[x - w, base], [x - w * 0.86, top], [x + w * 0.86, top], [x + w, base]])} fill={WALL} />
      <path d={pen([[x + w * 0.1, base], [x + w * 0.1, top], [x + w * 0.86, top], [x + w, base]])} fill={SHADE} stroke="none" />
      {spire ? (<>
        <path d={pen([[x - w * 1.25, top], [x, top - w * 3.5], [x + w * 1.25, top]])} fill={ROOF} />
        <path d={pen([[x + w * 0.1, top], [x + w * 0.1, top - w * 3.3], [x + w * 1.25, top]])} fill={SHADE} stroke="none" />
      </>) : (<>
        <path d={pen([[x - w * 1.25, top], [x - w * 1.25, m], [x - w * 1.25 + q, m], [x - w * 1.25 + q, m + w / 2], [x - w * 1.25 + 2 * q, m + w / 2], [x - w * 1.25 + 2 * q, m], [x - w * 1.25 + 3 * q, m], [x - w * 1.25 + 3 * q, m + w / 2], [x - w * 1.25 + 4 * q, m + w / 2], [x - w * 1.25 + 4 * q, m], [x + w * 1.25, m], [x + w * 1.25, top]])} fill={WALL} />
        <path d={`M${f(x + w * 0.15)} ${f(top)}v${f(-w * 0.45)}h${f(w * 1.1)}v${f(w * 0.45)}Z`} fill={SHADE} stroke="none" />
      </>)}
    </g>
  );
}
type House = readonly [number, number, number];   // its left, how far it sits below the row, its width
const INK_HOUSES: Partial<Record<SignKind, House[]>> = {
  hamlet: [[-7, 0, 7.6], [1, 0.6, 8]],
  village: [[-17, 0.3, 7.4], [-9.5, -0.8, 8.2], [-1, 0.5, 7.2], [8.5, -0.4, 7.8]],
  town: [[-26, 0, 7.4], [-18.5, -1.2, 8.2], [-10, 0.4, 7.4], [-2, -0.9, 8.4], [8, 0.3, 7.4], [16, -0.6, 8]],
  city: [[-37, 0.2, 7.4], [-29, -1.2, 8], [-21, 0.4, 7.6], [-13, -1, 8.2], [-4, 0.5, 7.4], [4.5, -1.2, 8.4], [14, 0.3, 7.4], [22, -1, 8], [30, 0.4, 7.6]],
};
/** the house a spire rises behind, from village up */
const TOWER_AT: Partial<Record<SignKind, number>> = { village: 2, town: 3, city: 4 };
function inkSign(kind: SignKind, name: string): ReactNode {
  if (kind === 'tower') {
    return (<>
      {inkTower(0, -5, 5.4, 25, false, 't')}
      <path d="M-1.7 -5V-9.2a1.7 1.7 0 0 1 3.4 0V-5Z" fill={INK} />
      <path d="M-1.6 -17v3.6M-1.6 -25v2.6" stroke={INK} strokeWidth={SW * 1.15} strokeLinecap="round" />
      <path d="M-9 -4.6h18" stroke={INK} strokeWidth={SW * 0.8} strokeLinecap="round" />
      {inkDot}
    </>);
  }
  if (kind === 'bridge') {
    return (<g stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-23 3V-3.5Q0 -14.5 23 -3.5V3H17.5A7 7.5 0 0 0 3.3 1H-3.3A7 7.5 0 0 0 -17.5 3Z" fill={WALL} />
      <path d="M-23 -.8Q0 -11.6 23 -.8" fill="none" strokeWidth={SW * 0.8} />
      <path d="M3.3 1A7 7.5 0 0 1 17.5 3H15A5.6 6 0 0 0 5.2 1ZM-17.5 3A7 7.5 0 0 1 -3.3 1H-5.2A5.6 6 0 0 0 -15 3Z" fill={SHADE} stroke="none" />
      <path d="M-19 -1.3l.5 2.2M-12 -4.6l.3 2M0 -8.6v2.2M12 -4.6l-.3 2M19 -1.3l-.5 2.2" fill="none" strokeWidth={SW * 0.6} />
    </g>);
  }
  if (kind === 'ruin') {
    return (<g stroke={INK} strokeWidth={SW} strokeLinejoin="round">
      <path d="M-17 -5V-12.5L-14.8 -16.5L-12.8 -13L-11 -19.5L-8.5 -21.5L-7 -18.5V-5Z" fill={WALL} />
      <path d="M-10.5 -5V-19.8L-8.5 -21.5L-7 -18.5V-5Z" fill={SHADE} stroke="none" />
      <path d="M-7 -14.5Q-2.5 -21 2.3 -16.5L1 -14.2Q-2.6 -17.4 -7 -10.5Z" fill={WALL} />
      <path d="M7.5 -5V-20L9.3 -25.5L11 -22L12.8 -24V-5Z" fill={WALL} />
      <path d="M10.6 -5V-22.6L11 -22L12.8 -24V-5Z" fill={SHADE} stroke="none" />
      <path d="M-3.5 -4.8a2 1.5 0 0 1 4 0ZM1.6 -4.8a1.5 1.2 0 0 1 3 0ZM15 -4.8a1.9 1.5 0 0 1 3.8 0Z" fill={WALL} strokeWidth={SW * 0.85} />
      <path d="M-14 -9h2.2M9 -11.5h1.8M9 -16h1.8" fill="none" strokeWidth={SW * 0.7} />
      {inkDot}
    </g>);
  }
  const r = dice(name);
  const list = INK_HOUSES[kind] ?? INK_HOUSES.hamlet!, tw = TOWER_AT[kind] ?? -1;
  const bits: { depth: number; node: ReactNode }[] = [];
  list.forEach(([x, dy, w], i) => {
    const h = 5.4 + r() * 1.8, g = 4.2 + r() * 1.3, b = -5.5 + dy, m = x + w * 0.42, top = b - h;
    bits.push({ depth: dy, node: (
      <g key={i} data-house="" stroke={INK} strokeWidth={SW} strokeLinejoin="round">
        <path d={pen([[x, b], [x, top], [x + w * 0.21, top - g], [m, top], [m, b]])} fill={WALL} />
        <path d={pen([[x + w * 0.21, top - g], [x + w * 0.9, top - g], [x + w, top], [m, top]])} fill={ROOF} />
        <path d={pen([[m, top], [x + w, top], [x + w, b], [m, b]])} fill={WALL} />
        <path d={pen([[m, top], [x + w, top], [x + w, b], [m, b]])} fill={SHADE} stroke="none" />
      </g>
    ) });
    if (i === tw) bits.push({ depth: -30, node: inkTower(x + 3.4, b - 1, 2.6, kind !== 'city' ? 14 : 17, true, 's') });
    if (kind === 'city' && (i === 1 || i === 7)) bits.push({ depth: -29, node: inkTower(x + 4, b - 1, 2.5, 13, false, `t${i}`) });
  });
  return (<>
    {bits.sort((a, b) => a.depth - b.depth).map((bit) => bit.node)}
    {kind === 'city' && (<>
      <g data-walls="" fill={WALL} stroke={INK} strokeWidth={SW} strokeLinejoin="round">
        <path d="M-41 -4.5V-9.5h4v1.4h3v-1.4h4v1.4h3v-1.4h4v1.4h3v-1.4h3.5V-4.5Z" />
        <path d="M7 -4.5V-9.5h4v1.4h3v-1.4h4v1.4h3v-1.4h4v1.4h3v-1.4h4V-4.5Z" />
      </g>
      {inkTower(-8, -4.3, 2.7, 9, false, 'a')}{inkTower(6, -4.3, 2.7, 9, false, 'b')}
      <path d="M-3.6 -4.5V-7a2.6 2.6 0 0 1 5.2 0V-4.5Z" fill={INK} stroke={INK} strokeWidth={SW * 0.5} />
    </>)}
    {inkDot}
  </>);
}

// ---- the Sea Chart: from straight above ----
const CINK = '#1E2A33';
type Block = readonly Pt[];
const TOWN_BLOCKS: Block[] = [[[-19, -9], [-8, -13], [-5, -4], [-17, -1]], [[-5, -14], [6, -14], [7, -5], [-2, -4.5]], [[9, -13], [19, -9], [17, -1], [9, -4.5]], [[-16, 2], [-4, -1], [-1, 8], [-13, 10]], [[1, -2], [16, 2], [12, 11], [3, 9]]];
const CITY_BLOCKS: Block[] = [...TOWN_BLOCKS, [[-32, -5], [-22, -8], [-19, 1], [-29, 4]], [[22, -7], [32, -3], [29, 6], [20, 2]], [[-10, 13], [0, 11], [2, 19], [-7, 20]], [[-12, -24], [0, -25], [2, -17], [-9, -16]]];
const poly = (pts: Block): string => `M${pts.map(([x, y]) => `${x} ${y}`).join('L')}Z`;
/** a house on the chart: a small dark square, set a little askew */
const mark = (x: number, y: number) => <rect key={`${x},${y}`} data-mark="" x={x - 2.2} y={y - 2.2} width={4.4} height={4.4} fill={CINK} transform={`rotate(18 ${x} ${y})`} />;
function chartSign(kind: SignKind, id: string): ReactNode {
  if (kind === 'tower') {
    return (<g data-tower="">
      <path d="M-3.6 0L-2.7 -17H-4.3V-20.5H4.3V-17H2.7L3.6 0" fill="#F6F4EA" stroke={CINK} strokeWidth={1.3} strokeLinejoin="round" />
      <circle r={3.4} fill="#F6F4EA" stroke={CINK} strokeWidth={1.3} /><circle r={1} fill={CINK} />
    </g>);
  }
  if (kind === 'bridge') {
    return (<>
      <path d="M-15 -2.6H15V2.6H-15Z" fill="#E9D9AE" />
      <path d="M-18.5 -6L-15 -2.6H15L18.5 -6M-18.5 6L-15 2.6H15L18.5 6" fill="none" stroke={CINK} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" />
    </>);
  }
  if (kind === 'ruin') {
    return (<g fill="none" stroke={CINK} strokeWidth={1} strokeDasharray="2.2 2.2" strokeLinejoin="round">
      <path d={poly([[-15, -8], [-3, -11], [0, 0], [-12, 3]])} /><path d={poly([[3, -9], [14, -6], [11, 5], [2, 2]])} />
    </g>);
  }
  if (kind === 'hamlet') return <>{mark(-5, 2)}{mark(5, -3)}</>;
  if (kind === 'village') return <>{mark(-13, 3)}{mark(-5, -5)}{mark(-1, 5)}{mark(7, -4)}{mark(13, 5)}</>;
  return (<>
    <defs><pattern id={id} width={2.6} height={2.6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={2.6} height={2.6} fill="#EBD9AC" /><path d="M0 0H2.6" stroke={CINK} strokeWidth={1.1} /></pattern></defs>
    {(kind === 'city' ? CITY_BLOCKS : TOWN_BLOCKS).map((b, i) => <path key={i} data-block="" d={poly(b)} fill={`url(#${id})`} stroke={CINK} strokeWidth={1} strokeLinejoin="round" />)}
  </>);
}

// ---- Hex: cut in black, a thin edge of paper round each ----
const HINK = '#2C2A24', HPAPER = '#F1E8CC';
const HEX_HOUSES: Partial<Record<SignKind, Pt[]>> = {
  hamlet: [[-5, 0], [5, 1]],
  village: [[-3, -6], [7, -5], [-9, 2], [2, 3]],
  town: [[-7, -9], [3, -10], [-14, -1], [-4, 0], [7, -1], [15, 1]],
  city: [[-5, -9.5], [6, -9], [-14, 0], [-4, 1], [6.5, 0.5], [15.5, 2], [-9, 10.5], [2, 11.5], [11.5, 12]],
};
const cut = { fill: HINK, stroke: HPAPER, strokeWidth: 0.9, strokeLinejoin: 'round' as const };
function hexSign(kind: SignKind): ReactNode {
  if (kind === 'tower') return <g data-tower="" transform="translate(0 8)"><path d="M-4.6 0L-3.5 -12.5H-5.2V-18h2.2v2h1.9v-2h2.2v2h1.9v-2h2.2V-12.5H3.5L4.6 0Z" {...cut} /></g>;
  if (kind === 'bridge') {
    return (<>
      <path d="M-14 -3.6H14V3.6H-14Z" fill={HPAPER} />
      <path d="M-17.5 -7.5L-13.5 -3.6H13.5L17.5 -7.5M-17.5 7.5L-13.5 3.6H13.5L17.5 7.5" fill="none" stroke={HINK} strokeWidth={2.1} strokeLinejoin="round" strokeLinecap="round" />
    </>);
  }
  if (kind === 'ruin') {
    return (<g transform="translate(0 8)">
      <path d="M-9.6 0V-9.8L-7.9 -12.6L-6.2 -8.6L-4.2 -13.9L-2.3 -7.2L-.6 -5V0Z" {...cut} />
      <path d="M4 0V-15.6L5.8 -18.6L7.3 -15L9 -16.6V0Z" {...cut} />
      <path d="M-.2 0a1.9 1.9 0 0 1 3.7 0ZM10.6 0a2 2 0 0 1 3.9 0Z" fill={HINK} />
    </g>);
  }
  return (<>
    {(HEX_HOUSES[kind] ?? HEX_HOUSES.hamlet!).map(([x, y], i) => <path key={i} data-house="" d={`M${f(x - 3.8)} ${f(y)}V${f(y - 4.8)}H${f(x - 4.7)}L${f(x)} ${f(y - 8.8)}L${f(x + 4.7)} ${f(y - 4.8)}H${f(x + 3.8)}V${f(y)}Z`} {...cut} />)}
    {kind === 'city' && <path data-six="" d="M0 -27L23.4 -13.5V13.5L0 27L-23.4 13.5V-13.5Z" fill="none" stroke={HINK} strokeWidth={2.4} strokeLinejoin="round" />}
  </>);
}

const drawn = (hand: Hand, kind: SignKind, name: string, id: string): ReactNode => (hand === 'ink' ? inkSign(kind, name) : hand === 'chart' ? chartSign(kind, id) : hexSign(kind));

export interface LookSignProps {
  hand: Hand;
  kind: SignKind;
  name: string;
  view?: '3d';
  /** zoomed far out: only where it is */
  dot?: boolean;
  /** half the sign's own width, as the Board lays it, and the screen's scale over the zoom */
  half: number;
  k: number;
}

export default function LookSign({ hand, kind, name, view, dot, half, k }: LookSignProps) {
  const id = `wzhat${useId().replace(/[^a-zA-Z0-9]/g, '')}`, side = half * 2 * k, solid = view === '3d';
  let drawing: ReactNode;
  if (dot) drawing = ring(hand, solid, 0.62);
  else if (kind === 'plain') drawing = ring(hand, solid, 1);
  else drawing = drawn(hand, kind, name, id);
  return (
    <svg className={`wz-place-sign wz-place-sign--${hand}`} data-sign-hand={hand} viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`} width={side} height={side} aria-hidden="true" style={{ overflow: 'visible', ...(solid ? { filter: `drop-shadow(${f(1.8 * k)}px ${f(2.8 * k)}px ${f(1.4 * k)}px rgba(0,0,0,.34))` } : {}) }}>
      {drawing}
    </svg>
  );
}
