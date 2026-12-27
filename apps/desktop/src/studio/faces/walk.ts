// FACES: WHAT THE WINDOW DOES, WITHOUT ITS LOOKS (INK; Fable's cast\brief.md, section 4, the grown kit's notes.md and trial page). PURE: who walks in, how many, what each word offers, and where a person stands in her picture.
// She looks at whole faces (or whole figures), presses the one who comes closest, then presses what is wrong on them; every choice is a whole person again. What she picks by hand stays on the next throw.
// Every name comes from the kit's own rows (KIT, WEAR, offers, wardrobe): none is written here (Fable, Dec 26).
import { carries, INNER, KIT, offers, places, roll, settle, WORLDS, type Hand, type KitGroup, type Row, type Spot, type Who } from '../../people/core';
import { WEAR, dress, figurePlaces, wardrobe } from '../../people/figure';
import { STANCE, STANCE_KEPT } from '../../store/keptPerson';

/** the kit's own frame: a bust in 408 x 430, the eyes at (246, 202), drawn at k .78 */
export const FRAME_W = 408, FRAME_H = 430, EYE_X = 246, EYE_Y = 202, K = 0.78;
/** a bust that fills its box: their own hair or hat (`top`, how far above the eye line their ink reaches, at k = 1, upward negative) stands a breath under the edge, the frame's bottom stays at the box's (Fable, Dec 26, 11:36 pm) */
export function fillFrame(w: number, h: number, top: number): Frame {
  const whole = Math.min(w / FRAME_W, h / FRAME_H), below = FRAME_H - EYE_Y;
  const s = Math.max(whole * 0.75, Math.min(whole * 1.2, (h * 0.92) / (below - top * K)));   // (The Drawing Room's tall hats need the further step back)
  return { x: w / 2 + (EYE_X - FRAME_W / 2) * s, y: h - below * s, k: K * s };
}
/** the face alone, hairline to chin with the ear, at k = 1 around the eye line: left, top, right, bottom */
export type FaceBox = readonly [number, number, number, number];
export function faceBox(who: Who, hand: Hand = 'novel'): FaceBox {
  const p = places(who, { x: 0, y: 0, k: 1, hand }), { brows, mouth, nose, eyes, beard, ear } = p;
  // a beast has no places for nose, mouth, brows, beard or ear: its whole head is the box
  if (!brows || !mouth || !nose || !beard || !ear) { const [x, y, r] = p.people ?? eyes; return [x - r, y - r, x + r, y + r]; }
  return [Math.min(ear[0] - ear[2] * 0.6, eyes[0] - eyes[2]), brows[1] - (mouth[1] - brows[1]) * 0.7, Math.max(nose[0] + nose[2], eyes[0] + eyes[2]), beard[1] + beard[2]];
}
/** that box, as large as the picture holds it: the part she is choosing is seen */
export function nearFrame(w: number, h: number, [l, t, r, b]: FaceBox): Frame {
  const k = Math.min((w * 0.98) / (r - l), (h * 0.98) / (b - t));
  return { x: w / 2 - ((l + r) / 2) * k, y: h / 2 - ((t + b) / 2) * k, k };
}

