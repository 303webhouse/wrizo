// A PLACE TO BEGIN WITH (Fable, Dec 31, 2026): the rooms of a dungeon, a castle, a house, a ship, a starship or a cave, rolled from a number. Each room comes with a name and one question for her to answer in it; it is a note of hers from
// the moment it stands, to move, rename, tie otherwise or throw away. Pure.
import { ACROSS, DOWN, dice, type InsideKind } from './plan';

export interface Rolled { rooms: { x: number; y: number; w: number; h: number; name: string; ask: string; round?: boolean }[]; /** which rooms, and a word on the way ("secret", "locked") */ ways: [number, number, string?][] }
type R = Rolled['rooms'][number];
type Say = readonly [name: string, ask: string];
const pick = <T>(g: () => number, L: readonly T[]): T => L[Math.floor(g() * L.length)];
const some = <T>(g: () => number, L: readonly T[], n: number): T[] => { const a = [...L]; for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(g() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
const half = (v: number): number => Math.round(v * 2) / 2;

const DEEP: readonly Say[] = [['Guard Room', 'Who is on watch tonight, and what would make them look away?'], ['The Cells', 'Who was forgotten here?'], ['Crypt', 'Whose name has been scratched out?'], ['Treasury', 'What is missing from it?'], ['Old Shrine', 'Who still comes to pray?'], ['Armory', 'What was taken last, and by whom?'], ['The Well', 'How far down does it go?'], ['Flooded Hall', 'What is under the water?'], ['Archive', 'Which page was torn out?'], ['Forge', 'What was last made here?'], ['Bone Pit', 'What do the bones have in common?'], ['Cold Store', 'What is kept that should not keep?'], ['Lower Stairs', 'Where do they lead that nobody says?'], ['Workshop', 'What was left unfinished?']];
const UNDER: readonly Say[] = [['The Long Pool', 'What lives in it?'], ['Bone Den', 'What sleeps here, and when does it wake?'], ['Hidden Grove', 'How does light reach it?'], ['Dry Camp', 'Who slept here last, and why did they leave in a hurry?'], ['The Deep Lake', 'What does it sound like in the dark?'], ['Painted Shrine', 'What do the walls remember?'], ['Smugglers\u2019 Store', 'Whose goods are these?'], ['The Chimney Stair', 'Who knows this way out?']];
const line = (r: Omit<R, 'name' | 'ask'>, s: Say): R => ({ ...r, name: s[0], ask: s[1] });

function scattered(g: () => number, first: Say, L: readonly Say[], round: number): Rolled {
  const rooms: R[] = [], cols = 4, rows = 3, slots = some(g, Array.from({ length: cols * rows }, (_, i) => i), Math.min(L.length, 8 + Math.floor(g() * 2)) + 1).sort((a, b) => a - b), names = [first, ...some(g, L, slots.length - 1)], cw = (ACROSS - 6) / cols, ch = (DOWN - 5) / rows;
  slots.forEach((s, i) => { const w = half(7 + g() * (cw - 9.5)), h = half(5.5 + g() * (ch - 8)), x = half(3 + (s % cols) * cw + 1 + g() * (cw - w - 2.5)), y = half(2.5 + Math.floor(s / cols) * ch + 1 + g() * (ch - h - 2.5)); rooms.push(line(g() < round ? { x, y, w: Math.max(w, h * 1.1), h, round: true } : { x, y, w, h }, names[i])); });
  // every room is reached: each joins the nearest one already joined; then two more ways, so there is more than one road to most of them
  const at = (r: R) => [r.x + r.w / 2, r.y + r.h / 2], far = (a: R, b: R) => { const [p, q] = at(a), [s, t] = at(b); return Math.abs(p - s) + Math.abs(q - t); }, inn = [0], ways: Rolled['ways'] = [];
  while (inn.length < rooms.length) { let best: [number, number, number] = [0, 0, 1e9]; for (const a of inn) for (let b = 0; b < rooms.length; b += 1) if (!inn.includes(b)) { const d = far(rooms[a], rooms[b]); if (d < best[2]) best = [a, b, d]; } inn.push(best[1]); ways.push([best[0], best[1]]); }
  const more: [number, number, number][] = []; rooms.forEach((a, i) => rooms.forEach((b, j) => { if (j > i && !ways.some(([p, q]) => (p === i && q === j) || (p === j && q === i))) more.push([i, j, far(a, b)]); })); more.sort((a, b) => a[2] - b[2]);
  more.slice(0, 3).forEach(([a, b], i) => ways.push(i === 1 ? [a, b, 'secret'] : [a, b])); if (ways.length > 4) ways[3] = [ways[3][0], ways[3][1], 'locked'];
  return { rooms, ways };
}
/** rooms wall to wall, in rows: each row its height, each room its share of the row's width; '' is no room */
function packed(x: number, y: number, w: number, rows: readonly (readonly [number, readonly (readonly [Say | null, number, boolean?])[]])[]): R[] {
  const out: R[] = []; let top = y;
  for (const [h, L] of rows) { const all = L.reduce((s, r) => s + r[1], 0); let at = x; L.forEach(([s, share, round], i) => { const next = i === L.length - 1 ? x + w : half(at + (w * share) / all); if (s) out.push(line({ x: at, y: top, w: next - at, h, ...(round ? { round: true } : {}) }, s)); at = next; }); top += h; }
  return out;
}
const named = (rooms: readonly R[], n: string): number => rooms.findIndex((r) => r.name === n);

export function rollInside(kind: InsideKind, seed: number): Rolled {
  const g = dice(seed);
  if (kind === 'dungeon') return scattered(g, ['The Gate', 'Who has the key, and who has a copy?'], DEEP, 0.14);
  if (kind === 'cave') return scattered(g, ['The Mouth', 'Who found it first?'], UNDER, 1);
  if (kind === 'castle') {
    const w = 56 + Math.floor(g() * 8), h1 = 11 + Math.floor(g() * 3), h2 = 15, h3 = 10, x = half((ACROSS - w) / 2), y = half((DOWN - h1 - h2 - h3) / 2), flip = g() < 0.5;
    const T = (s: string): Say => [s, 'Who watches from here, and what did they see last?'], top: [Say | null, number][] = [[['Lord\u2019s Chamber', 'What is hidden under the floor?'], 1.1], [['Great Hall', 'Who sits where they should not?'], 2.1], [['Kitchen', 'What did the cook overhear?'], 1.2]];
    const rooms = packed(x, y, w, [[h1, flip ? [...top].reverse() : top], [h2, [[['Chapel', 'Who lights the candles, and for whom?'], 1], [['Courtyard', 'What happened here in front of everyone?'], 2.6], [['Stables', 'Whose horse is missing?'], 0.9]]], [h3, [[['Armory', 'What is not where it should be?'], 1], [['Gatehouse', 'Who was let in tonight?'], 1.2], [['Guard Room', 'Who is asleep?'], 1]]]]);
    const t = 8.5, corner: [number, number, string][] = [[x, y, 'North Tower'], [x + w, y, 'East Tower'], [x, y + h1 + h2 + h3, 'West Tower'], [x + w, y + h1 + h2 + h3, 'South Tower']]; const n0 = rooms.length; corner.forEach(([a, b, s]) => rooms.push(line({ x: half(a - t / 2), y: half(b - t / 2), w: t, h: t, round: true }, T(s))));
    const c = named(rooms, 'Courtyard'), ways: Rolled['ways'] = []; for (const s of ['Great Hall', 'Chapel', 'Stables', 'Gatehouse']) ways.push([c, named(rooms, s)]); ways.push([named(rooms, 'Great Hall'), named(rooms, 'Kitchen')], [named(rooms, 'Great Hall'), named(rooms, 'Lord\u2019s Chamber'), 'locked'], [named(rooms, 'Gatehouse'), named(rooms, 'Guard Room')], [named(rooms, 'Gatehouse'), named(rooms, 'Armory')]);
    ways.push([n0, flip ? named(rooms, 'Kitchen') : named(rooms, 'Lord\u2019s Chamber')], [n0 + 1, flip ? named(rooms, 'Lord\u2019s Chamber') : named(rooms, 'Kitchen')], [n0 + 2, named(rooms, 'Armory')], [n0 + 3, named(rooms, 'Guard Room')]);
    return { rooms, ways };
  }
  if (kind === 'house') {
    const w = 46 + Math.floor(g() * 10), x = half((ACROSS - w) / 2), h1 = 11 + Math.floor(g() * 3), h3 = 11 + Math.floor(g() * 3), y = half((DOWN - h1 - h3 - 11) / 2);
    const up = some(g, [[['Kitchen', 'What is always on the table?'], 1.3], [['Dining Room', 'Who no longer sits down with the others?'], 1.4], [['Library', 'Which book is never put back?'], 1.2], [['Study', 'What is in the locked drawer?'], 1]] as [Say, number][], 3), low = some(g, [[['Parlor', 'Who is received here, and who is kept waiting?'], 1.4], [['Bedroom', 'What is under the bed?'], 1.3], [['Nursery', 'Who sleeps here now?'], 1.1], [['Bath', 'What does the mirror show?'], 0.8]] as [Say, number][], 3);
    const rooms = packed(x, y, w, [[h1, up], [5.5, [[['The Hall', 'What does everybody step over?'], 5], [['Stairs', 'What can be heard from the top?'], 1]]], [h3, [low[0], [['Porch', 'What was left at the door?'], 0.8], low[1], low[2]]]]), hall = named(rooms, 'The Hall'), ways: Rolled['ways'] = [];
    rooms.forEach((r, i) => { if (i !== hall && r.y + r.h === rooms[hall].y && r.x + r.w / 2 < rooms[hall].x + rooms[hall].w) ways.push([hall, i]); else if (i !== hall && r.y === rooms[hall].y + rooms[hall].h && r.x < rooms[hall].x + rooms[hall].w - 3) ways.push([hall, i]); }); ways.push([hall, named(rooms, 'Stairs')]); if (rooms[2] && !ways.some((q) => q[1] === 2)) ways.push([1, 2]);
    const lastLow = rooms.length - 1; if (!ways.some((q) => q[1] === lastLow)) ways.push([lastLow - 1, lastLow]); return { rooms, ways };
  }
  if (kind === 'ship') {
    const parts: [Say, number, number][] = [[['Captain\u2019s Cabin', 'What course is not in the log?'], 10, 12], [['Chart Room', 'Which map has been folded too often?'], 7, 13.5], [['Crew Quarters', 'Whose hammock is empty?'], 14, 15], [['Galley', 'How many days of food are left, in truth?'], 8, 15], [['The Hold', 'What is at the bottom of it?'], 14, 14], [['Rope Store', 'Who hides here?'], 7, 9]];
    const all = parts.reduce((s, p) => s + p[1], 0); let x = half((ACROSS - all) / 2 - 2); const rooms: R[] = []; for (const [s, w, h] of parts) { rooms.push(line({ x, y: half((DOWN - h) / 2), w, h }, s)); x += w; }
    return { rooms, ways: rooms.slice(1).map((_, i): [number, number, string?] => (i === 3 && g() < 0.5 ? [i, i + 1, 'locked'] : [i, i + 1])) };
  }
  const len = 30 + Math.floor(g() * 6), x = 17, y = DOWN / 2, hs = 3.5, up = some(g, [[['Crew Quarters', 'Who cannot sleep?'], 1.5], [['Med Bay', 'What was written down as an accident?'], 1.1], [['Lab', 'What is growing in it?'], 1], [['Mess', 'What does nobody talk about here?'], 1.2]] as [Say, number][], 3), low = some(g, [[['Cargo Hold', 'What is not on the list?'], 1.6], [['Hydroponics', 'What died first?'], 1.2], [['Airlock', 'Who went out last?'], 0.8], [['Armory', 'Which locker is open?'], 0.9]] as [Say, number][], 3);
  const rooms = packed(x, y - hs / 2 - 9, len, [[9, up], [hs, [[['The Spine', 'What is the first thing one hears, when the engines stop?'], 1]]], [9, low]]);
  rooms.push(line({ x: x - 11, y: y - 7, w: 11, h: 14 }, ['Engine Room', 'What is holding it together?']), line({ x: x + len, y: y - 5.5, w: 10, h: 11 }, ['Bridge', 'Who gives the orders, and who is obeyed?']));
  const spine = named(rooms, 'The Spine'); return { rooms, ways: rooms.flatMap((r, i): [number, number, string?][] => (i === spine ? [] : [[spine, i, ...(r.name === 'Armory' ? ['locked'] : [])] as [number, number, string?]])) };
}
void pick;
