// THE SHAPE MARKS (PRESETS-B, Nov 28; presets-look-part2-brief-nov28.md section B5; the geometry is the Wrizors' marks.js, copied number for number). One geometry per shape on a 40 x 24 grid, drawn in each theme's own hand. Decoration only:
// the name beside a mark is real text. A shape with no drawn mark shows none, and no hole. Colour is `currentColor`; a node's fill is `--wz-mark-ground` (the surface under the mark).
// p = stroked paths · n = nodes (turns worth marking) · c = stroked circles

type Point = readonly [number, number];
interface Mark { p?: readonly string[]; n?: readonly Point[]; c?: readonly (readonly [number, number, number])[]; ticks?: number; arrow?: boolean }

export const MARKS = {
  threeAct: { p: ['M2 20 L13 15 L27 5 L38 19'], n: [[13, 15], [27, 5]] },
  hero: { p: ['M20 21 A9 9 0 1 1 20.01 21'], n: [[20, 21], [20, 3]], arrow: true },
  kisho: { p: ['M3 15 L11 15', 'M14 15 L22 15', 'M25 17 L30 5', 'M33 12 L38 12'], n: [[3, 15], [14, 15], [25, 17], [33, 12]] },
  storyCircle: { c: [[20, 12, 9]], ticks: 8 },
  joHaKyu: { p: ['M2 12 C7 4 11 4 15 12 C17.5 17 20 17 22 12 C23.3 9 24.7 9 26 12 C26.8 14 27.6 14 28.4 12 C29 10.8 29.6 10.8 30.2 12 C30.7 13 31.2 13 31.7 12 C32.1 11.2 32.5 11.2 32.9 12 L36 12', 'M37.5 7 L37.5 17'] },
  braid: { p: ['M2 8 C9 8 11 16 18 16 S27 8 34 8 L38 8', 'M2 16 C9 16 11 8 18 8 S27 16 34 16 L38 16', 'M2 12 L38 12'] },
  ring: { c: [[20, 12, 9]], n: [[20, 12]], p: ['M20 3 L20 0.5', 'M20 21 L20 23.5'] },
  shortStory: { p: ['M3 18 L22 16 L29 5 L36 11'], n: [[29, 5]] },
  situation: { p: ['M3 7 L37 7', 'M3 17 C10 11 15 23 22 17 S32 12 37 16'] },
  poem: { p: ['M8 4 L26 4', 'M8 9 L31 9', 'M8 14 L22 14', 'M8 19 L29 19'] },
  thenNow: { p: ['M3 5 L35 12', 'M3 19 L35 12'], n: [[35, 12]] },
  collection: { p: ['M5 5 L15 5', 'M5 9 L13 5', 'M5 9 L16 9', 'M5 13 L12 13', 'M22 5 L33 5', 'M22 9 L35 9', 'M22 13 L30 13', 'M5 19 L35 19'] },
  chapbook: { p: ['M6 4 L34 4', 'M6 8 L34 8', 'M6 12 L34 12', 'M6 16 L34 16', 'M6 20 L34 20'] },
  sequence: { p: ['M4 16 L12 10 L20 14 L28 8 L36 12'], n: [[4, 16], [12, 10], [20, 14], [28, 8], [36, 12]] },
  haibun: { p: ['M4 5 L36 5', 'M4 9 L36 9', 'M4 13 L30 13', 'M14 19 L26 19'] },
  spoken: { p: ['M2 12 L8 12 L10 6 L12 18 L14 4 L16 20 L18 8 L20 16 L22 10 L24 14 L26 11 L28 13 L38 12'] },
  mine: { p: ['M5 5 L35 5', 'M5 10 L28 10', 'M5 15 L32 15', 'M5 20 L20 20'], n: [[5, 5], [5, 10], [5, 15], [5, 20]] },
  blank: { p: ['M10 2 L26 2 L30 6 L30 22 L10 22 Z', 'M26 2 L26 6 L30 6'] },
  guide: { c: [[20, 12, 9]], p: ['M20 5 L22.5 12 L20 19 L17.5 12 Z'] },
} satisfies Record<string, { p?: string[]; n?: number[][]; c?: number[][]; ticks?: number; arrow?: boolean }>;

export type MarkName = keyof typeof MARKS;

