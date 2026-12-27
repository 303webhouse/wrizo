// NOMAD'S ONE FLOATING SIGN: THE GEOMETRY (Fable, Dec 26, 2026; fable-orders\nomad-glyph\brief.md; Nick, 4:19 pm: "a disembodied glyph thqt can be positioned anywhere on the screen that the User wants").
// The switch is nomad/newLand.ts ONE_SIGN (it waits for Nick's yes), the component nomad/OneSign.tsx, its look styles/nomad-one-sign.css. Pure: no document, no storage, no import. Every length is in window px, every place the middle of the ring.
export interface Box { left: number; top: number; right: number; bottom: number }
export interface At { x: number; y: number }
export const RING = 60, INSIDE = 44, PULL = 6, CLEAR = 12;   // the ring; how far inside the window its middle stays; a pull that makes it a drag; the air round it
const NAME_GAP = 8, AIR = 8;

export const around = (p: At, half: number): Box => ({ left: p.x - half, top: p.y - half, right: p.x + half, bottom: p.y + half });
export const meets = (a: Box, b: Box): boolean => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
export const inside = (p: At, w: number, h: number): At => ({ x: Math.min(Math.max(p.x, INSIDE), Math.max(INSIDE, w - INSIDE)), y: Math.min(Math.max(p.y, INSIDE), Math.max(INSIDE, h - INSIDE)) });

/** Where it starts: in the right margin, seven tenths down; with no margin there, above the count line at the right. */
export function startAt(w: number, h: number, words: Box | null): At {
  const room = words ? w - words.right : w * 0.3;
  if (room < RING + 2 * CLEAR) return inside({ x: w - INSIDE, y: h - 96 }, w, h);
  // 2060, 900 on a window of 2560 x 1250; on a laptop the middle of the margin, where its arc stands round it without a step aside
  return inside({ x: w >= 1600 ? w - Math.max(RING / 2 + CLEAR, Math.min(room - RING / 2 - CLEAR, w * 0.195)) : w - room / 2, y: h * 0.72 }, w, h);
}

/** The nearest place to `p` where a box of `half` round it meets nothing in `off`; `p` itself where it is free, or where nothing is. */
export function nearestFree(p: At, half: number, w: number, h: number, off: readonly Box[], fits: (q: At) => boolean = (q) => !off.some((b) => meets(around(q, half), b))): At {
  const from = inside(p, w, h);
  if (fits(from)) return from;
  for (let r = 8; r < Math.hypot(w, h); r += 8) {
    const n = Math.max(12, Math.round(r / 6));
    for (let i = 0; i < n; i += 1) { const a = (i / n) * Math.PI * 2, q = { x: from.x + Math.cos(a) * r, y: from.y + Math.sin(a) * r }; if (q.x >= INSIDE && q.x <= w - INSIDE && q.y >= INSIDE && q.y <= h - INSIDE && fits(q)) return q; }
  }
  return from;
}

export interface Sign { id: string; side: 'left' | 'right'; /** its name's width */ name: number }
export interface Placed { id: string; side: 'left' | 'right'; x: number; y: number; /** its name stands on this hand of it */ hand: 'left' | 'right' }
export interface Arc { at: At; ring: number; signs: Placed[] }

/** The signs round `c`: the Front menu's on its left and the Back menu's on its right, first one highest, the whole turned by `turn`; or, `ladder`, in two straight columns under it, or in one with every name at its right (between her Page and a menu as tall as the window). */
function lay(c: At, signs: readonly Sign[], radius: number, ring: number, turn: number, ladder: 0 | 1 | 2): Placed[] {
  const out: Placed[] = [];
  for (const side of ['left', 'right'] as const) {
    const mine = signs.filter((s) => s.side === side), n = mine.length, least = 2 * Math.asin(Math.min(1, (ring + AIR) / (2 * radius))), step = n <= 3 ? Math.max(least, 0.803) : least, to = side === 'left' ? -1 : 1;
    mine.forEach((s, i) => {
      if (ladder === 2) { out.push({ id: s.id, side, x: c.x, y: c.y + RING / 2 + ring / 2 + AIR + (i + (side === 'right' ? signs.length - n : 0)) * (ring + 5), hand: 'right' }); return; }
      if (ladder) { out.push({ id: s.id, side, x: c.x + to * (ring / 2 + 3), y: c.y + RING / 2 + ring / 2 + AIR + i * (ring + 5), hand: side }); return; }
      const a = (i - (n - 1) / 2) * step, dx = to * radius * Math.cos(a), dy = radius * Math.sin(a), x = dx * Math.cos(turn) - dy * Math.sin(turn), y = dx * Math.sin(turn) + dy * Math.cos(turn);
      out.push({ id: s.id, side, x: c.x + x, y: c.y + y, hand: Math.abs(x) < radius * 0.2 ? side : x < 0 ? 'left' : 'right' });
    });
  }
  return out;
}
/** A sign and its name, as one box. */
export const boxOf = (p: Placed, name: number, ring: number): Box => ({ left: p.x - ring / 2 - (p.hand === 'left' ? NAME_GAP + name : 0), top: p.y - ring / 2, right: p.x + ring / 2 + (p.hand === 'right' ? NAME_GAP + name : 0), bottom: p.y + ring / 2 });

