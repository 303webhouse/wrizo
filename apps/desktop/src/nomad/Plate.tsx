import { useId } from 'react';
import '../styles/nomad-tile.css';
import { glyphByName } from './glyphs';
import { NEW_LAND } from './newLand';

// NOMAD'S TILE (S5; brief: "in its own look"). The splash's picture at rest: dry channels in the sand that split and rejoin toward the horizon, one brass route changing sides at each stage, the five stage
// glyphs of the registry set along it, smaller as they go. The narrow pop-out's short card has no height for that, so it carries the same five in one row. Fetched only where the tile shows (components/ThemePicker NomadPlate). No colour here: styles/nomad-tile.css gives it Nomad's day or night.
type Pt = [number, number];
const W = 120, H = 56, HORIZON = 3;   // about the tile's own pixels, so a glyph keeps its size on screen
type Node = { name: string; x: number; y: number; size: number };
const NODES: Node[] = [
  { name: 'Ideas', x: 28, y: 45, size: 17 },
  { name: 'Text', x: 92, y: 36, size: 14 },
  { name: 'Feedback', x: 38, y: 26, size: 11.5 },
  { name: 'Page', x: 78, y: 17.5, size: 9.5 },
  { name: 'Final draft', x: 60, y: 9, size: 8 },
];
const at = (i: number): Pt => [NODES[i].x, NODES[i].y];
const keep = (v: number, hi: number, lo: number) => Math.round(Math.max(lo, Math.min(hi, v)) * 10) / 10;

// one channel: it leaves its start and reaches its end sideways, bowed left (a negative `bow`) or right, winding as water does on flat ground
function channel(a: Pt, b: Pt, bow: number): string {
  const c = (p: Pt) => `${keep(p[0] + bow, W - 1, 1)} ${keep(p[1], H - 1, HORIZON)}`;
  return `M${a[0]} ${a[1]} C${c(a)} ${c(b)} ${b[0]} ${b[1]}`;
}
const ROUTE = [-12, 14, -10, 8];                       // the brass route's bow at each stage: alternating
const BESIDE = [[14, -26], [-16, 24], [18, -22], [-10, 15]];   // the dry channels of the same stage
const WIDE = [1.7, 1.45, 1.2, 1];                      // nearer is wider
const DRY: { d: string; w: number }[] = [
  ...BESIDE.flatMap((bows, i) => bows.map((bow) => ({ d: channel(at(i), at(i + 1), bow), w: WIDE[i] * 0.6 }))),
  // channels that pass a stage by
  { d: channel(at(0), at(2), -24), w: 0.8 },
  { d: channel(at(1), at(3), 22), w: 0.65 },
  { d: channel(at(2), at(4), -18), w: 0.55 },
  // and two that run out into the sand
  { d: channel(at(0), [3, 54], -3), w: 0.8 },
  { d: channel(at(1), [117, 44], 3), w: 0.65 },
];

// one node of either drawing: its seat in the ground, and the registry's glyph on it
const Seat = ({ n, wide }: { n: Node; wide: number }) => <circle className="seat" cx={n.x} cy={n.y} r={n.size * wide} />;
const Stage = ({ n }: { n: Node }) => (
  <g className="gl" data-stage={n.name} data-x={n.x} data-y={n.y} data-size={n.size} transform={`translate(${n.x - n.size / 2} ${n.y - n.size / 2}) scale(${n.size / 24})`}>
    {(glyphByName(n.name)?.paths ?? []).map((d) => <path key={d} d={d} />)}
  </g>
);

// THE NARROW CARD'S ROW: the same route read left to right, in a box about the card's own pixels
const ROW_W = 160, ROW_H = 24;
const ROW: Node[] = [
  { name: 'Ideas', x: 13, y: 12, size: 22 },
  { name: 'Text', x: 47, y: 12, size: 20 },
  { name: 'Feedback', x: 80, y: 12, size: 18 },
  { name: 'Page', x: 112, y: 12, size: 16 },
  { name: 'Final draft', x: 143, y: 12, size: 14 },
];
const ROW_ROUTE = [-9, 9, -9, 9];                      // above, below, above, below
function reach(a: Node, b: Node, bow: number): string {
  const c = (n: Node, dx: number) => `${keep(n.x + dx, ROW_W - 1, 1)} ${keep(n.y + bow, ROW_H - 1, 1)}`;
  return `M${a.x} ${a.y} C${c(a, 9)} ${c(b, -9)} ${b.x} ${b.y}`;
}

