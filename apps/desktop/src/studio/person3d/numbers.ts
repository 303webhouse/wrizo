// PEOPLE IN 3D (INK; Nick, Dec 24, 1:54 pm: yes, and yes to "about 100 small numbers on that person's Card, and no picture"; Fable's brief people-3d-brief-dec24.md §2). PURE: no DOM, no drawing.
// A person is one list of whole numbers: the sliders, and by number the hair, beard, clothes, colors, mood and look. THE ORDER OF THE LIST IS WRITTEN HERE ONCE AND ONLY EVER GROWS AT ITS END, and so does every
// list a number picks from: an old list opens with the newer places at their fresh values; a number a list does not hold reads as the fresh one.

export type Look = 'ink' | 'painted' | 'stone';
export type Stance = 'easy' | 'hip' | 'hips';

export interface PersonState {
  sex: number; age: number; muscle: number; weight: number; height: number; eth: [number, number, number];
  d: Record<number, number>;                 // the detail sliders, by their place in DETAILS
  skin: string; lips: number; flush: number; freckles: number; eye: string;
  hair: string; hairColour: string; hairLength: number; curl: number; volume: number; part: number; tuck: number; grey?: number; brows: number;
  beard: string; beardLength: number; outfit: string; cloth1: string; cloth2: string; cloth3: string; horns: string; tusks: number;
  stance: Stance; yaw: number; tilt: number; nod: number; picture: Look; seed: number;
  /** THE WARDROBE (Fable, Dec 24, 6:15 pm): a piece for each row ('set': as the outfit has it), and a color for the four rows that have none of their own (0: the set's; else a place in CLOTHS, counted from 1) */
  top: string; legs: string; over: string; feet: string; back: string; head: string; hands: string; topColour: number; feetColour: number; headColour: number; handsColour: number;
}

export const SKINS = ['#f1d2bd', '#e6c4a8', '#d9a982', '#c98f6b', '#a86f49', '#8a5638', '#6e4029', '#4e2c1c', '#8f9c6a', '#6f7f4e', '#8c3f3a', '#5f6f86', '#a59ab8', '#c9c4bd'] as const;
export const HAIRS = ['#120c09', '#2a1a12', '#3a2416', '#5a3a22', '#7a4a26', '#8a3f1a', '#b0702f', '#c9b489', '#e4d9c2', '#8d8a86', '#d8d6d2', '#2f4a5a', '#5a2a4a'] as const;
export const EYES = ['#3a2413', '#6b4a2b', '#8a6a35', '#5f8f6a', '#5d7f94', '#8fa3b0', '#c08a2a', '#7a2f2f'] as const;
export const CLOTHS = ['#5b6b4a', '#2f4a46', '#2f4a5a', '#26333f', '#4a3550', '#5a2a22', '#7a2f28', '#a6896a', '#d8ccb2', '#8f6a2f', '#3c352c', '#1f1c1b', '#e9e6df', '#3f5676', '#6f747a', '#3d2819', '#4a2f1d', '#a9adb3', '#2f2c2a', '#33241a', '#2f2118', '#3a2417', '#d9b765', '#8d9197', '#c8ad7f', '#9c8660', '#6b5236', '#b5653b', '#2b3550', '#1f1b18', '#3a3c42', '#4a4f57', '#6b2737', '#3b2750'] as const;   // every color a set wears is here, so a locked row keeps it
// the wardrobe's rows, each a list that only ever grows at its end; the first is 'as the set has it', the second nothing
export const TOPS = ['set', 'none', 'tunic', 'shirt', 'tshirt', 'bodice', 'wrap', 'sweater', 'breastplate'] as const;
export const LEGS = ['set', 'none', 'leggings', 'trousers', 'shorts', 'shortskirt', 'longskirt'] as const;
export const OVERS = ['set', 'none', 'jerkin', 'jacket', 'longcoat', 'robe', 'suitjacket'] as const;
export const FEET = ['set', 'none', 'tallboots', 'ankleboots', 'shoes', 'sandals'] as const;
export const BACKS = ['set', 'none', 'cloak', 'hoodcloak', 'scarf', 'pack'] as const;
export const HEADS = ['set', 'none', 'widehat', 'cap', 'hoodup', 'helm', 'crown', 'headband'] as const;
export const HANDS = ['set', 'none', 'gloves', 'belt', 'sash', 'pauldrons'] as const;
export const STYLES = ['loose', 'bob', 'short', 'swept', 'tail', 'bun', 'braid', 'coils', 'crest', 'crop', 'bald'] as const;
export const BEARDS = ['none', 'stubble', 'moustache', 'goatee', 'full'] as const;
export const OUTFITS = ['traveller', 'robe', 'gown', 'plate', 'worker', 'jeans', 'suit', 'longcoat', 'uniform', 'space', 'desert', 'winter', 'court'] as const;   // grows at its end only
export const HORNS = ['none', 'small', 'tall', 'ram'] as const;
export const STANCES = ['easy', 'hip', 'hips'] as const;
export const LOOKS = ['ink', 'painted', 'stone'] as const;   // Pen and Ink is the first she sees: it belongs beside words

