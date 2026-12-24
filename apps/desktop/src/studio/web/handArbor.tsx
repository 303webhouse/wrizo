// ARBOR'S HAND (VISUAL-B; the brief, A7: "a root, a runner, not a wire"): each tie is a runner that bends its own way, with a leaf or two along it; a Card is a round seed in a wooden ring, a Place a leaf, a House a
// seed in a wreath, an Event a knot. The same pair bends the same way on every device.
import { FACE_R, grown, type WebDot, type WebHand } from './hands';
import { chance, curve, f } from './ties';
import type { At } from './layout';

const radius = (ties: number): number => 6 + grown(ties) * 1.35;
const bend = (a: At, b: At, pair: string): At => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, off = (chance(pair) < 0.5 ? -1 : 1) * Math.min(46, len * (0.09 + chance(pair + 'b') * 0.09));
  return { x: (a.x + b.x) / 2 - (dy / len) * off, y: (a.y + b.y) / 2 + (dx / len) * off };
};
// a leaf where the runner passes `s` of its way, turned out from it
const leaf = (a: At, c: At, b: At, s: number, side: number): string => {
  const q = 1 - s, x = q * q * a.x + 2 * q * s * c.x + s * s * b.x, y = q * q * a.y + 2 * q * s * c.y + s * s * b.y;
  const tx = 2 * q * (c.x - a.x) + 2 * s * (b.x - c.x), ty = 2 * q * (c.y - a.y) + 2 * s * (b.y - c.y), n = Math.hypot(tx, ty) || 1;
  const ux = tx / n, uy = ty / n, px = -uy * side, py = ux * side, tip = { x: x + (ux * 0.55 + px * 0.83) * 11, y: y + (uy * 0.55 + py * 0.83) * 11 };
  return `M${f(x)} ${f(y)}Q${f(x + ux * 8 + px * 2)} ${f(y + uy * 8 + py * 2)} ${f(tip.x)} ${f(tip.y)}Q${f(x + px * 8 - ux)} ${f(y + py * 8 - uy)} ${f(x)} ${f(y)}Z`;
};
const mark = (d: WebDot, s: number) => {
  const r = radius(d.ties) * s, { x, y } = d;
  if (d.face) return <circle className="wz-web-facering" cx={x} cy={y} r={FACE_R * s} />;
  if (d.kind === 'place') return <path className="wz-web-disc" d={`M${f(x)} ${f(y - r * 1.3)}Q${f(x + r * 1.25)} ${f(y - r * 0.2)} ${f(x)} ${f(y + r * 1.3)}Q${f(x - r * 1.25)} ${f(y - r * 0.2)} ${f(x)} ${f(y - r * 1.3)}Z`} />;
  if (d.kind === 'event') return <path className="wz-web-disc" d={`M${f(x)} ${f(y - r * 1.15)}L${f(x + r * 1.15)} ${f(y)}L${f(x)} ${f(y + r * 1.15)}L${f(x - r * 1.15)} ${f(y)}Z`} />;
  return <>
    <circle className="wz-web-disc" cx={x} cy={y} r={r} />
    {d.kind === 'house' && <circle className="wz-web-wreath" cx={x} cy={y} r={r * 1.5} />}
  </>;
};
const hand: WebHand = {
  reach: (d, _night, s) => (d.face ? FACE_R + 3 : radius(d.ties) * (d.kind === 'house' ? 1.5 : d.kind === 'place' ? 1.25 : 1) + 3) * s,
  draw: ({ dots, ties, names, open, lit, night, scale }) => {
    const rounds = dots.map((d) => ({ x: d.x, y: d.y, R: hand.reach(d, night, scale) + (d.id === open ? 5 : 0) })), at = new Map(dots.map((d) => [d.id, d]));
    let quiet = '', bright = '', leaves = '', lively = '';
    for (const [p, q] of ties) {
      const a = at.get(p), b = at.get(q);
      if (!a || !b) continue;
      const pair = p + q, c = bend(a, b, pair), d = curve(a, c, b, rounds, names), on = !!open && (p === open || q === open);
      const s = 0.3 + chance(pair + 's') * 0.4, m = { x: (1 - s) ** 2 * a.x + 2 * (1 - s) * s * c.x + s * s * b.x, y: (1 - s) ** 2 * a.y + 2 * (1 - s) * s * c.y + s * s * b.y };
      const clear = !names.some((n) => m.x > n.l - 12 && m.x < n.r + 12 && m.y > n.t - 12 && m.y < n.b + 12) && !rounds.some((o) => Math.hypot(m.x - o.x, m.y - o.y) < o.R + 12);
      const green = clear ? leaf(a, c, b, s, chance(pair + 'l') < 0.5 ? -1 : 1) : '';
      if (on) { bright += d; lively += green; } else { quiet += d; leaves += green; }
    }
    return (
      <>
        <path className={`wz-web-tie${open ? ' wz-web-quiet' : ''}`} d={quiet} />
        <path className={`wz-web-leaf${open ? ' wz-web-quiet' : ''}`} d={leaves} />
        {bright && <><path className="wz-web-tie wz-web-tie-lit" d={bright} /><path className="wz-web-leaf wz-web-leaf-lit" d={lively} /></>}
        {dots.map((d) => (
          <g key={d.id} className={`wz-web-mark wz-web-k-${d.kind}${lit && !lit.has(d.id) ? ' wz-web-quiet' : ''}`}>
            {mark(d, scale)}
            {d.id === open && <circle className="wz-web-open" cx={d.x} cy={d.y} r={hand.reach(d, night, scale) + 1} />}
          </g>
        ))}
      </>
    );
  },
};
export default hand;