/** where and how large a person is drawn in a box w by h; `zoom` cuts to the head (a small picture of one part) */
export interface Frame { x: number; y: number; k: number }
export function frameOf(w: number, h: number, zoom: number | null = null): Frame {
  const s = zoom ? (zoom * w) / FRAME_W : Math.min(w / FRAME_W, h / FRAME_H);
  if (zoom) return { x: w * 0.565, y: h * 0.455, k: K * s };
  const over = w / (FRAME_W * s);
  return { x: w / 2 + (EYE_X - FRAME_W / 2) * s, y: EYE_Y * s + Math.max(0, h - FRAME_H * s) * (over > 1 ? 0.5 : 1), k: K * s };
}
/** a stretch of a figure to show, from the crown (0) to the sole (1); a third number cuts close: how much of their height the picture's width takes, the crown held at the top (a hat, the hair) */
export type Cut = readonly [number, number, number?];
/** at ease, arms down, wherever nothing else is kept (Fable, Dec 27, 3:02 am): the kit's own fallback hooks every thumb in the belt */
export const atEase = (who: Who): Who => ({ pose: 'standing', ...who });
/** where a whole person stands in a box w by h. Everybody on one scale, so that a child is small; `cut`: only that stretch of them */
export function wholeAt(who: Who, w: number, h: number, cut: Cut | null, hand: Hand = 'novel'): { x: number; y: number; k: number } {
  const q = figurePlaces(atEase(who), { x: 0, y: 0, k: 1, hand }).whole;
  if (!cut) { const m = w * 0.03, k = Math.min(h / 815, w / 330, (w - 2 * m) / q[2], (h * 0.95) / -q[1]); return { x: Math.max(m - q[0] * k, Math.min(w * 0.5, w - m - (q[0] + q[2]) * k)), y: h * 0.965, k }; }
  const tall = Math.max(120, -q[1]), [a, b, wide] = cut, k = Math.min(h / ((b - a) * tall), w / (tall * (wide ?? 0.5)));
  return { x: w * 0.5, y: wide ? (1 - a) * tall * k : h * 0.5 + (1 - (a + b) / 2) * tall * k, k };
}

export type Look = 'face' | 'whole';
/** how many walk in: nine to fifteen faces in two or three rows (whole figures in one or two), whichever stands them largest in a box w by h; more people when the size is the same */
export function howMany(w: number, h: number, look: Look = 'face', gap = 12): { across: number; rows: number; n: number } {
  const narrow = w < 700, face = look === 'face';
  const tries: [number, number][] = face ? (narrow ? [[3, 3], [3, 4], [3, 5]] : [[5, 2], [6, 2], [7, 2], [4, 3], [5, 3]]) : (narrow ? [[4, 2], [4, 3], [5, 2]] : [[9, 1], [5, 2], [6, 2], [7, 2]]);
  const ratio = face ? FRAME_W / FRAME_H : 190 / 390;
  let best = { across: tries[0]![0], rows: tries[0]![1], n: tries[0]![0] * tries[0]![1], size: -1 };
  for (const [across, rows] of tries) {
    const n = across * rows;
    if (n < (face ? 9 : 8) || n > 15) continue;
    const size = Math.floor(Math.min((w - gap * (across - 1)) / across, ((h - gap * (rows - 1)) / rows) * ratio));
    if (size > best.size + (n > best.n ? -4 : 4)) best = { across, rows, n, size };
  }
  return { across: best.across, rows: best.rows, n: best.n };
}

/** a world's own id, as the kit names it ('today', 'noir', ...; more may come), or 'any' */
export type World = string;
/** the kit's own worlds, in the order it offers them, the open one first (Fable, Dec 27, 2:43 am: a world that comes later needs no change here). Today is ONE world for her: the kit's 'everywhere' is Today's
 *  too (its rows say Today), so it is no word of its own (Fable, Dec 27, 4:28 am) */
export const worlds = (): World[] => ['any', ...Object.keys(WORLDS).filter((w) => w !== 'everywhere')];
/** the kit's world a throw of Today is dealt from: every third seed the first Today, the others from everywhere */
const dealtFrom = (W: World, seed: number, deck?: readonly World[]): World => (W === 'today' && WORLDS.everywhere && (!deck || deck.includes('everywhere')) && ((seed % 3) + 3) % 3 !== 0 ? 'everywhere' : W);
const CHOSEN_ONLY = ['convict', 'rags'];   // chosen, never dealt (Fable's line of Dec 26; the kit says so itself by morning)

