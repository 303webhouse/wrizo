// THE STARS (sky spec §0a and §0e; Fable's build brief S3). Pure: her progress in, which stars show out. NOTHING IS SAVED here or anywhere in S3 (S4 keeps finished goals).
//   THE FIGURE'S nine stars light one at a time, extra bright, in a SCATTERED order (so the shape stays a surprise until the goal), spread evenly over her goal; with no goal, one every 50 words, and the
//   figure completes at nine.
//   THE DIM STARS arrive at random as she writes: they are more of the Page's own doors (nomad/doors.ts - a door's place is the k-th of its side's fixed sequence), capped a side; past the cap the
//   OLDEST fade first. The figure's stars are never removed.
export const STARS_PER_FIGURE = 9;
export const WORDS_PER_STAR = 50;      // with no goal
export const WORDS_PER_DIM = 40;       // one dim star a side for about this many words
export const DIM_CAP = 40;             // about 40 a side (§0a); the layer lowers it to what a narrow margin can hold

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** The order the figure's stars light in: a permutation of 0..n-1 seeded from the Page and the goal's number, never simply in drawing order. */
export function lightOrder(seed: string, n: number): number[] {
  const r = rng(hash(`order|${seed}`));
  const out = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  if (out.every((v, i) => v === i)) out.reverse();
  return out;
}

/** How many of the figure's nine are lit: `frac` is her progress toward her goal (0..1), null when she has no goal and the words decide. */
export function litCount({ frac, words }: { frac: number | null; words: number }): number {
  if (frac === null) return Math.min(STARS_PER_FIGURE, Math.floor(words / WORDS_PER_STAR));
  if (frac >= 1) return STARS_PER_FIGURE;
  return Math.max(0, Math.floor(frac * 9));
}

/** Which of a side's door sequence is out: [from, to). A new Page: the one starting door. As she writes `to` grows; past `cap` the oldest (lowest) leave. */
export function dimSpan(words: number, cap: number): { from: number; to: number } {
  const to = 1 + Math.floor(Math.max(0, words) / WORDS_PER_DIM);
  return { from: Math.max(0, to - Math.max(1, cap)), to };
}
