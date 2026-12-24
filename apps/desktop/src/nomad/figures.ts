// THE FIGURES (Nomad sky spec §0, "no AI"; Fable's build brief S3): twelve figures made by hand, nine stars each, and a fixed dictionary that picks one from HER OWN words. It looks, in order, at the
// Section's name, then the Section's Plan rows, then the Page's title, then her most-used words (simple counting, common words skipped); THE FIRST MATCH WINS (in each text, the first word in reading
// order that the dictionary knows: "The kiln door" is a flame, because kiln comes first). With no match: an abstract figure seeded from the Page. The library grows by adding words and figures here by
// hand, never by guessing. No imports, no network, nothing saved: the browserless check loads this file as is.
export type Point = [x: number, y: number];   // in the figure's own box, 0..1, y down
export interface Figure { name: string; stars: Point[]; edges: [number, number][] }

const F = (name: string, stars: Point[], edges: [number, number][]): Figure => ({ name, stars, edges });
const chain = (...i: number[]): [number, number][] => i.slice(1).map((b, k) => [i[k], b]);

export const FIGURES: Figure[] = [
  F('tree', [[0.5, 0.98], [0.5, 0.72], [0.5, 0.5], [0.24, 0.52], [0.12, 0.3], [0.34, 0.14], [0.62, 0.06], [0.86, 0.26], [0.76, 0.52]], chain(0, 1, 2, 3, 4, 5, 6, 7, 8, 2)),
  F('tower', [[0.24, 0.98], [0.32, 0.64], [0.36, 0.32], [0.3, 0.14], [0.5, 0.02], [0.7, 0.14], [0.64, 0.32], [0.68, 0.64], [0.76, 0.98]], chain(0, 1, 2, 3, 4, 5, 6, 7, 8)),
  F('flame', [[0.5, 0.98], [0.26, 0.82], [0.22, 0.58], [0.38, 0.42], [0.36, 0.18], [0.56, 0.02], [0.62, 0.3], [0.8, 0.54], [0.74, 0.82]], chain(0, 1, 2, 3, 4, 5, 6, 7, 8, 0)),
  F('book', [[0.5, 0.28], [0.26, 0.16], [0.04, 0.26], [0.06, 0.72], [0.28, 0.66], [0.5, 0.8], [0.72, 0.66], [0.94, 0.72], [0.96, 0.26]], [...chain(0, 1, 2, 3, 4, 5, 6, 7, 8), [0, 5]]),
  F('wave', [[0.02, 0.66], [0.18, 0.46], [0.34, 0.34], [0.5, 0.42], [0.46, 0.6], [0.58, 0.76], [0.72, 0.66], [0.84, 0.48], [0.98, 0.42]], chain(0, 1, 2, 3, 4, 5, 6, 7, 8)),
  F('boat', [[0.04, 0.68], [0.22, 0.9], [0.52, 0.94], [0.8, 0.88], [0.96, 0.66], [0.5, 0.68], [0.5, 0.36], [0.5, 0.04], [0.8, 0.48]], [...chain(0, 1, 2, 3, 4, 5, 6, 7, 8, 5), [0, 5]]),
  F('key', [[0.22, 0.34], [0.08, 0.5], [0.22, 0.68], [0.4, 0.5], [0.56, 0.5], [0.72, 0.5], [0.72, 0.68], [0.9, 0.5], [0.9, 0.68]], [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6], [5, 7], [7, 8]]),
  F('bird', [[0.02, 0.28], [0.18, 0.2], [0.34, 0.34], [0.48, 0.52], [0.62, 0.34], [0.8, 0.2], [0.98, 0.28], [0.48, 0.7], [0.4, 0.88]], [...chain(0, 1, 2, 3, 4, 5, 6), [3, 7], [7, 8]]),
  F('mountain', [[0.02, 0.92], [0.18, 0.64], [0.3, 0.48], [0.4, 0.62], [0.54, 0.36], [0.66, 0.08], [0.78, 0.34], [0.86, 0.62], [0.98, 0.92]], chain(0, 1, 2, 3, 4, 5, 6, 7, 8)),
  F('door', [[0.22, 0.98], [0.22, 0.62], [0.24, 0.26], [0.4, 0.06], [0.62, 0.06], [0.78, 0.26], [0.8, 0.62], [0.8, 0.98], [0.64, 0.58]], [...chain(0, 1, 2, 3, 4, 5, 6, 7), [8, 6]]),
  F('eye', [[0.04, 0.5], [0.24, 0.3], [0.5, 0.22], [0.76, 0.3], [0.96, 0.5], [0.76, 0.7], [0.5, 0.78], [0.24, 0.7], [0.5, 0.5]], [...chain(0, 1, 2, 3, 4, 5, 6, 7, 0), [2, 8]]),
  F('crown', [[0.08, 0.82], [0.04, 0.3], [0.28, 0.52], [0.5, 0.12], [0.72, 0.52], [0.96, 0.3], [0.92, 0.82], [0.64, 0.84], [0.36, 0.84]], chain(0, 1, 2, 3, 4, 5, 6, 7, 8, 0)),
];