// A LONG ROW OF HEADINGS FOLDS (Fable, Dec 27, 6:26 am): her own world's headings (Yesterday's decades, Today's four), then any other word of the list (Anywhere), then Other Worlds, which opens the rest under it
export const worldOfHeading = (k: string): World | null => (['The Fifties', 'The Sixties', 'The Seventies', 'The Eighties', 'The Nineties', 'fifty'].includes(k) ? 'yesterday' : ['today', 'work', 'lands', 'day'].includes(k) ? 'today' : k && WORLDS[k] ? k : null);
export function foldKinds(kinds: readonly string[], mine: World): { row: string[]; others: string[] } {
  const own = kinds.filter((k) => worldOfHeading(k) === mine), others = kinds.filter((k) => { const w = worldOfHeading(k); return !!w && w !== mine; });
  if (!own.length || !others.length) return { row: [...kinds], others: [] };
  return { row: [...own, ...kinds.filter((k) => !worldOfHeading(k)), 'other'], others };
}

/** a list's sorts in the order she reads them: clothes sorted by world stand as the walk's worlds do, the open one ("Anywhere", '') first; any other sort keeps the kit's order */
export function sortOrder(kinds: readonly string[]): string[] {
  // Yesterday's lists go by decade, the earliest first, what was worn all through last
  const tens = ['The Fifties', 'The Sixties', 'The Seventies', 'The Eighties', 'The Nineties', 'fifty'].filter((k) => kinds.includes(k));
  if (tens.length) return [...tens, ...sortOrder(kinds.filter((k) => !tens.includes(k)))];
  // Today's long list goes on under its own headings, right after Today
  const order: readonly string[] = ['', ...worlds().slice(1).flatMap((w) => (w === 'today' ? [w, 'work', 'lands', 'day'] : [w]))];
  return kinds.every((k) => order.includes(k)) ? order.filter((k) => kinds.includes(k)) : [...kinds];
}

export type Sex = 'w' | 'm';
const SEXED = ['head', 'hair', 'brows', 'eyes', 'nose', 'mouth', 'beard'] as const;
/** whether a row is one the kit deals to women or to men (its letters; a row with none, or a plain weight, is open to both) */
function dealt(g: KitGroup, id: unknown, sex: Sex): boolean {
  const r = KIT[g].find((o) => o.id === id)?.roll;
  if (!r || typeof r === 'number' || (g === 'beard' && id === null)) return true;
  return typeof r === 'string' ? r.includes(sex) || (sex === 'm' && r.includes('o')) : !!(r[sex] || (sex === 'm' && r.o));
}
/** a throw that reads as the Card says (a man, a woman): every lettered part dealt is one of theirs; what she chose herself is not asked. A child's rows are the same for all */
const dealsAs = (w: Who, sex: Sex, held: Who): boolean => w.head === 'child' || SEXED.every((g) => g in held || dealt(g, (w as Record<string, unknown>)[g] ?? null, sex));

