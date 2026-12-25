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

/** Which sentence holds a place (the last that begins at or before it). */
function spanAt(spans: [number, number][], x: number): number {
  let lo = 0, hi = spans.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (spans[mid][0] <= x) lo = mid; else hi = mid - 1; }
  return lo;
}
/** The sentence a place stands in: from the first sentence that holds `at` to the last that holds `end`. A heading, a cue and the like are one line, so one sentence. */
function around(spans: [number, number][], at: number, end: number): [number, number] {
  const a = spans[spanAt(spans, at)], b = spans[spanAt(spans, Math.max(at, end - 1))];
  return [Math.min(a[0], at), Math.max(b[1], end)];
}

const WHOLE = new Set(['scene', 'shot', 'transition']);
const UNREAD = new Set(['character']);

/** Every piece of her words that is read, in order: a Section's words, or a script's lines (a cue and a struck line are not). `whole`: the piece is one line, so one sentence. */
function eachText(pages: readonly MentionPage[], read: (page: string, section: string, element: string | null, text: string, whole: boolean) => void): void {
  for (const p of pages) {
    for (const s of p.sections) {
      if (s.elements) {
        for (const el of s.elements) if (!el.struck && !UNREAD.has(el.t) && el.text) read(p.id, s.id, el.id, el.text, WHOLE.has(el.t));
      } else if (s.text) read(p.id, s.id, null, s.text, false);
    }
  }
}
const spansOf = (text: string, whole: boolean): [number, number][] => (whole ? [[0, text.trimEnd().length]] : sentencesOf(text));

// ONE PASS TO FIND WHERE TO LOOK (the screen opens on a press: 300,000 words must not wait). findNames is still the only rule of what a name is; it is given just the sentences a name could stand in: those holding the
// first word of one of the forms, and only the forms whose first word is in it. A form's words are letters and digits; apostrophes and hyphens part them, as they do in the words read.
const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const NOT_PLAIN = /[^\x00-\x7f]/;
const FEW = 8;
/** The forms by their first word (its first run of letters and digits, small): who could stand where that word does. */
function byHead(forms: readonly string[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const f of forms) {
    const head = (wordsOf(f)[0] ?? '').match(/[\p{L}\p{M}\p{N}]+/u)?.[0]?.normalize('NFC').toLowerCase();
    if (head) out.set(head, [...(out.get(head) ?? []), f]);
  }
  return out;
}

/** Where in some words to look: every place one of these first words stands. A few are sought by one native scan (the quickest there is); many, by walking her words once and asking each. */
function seeker(heads: ReadonlyMap<string, unknown>): (text: string, found: (at: number, head: string) => void) => void {
  if (heads.size <= FEW) {
    // the longer first: an alternation takes the first that fits, and "tam" would otherwise answer for "Tamsin", which was then never looked for
    const spellings = [...new Set([...heads.keys()].flatMap((h) => [h, h.normalize('NFD')]))].sort((a, b) => b.length - a.length);
    const re = spellings.length ? new RegExp(spellings.join('|'), 'giu') : null;   // heads are letters and digits: nothing to escape
    return (text, found) => { if (!re) return; re.lastIndex = 0; for (let m = re.exec(text); m; m = re.exec(text)) found(m.index, m[0].toLowerCase().normalize('NFC')); };
  }
  return (text, found) => {
    WORD.lastIndex = 0;
    for (let w = WORD.exec(text); w; w = WORD.exec(text)) {
      let low = w[0].toLowerCase();
      if (NOT_PLAIN.test(low)) low = low.normalize('NFC');
      if (heads.has(low)) found(w.index, low);
    }
  };
}

interface Found { at: number; end: number; key: string; from: number; to: number }
/** Every name of these forms in one piece of her words, with the sentence it stands in. */
function namesIn(text: string, whole: boolean, forms: ReadonlyMap<string, readonly string[]>, seek: ReturnType<typeof seeker>): Found[] {
  let spans: [number, number][] | null = null;
  const near = new Map<number, Set<string>>();   // by sentence: the first words that stand in it
  seek(text, (at, head) => {
    spans ??= spansOf(text, whole);
    if (!spans.length) return;
    const i = spanAt(spans, at), here = near.get(i);
    if (here) here.add(head); else near.set(i, new Set([head]));
  });
  const out: Found[] = [];
  if (!spans) return out;
  for (const i of [...near.keys()].sort((a, b) => a - b)) {
    const [a, b] = spans[i], next = spans[i + 1];
    const here = [...(near.get(i) as Set<string>)].flatMap((h) => forms.get(h) ?? []);
    if (!here.length) continue;
    // a name whose own stop parts two sentences is still found: the next one is read with this, unless a line ends between them
    const upTo = next && !text.slice(b, next[0]).includes('\n') ? next[1] : b;
    for (const f of findNames(text.slice(a, upTo), here)) {
      const at = a + f.at, end = a + f.end;
      if (at >= b) continue;   // the next sentence's own
      const [from, to] = around(spans, at, end);
      out.push({ at, end, key: f.key, from, to });
    }
  }
  return out;
}

