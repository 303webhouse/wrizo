import { namedCards, nameKey } from './cardNames';
import { wordsOf } from './firstNames';
import { findNames, nameLists } from './storyNames';
import type { BibleBoard } from './storyBible';

// WHERE DID I SAY THAT?, TIP 1: EVERY MENTION OF ONE CARD (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5). Pure: nothing is read from the store and nothing is written.
// A Card's name, its Also Called and the first names her Names tab allows (store/firstNames.ts), looked for through her Pages in the order given, each Page's Sections in the order given, prose and scripts. Every mention
// comes back with her whole sentence letter for letter, the Page and Section it stands in and where it is. There is one way to find a name in this app (`findNames`, store/storyNames.ts): this asks it and has no rule of its own
// about what a name is. What it adds is the sentence.
//   the caller hands over what is read: not the Trash, not her notes, not a Section that builds itself
//   a script is read where she wrote words: an action, a line of dialogue, a parenthetical and a scene heading (a heading is one line); a character's cue is a label for a speech and is not read, and a struck line is not
//   a stop is the end of a sentence where a space follows it and the next word is not written small ("Mr. Oake", "J. R. Oake", "3.30 p.m. and" and `"Where?" he asked` do not end one); a line's end always does
//   a first name that stands alone says so (`part`), so the screen may show it quietly: it is a part of a name, never the name

/** One Section as it is read: its words, or a script's elements. `id` is the Section's own. */
export interface MentionSection { id: string; text?: string; elements?: readonly { id: string; t: string; text: string; struck?: boolean }[] }
/** One Page, its Sections in her order. */
export interface MentionPage { id: string; sections: readonly MentionSection[] }
/** A Card as it is looked for: `name` and `also` as she wrote them; `parts` the first names her Names tab allows. */
export interface MentionCard { name: string; also?: readonly string[]; parts?: readonly string[] }

export interface Slip {
  page: string;
  section: string;
  /** A script's element the words are in (null in prose); `at`, `end`, `from` and `to` are places in that element's words, or in the Section's. */
  element: string | null;
  /** The name, as she wrote it there. */
  at: number;
  end: number;
  /** Her whole sentence: `text.slice(from, to)`, letter for letter. */
  from: number;
  to: number;
  sentence: string;
  /** True where it is a first name standing alone. */
  part: boolean;
}

const CLOSERS = new Set([...'”’"\')]»›']);
const OPENERS = new Set([...'“‘"\'([«‹']);
const STOPS = /[.!?…\n]/g;
// by hand: what ends in a stop and is not the end of a sentence
const ABBREVIATIONS = new Set(['mr', 'mrs', 'ms', 'mx', 'dr', 'st', 'prof', 'sr', 'jr', 'capt', 'col', 'gen', 'lt', 'sgt', 'cpl', 'rev', 'hon', 'mt', 'vs', 'cf', 'e.g', 'i.e']);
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

/** The sentence a place stands in: from the first sentence that holds `at` to the last that holds `end`. A heading, a cue and the like are one line, so one sentence. */
function around(spans: [number, number][], at: number, end: number): [number, number] {
  const find = (x: number): number => { let lo = 0, hi = spans.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (spans[mid][0] <= x) lo = mid; else hi = mid - 1; } return lo; };
  const a = spans[find(at)], b = spans[find(Math.max(at, end - 1))];
  return [Math.min(a[0], at), Math.max(b[1], end)];
}

const WHOLE = new Set(['scene', 'shot', 'transition']);
const UNREAD = new Set(['character']);

/** Every mention of this Card through these Pages. `others` are the forms of other Cards that could overlap it (`cardForms`): a longer name wins where they do. */
export function mentionsOf(card: MentionCard, pages: readonly MentionPage[], others: readonly string[] = []): Slip[] {
  const own = [card.name, ...(card.also ?? [])];
  const parts = card.parts ?? [];
  const ownKeys = new Set(own.map(nameKey));
  const partKeys = new Set(parts.map(nameKey));
  const forms = [...own, ...parts, ...others];
  const out: Slip[] = [];
  const read = (page: string, section: string, element: string | null, text: string, whole: boolean): void => {
    if (!text) return;
    const found = findNames(text, forms).filter((f) => ownKeys.has(f.key) || partKeys.has(f.key));
    if (!found.length) return;
    const spans = whole ? [[0, text.trimEnd().length] as [number, number]] : sentencesOf(text);
    if (!spans.length) return;
    for (const f of found) {
      const [from, to] = around(spans, f.at, f.end);
      out.push({ page, section, element, at: f.at, end: f.end, from, to, sentence: text.slice(from, to), part: !ownKeys.has(f.key) });
    }
  };
  for (const p of pages) {
    for (const s of p.sections) {
      if (s.elements) {
        for (const el of s.elements) if (!el.struck && !UNREAD.has(el.t)) read(p.id, s.id, el.id, el.text, WHOLE.has(el.t));
      } else if (s.text) read(p.id, s.id, null, s.text, false);
    }
  }
  return out;
}

/** This Card as it is looked for, and the other Cards' forms that share a word with it, however far through the words they share (a longer name may take a mention from it, and be taken from in its turn). Null where there is no such Card. */
export function cardForms(boards: readonly BibleBoard[], boardId: string, cardId: string): { card: MentionCard; others: string[] } | null {
  const named = namedCards(boards);
  const here = named.find((c) => c.board === boardId && c.card.id === cardId);
  if (!here) return null;
  const { lists, parts } = nameLists(boards);
  const key = nameKey(here.name);
  const listed = lists.person.has(key) || lists.place.has(key);
  const twins = listed ? named.filter((c) => nameKey(c.name) === key && (c === here || c.card.cardKind === here.card.cardKind)) : [here];
  const own = [...new Set(twins.flatMap((c) => [c.name, ...c.also]))];
  const mine = parts.get(key) ?? [];
  const ownKeys = new Set([...own, ...mine].map(nameKey));
  const rest = [...new Set([...named.flatMap((c) => [c.name, ...c.also]), ...[...parts.values()].flat()])].filter((f) => !ownKeys.has(nameKey(f)));
  const wordKeys = (form: string): string[] => wordsOf(form).map((w) => nameKey(w));
  const seen = new Set([...own, ...mine].flatMap(wordKeys));
  const others: string[] = [];
  for (let grew = true; grew;) {
    grew = false;
    for (const f of rest) {
      if (others.includes(f) || !wordKeys(f).some((w) => seen.has(w))) continue;
      others.push(f);
      for (const w of wordKeys(f)) seen.add(w);
      grew = true;
    }
  }
  return { card: { name: here.name, also: own.filter((f) => f !== here.name), parts: mine }, others };
}
