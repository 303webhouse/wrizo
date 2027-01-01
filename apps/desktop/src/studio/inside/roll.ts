// A PLACE TO BEGIN WITH (Fable, Dec 31, 2026): the rooms of a dungeon, a castle, a house, a ship, a starship or a cave, rolled from a number. Each room comes with a name and one question for her to answer in it; it is a note of hers from
// the moment it stands, to move, rename, tie otherwise or throw away. Pure.
import { ACROSS, DOWN, dice, type InsideKind } from './plan';

export interface Rolled { rooms: { x: number; y: number; w: number; h: number; name: string; ask: string; round?: boolean }[]; /** which rooms, and a word on the way ("secret", "locked") */ ways: [number, number, string?][] }
type R = Rolled['rooms'][number];
type Say = readonly [name: string, ask: string];
const some = <T>(g: () => number, L: readonly T[], n: number): T[] => { const a = [...L]; for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(g() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
const half = (v: number): number => Math.round(v * 2) / 2;

const DEEP: readonly Say[] = [['Guard Room', 'Who is on watch tonight, and what would make them look away?'], ['The Cells', 'Who was forgotten here?'], ['Crypt', 'Whose name has been scratched out?'], ['Treasury', 'What is missing from it?'], ['Old Shrine', 'Who still comes to pray?'], ['Armory', 'What was taken last, and by whom?'], ['The Well', 'How far down does it go?'], ['Flooded Hall', 'What is under the water?'], ['Archive', 'Which page was torn out?'], ['Forge', 'What was last made here?'], ['Bone Pit', 'What do the bones have in common?'], ['Cold Store', 'What is kept that should not keep?'], ['Lower Stairs', 'Where do they lead that nobody says?'], ['Workshop', 'What was left unfinished?']];
const UNDER: readonly Say[] = [['The Long Pool', 'What lives in it?'], ['Bone Den', 'What sleeps here, and when does it wake?'], ['Hidden Grove', 'How does light reach it?'], ['Dry Camp', 'Who slept here last, and why did they leave in a hurry?'], ['The Deep Lake', 'What does it sound like in the dark?'], ['Painted Shrine', 'What do the walls remember?'], ['Smugglers\u2019 Store', 'Whose goods are these?'], ['The Chimney Stair', 'Who knows this way out?'], ['Crystal Hall', 'What was broken off and carried away?'], ['The Squeeze', 'Who is too afraid to go through it?'], ['Echo Room', 'What does it repeat that nobody said?'], ['Old Fire Pit', 'How long ago was it lit?'], ['Bat Roost', 'What sends them all out at once?'], ['The Ledge', 'What lies at the foot of it?']];
const line = (r: Omit<R, 'name' | 'ask'>, s: Say): R => ({ ...r, name: s[0], ask: s[1] });

function scattered(g: () => number, first: Say, L: readonly Say[], round: number): Rolled {
  const rooms: R[] = [], cols = 4, rows = 3, slots = some(g, Array.from({ length: cols * rows }, (_, i) => i), Math.min(L.length, 8 + Math.floor(g() * 2)) + 1).sort((a, b) => a - b), names = [first, ...some(g, L, slots.length - 1)], cw = (ACROSS - 6) / cols, ch = (DOWN - 5) / rows;
  slots.forEach((s, i) => { const wide = half(7 + g() * (cw - 9.5)), h = half(5.5 + g() * (ch - 8)), ring = g() < round, w = ring ? half(Math.min(cw - 2.5, Math.max(wide, h * 1.1))) : wide, x = half(3 + (s % cols) * cw + 1 + g() * (cw - w - 2.5)), y = half(2.5 + Math.floor(s / cols) * ch + 1 + g() * (ch - h - 2.5)); rooms.push(line({ x, y, w, h, ...(ring ? { round: true } : {}) }, names[i])); });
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
    // three ground plans: one yard with the rooms round it; a keep standing in the yard; two yards, one behind the other. Towers at the corners, and on some two more beside the gate
    const how = Math.floor(g() * 3), w = (how === 1 ? 50 : 54) + Math.floor(g() * 9), h1 = (how === 1 ? 9 : 11) + Math.floor(g() * 2), h2 = how === 1 ? 20 : 14 + Math.floor(g() * 3), h3 = 9 + Math.floor(g() * 2), x = half((ACROSS - w) / 2), y = half((DOWN - h1 - h2 - h3) / 2), turned = <T,>(L: T[]): T[] => (g() < 0.5 ? [...L].reverse() : L);
    const T = (s: string): Say => [s, 'Who watches from here, and what did they see last?'], LORD: Say = ['Lord\u2019s Chamber', 'What is hidden under the floor?'], HALL: Say = ['Great Hall', 'Who sits where they should not?'], YARD: Say = ['Courtyard', 'What happened here in front of everyone?'], GATE: Say = ['Gatehouse', 'Who was let in tonight?'], GUARD: Say = ['Guard Room', 'Who is asleep?'], CHAPEL: Say = ['Chapel', 'Who lights the candles, and for whom?'];
    const spare = some(g, [['Kitchen', 'What did the cook overhear?'], ['Library', 'Which book is chained, and why?'], ['Treasury', 'What is missing from it?'], ['Solar', 'Who sits at the window all day?']] as Say[], 2), low = some(g, [['Armory', 'What is not where it should be?'], ['Stables', 'Whose horse is missing?'], ['Smithy', 'What is being made in secret?'], ['Barracks', 'Who did not come back from the wall?']] as Say[], 2);
    const top = turned<[Say, number]>([[LORD, 1 + g() * 0.3], [HALL, 1.9 + g() * 0.5], [spare[0], 1 + g() * 0.3]]), mid: [Say, number][] = how === 2 ? turned<[Say, number]>([[['Upper Yard', 'Who may come this far?'], 1.3], [CHAPEL, 0.9], [['Lower Yard', 'What is sold here, and what is traded?'], 1.8]]) : turned<[Say, number]>([[CHAPEL, 0.9], [YARD, how === 1 ? 3.1 : 2.4 + g() * 0.5], [low[1], 0.9]]), foot = turned<[Say, number]>([[low[0], 1], [GATE, 1.1], [how === 2 ? low[1] : GUARD, 1]]);
    const rooms = packed(x, y, w, [[h1, top], [h2, mid], [h3, foot]]), is = (n: string) => named(rooms, n), ways: Rolled['ways'] = [], under = (i: number): number => { const r = rooms[i], m = r.x + r.w / 2; return rooms.findIndex((q, j) => j !== i && q.y === r.y + r.h && m > q.x + 1.5 && m < q.x + q.w - 1.5); };
    const join = (p: number, q: number, word?: string) => { if (p >= 0 && q >= 0 && p !== q && !ways.some(([a, b]) => (a === p && b === q) || (a === q && b === p))) ways.push(word ? [p, q, word] : [p, q]); };
    join(0, 1, top[0][0] === LORD ? 'locked' : undefined); join(1, 2, top[2][0] === LORD ? 'locked' : undefined); join(3, 4); join(4, 5); join(6, 7); join(7, 8); join(is(HALL[0]), under(is(HALL[0]))); if (how === 2) join(is('Lower Yard'), 7); join(4, 7); const keep = how === 1 ? rooms[4] : null;
    const t = 7.5 + Math.floor(g() * 3) * 0.5, n0 = rooms.length, H = h1 + h2 + h3; for (const [a, b, s] of [[x, y, 'North Tower'], [x + w, y, 'East Tower'], [x, y + H, 'West Tower'], [x + w, y + H, 'South Tower']] as const) rooms.push(line({ x: half(a - t / 2), y: half(b - t / 2), w: t, h: t, round: true }, T(s))); [0, 2, 6, 8].forEach((r, i) => join(n0 + i, r));
    if (keep) { const k = 10 + Math.floor(g() * 3), d = g() < 0.5; rooms.push(line({ x: half(keep.x + (keep.w - k) / 2), y: half(keep.y + (keep.h - k) / 2) - 1, w: k, h: k, ...(d ? { round: true } : {}) }, ['The Keep', 'Who has not left it in a year?'])); join(4, rooms.length - 1); }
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
    // one behind the other from stern to bow; here and there two rooms side by side
    const pick = <T,>(a: T, b: T): T => (g() < 0.5 ? a : b), two: Say[][] = some(g, [[['Chart Room', 'Which map has been folded too often?'], ['First Mate\u2019s Cabin', 'What would the mate do with the ship?']], [['Galley', 'How many days of food are left, in truth?'], ['Sick Bay', 'Who is not really sick?']], [['Powder Store', 'Who has the only key?'], ['The Brig', 'What did the prisoner offer?']]] as Say[][], 3);
    const parts: [Say[], number, number][] = [[[['Captain\u2019s Cabin', 'What course is not in the log?']], 9 + Math.floor(g() * 3), 12], [g() < 0.5 ? two[0] : [two[0][0]], 7.5, 14], [[['Crew Quarters', 'Whose hammock is empty?']], 12 + Math.floor(g() * 4), 15], [g() < 0.6 ? two[1] : [two[1][0]], 8.5, 15], [[['The Hold', 'What is at the bottom of it?']], 12 + Math.floor(g() * 3), 14], [[pick<Say>(['Rope Store', 'Who hides here?'], two[2][1])], 7, 9]];
    const all = parts.reduce((s, p) => s + p[1], 0), rooms: R[] = [], ways: Rolled['ways'] = []; let x = half((ACROSS - all) / 2 - 2), last: number[] = [];
    for (const [L, w, h] of parts) { const now: number[] = []; L.forEach((s, i) => { rooms.push(line({ x, y: half((DOWN - h) / 2) + (i * h) / L.length, w, h: h / L.length }, s)); now.push(rooms.length - 1); }); if (last.length) now.forEach((n, i) => ways.push([last[Math.min(i, last.length - 1)], n])); if (last.length > now.length) ways.push([last[1], now[0]]); last = now; x += w; }
    const bow = ways[ways.length - 1]; if (g() < 0.5) bow[2] = 'locked'; return { rooms, ways };
  }
  const UP: [Say, number][] = [[['Crew Quarters', 'Who cannot sleep?'], 1.5], [['Med Bay', 'What was written down as an accident?'], 1.1], [['Lab', 'What is growing in it?'], 1], [['Mess', 'What does nobody talk about here?'], 1.2]], LOW: [Say, number][] = [[['Cargo Hold', 'What is not on the list?'], 1.6], [['Hydroponics', 'What died first?'], 1.2], [['Airlock', 'Who went out last?'], 0.8], [['Armory', 'Which locker is open?'], 0.9]], ENGINE: Say = ['Engine Room', 'What is holding it together?'], BRIDGE: Say = ['Bridge', 'Who gives the orders, and who is obeyed?'], y = DOWN / 2;
  const barred = (spine: number, rooms: R[]): Rolled => ({ rooms, ways: rooms.flatMap((r, i): [number, number, string?][] => (i === spine ? [] : [[spine, i, ...(r.name === 'Armory' ? ['locked'] : [])] as [number, number, string?]])) });
  if (g() < 0.4) {   // round a hub: two rooms above it, two below, the engines behind, the bridge before
    const hub = 12 + Math.floor(g() * 3), cx = 36, wide = 13 + Math.floor(g() * 3), h = 9, off = hub / 2 + 2.5, up = some(g, UP, 2), low = some(g, LOW, 2), rooms: R[] = [line({ x: cx - hub / 2, y: y - hub / 2, w: hub, h: hub, round: true }, ['The Hub', 'Who meets here when nobody should be awake?'])];
    up.forEach(([s], i) => rooms.push(line({ x: i ? cx + 1 : cx - 1 - wide, y: y - off - h, w: wide, h }, s))); low.forEach(([s], i) => rooms.push(line({ x: i ? cx + 1 : cx - 1 - wide, y: y + off, w: wide, h }, s))); rooms.push(line({ x: cx - hub / 2 - 4 - 12, y: y - 7, w: 12, h: 14 }, ENGINE), line({ x: cx + hub / 2 + 4, y: y - 5, w: 11, h: 10 }, BRIDGE));
    return barred(0, rooms);
  }
  const len = 28 + Math.floor(g() * 9), x = 17, hs = 3.5, n = g() < 0.5 ? 3 : 2, up = some(g, UP, n), low = some(g, LOW, 5 - n), h = 8 + Math.floor(g() * 3), rooms = packed(x, y - hs / 2 - h, len, [[h, up], [hs, [[['The Spine', 'What is the first thing one hears, when the engines stop?'], 1]]], [h, low]]);
  rooms.push(line({ x: x - 11, y: y - 7, w: 11, h: 14 }, ENGINE), line({ x: x + len, y: y - 5.5, w: 10, h: 11 }, BRIDGE)); return barred(named(rooms, 'The Spine'), rooms);
}
/** names a room of such a place might have, offered as she names one */
export function roomNames(kind: InsideKind): string[] {
  const more: Record<InsideKind, readonly string[]> = {
    dungeon: DEEP.map((s) => s[0]), cave: UNDER.map((s) => s[0]), castle: ['Throne Room', 'Great Hall', 'Kitchen', 'Chapel', 'Armory', 'Treasury', 'Library', 'Cellar', 'Stables', 'Watchtower', 'Queen\u2019s Chamber', 'Dungeon Cells'],
    house: ['Kitchen', 'Bedroom', 'Study', 'Attic', 'Cellar', 'Living Room', 'Bath', 'Nursery', 'Library', 'Porch', 'Garden', 'Pantry'], ship: ['Helm', 'Captain\u2019s Cabin', 'Galley', 'Crew Quarters', 'Brig', 'Powder Store', 'Sick Bay', 'The Hold'], starship: ['Bridge', 'Engine Room', 'Med Bay', 'Cargo Hold', 'Airlock', 'Crew Quarters', 'Lab', 'Brig', 'Mess', 'Hydroponics', 'Lounge', 'Armory'],
  };
  return [...more[kind]];
}