// each figure's words, lower case; a plural or a possessive finds them too (see `stem`)
const WORDS: Record<string, string[]> = {
  tree: ['tree', 'orchard', 'forest', 'wood', 'woods', 'leaf', 'root', 'branch', 'garden', 'grove', 'oak', 'pine', 'willow', 'apple', 'seed'],
  tower: ['tower', 'city', 'town', 'street', 'building', 'skyline', 'castle', 'spire', 'wall', 'office', 'apartment'],
  flame: ['flame', 'fire', 'kiln', 'ember', 'burn', 'candle', 'lamp', 'hearth', 'torch', 'ash', 'smoke', 'forge', 'furnace', 'spark'],
  book: ['book', 'ledger', 'letter', 'library', 'diary', 'archive', 'manuscript', 'codex', 'scroll'],   // not page, chapter, story or journal: those are what her Sections are CALLED, not what they are about
  wave: ['wave', 'sea', 'ocean', 'river', 'tide', 'water', 'rain', 'lake', 'shore', 'flood', 'harbour', 'harbor', 'stream'],
  boat: ['boat', 'ship', 'sail', 'voyage', 'ferry', 'raft', 'oar', 'anchor', 'sailor', 'harbourmaster', 'harbormaster'],
  key: ['key', 'lock', 'secret', 'locked', 'unlock', 'cipher', 'vault'],
  bird: ['bird', 'wing', 'flight', 'feather', 'nest', 'sparrow', 'crow', 'raven', 'gull', 'heron', 'hawk', 'owl', 'song'],
  mountain: ['mountain', 'hill', 'ridge', 'peak', 'climb', 'summit', 'valley', 'cliff', 'stone', 'rock', 'quarry'],
  door: ['door', 'gate', 'threshold', 'house', 'home', 'room', 'window', 'doorway', 'entrance', 'hall', 'porch'],
  eye: ['eye', 'sight', 'watch', 'witness', 'mirror', 'vision', 'gaze', 'look', 'see', 'seeing', 'portrait'],
  crown: ['crown', 'king', 'queen', 'throne', 'kingdom', 'prince', 'princess', 'empire', 'ruler', 'court'],
};
const DICTIONARY: ReadonlyMap<string, string> = new Map(Object.entries(WORDS).flatMap(([fig, words]) => words.map((w) => [w, fig] as [string, string])));
const COMMON: ReadonlySet<string> = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'at', 'for', 'with', 'from', 'by', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'it', 'its', 'this', 'that', 'these', 'those', 'he', 'she', 'they', 'them', 'his', 'her', 'their', 'i', 'you', 'we', 'my', 'your', 'our', 'me', 'him', 'us', 'not', 'no', 'so', 'if', 'then', 'than', 'there', 'here', 'what', 'which', 'who', 'when', 'where', 'how', 'all', 'any', 'some', 'one', 'two', 'out', 'up', 'down', 'over', 'under', 'into', 'about', 'again', 'just', 'very', 'can', 'could', 'would', 'should', 'will', 'shall', 'may', 'might', 'must', 'do', 'does', 'did', 'done', 'have', 'has', 'had', 'having', 'got', 'get', 'go', 'went', 'come', 'came', 'like', 'said', 'say', 'says']);

const stem = (w: string): string[] => { const b = w.replace(/['’]s?$/, ''); return [b, b.replace(/ies$/, 'y'), b.replace(/es$/, ''), b.replace(/s$/, '')]; };
const wordsIn = (s: string): string[] => (s.toLowerCase().match(/[\p{L}'’]+/gu) ?? []);
const figureOfWord = (w: string): string | null => { for (const v of stem(w)) { const f = DICTIONARY.get(v); if (f) return f; } return null; };
const firstMatch = (s: string): string | null => { for (const w of wordsIn(s)) { if (COMMON.has(w)) continue; const f = figureOfWord(w); if (f) return f; } return null; };
/** Her most-used words first (common words skipped; ties in order of first use). */
function mostUsed(text: string): string[] {
  const n = new Map<string, number>();
  for (const w of wordsIn(text)) if (!COMMON.has(w) && w.length > 2) n.set(w, (n.get(w) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]);
}

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** No match: nine stars on a loose 3 x 3 of the box, jittered by the Page's seed, joined as a tree to the nearest star already joined. */
function abstract(seed: string): Figure {
  const r = rng(hash(`abstract|${seed}`));
  const stars: Point[] = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) stars.push([Math.round((0.12 + col * 0.38 + (r() - 0.5) * 0.2) * 1000) / 1000, Math.round((0.12 + row * 0.38 + (r() - 0.5) * 0.2) * 1000) / 1000]);
  const edges: [number, number][] = [];
  const joined = [Math.floor(r() * 9)];
  while (joined.length < 9) {
    let best: [number, number] = [0, 0], d = Infinity;
    for (const a of joined) for (let b = 0; b < 9; b++) { if (joined.includes(b)) continue; const k = Math.hypot(stars[a][0] - stars[b][0], stars[a][1] - stars[b][1]) * (0.7 + r() * 0.6); if (k < d) { d = k; best = [a, b]; } }
    edges.push(best); joined.push(best[1]);
  }
  return { name: 'abstract', stars, edges };
}

/** A kept figure, drawn again from its name; one made for a Page whose words named nothing comes out the same from that Page's id. */
export const figureByName = (name: string, pageId: string): Figure => FIGURES.find((f) => f.name === name) ?? abstract(pageId);

export interface FigureSource { sectionName: string; planRows: string[]; title: string; text: string; seed: string }
export function pickFigure(src: FigureSource): Figure {
  const named = firstMatch(src.sectionName)
    ?? src.planRows.map(firstMatch).find((f): f is string => !!f)
    ?? firstMatch(src.title)
    ?? mostUsed(src.text).map(figureOfWord).find((f): f is string => !!f)
    ?? null;
  return (named && FIGURES.find((f) => f.name === named)) || abstract(src.seed);
}
