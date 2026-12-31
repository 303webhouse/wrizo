// WHAT SHE HAS WRITTEN, DRAWN (Fable, Dec 30): four pictures of the same two facts, her months and her Pages, each in the manner of the theme it was made for. Any of them may stand on any theme. They only grow.
//   rings    Arbor: a tree cut across. A ring is a month, as large as the words of that month; the wood is all she has written
//   squares  Machina: a field of squares filled in order, so many words a square; a brass one where ten thousand, twenty-five thousand, and so on were passed
//   signal   Flux: a line for each Page in the order she began them, as tall as it is long
//   sky      Nomad: a star for each Page, brighter the longer it is, over the land
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { HerRecord, PageMark } from './record';

export interface ArtProps { record: HerRecord; total: number; say: (month: string, words: number) => string; sayPage: (p: PageMark) => string; open: (id: string) => void; onSay: (line: string | null) => void }
const seeded = (s: string): (() => number) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
export const MILES: readonly number[] = [100, 1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];

const R = 150;
/** One outline for the whole tree, a little out of round, so the rings lie inside one another as they do in wood. */
const wobble = (a: number, r: number): number => 1 + (r / R) * (0.045 * Math.sin(a * 2 + 0.6) + 0.03 * Math.sin(a * 3 - 1.1) + 0.012 * Math.sin(a * 7 + 2));
function ringPath(r: number): string {
  let d = '';
  for (let i = 0; i <= 72; i += 1) { const a = (i / 72) * Math.PI * 2, q = r * wobble(a, r); d += `${i ? 'L' : 'M'}${(R + 8 + Math.cos(a) * q).toFixed(1)} ${(R + 8 + Math.sin(a) * q * 0.97).toFixed(1)}`; }
  return `${d}Z`;
}
/** The whole tree is as wide as what she has written, from a seedling to its full size at sixty thousand words; after that its rings grow finer. */
const girth = (words: number): number => Math.max(30, R * Math.min(1, Math.sqrt(words / 60000)));
export function Rings({ record, total, say, onSay }: ArtProps): ReactNode {
  const rings = useMemo(() => { const all = record.months.reduce((n, m) => n + m.words, 0) || 1, wide = girth(Math.max(total, all)); let sum = 0; return record.months.map((m) => { sum += m.words; return { ...m, r: Math.max(4, wide * Math.sqrt(sum / all)) }; }); }, [record.months, total]);
  const [on, setOn] = useState<string | null>(null), edge = (rings.length ? rings[rings.length - 1]!.r : 30) * 1.07 + 6, box = `${R + 8 - edge} ${R + 8 - edge} ${edge * 2} ${edge * 2}`;
  // the largest is drawn first and every one lies on it: a press or a pointer meets the innermost it is over
  return (
    <svg className="wz-you-art is-rings" viewBox={box} style={{ ['--tree' as string]: (rings.length ? rings[rings.length - 1]!.r : 30) / R } as CSSProperties} aria-hidden="true" onPointerLeave={() => { setOn(null); onSay(null); }}>
      {rings.length === 0 && <path className="is-bark" d={ringPath(9)} />}
      {[...rings].reverse().map((m, i, all) => (
        <path key={m.key} d={ringPath(m.r)} className={`${i === 0 ? 'is-bark' : ''}${on === m.key ? ' is-on' : ''}${(all.length - i) % 2 ? ' is-pale' : ''}${m.key.endsWith('-12') ? ' is-year' : ''}`.trim() || undefined} onPointerEnter={() => { setOn(m.key); onSay(say(m.key, m.words)); }} />
      ))}
      <circle className="is-pith" cx={R + 8} cy={R + 8} r={1.8} />
    </svg>
  );
}

const ROWS = 12;
const EACH: readonly number[] = [100, 250, 500, 1000, 2500, 5000, 10000];
export function Squares({ record, total, say, onSay }: ArtProps): ReactNode {
  const { each, cells, cols } = useMemo(() => {
    const all = Math.max(total, record.pageWords), size = EACH.find((e) => all / e <= 340) ?? 25000, n = Math.floor(all / size), months: { key: string; words: number; till: number }[] = [];
    let sum = 0; const known = record.months.reduce((a, m) => a + m.words, 0) || 1;
    for (const m of record.months) { sum += m.words; months.push({ ...m, till: (sum / known) * n }); }   // a square belongs to the month in which it was filled
    const miles = new Set(MILES.filter((x) => x <= all && x >= size).map((x) => Math.ceil(x / size) - 1));
    const wide = Math.max(26, Math.ceil((n + 1) / ROWS));
    return { each: size, cols: wide, cells: Array.from({ length: wide * ROWS }, (_, i) => { const mi = months.findIndex((m) => i < m.till); return { on: i < n, mile: miles.has(i), month: i < n ? months[mi < 0 ? months.length - 1 : mi] ?? null : null, odd: mi % 2 === 1 }; }) };
  }, [record, total]);
  return (
    <svg className="wz-you-art is-squares" preserveAspectRatio="xMinYMax meet" viewBox={`0 0 ${cols * 13 - 3} ${ROWS * 13 - 3}`} aria-hidden="true" data-each={each} onPointerLeave={() => onSay(null)}>
      {cells.map((c, i) => <rect key={i} x={Math.floor(i / ROWS) * 13} y={(ROWS - 1 - (i % ROWS)) * 13} width={10} height={10} className={!c.on ? 'is-open' : c.mile ? 'is-mile' : c.odd ? 'is-pale' : undefined} onPointerEnter={c.month ? () => onSay(say(c.month!.key, c.month!.words)) : () => onSay(null)} />)}
    </svg>
  );
}