// YESTERDAY, 1950 TO 1999 (Fable, Dec 27, 5:43 am): one throw of ten is ONE decade; a decade she names deals ten of it, Roll takes any
export const DECADES = [1950, 1960, 1970, 1980, 1990] as const;
export const decadeOf = (seed: number, chosen?: number | null): number => chosen ?? DECADES[((seed % 5) + 5) % 5]!;
// the line of words under somebody: year, place, clothes, thing, as the world that dressed them knows it. It is never in a record (nothing of it is kept), and it goes when she changes their clothes or what they hold
const LINES = new WeakMap<Who, string>();
export const lineOf = (who: Who): string => LINES.get(who) ?? '';
const DRESS_OF = ['top', 'coat', 'held', 'extras'] as const;
export const undresses = (set: Who): boolean => DRESS_OF.some((k) => k in set);
/** one person of a throw: the kit's deal and the clothes of a world; what she chose stands over both. No height is dealt: it is not kept (age, build and mood are; Nick, Dec 26), so everybody stands as tall */
export function someone(seed: number, held: Who, world: World = 'any', sex?: Sex, deck?: readonly World[], decade?: number): Who {
  // `deck`: the worlds here when it is thrown (left out: every one); Anyone is dealt from those, so nobody waits
  const all = worlds().filter((w) => w !== 'any' && (!deck || w === 'today' || deck.includes(w))), W = world === 'any' ? all[((Math.floor(seed * 7.31) % all.length) + all.length) % all.length]! : world;
  // another seed is thrown in this place where she (or their Card) has said a grown age and this one has a child's head, or the Card says a man or a woman and this one is not
  const grown = typeof held.age === 'number' && held.age >= 0.16 && held.head === undefined;
  // (the clothes are dealt by whom the seed makes, so that is asked too: parts open to both would else let a man's robe fall to a woman)
  const dressedAs = (s: number, w: Who): string => { if ((w.age ?? 1) < 0.15) return 'k'; const q = INNER.letter(s); return q === 'k' ? (s % 2 ? 'w' : 'm') : q; };
  const wrong = (w: Who, s: number) => (grown && w.head === 'child') || (!!sex && (!dealsAs(w, sex, held) || !['k', sex].includes(dressedAs(s, w))));
  const D = dealtFrom(W, seed, deck);
  let s = seed, w = roll(s, { ...held, world: D });
  for (let k = 1; wrong(w, s) && k < 24; k++) { s = seed + k * 4099; w = roll(s, { ...held, world: D }); }
  // the clothes of the SAME seed (a woman's dress goes to a woman; The Court, and Today from everywhere, bring their hair and face with the clothes)
  const how: Who = D === 'yesterday' ? { age: w.age, decade: decade ?? decadeOf(seed) } : { age: w.age };
  let worn = dress(s, D, how);
  for (let i = 1; CHOSEN_ONLY.includes(worn.top ?? '') && i < 9; i++) worn = dress(s + 977 * i, D, how);
  // (the line is taken before the clothes are spread: the kit keeps it out of a copy on purpose)
  const told = typeof worn.line === 'string' ? worn.line : '';
  const out: Who = { ...w, ...worn, ...held };
  delete out.decade;
  delete out.world; delete out.height;
  if (!STANCE_KEPT) for (const k of STANCE) delete out[k];   // what would not be kept is not dealt either
  const folk = out.people ? KIT.people.find((r) => r.id === out.people)?.name : undefined;
  const line = [folk, told].filter(Boolean).join(' \u00b7 ');
  if (line && !undresses(held)) LINES.set(out, line);
  return out;
}
/** a throw of n: seeds in a row are dealt like cards, so no two side by side share a head, hair or skin (cast.js roll) */
export const walkIn = (seed: number, held: Who, n: number, world: World = 'any', deck?: readonly World[], decade?: number | null): Who[] => Array.from({ length: n }, (_, i) => someone(seed * 31 + i, held, world, undefined, deck, decadeOf(seed, decade)));
/** the first throw from a Card: near what it says (cardHints.ts), the ages a few years either side; a man or a woman where it says so; what she chose by hand still stands */
export function walkNear(seed: number, said: Who & { sex?: Sex }, held: Who, n: number, world: World = 'any', deck?: readonly World[], decade?: number | null): Who[] {
  const { sex, ...near } = said;
  return Array.from({ length: n }, (_, i) => someone(seed * 31 + i, { ...near, ...(typeof near.age === 'number' && near.head !== 'child' ? { age: Math.min(1, Math.max(near.age < 0.16 ? near.age - 0.02 : 0.16, near.age + ((i % 5) - 2) * 0.025)) } : {}), ...held }, world, sex, deck, decadeOf(seed, decade)));
}

