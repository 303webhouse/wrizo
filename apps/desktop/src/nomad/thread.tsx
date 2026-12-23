import { wayOut } from '../store/cardShape';

// NOMAD'S THREAD (S5 part 3, board v2; Fable's ruling, Nick: "I don't like the extra thick connectors"): a thin wavering line from the selected card's loop to a joined card's loop, with a small knot at
// the far end. The Board (components/BoardEditor.tsx) draws it only in Nomad, inside the connection's own <g>; its styles are styles/nomad-board.css, where today's straight lines go unseen. The wide
// unseen path carries the Board's own class (.board-connection-hit), so a press on the curve selects the connection by the gesture there already is. Nothing here runs on the typing path.

export type CardRect = { x: number; y: number; w: number; h: number; outline?: { x: number; y: number }[] };   // px, in the Board's own space; `outline`: the corners of a turned or shaped Card as it is drawn (N3)

/** How far a card's loop stands outside the card (styles/nomad-board.css draws it at the same insets). */
export const LOOP_OUT = { x: 16, y: 10 };
const GAP = 4;       // the thread stops this short of a loop
const BOW = 0.08;    // how far the curve swings off the straight way, as a share of its length
const MAX_BOW = 40;
const WOBBLE = 0.6;  // the hand's waver, px
const STEPS = 24;

const hash = (s: string): number => { let h = 7; for (let i = 0; i < s.length && i < 80; i += 1) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };

// where the way from a card's centre toward (dx, dy) leaves its loop: the loop is a squarish round, so a superellipse and not an ellipse (an ellipse ended a slanting thread inside the corner)
function edge(r: CardRect, dx: number, dy: number): { x: number; y: number } {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, len = Math.hypot(dx, dy);
  if (r.outline) { const p = wayOut(r.outline, { x: cx, y: cy }, dx, dy), off = LOOP_OUT.y + GAP; return { x: p.x + (dx / len) * off, y: p.y + (dy / len) * off }; }   // its own outline, a little clear of the line
  const t = 1 / Math.cbrt(Math.abs(dx / (r.w / 2 + LOOP_OUT.x)) ** 3 + Math.abs(dy / (r.h / 2 + LOOP_OUT.y)) ** 3);
  return { x: cx + dx * t + (dx / len) * GAP, y: cy + dy * t + (dy / len) * GAP };
}

/** The thread's points: a bowed curve with a small seeded waver. Cards that overlap are joined centre to centre. */
export function threadPoints(from: CardRect, to: CardRect, seed: string): { x: number; y: number }[] {
  const c = { x: from.x + from.w / 2, y: from.y + from.h / 2 }, d = { x: to.x + to.w / 2, y: to.y + to.h / 2 };
  const dx = d.x - c.x, dy = d.y - c.y;
  if (!Math.hypot(dx, dy)) return [c, d];
  let a = edge(from, dx, dy), b = edge(to, -dx, -dy);
  if ((b.x - a.x) * dx + (b.y - a.y) * dy <= 0) { a = c; b = d; }   // the loops overlap: there is no room between them
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (!len) return [a, b];
  const nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len, h = hash(seed), side = h % 2 ? 1 : -1;
  const bow = side * Math.min(MAX_BOW, len * BOW);
  const q = { x: (a.x + b.x) / 2 + nx * bow * 2, y: (a.y + b.y) / 2 + ny * bow * 2 };
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i <= STEPS; i += 1) {
    const t = i / STEPS, u = 1 - t;
    const w = WOBBLE * Math.min(1, len / 200) * Math.sin(t * Math.PI) * Math.sin(i * 0.7 + (h % 17));
    out.push({ x: u * u * a.x + 2 * u * t * q.x + t * t * b.x + nx * w, y: u * u * a.y + 2 * u * t * q.y + t * t * b.y + ny * w });
  }
  return out;
}

export function NomadThread({ from, to, seed, selected, onPick }: { from: CardRect; to: CardRect; seed: string; selected: boolean; onPick?: () => void }) {
  const points = threadPoints(from, to, seed);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const end = points[points.length - 1];
  return (
    <g className="nomad-thread-g">
      {onPick && <path className="board-connection-hit nomad-thread-hit" d={d} style={{ pointerEvents: 'stroke', cursor: 'pointer' }} onClick={onPick} />}
      <path className="nomad-thread" d={d} data-selected={selected ? 'true' : 'false'} />
      <circle className="nomad-knot" cx={end.x.toFixed(1)} cy={end.y.toFixed(1)} r={2} />
    </g>
  );
}