/** The name alone. */
export const wordOf = (p: Placed, name: number, ring: number): Box => ({ left: p.hand === 'left' ? p.x - ring / 2 - NAME_GAP - name : p.x + ring / 2 + NAME_GAP, top: p.y - 10, right: p.hand === 'left' ? p.x - ring / 2 - NAME_GAP : p.x + ring / 2 + NAME_GAP + name, bottom: p.y + 10 });

/** Whether the signs may stand so: whole in the window, over nothing in `off`, each apart from the others. */
const goodFor = (signs: readonly Sign[], w: number, h: number, off: readonly Box[]) => {
  const width = new Map(signs.map((s) => [`${s.side} ${s.id}`, s.name]));
  return (at: At, placed: readonly Placed[], ring: number): boolean => {
    const nameOf = (p: Placed): number => width.get(`${p.side} ${p.id}`) ?? 0, names = placed.map((p) => wordOf(p, nameOf(p), ring)), far = (a: At, b: At): number => Math.hypot(a.x - b.x, a.y - b.y);
    if (![around(at, RING / 2), ...placed.map((p) => boxOf(p, nameOf(p), ring))].every((b) => b.left >= AIR && b.top >= AIR && b.right <= w - AIR && b.bottom <= h - AIR && !off.some((o) => meets(b, o)))) return false;
    // rings are held apart as circles, a name as its own line of words: a sign's ring may stand over another's name's end, never on it
    return placed.every((p, i) => far(p, at) >= (RING + ring) / 2 + 2 && !meets(names[i], around(at, RING / 2)) && placed.every((q, j) => j === i || ((j < i || far(p, q) >= ring + 3) && !meets(names[i], around(q, ring / 2 - 2)) && (j < i || !meets(names[i], names[j])))));
  };
};
/** An arc that stands may go on standing: the same signs, and still over nothing. */
export const holds = (a: Arc, signs: readonly Sign[], w: number, h: number, off: readonly Box[]): boolean => a.signs.length === signs.length && signs.every((s) => a.signs.some((p) => p.id === s.id && p.side === s.side)) && goodFor(signs, w, h, off)(a.at, a.signs, a.ring);

/** THE ARC. Round the sign where it stands; near an edge it turns; where no turn holds it whole and clear of `off` (her words, the rail, the top row) the sign itself moves aside while the arc is open, and in a margin too narrow
 *  for an arc the signs stand in two columns. Null: this window has no room for them at all (never at 1100 wide and more). */
export function arcFor(c: At, signs: readonly Sign[], w: number, h: number, off: readonly Box[]): Arc | null {
  const good = goodFor(signs, w, h, off);
  // the brief's 104 holds five signs a side; a Board has six, and each one more asks for a ring 24 wider
  const most = Math.max(...(['left', 'right'] as const).map((side) => signs.filter((s) => s.side === side).length)), more = Math.max(0, most - 5) * 24;
  const SIZES: [number, number][] = [[104 + more, 48], [88 + more, 44]];
  for (const [radius, ring] of SIZES) for (const deg of [0, 12, -12, 24, -24, 36, -36, 48, -48, 60, -60]) { const placed = lay(c, signs, radius, ring, (deg * Math.PI) / 180, 0); if (good(c, placed, ring)) return { at: c, ring, signs: placed }; }
  // the nearest of the three: an arc a little aside, a smaller one, or two columns in a narrow margin; an arc across the window is never better than columns here
  let best: Arc | null = null, cost = Infinity;
  for (const [radius, ring, ladder, dear] of [[104 + more, 48, 0, 0], [88 + more, 44, 0, 30], [88, 36, 1, 90], [88, 36, 2, 400]] as [number, number, 0 | 1 | 2, number][]) {
    const fits = (q: At): boolean => good(q, lay(q, signs, radius, ring, 0, ladder), ring), at = nearestFree(c, 0, w, h, [], fits), price = Math.hypot(at.x - c.x, at.y - c.y) + dear;
    if (price < cost && fits(at)) { best = { at, ring, signs: lay(at, signs, radius, ring, 0, ladder) }; cost = price; }
  }
  return best;
}