export type Part = 'furInk' | 'people' | 'horns' | 'tusks' | 'fins' | 'fur' | 'hair' | 'hairInk' | 'head' | 'eyes' | 'iris' | 'brows' | 'nose' | 'mouth' | 'beard' | 'skin' | 'weight' | 'mood' | 'ear' | 'hats' | 'glasses' | 'jewels' | 'marks' | 'more' | 'top' | 'coat' | 'bottom' | 'shoes' | 'held' | 'worn' | 'pose' | 'posture' | 'chair';
/** what she can change, in the order a reader notices. `spot` = where a press on the picture finds it; `close` = how far its small pictures are cut to the head; `cut` = the stretch of a figure they show; `sorts` = which extras */
export interface PartDef { /** which of the four groups it stands in (left out: the head) */ group?: 'face' | 'body' | 'wear' | 'last'; id: Part; spot?: Spot | 'head' | 'bottom' | 'shoes' | 'held' | 'chair'; close?: number | null; /** a small part of the face: its pictures are cut to the face */ near?: boolean; cut?: Cut; sorts?: readonly string[] }
// four groups, a hair of room between them and no headings: the head, the face, the body, and what they wear on it (Fable, Dec 27, 5:30 am)
export const FACE_PARTS: readonly PartDef[] = [
  { id: 'hair', spot: 'hair' }, { id: 'hairInk' }, { id: 'head', close: 1.12 }, { id: 'skin', spot: 'skin', close: 1.15 }, { id: 'ear', spot: 'ear', near: true }, { id: 'horns' }, { id: 'tusks' }, { id: 'fins' }, { id: 'fur' }, { id: 'furInk' },
  { id: 'eyes', spot: 'eyes', near: true, group: 'face' }, { id: 'iris', near: true, group: 'face' }, { id: 'brows', spot: 'brows', near: true, group: 'face' }, { id: 'nose', spot: 'nose', near: true, group: 'face' },
  { id: 'mouth', spot: 'mouth', near: true, group: 'face' }, { id: 'beard', spot: 'beard', near: true, group: 'face' }, { id: 'mood', close: 1.3, group: 'face' },
  { id: 'weight', close: 1.15, group: 'body' }, { id: 'top', spot: 'coat', group: 'body' }, { id: 'coat', group: 'body' },
  { id: 'hats', sorts: ['Hats'], group: 'wear' }, { id: 'glasses', sorts: ['Glasses'], close: 1.35, group: 'wear' }, { id: 'jewels', sorts: ['Jewels'], group: 'wear' }, { id: 'marks', sorts: ['Marks'], near: true, group: 'wear' }, { id: 'more', sorts: ['Worn', 'Aids', 'Masks', 'Not Human'], group: 'wear' },
];
const EVERY_WHOLE: readonly PartDef[] = [
  { id: 'hair', cut: [-0.03, 0.3, 0.3] }, { id: 'skin', cut: [-0.03, 0.42] },
  { id: 'weight', group: 'body' }, { id: 'top', spot: 'top', cut: [0.1, 0.66], group: 'body' }, { id: 'coat', spot: 'coat', cut: [0.1, 0.8], group: 'body' }, { id: 'bottom', spot: 'bottom', cut: [0.42, 1.02], group: 'body' }, { id: 'shoes', spot: 'shoes', cut: [0.7, 1.02], group: 'body' },
  { id: 'held', spot: 'held', cut: [0.16, 0.86], group: 'body' }, { id: 'pose', group: 'body' }, { id: 'posture', group: 'body' }, { id: 'chair', group: 'body' },
  { id: 'hats', sorts: ['Hats'], spot: 'head', cut: [-0.03, 0.3, 0.3], group: 'wear' }, { id: 'worn', group: 'wear' },
];
/** the whole figure's words; how they stand or sit only while it is kept (store/keptPerson.ts STANCE_KEPT) */
export const WHOLE_PARTS: readonly PartDef[] = EVERY_WHOLE.filter((p) => STANCE_KEPT || !(STANCE as readonly string[]).includes(p.id));
/** whom they are (a human, an elf, a wolf): first where others than humans live, last anywhere else (Fable, Dec 27, 5:05 am) */
const PEOPLE: PartDef = { id: 'people', spot: 'people', cut: [-0.03, 0.42] };
// what only others than humans carry: these words leave the row for somebody of Today (Fable, Dec 27, 5:30 am)
const THEIRS: readonly Part[] = ['horns', 'tusks', 'fins', 'fur', 'furInk'];
export const WEIGHTS: ReadonlyArray<{ value: number; word: 'facesGaunt' | 'facesLean' | 'facesEven' | 'facesStout' | 'facesVeryStout' }> = [
  { value: -1, word: 'facesGaunt' }, { value: -0.5, word: 'facesLean' }, { value: 0, word: 'facesEven' }, { value: 0.6, word: 'facesStout' }, { value: 1, word: 'facesVeryStout' },
];
const WEAR_PARTS = ['bottom', 'shoes', 'held', 'pose', 'posture', 'chair'] as const;

