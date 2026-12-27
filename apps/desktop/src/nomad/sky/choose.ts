// WHICH CONSTELLATION THE NEXT GOAL LIGHTS (Nick, Dec 26, 6:02 pm). Chosen when a count begins, from the last thousand words: each word belongs to a family (book.ts), the families are counted, and the one she has used most calls its figure. None comes twice on
// a Page (with all its Sections) until every one has been. With nothing to go by (an empty Page, another language) the Section's name, its Plan and the title are asked, and then it is drawn by lot, the same on every device. No AI, no network; nothing here is saved.
import { BOOK } from './book';
import type { Figure } from '../figures';

export interface Drawn extends Figure { title: string }
let drawn: Map<string, Drawn> | null = null, family = new Map<string, string>();
const two = (s: string): number => Number(s) / 100;
/** The stars and the lines of one row. */
export function readRow(row: string): Drawn & { words: string[] } {
  const [name, title, words, runs] = row.split('|') as [string, string, string, string];
  const stars: [number, number][] = [], at = new Map<string, number>(), edges: [number, number][] = [], seen = new Set<string>();
  for (const run of runs.split(';')) {
    let was = -1;
    for (const p of run.split(' ')) {
      let i = at.get(p); if (i === undefined) { i = stars.length; at.set(p, i); stars.push([two(p.slice(0, 2)), two(p.slice(2))]); }
      const line = `${Math.min(was, i)} ${Math.max(was, i)}`;
      if (was >= 0 && was !== i && !seen.has(line)) { seen.add(line); edges.push([was, i]); }
      was = i;
    }
  }
  return { name, title, words: words.split(' '), stars, edges };
}
function open(): Map<string, Drawn> {
  if (drawn) return drawn;
  drawn = new Map(); family = new Map();
  for (const row of BOOK.trim().split('\n')) { const { words, ...f } = readRow(row); drawn.set(f.name, f); for (const w of words) if (!family.has(w)) family.set(w, f.name); }
  return drawn;
}
// what a Page may have kept from before the three hundred
const OLDER: Record<string, string> = { tree: 'oak', flame: 'fire', boat: 'sailboat', bird: 'swallow', abstract: 'star' };
export const figureNamed = (name: string): Drawn => { const all = open(); return all.get(name) ?? all.get(OLDER[name] ?? 'star') ?? all.get('star')!; };
export const allNames = (): string[] => [...open().keys()];

const WORD = /[\p{L}][\p{L}'’]*/gu;
const wordsIn = (s: string): string[] => s.toLowerCase().match(WORD) ?? [];
const familyOf = (w: string): string | undefined => { const b = w.replace(/['’]s?$/, ''); return family.get(b) ?? family.get(b.replace(/ies$/, 'y')) ?? family.get(b.replace(/(?:es|s)$/, '')) ?? family.get(b.replace(/s$/, '')); };
/** The last `n` words of a text; only its end is read, however long it is. */
export function lastWords(text: string, n: number): string[] { let far = n * 9; for (;;) { const w = wordsIn(text.slice(-far)); if (w.length >= n || far >= text.length) return w.slice(-n); far *= 2; } }
/** The text as far as its `n`th word: what stood there when this count began. */
export function upTo(text: string, n: number): string { if (n <= 0) return ''; WORD.lastIndex = 0; let k = 0; for (const m of text.matchAll(WORD)) { k += 1; if (k === n) return text.slice(0, m.index + m[0].length); } return text; }

/** The same for a goal counted in lines: the text as far as its `n`th line, `count` being how the goal counts them (store/writingGoal.ts). Asked once a goal. */
export function upToLine(text: string, n: number, count: (s: string) => number): string {
  if (n <= 0) return ''; let at = 0, sum = 0;
  while (at <= text.length) { let end = text.indexOf('\n', at); if (end < 0) end = text.length; sum += end === at ? 1 : count(text.slice(at, end)); if (sum >= n) return text.slice(0, end); at = end + 1; }
  return text;
}

const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export interface Asked { /** her last thousand words, the newest last */ words: readonly string[]; /** the names already in this Page's sky, one for each time */ used: readonly string[]; /** the Section's name, its Plan rows, the title: asked only when her words call nothing */ hints: readonly string[]; seed: string }
export function chooseFigure({ words, used, hints, seed }: Asked): Drawn {
  const all = open(), times = new Map<string, number>();
  for (const u of used) { const n = figureNamed(u).name; times.set(n, (times.get(n) ?? 0) + 1); }
  let least = Infinity; for (const n of all.keys()) least = Math.min(least, times.get(n) ?? 0);
  const free = (n: string | undefined): n is string => n !== undefined && (times.get(n) ?? 0) === least;
  const score = new Map<string, number>(); let best = '', top = 0;
  for (const w of words) { const n = familyOf(w); if (!free(n)) continue; const s = (score.get(n) ?? 0) + 1; score.set(n, s); if (s >= top) { top = s; best = n; } }   // two families even: the one she wrote of last
  if (best) return all.get(best)!;
  for (const h of hints) for (const w of wordsIn(h)) { const n = familyOf(w); if (free(n)) return all.get(n)!; }
  const left = [...all.keys()].filter((n) => free(n)); return all.get(left[hash(`lot|${seed}`) % left.length]!)!;
}
