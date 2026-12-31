// NOMAD'S ONE FLOATING SIGN: THE GEOMETRY (Nick, Dec 30, 6:49 am: "anchoring the icon to exactly where it is when the User clicks it, keeping the tabs circling it in the same spots, and only adjusting whether the tab menu box opens
// above, below, or to the side"; Fable, 6:52 am, a to d). The component is nomad/OneSign.tsx, its look styles/nomad-one-sign.css. Pure: no document, no storage, no import. Every length is in window px, every place the middle of a circle.
// Gone with his word, and with their checks: the nearest free place, the turned arc, the ladder, the columns and the row along the window's foot (signPlace.ts at d55af3e17).
export interface Box { left: number; top: number; right: number; bottom: number }
export interface At { x: number; y: number }
export const PULL = 6;   // a pull that makes it a drag
const NAME_GAP = 8, NAME_HALF = 11, AIR = 10, EDGE = 12;   // a name's distance from its circle, half its line; the air between circles; the box's from the ring and from the window's side

/** THE SIZES: a third smaller than they were (60 and 48), at every width where there is a mouse (his own window is 2048 wide at 1.25, where they read 50 and 42); by touch alone, what a finger needs (Fable, Dec 30, 7:50 am). */
export const sizesFor = (touch: boolean): { sign: number; tab: number } => (touch ? { sign: 48, tab: 44 } : { sign: 40, tab: 34 });

/** The sign stays whole in the window. Nothing else moves it but her hand. */
export const inside = (p: At, w: number, h: number, half: number): At => { const m = half + 4; return { x: Math.min(Math.max(p.x, m), Math.max(m, w - m)), y: Math.min(Math.max(p.y, m), Math.max(m, h - m)) }; };

/** Where it starts, until she has put it anywhere: in the margin at her Page's right, seven tenths down; where there is no margin, above the count at the right. Its signs all fall inside the window from there (a tablet held upright: the right ones
 *  were past its edge, and no hand could reach them). */
export function startAt(w: number, h: number, words: Box | null, half: number): At {
  const room = words ? w - words.right : w * 0.3, most = { x: w - 104, y: h - 104 }, held = (p: At): At => inside({ x: Math.min(p.x, most.x), y: Math.min(p.y, most.y) }, w, h, half);
  if (room < 2 * half + 24) return held({ x: w - half - 14, y: h - 96 });
  // (a laptop's a little lower: its box then stands over it, off her words)
  return held({ x: w >= 1600 ? w - Math.max(half + 12, Math.min(room - half - 12, w * 0.195)) : w - room / 2, y: w >= 1600 ? h * 0.72 : h - 110 });
}

export interface Sign { id: string; side: 'left' | 'right' }
export interface Placed extends Sign { x: number; y: number }
/** The signs round a middle of 0, 0: the Front menu's on its left, the Back menu's on its right, the first one highest. */
function lay(signs: readonly Sign[], radius: number, tab: number): Placed[] {
  return (['left', 'right'] as const).flatMap((side) => {
    const mine = signs.filter((s) => s.side === side), n = mine.length, least = 2 * Math.asin(Math.min(1, (tab + AIR) / (2 * radius))), step = n <= 3 ? Math.max(least, 0.803) : least, to = side === 'left' ? -1 : 1;
    return mine.map((s, i) => { const a = (i - (n - 1) / 2) * step; return { ...s, x: to * radius * Math.cos(a), y: radius * Math.sin(a) }; });
  });
}
/** Whether every circle is apart from the others and from the sign, and every name, however long, from every circle. */
const apart = (placed: readonly Placed[], sign: number, tab: number): boolean => placed.every((p, i) => Math.hypot(p.x, p.y) >= (sign + tab) / 2 + 6 && placed.every((q, j) => {
  if (i === j) return true;
  if (Math.hypot(p.x - q.x, p.y - q.y) < tab + AIR - 0.01) return false;
  const beyond = p.side === 'left' ? q.x - tab / 2 < p.x - tab / 2 - NAME_GAP : q.x + tab / 2 > p.x + tab / 2 + NAME_GAP;
  return !(p.side === q.side && beyond && Math.abs(p.y - q.y) < tab / 2 + NAME_HALF);
}));
/** THE RING, always the same for the same signs: as small as lets no name touch a circle. */
export function ringFor(signs: readonly Sign[], sign: number, tab: number): { radius: number; signs: Placed[] } {
  let radius = Math.round(sign * 1.65), placed = lay(signs, radius, tab);
  while (radius < 400 && !apart(placed, sign, tab)) { radius += 2; placed = lay(signs, radius, tab); }
  return { radius, signs: placed };
}

