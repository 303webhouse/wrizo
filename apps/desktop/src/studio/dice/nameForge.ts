// THE NAME FORGE (TUTOR-B; Fable, Dec 22, 7:05 am and 7:08 am: "the Name Forge leads"). Dice and code over the names or sounds she types: no list of names is shipped, and nothing leaves her machine.
// Half the tries join the front of one of her names to the end of another (cut where vowels meet consonants); half build from the pieces of her syllables. Every letter, and every run of consonants or vowels, is one
// her names have. Fewer than twenty is said, never padded. PURE: it imports nothing, keeps nothing and calls nothing. The dice are handed in, so a seed repeats.

export const WANT = 20;
const MAX_NAMES = 12;
const MAX_LETTERS = 24;
const TRIES = 4000;
const VOWELS = 'aeiouyàáâäãåæèéêëìíîïòóôöõøùúûüœ';
const isVowel = (c: string): boolean => VOWELS.includes(c);
const hasVowel = (w: string): boolean => [...w].some(isVowel);

/** `names`: what can be used; `left`: how many words of hers were set aside (no vowel, over-long, or said twice) */
export interface Samples { names: string[]; left: number }
export type ForgeLine = 'two' | 'vowel' | 'few' | null;

/** Her one line, read into names: anything that is not a letter parts two of them. */
export function readSamples(input: string): Samples {
  const words = input.normalize('NFC').split(/[^\p{L}]+/u).filter(Boolean);
  const names: string[] = [];
  const seen = new Set<string>();
  for (const word of words) {
    const low = word.toLowerCase();
    if (names.length >= MAX_NAMES || low.length > MAX_LETTERS || !hasVowel(low) || seen.has(low)) continue;
    seen.add(low);
    names.push(word);
  }
  return { names, left: words.length - names.length };
}

/** a word's runs: its stretches of consonants and of vowels, in order */
function runs(w: string): string[] {
  const out: string[] = [];
  let run = '';
  for (const c of w) {
    if (run && isVowel(c) !== isVowel(run[0])) { out.push(run); run = ''; }
    run += c;
  }
  if (run) out.push(run);
  return out;
}

/** a word's syllables, each as its onset (the consonants before the vowel) and its rime (the vowel and what follows). Between two vowels one consonant goes forward; two or more part after the first. */
function syllables(w: string): Array<{ onset: string; rime: string }> {
  const groups: Array<[number, number]> = [];
  for (let i = 0; i < w.length; i++) {
    if (!isVowel(w[i])) continue;
    let j = i;
    while (j < w.length && isVowel(w[j])) j++;
    groups.push([i, j]);
    i = j - 1;
  }
  const out: Array<{ onset: string; rime: string }> = [];
  let start = 0;
  groups.forEach(([, end], k) => {
    const cut = k === groups.length - 1 ? w.length : (groups[k + 1][0] - end <= 1 ? end : end + 1);
    const part = w.slice(start, cut);
    const at = [...part].findIndex(isVowel);
    out.push({ onset: part.slice(0, at), rime: part.slice(at) });
    start = cut;
  });
  return out;
}

/** two words so close that one is the other with a letter added or dropped at the end */
const near = (a: string, b: string): boolean => a === b || (Math.abs(a.length - b.length) === 1 && (a.startsWith(b) || b.startsWith(a)));

export function forge(names: readonly string[], rng: () => number, want: number = WANT): { names: string[] } {
  const hers = names.map((n) => n.toLowerCase()).filter(hasVowel);
  if (hers.length < 2) return { names: [] };
  const uniq = <T,>(a: T[]): T[] => [...new Set(a)];
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(rng() * a.length)];
  const parted = hers.map(syllables);
  const all = parted.flat();
  const first = uniq(parted.map((p) => p[0].onset));
  const later = uniq(parted.flatMap((p) => p.slice(1).map((s) => s.onset)));
  const onsets = later.length ? later : first.filter(Boolean);
  const last = uniq(parted.map((p) => p[p.length - 1].rime));
  const inner = uniq(parted.flatMap((p) => p.slice(0, -1).map((s) => s.rime)));
  const middles = inner.length ? inner : uniq(all.map((s) => runs(s.rime)[0]));   // one-syllable names: their vowels carry a second syllable
  const most = Math.max(2, ...parted.map((p) => p.length));   // no longer than the longest she wrote, two at least
  const heads: string[] = [];
  const tails: string[] = [];
  for (const w of hers) {
    for (let i = 1; i < w.length; i++) {
      if (isVowel(w[i - 1]) === isVowel(w[i])) continue;
      heads.push(w.slice(0, i));
      if (hasVowel(w.slice(i))) tails.push(w.slice(i));   // a tail of consonants alone made "Orriw"
    }
  }
  const hasRun = new Set<string>();
  for (const w of hers) for (const r of runs(w)) for (let i = 0; i < r.length; i++) for (let j = i + 1; j <= r.length; j++) hasRun.add(r.slice(i, j));
  const short = Math.min(...hers.map((w) => w.length)) <= 3 ? 3 : 4;
  const long = Math.min(14, Math.max(9, ...hers.map((w) => w.length + 1)));
  const consonants = hers.some((w) => [...w].some((c) => !isVowel(c)));

  const build = (): string => {
    if (heads.length && rng() < 0.5) return pick(heads) + pick(tails);
    const die = rng();
    const count = Math.min(most, die < 0.12 ? 1 : die < 0.85 ? 2 : 3);
    let word = '';
    let before = '';
    for (let k = 0; k < count; k++) {
      const onset = k === 0 ? pick(first) : pick(onsets.length ? onsets : first);
      if (onset && onset === before) return '';   // "Kokarn": the same consonant opening two syllables running
      before = onset;
      word += onset + pick(k === count - 1 ? last : middles);
    }
    return word;
  };

  const out: string[] = [];
  for (let t = 0; t < TRIES && out.length < want; t++) {
    const w = build();
    if (w.length < short || w.length > long || !hasVowel(w) || (consonants && [...w].every(isVowel))) continue;
    if (/(.)\1\1/.test(w) || /(.{2,3})\1/.test(w)) continue;
    if (!runs(w).every((r) => r.length === 1 || hasRun.has(r))) continue;
    if (hers.some((n) => near(w, n)) || out.some((o) => near(w, o))) continue;
    out.push(w);
  }
  return { names: out.map((w) => w[0].toUpperCase() + w.slice(1)) };
}

/** what the Forge says under the names, if anything */
export function forgeLine(read: Samples, out: { names: readonly string[] }): ForgeLine {
  if (read.names.length === 0 && read.left > 0) return 'vowel';
  if (read.names.length < 2) return 'two';
  return out.names.length < WANT ? 'few' : null;
}
