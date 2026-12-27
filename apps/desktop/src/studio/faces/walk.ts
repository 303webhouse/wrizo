// FACES: WHAT THE WINDOW DOES, WITHOUT ITS LOOKS (INK; Fable's cast\brief.md, section 4, and the try page's order). PURE: who walks in, how many, what each word offers, and where a person stands in her picture.
// She looks at whole faces, presses the one who comes closest, then presses what is wrong on him; every choice is a whole face again. What she picks by hand stays on the next throw.
import { KIT, offers, roll, settle, type KitGroup, type Spot, type Who } from './cast';

/** the kit's own frame: a bust in 408 x 430, the eyes at (246, 202), drawn at k .78 */
export const FRAME_W = 408, FRAME_H = 430, EYE_X = 246, EYE_Y = 202, K = 0.78;
/** where and how large a person is drawn in a box w by h; `zoom` cuts to the head (a small picture of one part) */
export function frameOf(w: number, h: number, zoom: number | null = null): { x: number; y: number; k: number } {
  const s = zoom ? (zoom * w) / FRAME_W : Math.min(w / FRAME_W, h / FRAME_H);
  if (zoom) return { x: w * 0.565, y: h * 0.455, k: K * s };
  const over = w / (FRAME_W * s);
  return { x: w / 2 + (EYE_X - FRAME_W / 2) * s, y: EYE_Y * s + Math.max(0, h - FRAME_H * s) * (over > 1 ? 0.5 : 1), k: K * s };
}

/** how many walk in: nine to fifteen, in two or three rows (three or four across on a narrow screen), whichever stands them largest in a box w by h; more people when the size is the same */
export function howMany(w: number, h: number, gap = 12): { across: number; rows: number; n: number } {
  const narrow = w < 700, tries: [number, number][] = narrow ? [[3, 3], [3, 4], [3, 5]] : [[5, 2], [6, 2], [7, 2], [4, 3], [5, 3]];
  let best = { across: tries[0]![0], rows: tries[0]![1], n: tries[0]![0] * tries[0]![1], size: -1 };
  for (const [across, rows] of tries) {
    const n = across * rows;
    if (n < 9 || n > 15) continue;
    const size = Math.floor(Math.min((w - gap * (across - 1)) / across, ((h - gap * (rows - 1)) / rows) * (FRAME_W / FRAME_H)));
    if (size > best.size + (n > best.n ? -4 : 4)) best = { across, rows, n, size };
  }
  return { across: best.across, rows: best.rows, n: best.n };
}

/** a throw of n: seeds in a row are dealt like cards, so no two side by side share a head, hair or skin (cast.js roll) */
/** one throw; where she (or their Card) has said a grown age, nobody walks in with a child's head: another seed is thrown in that place */
const grown = (seed: number, held: Who): Who => {
  let w = roll(seed, held);
  if (typeof held.age === 'number' && held.age >= 0.16 && held.head === undefined) for (let k = 1; w.head === 'child' && k < 12; k++) w = roll(seed + k * 4099, held);
  return w;
};
export const walkIn = (seed: number, held: Who, n: number): Who[] => Array.from({ length: n }, (_, i) => grown(seed * 31 + i, held));
/** the first throw from a Card: near what it says (cardHints.ts), the ages a few years either side; what she chose by hand still stands */
export const walkNear = (seed: number, said: Who, held: Who, n: number): Who[] => Array.from({ length: n }, (_, i) => grown(seed * 31 + i, { ...said, ...(typeof said.age === 'number' && said.head !== 'child' ? { age: Math.min(1, Math.max(said.age < 0.16 ? said.age - 0.02 : 0.16, said.age + ((i % 5) - 2) * 0.025)) } : {}), ...held }));