/** The detail sliders in the order the data carries them (person3d.bin), with the group each stands in and whether it goes both ways. */
export const DETAILS: readonly (readonly [string, string, boolean])[] = [
  ['Fullness', 'Face', true], ['Long to Round', 'Face', true], ['Tapered to Square', 'Face', true], ['Oval', 'Face', false], ['Forehead Height', 'Face', true],
  ['Brow Ridge', 'Brow', true], ['Brow Tilt', 'Brow', true], ['Brow Height', 'Brow', true], ['Cheekbones', 'Face', true], ['Cheeks', 'Face', true],
  ['Eye Size', 'Eyes', true], ['Eyes Apart', 'Eyes', true], ['Eye Tilt', 'Eyes', true], ['Lids', 'Eyes', true], ['Eye Fold', 'Eyes', true], ['Under the Eyes', 'Eyes', false],
  ['Nose Length', 'Nose', true], ['Nose Width', 'Nose', true], ['Nose Reach', 'Nose', true], ['Bridge', 'Nose', true], ['Tip', 'Nose', true], ['Nostrils', 'Nose', true],
  ['Mouth Width', 'Mouth', true], ['Upper Lip', 'Mouth', true], ['Lower Lip', 'Mouth', true], ['Corners', 'Mouth', true],
  ['Jaw', 'Jaw', true], ['Chin Length', 'Jaw', true], ['Chin Reach', 'Jaw', true], ['Underbite', 'Jaw', true],
  ['Ear Size', 'Ears', true], ['Pointed', 'Ears', false], ['Ears Out', 'Ears', true],
  ['Neck', 'Body', true], ['Shoulders', 'Body', true], ['Chest and Back', 'Body', true], ['Belly', 'Body', true], ['Hips', 'Body', true], ['Legs', 'Body', true], ['Arms', 'Body', true], ['Hands', 'Body', true],
  ['Smile', 'Mood', true], ['Brows Down to Up', 'Mood', true], ['Eyes Narrow to Wide', 'Mood', true],
];

export const fresh = (): PersonState => ({
  sex: 0.5, age: 0.25, muscle: 0.5, weight: 0.5, height: 0.5, eth: [1, 1, 1], d: {}, skin: SKINS[3], lips: 0.5, flush: 0.5, freckles: 0, eye: EYES[1],
  hair: 'loose', hairColour: HAIRS[2], hairLength: 1, curl: 0, volume: 0.5, part: 0.22, tuck: 0, brows: 0.6, beard: 'none', beardLength: 0.4, outfit: 'traveller',
  cloth1: CLOTHS[0], cloth2: CLOTHS[10], cloth3: CLOTHS[6], horns: 'none', tusks: 0, stance: 'easy', yaw: 0.1, tilt: 0.03, nod: 0, picture: 'ink', seed: 3,
  top: 'set', legs: 'set', over: 'set', feet: 'set', back: 'set', head: 'set', hands: 'set', topColour: 0, feetColour: 0, headColour: 0, handsColour: 0,
});

