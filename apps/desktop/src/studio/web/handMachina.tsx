// MACHINA'S HAND (VISUAL-B; the drawing G24: "as drawn"): straight thin lines, a disc for a Card, larger with its ties, its kind told by its color; the open one ringed in brass and its ties lit in steel.
import { FACE_R, grown, type WebHand } from './hands';
import { run } from './ties';

const radius = (ties: number): number => 5.5 + grown(ties) * 1.35;
const hand: WebHand = {
  reach: (d, _night, s) => (d.face ? FACE_R + 2 : radius(d.ties) + 2) * s,
  draw: ({ dots, ties, names, open, lit, night, scale: s }) => {
    const rounds = dots.map((d) => ({ x: d.x, y: d.y, R: hand.reach(d, night, s) + (d.id === open ? 4 : 0) })), at = new Map(dots.map((d) => [d.id, d]));
    let quiet = '', bright = '';
    for (const [p, q] of ties) {
      const a = at.get(p), b = at.get(q);
      if (!a || !b) continue;
      const d = run(a, b, rounds, names);
      if (open && (p === open || q === open)) bright += d; else quiet += d;
    }
    return (
      <>
        <path className={`wz-web-tie${open ? ' wz-web-quiet' : ''}`} d={quiet} />
        {bright && <path className="wz-web-tie wz-web-tie-lit" d={bright} />}
        {dots.map((d) => (
          <g key={d.id} className={`wz-web-mark wz-web-k-${d.kind}${lit && !lit.has(d.id) ? ' wz-web-quiet' : ''}`}>
            {d.face ? <circle className="wz-web-facering" cx={d.x} cy={d.y} r={FACE_R * s} /> : <circle className="wz-web-disc" cx={d.x} cy={d.y} r={radius(d.ties) * s} />}
            {d.id === open && <circle className="wz-web-open" cx={d.x} cy={d.y} r={(d.face ? FACE_R : radius(d.ties)) * s + 3} />}
          </g>
        ))}
      </>
    );
  },
};
export default hand;