export type Part = 'hair' | 'hairInk' | 'head' | 'nose' | 'eyes' | 'brows' | 'mouth' | 'beard' | 'skin' | 'weight' | 'mood' | 'ear' | 'coat' | 'extras';
/** what she can change, in the order a reader notices; `spot` = where a press on the picture finds it, `close` = how far its small pictures are cut to the head */
export const PARTS: ReadonlyArray<{ id: Part; spot?: Spot; close: number | null }> = [
  { id: 'hair', spot: 'hair', close: null }, { id: 'hairInk', close: null }, { id: 'head', close: 1.2 }, { id: 'nose', spot: 'nose', close: 1.42 }, { id: 'eyes', spot: 'eyes', close: 1.42 },
  { id: 'brows', spot: 'brows', close: 1.42 }, { id: 'mouth', spot: 'mouth', close: 1.42 }, { id: 'beard', spot: 'beard', close: 1.3 }, { id: 'skin', spot: 'skin', close: 1.15 }, { id: 'weight', close: 1.3 },
  { id: 'mood', close: 1.3 }, { id: 'ear', spot: 'ear', close: 1.3 }, { id: 'coat', spot: 'coat', close: null }, { id: 'extras', close: null },
];
export const WEIGHTS: ReadonlyArray<{ value: number; word: 'facesGaunt' | 'facesLean' | 'facesEven' | 'facesStout' | 'facesVeryStout' }> = [
  { value: -1, word: 'facesGaunt' }, { value: -0.5, word: 'facesLean' }, { value: 0, word: 'facesEven' }, { value: 0.6, word: 'facesStout' }, { value: 1, word: 'facesVeryStout' },
];

/** one choice: the whole person with it, whether she has it now, and what picking it holds for the next throw. `name` is the kit's own word; a weight's is a lexicon term */
export interface Choice { key: string; name: string; who: Who; on: boolean; set: Who }
const copy = (w: Who): Who => ({ ...w, extras: w.extras ? [...w.extras] : w.extras });
export function choicesFor(who: Who, part: Part): Choice[] {
  if (part === 'weight') return WEIGHTS.map(({ value, word }) => ({ key: word, name: word, who: { ...copy(who), weight: value }, on: Math.abs((who.weight ?? 0) - value) < 0.26, set: { weight: value } }));
  const list = offers(who)[part as KitGroup] ?? [];
  return list.map(({ id, name }) => {
    const w = copy(who);
    if (part === 'extras') {
      const mine = who.extras ?? [], has = id !== null && mine.includes(id);
      w.extras = id === null ? [] : has ? mine.filter((x) => x !== id) : [...mine, id];
      return { key: String(id), name, who: w, on: id === null ? !mine.length : has, set: { extras: w.extras } };
    }
    if (id === null) delete (w as Record<string, unknown>)[part]; else (w as Record<string, unknown>)[part] = id;
    return { key: String(id), name, who: w, on: ((who as Record<string, unknown>)[part] ?? null) === id, set: { [part]: id } as Who };
  });
}
/** a person in one line, made from the names of her parts (for a screen reader) */
export function say(who: Who): string {
  const s = settle(who), name = (g: KitGroup, id: unknown) => offers(s)[g]?.find((o) => o.id === (id ?? null))?.name ?? KIT[g].find((o) => o.id === (id ?? null))?.name;
  const list = (['head', 'skin', 'hair', 'hairInk', 'brows', 'nose', 'mouth', 'beard', 'ear', 'coat', 'mood'] as const).map((g) => ((g === 'beard' || g === 'mood') && !s[g] ? undefined : name(g, s[g])));
  const extras = (s.extras ?? []).map((x) => name('extras', x));
  return [...list, ...extras].filter(Boolean).join(', ');
}
/** the years her age slider says */
export const years = (a: number): number => Math.round(a <= 0.25 ? 10 + (a / 0.25) * 15 : a <= 0.5 ? 25 + ((a - 0.25) / 0.25) * 25 : a <= 0.7 ? 50 + ((a - 0.5) / 0.2) * 10 : 60 + ((a - 0.7) / 0.3) * 20);