/** The mark of a structure or a preset that is in the app and has one drawn. Anything else has none. */
const STRUCTURE_MARK: Readonly<Record<string, MarkName>> = { three: 'threeAct', hero: 'hero', circle: 'storyCircle', kishotenketsu: 'kisho', 'jo-ha-kyu': 'joHaKyu', braid: 'braid', ring: 'ring' };
// which preset wears which is read off the Wrizors' approved sheets (Story's five, and Poetry's)
const PRESET_MARK: Readonly<Record<string, MarkName>> = { 'short-story': 'shortStory', novel: 'threeAct', 'personal-essay': 'situation', poem: 'poem', memoir: 'thenNow', 'poetry-collection': 'collection' };
export const structureMark = (id: string | null): MarkName | null => (id ? STRUCTURE_MARK[id] ?? null : null);
export const presetMark = (id: string | null): MarkName | null => (id ? PRESET_MARK[id] ?? null : null);

// each theme's hand: stroke width in screen px, ends, joins, and the shape of a node
const HAND = {
  machina: { sw: 1.15, cap: 'square', join: 'miter', node: 'square' },
  plateau: { sw: 1.7, cap: 'round', join: 'round', node: 'leaf' },
  flux: { sw: 1, cap: 'butt', join: 'miter', node: 'solder' },
} as const;

export function ShapeMark({ name, theme, size, draw }: { name: MarkName; theme: string; size: number; /** its strokes can be drawn on one by one (each measures 1) */ draw?: boolean }) {
  const one = draw ? 1 : undefined;
  const m = MARKS[name] as unknown as Mark;
  const hand = theme === 'plateau' ? HAND.plateau : theme === 'flux' ? HAND.flux : HAND.machina;
  const sc = 24 / size;   // the widths are screen px; the box is 40 x 24
  const sw = hand.sw * sc;
  const k = Math.max(1.6, 2.2 * sc * 0.9);
  const line = { fill: 'none', stroke: 'currentColor', strokeWidth: sw, strokeLinecap: hand.cap, strokeLinejoin: hand.join } as const;
  const nib = hand.node === 'leaf';   // Arbor: a second, fainter stroke a little off the first, like a nib's edge
  const spokes = (cx: number, cy: number, r: number, n: number) => Array.from({ length: n }, (_, i) => {
    const a = (i * Math.PI * 2) / n - Math.PI / 2;
    return `M${(cx + Math.cos(a) * (r - 2.4)).toFixed(2)} ${(cy + Math.sin(a) * (r - 2.4)).toFixed(2)} L${(cx + Math.cos(a) * (r + 0.2)).toFixed(2)} ${(cy + Math.sin(a) * (r + 0.2)).toFixed(2)}`;
  }).join(' ');
  return (
    <svg className="wz-shape" data-mark={name} width={(size * 40) / 24} height={size} viewBox="0 0 40 24" aria-hidden="true" focusable="false">
      {(m.p ?? []).map((d) => (
        <g key={d}>
          <path d={d} {...line} pathLength={one} />
          {nib && <path d={d} {...line} pathLength={one} strokeWidth={sw * 0.55} transform="translate(0.35,0.45)" opacity={0.45} />}
        </g>
      ))}
      {(m.c ?? []).map(([cx, cy, r]) => (
        <g key={`${cx}-${cy}-${r}`}>
          <circle cx={cx} cy={cy} r={r} {...line} pathLength={one} />
          {nib && <circle cx={cx + 0.4} cy={cy + 0.4} r={r} {...line} strokeWidth={sw * 0.5} opacity={0.4} />}
          {m.ticks ? <path d={spokes(cx, cy, r, m.ticks)} {...line} /> : null}
        </g>
      ))}
      {m.arrow && <path d="M17.2 19.4 L20 21 L17.4 23" {...line} />}
      {(m.n ?? []).map(([x, y]) => (
        <g key={`${x}-${y}`}>
          {hand.node === 'square' && <rect x={x - k / 2} y={y - k / 2} width={k} height={k} {...line} fill="var(--wz-mark-ground, none)" />}
          {hand.node === 'leaf' && <ellipse cx={x} cy={y} rx={k * 0.75} ry={k * 0.5} transform={`rotate(-35 ${x} ${y})`} fill="currentColor" />}
          {hand.node === 'solder' && <><circle cx={x} cy={y} r={k * 0.62} {...line} fill="var(--wz-mark-ground, none)" /><circle cx={x} cy={y} r={k * 0.22} fill="currentColor" /></>}
        </g>
      ))}
    </svg>
  );
}