// one place in the list: how it is read out of a person and put back. Numbers are kept as hundredths; a choice as its place in its list.
interface Place { name: string; get: (s: PersonState) => number; set: (s: PersonState, v: number) => void }
const num = (name: string, key: keyof PersonState, lo: number, hi: number): Place => ({
  name,
  get: (s) => Math.round((s[key] as number) * 100),
  set: (s, v) => { (s as unknown as Record<string, number>)[key] = Math.min(hi, Math.max(lo, v / 100)); },
});
const pick = (name: string, key: keyof PersonState, list: readonly string[]): Place => ({
  name,
  get: (s) => Math.max(0, list.indexOf(s[key] as string)),
  set: (s, v) => { if (list[v] !== undefined) (s as unknown as Record<string, string>)[key] = list[v]; },
});
const tint = (name: string, key: 'topColour' | 'feetColour' | 'headColour' | 'handsColour'): Place => ({ name, get: (s) => s[key], set: (s, v) => { if (v >= 0 && v <= CLOTHS.length) s[key] = v; } });
const eth = (i: 0 | 1 | 2): Place => ({ name: `eth${i + 1}`, get: (s) => Math.round(s.eth[i] * 100), set: (s, v) => { s.eth[i] = Math.min(1, Math.max(0.01, v / 100)); } });
const detail = (i: number): Place => ({
  name: DETAILS[i][0],
  get: (s) => Math.round((s.d[i] || 0) * 100),
  set: (s, v) => { const x = Math.min(1, Math.max(DETAILS[i][2] ? -1 : 0, v / 100)); if (x) s.d[i] = x; },
});

export const PLACES: readonly Place[] = [
  num('sex', 'sex', 0, 1), num('age', 'age', 0, 1), num('muscle', 'muscle', 0, 1), num('weight', 'weight', 0, 1), num('height', 'height', 0, 1), eth(0), eth(1), eth(2),
  pick('skin', 'skin', SKINS), num('lips', 'lips', 0, 1), num('flush', 'flush', 0, 1), num('freckles', 'freckles', 0, 1), pick('eye', 'eye', EYES),
  pick('hair', 'hair', STYLES), pick('hairColour', 'hairColour', HAIRS), num('hairLength', 'hairLength', 0.4, 1.6), num('curl', 'curl', 0, 1), num('volume', 'volume', 0, 1), num('part', 'part', -0.45, 0.45), num('tuck', 'tuck', 0, 1),
  // gray: -1 is "as their age would have it"
  { name: 'grey', get: (s) => (s.grey === undefined ? -1 : Math.round(s.grey * 100)), set: (s, v) => { if (v < 0) delete s.grey; else s.grey = Math.min(1, v / 100); } },
  num('brows', 'brows', 0, 1.6), pick('beard', 'beard', BEARDS), num('beardLength', 'beardLength', 0, 1), pick('outfit', 'outfit', OUTFITS),
  pick('cloth1', 'cloth1', CLOTHS), pick('cloth2', 'cloth2', CLOTHS), pick('cloth3', 'cloth3', CLOTHS), pick('horns', 'horns', HORNS), num('tusks', 'tusks', 0, 1),
  pick('stance', 'stance', STANCES), num('yaw', 'yaw', -0.6, 0.6), num('tilt', 'tilt', -0.3, 0.3), num('nod', 'nod', -0.35, 0.35), pick('look', 'picture', LOOKS),
  { name: 'seed', get: (s) => s.seed, set: (s, v) => { s.seed = Math.min(999, Math.max(1, v)); } },
  ...DETAILS.map((_, i) => detail(i)),
  // the wardrobe (Fable, Dec 24, 6:15 pm): a person kept before it opens with all eleven fresh, which is 'as the outfit has it'
  pick('top', 'top', TOPS), pick('legs', 'legs', LEGS), pick('over', 'over', OVERS), pick('feet', 'feet', FEET), pick('back', 'back', BACKS), pick('head', 'head', HEADS), pick('hands', 'hands', HANDS),
  tint('topColour', 'topColour'), tint('feetColour', 'feetColour'), tint('headColour', 'headColour'), tint('handsColour', 'handsColour'),
  // NEW PLACES GO HERE, at the end, and nowhere else
];