export type Side = 'left' | 'right' | 'above' | 'below';
/** `left` and `width` place it; `top` where it hangs from its head, `bottom` (from the window's foot) where it stands on the ring; `max` is all the height it may take. */
export interface Held { side: Side; left: number; top: number | null; bottom: number | null; max: number }
const shared = (a: Box, b: Box): number => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const within = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(v, Math.max(lo, hi)));

/** Under the top row's marks (their middle is at 37, a press is 44 high). From where the sign starts, its box ends here and what does not fit in it scrolls; where she has put the sign herself, high up, it may cover what it likes (Fable, Dec 30, 8:49 am). */
export const UNDER_TOP = 62;
/** How high the box is from there: as high as the room over the ring, where that is a menu's worth; where it is not, the box stands beside the ring at its whole height. */
export const boxHigh = (h: number, at: At, reachY: number): number => { const room = Math.floor(at.y - reachY - EDGE - UNDER_TOP); return room >= 420 ? Math.min(h, room) : h; };
/** ONE BOX, AGAINST THE RING: beside it, above it or below it, whichever shows most of it; a tie goes to the side away from her Page. `reach`: how far the ring, and its names where they stand, go out on each side. `keep`: the side it has.
 *  `rail`: where the rail ends: its marks stand over everything beside her Page, so the box begins after it. `head`: how high it may reach. Beside the ring it leans on the window's edge where it is a few px short of room, and never onto the ring. */
export function boxAt(at: At, reach: { x: number; y: number; name: { left: number; right: number } }, size: { w: number; h: number }, win: { w: number; h: number }, page: Box | null, keep: Side | null = null, rail = 0, head = EDGE): Held {
  const tall = Math.min(size.h, win.h - EDGE - head), hers = page ?? { left: win.w * 0.3, right: win.w * 0.7, top: 0, bottom: win.h }, away = (hers.left + hers.right) / 2 >= at.x ? 'left' : 'right';
  const beside = (side: 'left' | 'right'): Held & { box: Box; shown: number } => {
    const gap = reach.x + reach.name[side] + EDGE, asks = side === 'left' ? at.x - gap - size.w : at.x + gap, left = side === 'left' ? Math.max(asks, Math.min(asks + EDGE, rail)) : Math.min(asks, Math.max(asks - EDGE, win.w - size.w)), top = within(at.y - tall / 2, head, win.h - EDGE - tall), wide = Math.max(0, Math.min(left + size.w, win.w) - Math.max(left, rail));
    return { side, left, top, bottom: null, max: win.h - EDGE - top, box: { left, top, right: left + size.w, bottom: top + tall }, shown: wide / size.w };
  };
  const over = (side: 'above' | 'below'): Held & { box: Box; shown: number } => {
    const line = side === 'above' ? at.y - reach.y - EDGE : at.y + reach.y + EDGE, room = Math.max(0, side === 'above' ? line - head : win.h - EDGE - line), high = Math.min(tall, room), y = side === 'above' ? line - high : line;
    // it touches the ring's own width, and slides along it off her Page
    const first = rail ? rail + 4 : EDGE, end = Math.max(first, win.w - EDGE - size.w), lo = Math.min(end, Math.max(first, at.x + 30 - size.w)), hi = Math.max(lo, Math.min(end, at.x - 30)), mid = within(at.x - size.w / 2, lo, hi), of = (left: number): Box => ({ left, top: y, right: left + size.w, bottom: y + high });
    const left = [mid, within(lo, lo, hi), within(hi, lo, hi)].reduce((a, b) => (shared(of(b), hers) < shared(of(a), hers) - 1 ? b : a));
    return { side, left, top: side === 'below' ? line : null, bottom: side === 'above' ? win.h - line : null, max: room, box: of(left), shown: high / tall };
  };
  const all = [beside(away), over('above'), over('below'), beside(away === 'left' ? 'right' : 'left')];
  // (a side that shows all of it goes before one that is still a few px short)
  const of = (c: { shown: number }): number => (c.shown >= 0.999 ? 1.03 : c.shown);
  const best = all.find((c) => c.side === keep) ?? all.reduce((a, b) => (of(b) > of(a) + 0.02 || (of(b) > of(a) - 0.02 && shared(b.box, hers) < shared(a.box, hers) - 1) ? b : a));
  return { side: best.side, left: Math.round(best.left), top: best.top === null ? null : Math.round(best.top), bottom: best.bottom === null ? null : Math.round(best.bottom), max: Math.max(160, Math.round(best.max)) };
}