/** the rows a word offers for this person (every row when there is nobody yet) */
export function rowsFor(who: Who | null, p: PartDef): readonly Row[] {
  if (p.id === 'weight') return [];
  if (p.id === 'worn') return (who ? wardrobe(who) : WEAR).extras ?? [];
  if (p.sorts) return (who ? offers(who) : KIT).extras.filter((r) => p.sorts!.includes(r.sort ?? '') && !r.part);   // horns and tusks have parts of their own
  if ((WEAR_PARTS as readonly string[]).includes(p.id)) return (who ? wardrobe(who) : WEAR)[p.id as (typeof WEAR_PARTS)[number]] ?? [];
  return (who ? offers(who) : KIT)[p.id as KitGroup] ?? [];
}
/** the words that stand for this person in this look: those with more than one thing to choose (an empty list: not for this person) */
export function partsFor(look: Look, who: Who | null, world: World = 'any'): PartDef[] {
  const list = look === 'face' ? FACE_PARTS : WHOLE_PARTS, first = world === 'road' || !!who?.people;
  const stands = (p: PartDef) => !THEIRS.includes(p.id) || first || (!!who?.[p.id] && who[p.id] !== 'none');
  return (first ? [PEOPLE, ...list] : [...list, { ...PEOPLE, group: 'last' as const }]).filter((p) => stands(p) && (p.id === 'weight' || rowsFor(who, p).length > 1));
}
const EXTRA_PART = (p: PartDef) => !!p.sorts || p.id === 'worn';
/** whether she chose something of this word by hand (it stays on the next throw) */
export function isChosen(p: PartDef, held: Who): boolean {
  if (EXTRA_PART(p)) { const ids = new Set(rowsFor(null, p).map((r) => r.id)); return (held.extras ?? []).some((x) => ids.has(x)); }
  return p.id in held;
}