const TALL = 150;
export function Signal({ record, sayPage, open, onSay }: ArtProps): ReactNode {
  const lines = useMemo(() => { const p = record.pages.filter((x) => !x.note && x.words > 0).slice(-220), most = Math.max(1, ...p.map((x) => x.words)); return p.map((x) => ({ x, h: Math.max(3, (TALL / 2 - 4) * Math.sqrt(x.words / most)) })); }, [record.pages]);
  const [on, setOn] = useState<string | null>(null), step = Math.max(5, Math.min(12, 620 / Math.max(1, lines.length))), wide = Math.max(620, lines.length * step + 40);
  return (
    <svg className="wz-you-art is-signal" preserveAspectRatio="xMinYMax meet" viewBox={`0 0 ${wide} ${TALL}`} aria-hidden="true" onPointerLeave={() => { setOn(null); onSay(null); }}>
      <path className="is-base" d={`M0 ${TALL / 2}H${wide}`} />
      {lines.map(({ x, h }, i) => (
        <g key={x.id} className={on === x.id ? 'is-on' : undefined} onPointerEnter={() => { setOn(x.id); onSay(sayPage(x)); }} onClick={() => open(x.id)}>
          <rect className="is-reach" x={20 + i * step - step / 2} y={0} width={step} height={TALL} />
          <path d={`M${(20 + i * step).toFixed(1)} ${(TALL / 2 - h).toFixed(1)}V${(TALL / 2 + h).toFixed(1)}`} />
        </g>
      ))}
    </svg>
  );
}

const W = 640, H = 300;
export function Sky({ record, sayPage, open, onSay }: ArtProps): ReactNode {
  const stars = useMemo(() => { const p = record.pages.filter((x) => x.words > 0).slice(-400), most = Math.max(200, ...p.map((x) => x.words)); return p.map((x) => { const next = seeded(x.id); return { x, cx: 12 + next() * (W - 24), cy: 10 + next() ** 1.25 * (H * 0.66), r: 0.9 + 3.4 * Math.sqrt(x.words / most), warm: next() }; }); }, [record.pages]);
  const [on, setOn] = useState<string | null>(null);
  return (
    <svg className="wz-you-art is-sky" preserveAspectRatio="xMinYMax meet" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" onPointerLeave={() => { setOn(null); onSay(null); }}>
      <defs><linearGradient id="wz-you-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101728" /><stop offset=".62" stopColor="#26304A" /><stop offset=".82" stopColor="#5B5560" /></linearGradient></defs>
      <rect className="is-night" width={W} height={H} fill="url(#wz-you-night)" />
      {stars.map(({ x, cx, cy, r, warm }) => (
        <g key={x.id} className={`${on === x.id ? 'is-on' : ''}${warm > 0.8 ? ' is-warm' : warm < 0.15 ? ' is-cool' : ''}`.trim() || undefined} onPointerEnter={() => { setOn(x.id); onSay(sayPage(x)); }} onClick={() => open(x.id)}>
          <circle className="is-reach" cx={cx} cy={cy} r={9} />
          {r > 2.6 && <circle className="is-halo" cx={cx} cy={cy} r={r * 2.6} />}
          <circle cx={cx} cy={cy} r={r} />
        </g>
      ))}
      <path className="is-land is-far" d={`M0 ${H * 0.8}C90 ${H * 0.72} 170 ${H * 0.84} 262 ${H * 0.77}S430 ${H * 0.7} 520 ${H * 0.79}S612 ${H * 0.77} ${W} ${H * 0.74}V${H}H0Z`} />
      <path className="is-land" d={`M0 ${H * 0.9}C120 ${H * 0.8} 214 ${H * 0.95} 330 ${H * 0.86}S548 ${H * 0.82} ${W} ${H * 0.92}V${H}H0Z`} />
    </svg>
  );
}