/** Every mention of this Card through these Pages. `others` are the forms of other Cards that could overlap it (`cardForms`): a longer name wins where they do. */
export function mentionsOf(card: MentionCard, pages: readonly MentionPage[], others: readonly string[] = []): Slip[] {
  const own = [card.name, ...(card.also ?? [])];
  const parts = card.parts ?? [];
  const ownKeys = new Set(own.map(nameKey));
  const partKeys = new Set(parts.map(nameKey));
  const forms = [...own, ...parts, ...others];
  const out: Slip[] = [];
  const heads = byHead(forms);
  const seek = seeker(heads);
  eachText(pages, (page, section, element, text, whole) => {
    for (const f of namesIn(text, whole, heads, seek)) {
      if (!ownKeys.has(f.key) && !partKeys.has(f.key)) continue;
      out.push({ page, section, element, at: f.at, end: f.end, from: f.from, to: f.to, sentence: text.slice(f.from, f.to), part: !ownKeys.has(f.key) });
    }
  });
  return out;
}

/** One line of hers: a sentence, with every place in it that names the Card (`marks`, places in the sentence). `at` and `end` are the first, in the Section's words or the script line's. */
export interface Line { page: string; section: string; element: string | null; from: number; to: number; sentence: string; marks: [number, number][]; at: number; end: number; part: boolean }

/** Her mentions as lines: a sentence once, however many times it names the Card. `part` is true only where nothing in it but a first name alone does. */
export function linesOf(slips: readonly Slip[]): Line[] {
  const out = new Map<string, Line>();
  for (const s of slips) {
    const key = `${s.section} ${s.element ?? ''} ${s.from}`;
    const mark: [number, number] = [s.at - s.from, s.end - s.from];
    const line = out.get(key);
    if (line) { line.marks.push(mark); line.part = line.part && s.part; continue; }
    out.set(key, { page: s.page, section: s.section, element: s.element, from: s.from, to: s.to, sentence: s.sentence, marks: [mark], at: s.at, end: s.end, part: s.part });
  }
  return [...out.values()];
}

/** A Person or a Place in the list: how many lines name it, on how many Pages, and where it is first named on the Page she is on (`firstHere`, null where it is not). */
export interface SaidRow { board: string; card: string; name: string; also: string[]; kind: 'person' | 'place' | 'word'; lines: number; pages: number; firstHere: number | null }

/** Every Person and Place Card with its count, in one walk over her words. It counts as the Names tab does: her Card's name and Also Called, never a first name alone until she has pressed Count Them Too
 *  (which writes it in Also Called); those first names are still looked for, so a longer name keeps its own. `here` is the Page she is on. */
export function mentionRows(boards: readonly BibleBoard[], pages: readonly MentionPage[], here: string): SaidRow[] {
  const { lists, forms, parts } = nameLists(boards);
  const named = namedCards(boards);
  type Counted = SaidRow & { seen: Set<string>; on: Set<string> };
  const rows: Counted[] = [];
  const byKey = new Map<string, Counted[]>();
  for (const kind of ['person', 'place', 'word'] as const) {
    for (const [rowKey, row] of lists[kind]) {
      const also = [...new Set(named.filter((c) => nameKey(c.name) === rowKey).flatMap((c) => c.also))];
      const counted: Counted = { board: row.board, card: row.card, name: row.name, also, kind, lines: 0, pages: 0, firstHere: null, seen: new Set(), on: new Set() };
      rows.push(counted);
      for (const key of row.keys) byKey.set(key, [...(byKey.get(key) ?? []), counted]);
    }
  }
  const all = [...forms, ...[...parts.values()].flat()];
  const heads = byHead(all);
  const seek = seeker(heads);
  let order = 0;
  eachText(pages, (page, section, element, text, whole) => {
    for (const f of namesIn(text, whole, heads, seek)) {
      const named = byKey.get(f.key);
      if (!named) continue;
      order += 1;
      for (const row of named) {
        row.seen.add(`${section} ${element ?? ''} ${f.from}`);
        row.on.add(page);
        if (page === here && row.firstHere === null) row.firstHere = order;
      }
    }
  });
  return rows.map(({ seen, on, ...row }) => ({ ...row, lines: seen.size, pages: on.size }));
}

/** This Card as it is looked for, and the other Cards' forms that share a word with it, however far through the words they share (a longer name may take a mention from it, and be taken from in its turn). Null where there is no such Card. */
export function cardForms(boards: readonly BibleBoard[], boardId: string, cardId: string): { card: MentionCard; others: string[] } | null {
  const named = namedCards(boards);
  const here = named.find((c) => c.board === boardId && c.card.id === cardId);
  if (!here) return null;
  const { lists, parts } = nameLists(boards);
  const key = nameKey(here.name);
  const listed = lists.person.has(key) || lists.place.has(key) || lists.word.has(key);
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
