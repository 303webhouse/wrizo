// FLUX'S HAND (VISUAL-B; the brief, A7: "as a circuit, its lines turning at right angles"): each tie runs out along the longer way, turns, and turns again, with a small pad at each corner; a Card is a node, a Person
// a square in a square, a Place a diamond, a House a chip with its pins, an Event a triangle. The open one and its ties light in the glow.
import { FACE_R, grown, type WebDot, type WebHand } from './hands';
import { f, run } from './ties';
import type { At } from './layout';

const half = (ties: number): number => 5 + grown(ties) * 1.2;
const route = (a: At, b: At): At[] => (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y)
  ? [a, { x: (a.x + b.x) / 2, y: a.y }, { x: (a.x + b.x) / 2, y: b.y }, b]
  : [a, { x: a.x, y: (a.y + b.y) / 2 }, { x: b.x, y: (a.y + b.y) / 2 }, b]);
const box = (x: number, y: number, r: number): string => `M${f(x - r)} ${f(y - r)}h${f(2 * r)}v${f(2 * r)}h${f(-2 * r)}Z`;
const mark = (d: WebDot, s: number): string => {
  const r = half(d.ties) * s, { x, y } = d;
  if (d.face) return box(x, y, FACE_R * s);
  if (d.kind === 'place') return `M${f(x)} ${f(y - r * 1.3)}L${f(x + r * 1.3)} ${f(y)}L${f(x)} ${f(y + r * 1.3)}L${f(x - r * 1.3)} ${f(y)}Z`;
  if (d.kind === 'event') return `M${f(x)} ${f(y - r * 1.25)}L${f(x + r * 1.2)} ${f(y + r * 0.9)}L${f(x - r * 1.2)} ${f(y + r * 0.9)}Z`;
  if (d.kind === 'house') return `${box(x, y, r)}${[-0.5, 0.5].map((s) => `M${f(x + r * s)} ${f(y - r)}v-5M${f(x + r * s)} ${f(y + r)}v5M${f(x - r)} ${f(y + r * s)}h-5M${f(x + r)} ${f(y + r * s)}h5`).join('')}`;
  return box(x, y, r);
};
const hand: WebHand = {
  reach: (d, _night, s) => (d.face ? FACE_R * 1.2 + 3 : half(d.ties) * (d.kind === 'place' || d.kind === 'event' ? 1.3 : d.kind === 'house' ? 1.6 : 1.25) + 3) * s,
  draw: ({ dots, ties, names, open, lit, night, scale }) => {
    const rounds = dots.map((d) => ({ x: d.x, y: d.y, R: hand.reach(d, night, scale) + (d.id === open ? 4 : 0) })), at = new Map(dots.map((d) => [d.id, d]));
    let quiet = '', bright = '', pads = '', lively = '';
    for (const [p, q] of ties) {
      const a = at.get(p), b = at.get(q);
      if (!a || !b) continue;
      const way = route(a, b), on = !!open && (p === open || q === open);
      const d = way.slice(1).map((to, i) => run(way[i], to, rounds, names)).join('');
      const corners = way.slice(1, -1).filter((c) => !rounds.some((o) => Math.hypot(c.x - o.x, c.y - o.y) < o.R + 4) && !names.some((n) => c.x > n.l - 4 && c.x < n.r + 4 && c.y > n.t - 4 && c.y < n.b + 4)).map((c) => box(c.x, c.y, 2.2)).join('');
      if (on) { bright += d; lively += corners; } else { quiet += d; pads += corners; }
    }
    return (
      <>
        <path className={`wz-web-tie${open ? ' wz-web-quiet' : ''}`} d={quiet} />
        <path className={`wz-web-pad${open ? ' wz-web-quiet' : ''}`} d={pads} />
        {bright && <><path className="wz-web-tie wz-web-tie-lit" d={bright} /><path className="wz-web-pad wz-web-pad-lit" d={lively} /></>}
        {dots.map((d) => (
          <g key={d.id} className={`wz-web-mark wz-web-k-${d.kind}${lit && !lit.has(d.id) ? ' wz-web-quiet' : ''}`}>
            <path className={d.face ? 'wz-web-facering' : 'wz-web-disc'} d={mark(d, scale)} />
            {!d.face && d.kind === 'person' && <path className="wz-web-core" d={box(d.x, d.y, half(d.ties) * scale * 0.42)} />}
            {d.id === open && <path className="wz-web-open" d={box(d.x, d.y, hand.reach(d, night, scale) + 1)} />}
          </g>
        ))}
      </>
    );
  },
};
export default hand;