export const P3_VERSION = 1;
export const toNumbers = (s: PersonState): number[] => PLACES.map((p) => p.get(s));
/** A kept list read back. Null for anything that is not one; places it does not reach stay fresh. */
export function fromNumbers(n: unknown): PersonState | null {
  if (!Array.isArray(n) || !n.length || !n.every((v) => Number.isInteger(v))) return null;
  const s = fresh();
  PLACES.forEach((p, i) => { if (i < n.length) p.set(s, n[i] as number); });
  return s;
}

/** Somebody new: grown, dressed, and nobody in particular. `rnd` answers 0 to 1. */
export function anyone(rnd: () => number = Math.random, look: Look = 'ink'): PersonState {
  const one = <T,>(l: readonly T[]) => l[Math.floor(rnd() * l.length)];
  const near = (m: number, spread: number) => Math.min(1, Math.max(0, m + spread * (rnd() + rnd() - 1)));
  const woman = rnd() < 0.5, d: Record<number, number> = {};
  const set = (name: string, v: number) => { const i = DETAILS.findIndex((x) => x[0] === name); if (i >= 0) d[i] = v; };
  DETAILS.forEach(([, group, both], i) => {
    if (group === 'Mood') { if (rnd() < 0.4) d[i] = (rnd() - 0.35) * 0.5; return; }
    const v = (rnd() + rnd() + rnd() - 1.5) * 0.8;
    d[i] = both ? v : Math.max(0, v - 0.25);
  });
  set('Pointed', 0);
  const s: PersonState = {
    ...fresh(), d, picture: look,
    sex: woman ? near(0.08, 0.1) : near(0.92, 0.1), age: near(0.35, 0.5), muscle: near(0.55, 0.5), weight: near(0.5, 0.5), height: near(0.5, 0.6), eth: [rnd(), rnd(), rnd()],
    skin: one(SKINS.slice(0, 8)), eye: one(EYES.slice(0, 6)), hair: one(STYLES.slice(0, woman ? 8 : 10)), hairColour: one(HAIRS.slice(0, 10)), hairLength: 0.7 + rnd() * 0.7, volume: rnd(), curl: rnd() < 0.5 ? 0 : rnd(), tuck: rnd() < 0.4 ? 1 : 0,
    beard: woman ? 'none' : one(BEARDS), beardLength: rnd(), brows: 0.3 + rnd() * 0.9, outfit: one(OUTFITS), cloth1: one(CLOTHS), cloth2: one(CLOTHS), cloth3: one(CLOTHS),
    stance: one(['easy', 'easy', 'hip', 'hips'] as const), yaw: (rnd() - 0.5) * 0.4, tilt: (rnd() - 0.5) * 0.12, seed: 1 + Math.floor(rnd() * 999),
  };
  const kind = rnd();
  if (kind < 0.14) { set('Pointed', 1); set('Ear Size', 0.5); set('Ears Out', 0.3); s.tuck = 1; }
  else if (kind < 0.22) { s.skin = one(['#8f9c6a', '#6f7f4e']); s.tusks = 0.5 + rnd() * 0.5; set('Pointed', 0.8); set('Underbite', 0.8); set('Brow Ridge', 0.9); s.eye = '#c08a2a'; }
  else if (kind < 0.3) { s.skin = one(['#8c3f3a', '#5f6f86', '#a59ab8']); s.horns = one(HORNS.slice(1)); set('Pointed', 0.8); s.eye = '#c08a2a'; }
  if (s.hair === 'crest' && kind > 0.3) s.hair = 'swept';
  return fromNumbers(toNumbers(s))!;   // as it would be kept, so what she sees is what comes back
}
