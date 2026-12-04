import '../styles/nomad-tile.css';
import { glyphByName } from './glyphs';

// NOMAD'S TILE (S5; brief: "in its own look"). The splash's picture at rest: dry channels in the sand that split and rejoin toward the horizon, one brass route changing sides at each stage, the five stage
// glyphs of the registry set along it, smaller as they go. Fetched only where the tile shows (components/ThemePicker NomadPlate). No colour here: styles/nomad-tile.css gives it Nomad's day or night.
type Pt = [number, number];
const W = 120, H = 56, HORIZON = 3;   // about the tile's own pixels, so a glyph keeps its size on screen
const NODES: { name: string; x: number; y: number; size: number }[] = [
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

export function NomadBraid() {
  return (
    <svg className="wz-nomad-braid" aria-hidden="true" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet">
      <path className="hz" d={`M0 ${HORIZON} H${W}`} />
      {DRY.map((s) => <path key={s.d} className="ch" d={s.d} strokeWidth={s.w} />)}
      {ROUTE.map((bow, i) => <path key={bow} className="go" d={channel(at(i), at(i + 1), bow)} strokeWidth={WIDE[i]} />)}
      {NODES.map((n) => <circle key={`seat-${n.name}`} className="seat" cx={n.x} cy={n.y} r={n.size * 0.56} />)}
      {NODES.map((n) => (
        <g key={n.name} className="gl" data-stage={n.name} data-x={n.x} data-y={n.y} data-size={n.size} transform={`translate(${n.x - n.size / 2} ${n.y - n.size / 2}) scale(${n.size / 24})`}>
          {(glyphByName(n.name)?.paths ?? []).map((d) => <path key={d} d={d} />)}
        </g>
      ))}
    </svg>
  );
}