/** one choice: the whole person with it, whether they have it now, and what picking it holds for the next throw. `name` is the kit's own word; a weight's is a lexicon term; `sort` = the row of small words it stands under */
export interface Choice { key: string; name: string; /** when it was worn (Yesterday) */ years?: string; sort?: string; /** a second world it is offered under */ also?: readonly string[]; /** the thing's own name (Haori, Qipao, about 1925) */ note?: string; who: Who; on: boolean; set: Who; /** what its tile pictures (the one they have on is shown on them) */ shows: Who; /** its pick puts them at rest (their eyes are shut while they laugh) */ rest?: boolean }
// somebody who laughs has their eyes shut, and a mouth picked does not show: these are chosen at rest (Fable, Dec 27, 12:59 am)
const AT_REST: readonly Part[] = ['eyes', 'iris', 'mouth'];
const copy = (w: Who): Who => ({ ...w, extras: w.extras ? [...w.extras] : w.extras });
/** the heading a row stands under: its own sort, a world, or in Today, from everywhere: at work, a certain day, or where they come from */
const headingOf = (x: Row): string | undefined => x.sort ?? (x.rule === 'everywhere' ? (x.trade ? 'work' : x.when ? 'day' : 'lands') : x.world);
const CARRIED = ['ear', 'horns', 'tusks', 'fins', 'fur', 'furInk'] as const;   // what a people carries comes with it
// which tile is on there is asked of the kit: a field that is missing means what the people carries, and a skin may hold a stroke
const ASKED = ['ear', 'horns', 'tusks', 'fins', 'fur', 'furInk', 'skin'] as const;
export function choicesFor(who: Who, p: PartDef, held: Who = {}, world: World = 'any'): Choice[] {
  // in Yesterday's lists a row stands under its decade
  const under = (x: Row, else_?: string): string | undefined => (world === 'yesterday' && x.world === 'yesterday' ? x.decade ?? 'fifty' : else_);
  const span = (x: Row): string | undefined => (x.world === 'yesterday' && x.years ? (x.years[0] === x.years[1] ? String(x.years[0]) : `${x.years[0]}\u2013${String(x.years[1]).slice(2)}`) : undefined);
  if (p.id === 'weight') return WEIGHTS.map(({ value, word }) => { const w = { ...copy(who), weight: value }, on = Math.abs((who.weight ?? 0) - value) < 0.26; return { key: word, name: word, who: w, on, set: { weight: value }, shows: on ? who : w }; });
  // a tile shows what it is about (Fable, Dec 27, 3:13 am): the clothes and what goes below them are pictured without a coat over them, which the large one keeps
  // (and with empty hands in Clothes and Coats: a teapot stood in front of every obi; Fable, Dec 27, 3:45 am)
  const bare = (w: Who): Who => (p.id === 'top' ? { ...w, coat: null, held: null } : p.id === 'bottom' ? { ...w, coat: null } : p.id === 'coat' ? { ...w, held: null } : w);
  return rowsFor(who, p).map((x) => {
    const w = copy(who), v = x.value !== undefined ? x.value : x.id;
    if (EXTRA_PART(p)) {
      const had = (who.extras ?? []).includes(v as string);
      // one hat and one pair of glasses at a time; marks, jewels and the rest may be worn together
      const family = p.id === 'hats' || p.id === 'glasses' ? new Set(KIT.extras.filter((r) => p.sorts!.includes(r.sort ?? '')).map((r) => r.id)) : null;
      w.extras = had ? (who.extras ?? []).filter((q) => q !== v) : [...(who.extras ?? []).filter((q) => !family?.has(q)), v as string];
      return { key: String(v), name: x.name, note: x.note, years: span(x), sort: under(x, world === 'yesterday' ? '' : x.sort), who: w, on: had, set: { extras: w.extras }, shows: had ? who : w };
    }
    (w as Record<string, unknown>)[p.id] = v;   // null: none of it (no coat, clean shaven, nothing in the hand)
    // a people is chosen and nothing else: their ears, horns, tusks, fins and fur follow them, unless she chose those by hand. Human takes the field away
    if (p.id === 'people') { if (v === null) delete w.people; for (const k of CARRIED) if (!(k in held)) delete w[k]; }
    if (p.id === 'chair' && v) w.pose = 'seated';
    if (p.id === 'held' && v && w.pose !== 'seated') w.pose = 'standing';
    const rest = AT_REST.includes(p.id), has = (ASKED as readonly string[]).includes(p.id) ? carries(who)[p.id as (typeof ASKED)[number]] : (who as Record<string, unknown>)[p.id], on = (has ?? null) === v;
    if (rest) w.mood = null;
    return { key: String(v), name: x.name, note: x.note, years: span(x), sort: under(x, headingOf(x)), also: x.sort ? undefined : x.also, who: w, on, set: { [p.id]: v } as Who, shows: bare(on ? (rest ? { ...who, mood: null } : who) : w), rest };
  });
}
/** a person in one line, made from the names of their parts (for a screen reader) */
export function say(who: Who): string {
  const s = settle(who), had = carries(who), name = (g: KitGroup, id: unknown) => offers(s)[g]?.find((o) => o.id === (id ?? null))?.name ?? KIT[g].find((o) => o.id === (id ?? null))?.name;
  const list = (['head', 'skin', 'hair', 'hairInk', 'brows', 'nose', 'mouth', 'beard', 'ear', 'top', 'coat', 'mood'] as const).map((g) => ((g === 'beard' || g === 'mood' || g === 'top' || g === 'coat') && !s[g] ? undefined : name(g, g === 'skin' ? had.skin : s[g])));
  const extras = (s.extras ?? []).map((x) => name('extras', x) ?? WEAR.extras.find((r) => r.id === x)?.name);
  const folk = s.people ? name('people', s.people) : undefined;
  return [folk, ...list, ...extras].filter(Boolean).join(', ');
}
/** the years her age slider says */
export const years = (a: number): number => Math.round(a <= 0.25 ? 10 + (a / 0.25) * 15 : a <= 0.5 ? 25 + ((a - 0.25) / 0.25) * 25 : a <= 0.7 ? 50 + ((a - 0.5) / 0.2) * 10 : 60 + ((a - 0.7) / 0.3) * 20);
