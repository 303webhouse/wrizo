// WHERE A SENTENCE ENDS. Out of store/mentions.ts, word for word (Fable, Dec 26), so that a Card's face can ask it without bringing in every name in the story. Read by Where Did I Say That?, Read Aloud and a Card's heading.
const CLOSERS = new Set([...'”’"\')]»›']);
const OPENERS = new Set([...'“‘"\'([«‹']);
const STOPS = /[.!?…\n]/g;
// by hand: what ends in a stop and is not the end of a sentence
export const ABBREVIATIONS = new Set(['mr', 'mrs', 'ms', 'mx', 'dr', 'st', 'prof', 'sr', 'jr', 'capt', 'col', 'gen', 'lt', 'sgt', 'cpl', 'rev', 'hon', 'mt', 'vs', 'cf', 'e.g', 'i.e']);
const space = (c: string): boolean => /\s/.test(c);
const small = (c: string): boolean => c !== c.toUpperCase() && c === c.toLowerCase();

/** The sentences of some words: `[from, to)` each, in order, with no space at either end. A line's end always ends one. */
export function sentencesOf(text: string): [number, number][] {
  const out: [number, number][] = [];
  const n = text.length;
  let start = 0;
  const push = (to: number): void => {
    let a = start, b = to;
    while (a < b && space(text[a])) a++;
    while (b > a && space(text[b - 1])) b--;
    if (b > a) out.push([a, b]);
  };
  STOPS.lastIndex = 0;
  for (let m = STOPS.exec(text); m; m = STOPS.exec(text)) {
    const i = m.index;
    if (text[i] === '\n') { push(i); start = i + 1; continue; }
    let j = i;
    while (j + 1 < n && '.!?…'.includes(text[j + 1])) j++;
    let k = j + 1;
    while (k < n && CLOSERS.has(text[k])) k++;
    if (k < n && !space(text[k])) { STOPS.lastIndex = k; continue; }       // "3.30", "p.m", "a.b": the stop has no space after it
    if (text[i] === '.' && j === i) {
      let w = i;
      while (w > 0 && /[\p{L}.]/u.test(text[w - 1])) w--;
      const word = text.slice(w, i);
      if (ABBREVIATIONS.has(word.toLowerCase()) || (/^\p{Lu}$/u.test(word) && word !== 'I')) { STOPS.lastIndex = k; continue; }   // "Mr.", "J." ("I." ends a sentence)
    }
    let p = k;
    while (p < n && text[p] !== '\n' && space(text[p])) p++;
    if (p < n && text[p] !== '\n') {
      let q = p;
      while (q < n && OPENERS.has(text[q])) q++;
      if (q < n && small(text[q]) && /\p{L}/u.test(text[q])) { STOPS.lastIndex = k; continue; }   // `"Where?" he asked.`
    }
    push(k);
    start = k;
    STOPS.lastIndex = k;
  }
  push(n);
  return out;
}