function NomadRow() {
  return (
    <svg className="wz-nomad-braid wz-nomad-braid-row" aria-hidden="true" viewBox={`0 0 ${ROW_W} ${ROW_H}`} preserveAspectRatio="xMidYMid meet">
      {ROW_ROUTE.map((bow, i) => <path key={i} className="ch" d={reach(ROW[i], ROW[i + 1], -bow * 1.2)} strokeWidth={0.8} />)}
      {ROW_ROUTE.map((bow, i) => <path key={i} className="go" d={reach(ROW[i], ROW[i + 1], bow)} strokeWidth={1.5 - i * 0.15} />)}
      {ROW.map((n) => <Seat key={n.name} n={n} wide={0.5} />)}
      {ROW.map((n) => <Stage key={n.name} n={n} />)}
    </svg>
  );
}

function NomadTall() {
  return (
    <svg className="wz-nomad-braid" aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet">
      <path className="hz" d={`M0 ${HORIZON} H${W}`} />
      {DRY.map((s) => <path key={s.d} className="ch" d={s.d} strokeWidth={s.w} />)}
      {ROUTE.map((bow, i) => <path key={bow} className="go" d={channel(at(i), at(i + 1), bow)} strokeWidth={WIDE[i]} />)}
      {NODES.map((n) => <Seat key={n.name} n={n} wide={0.56} />)}
      {NODES.map((n) => <Stage key={n.name} n={n} />)}
    </svg>
  );
}

// THE TILE OF THE LAND AS IT IS DRAWN NOW (Fable, Dec 25; nomad/newLand.ts): the land itself in a few flat shapes, the sky, the far dunes, one dune and its shade, another beside it, stars by night. No path, no glyph, no ring:
// they are not on that land any more. One drawing for every size of card: its foot always shows. The colors are the land's own (styles/nomad-tile.css).
const STARS: [number, number, number][] = [[18, 14, 0.7], [43, 26, 0.5], [71, 10, 0.6], [97, 21, 0.8], [108, 41, 0.5], [28, 40, 0.45]];
function NomadLand() {
  const k = useId().replace(/[^\w-]/g, '');   // two tiles can stand on one screen, by day and by night: each has its own fills
  const fade = (n: string, down: boolean, mid = false) => (
    <linearGradient id={`${k}${n}`} x1="0" y1="0" x2={down ? 0 : 1} y2="1"><stop offset="0" className={`${n}-0`} />{mid ? <stop offset=".6" className={`${n}-m`} /> : null}<stop offset="1" className={`${n}-1`} /></linearGradient>
  );
  const fill = (n: string) => `url(#${k}${n})`;
  return (
    <svg className="wz-nomad-plate" aria-hidden="true" viewBox="0 0 120 120" preserveAspectRatio="xMidYMax slice">
      <defs>{fade('sky', true, true)}{fade('flat', true)}{fade('lit', false)}{fade('shade', false)}{fade('side', false)}</defs>
      <rect width="120" height="80" fill={fill('sky')} />
      <g className="stars">{STARS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
      <rect y="78" width="120" height="42" fill={fill('flat')} />
      <path className="far" d="M0 79.500C14 75.500 24 76 36 78.500C52 76 60 77.500 70 78.500C86 74.500 100 76 120 78.500V86C90 81.500 40 82 0 86Z" />
      <path d="M64 120C70 106 88 93 120 84V120Z" fill={fill('side')} />
      <path d="M0 93C10 84 21 82 30 85C34 87 33 92 30 97C26 104 36 112 58 120H0Z" fill={fill('lit')} />
      <path d="M30 85C34 87 33 92 30 97C26 104 36 112 58 120H84C64 114 46 104 40 95C37 90 34 86.500 30 85Z" fill={fill('shade')} />
    </svg>
  );
}

// the old land: both are drawn; the stylesheet shows the one the card has room for
export function NomadBraid() {
  return NEW_LAND ? <NomadLand /> : <><NomadTall /><NomadRow /></>;
}
