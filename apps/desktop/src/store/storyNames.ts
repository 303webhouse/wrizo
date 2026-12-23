import { nameKey } from './cardNames';
import { kindedCards, type BibleBoard } from './storyBible';

// A STORY'S NAMES, THE COUNT (PRESETS-B; Fable, Dec 23, today-dec23.md). Pure. Prose doesn't label its names, so the list is her own Person and Place Cards: each is looked for in her words, and nothing else
// is guessed at (store/cardNames.ts's rule: her Card's first line and its Also Called, never a part of a name). Nothing is kept or written.
//   a whole word: a letter or digit against it, or a hyphen joining one on, makes another word; "Jonah's" is Jonah
//   curly and straight apostrophes are one, an accent typed two ways is one letter, a leading "The" doesn't count
//   where her Card writes a capital the words must too (a Card called Will does not count "will"); a Card written small matches either way
//   the longer name wins where two overlap ("Maren Oake" is not also "Oake"), and a House's name takes its words the same way though Houses are not listed
//   two Cards with one name are one row, on the first Board that has it

export interface Mention { at: number; end: number; key: string }
export interface StoryPlace { section: string; at: number; end: number }
export interface StoryRow { name: string; board: string; card: string; sections: number; mentions: number; places: StoryPlace[] }
export interface StoryNames { characters: StoryRow[]; locations: StoryRow[] }

const APOSTROPHE = /['‘’ʼ′]/g;
const ANY_APOSTROPHE = "['‘’ʼ′]";

/** A name as the words to look for, as her Card writes them. */
const wordsOf = (form: string): string[] => form.normalize('NFC').replace(/\s+/g, ' ').trim().replace(/^the (?=.)/i, '').split(' ').filter(Boolean);
const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(APOSTROPHE, ANY_APOSTROPHE);
const oneWord = (w: string): string => { const nfd = w.normalize('NFD'); return nfd === w ? escaped(w) : `(?:${escaped(w)}|${escaped(nfd)})`; };
const capital = (w: string): boolean => /^[\p{Lu}\p{Lt}]/u.test(w.match(/\p{L}/u)?.[0] ?? '');

/** Where any of these names stands in the words: in order, none overlapping, the longer first. `key` is the name's nameKey. */
export function findNames(text: string, forms: readonly string[]): Mention[] {
  const lower = text.normalize('NFC').toLowerCase();
  const found: Mention[] = [];
  const looked = new Set<string>();
  for (const form of forms) {
    const words = wordsOf(form);
    const key = nameKey(form);
    if (!words.length || !/[\p{L}\p{N}]/u.test(words.join('')) || looked.has(words.join(' '))) continue;
    looked.add(words.join(' '));
    if (!lower.includes(words[0].split(APOSTROPHE)[0].toLowerCase())) continue;   // not in these words at all: no search
    const re = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}]|[\\p{L}\\p{N}]-)${words.map(oneWord).join('[^\\S\\n]+')}(?![\\p{L}\\p{M}\\p{N}]|-[\\p{L}\\p{N}])`, 'giu');
    for (let m = re.exec(text); m; m = re.exec(text)) {
      const said = m[0].split(/\s+/);
      if (words.some((w, i) => capital(w) && !capital(said[i] ?? ''))) continue;
      found.push({ at: m.index, end: m.index + m[0].length, key });
    }
  }
  found.sort((a, b) => a.at - b.at || b.end - a.end);
  let upTo = 0;
  return found.filter((m) => { if (m.at < upTo) return false; upTo = m.end; return true; });
}

interface Listed { name: string; board: string; card: string; keys: Set<string> }

/** Her Cards as the story's two lists, most mentions first, the unmentioned after in the order her Boards give them. `sections` is the story's words, her Sections in order. */
export function storyNames(boards: readonly BibleBoard[], sections: readonly { id: string; text: string }[]): StoryNames {
  const lists = { person: new Map<string, Listed>(), place: new Map<string, Listed>() };
  const forms: string[] = [];
  for (const board of boards) {
    for (const { card, name, also, kind } of kindedCards(board)) {
      forms.push(name, ...also);
      if (kind === 'house') continue;
      const key = nameKey(name);
      const row = lists[kind].get(key) ?? { name, board: board.id, card: card.id, keys: new Set<string>() };
      for (const f of [name, ...also]) row.keys.add(nameKey(f));
      lists[kind].set(key, row);
    }
  }
  const inSections = sections.map((s) => ({ id: s.id, found: findNames(s.text, forms) }));
  const rowsOf = (list: Map<string, Listed>): StoryRow[] => [...list.values()].map(({ name, board, card, keys }) => {
    const places = inSections.flatMap((s) => s.found.filter((m) => keys.has(m.key)).map((m) => ({ section: s.id, at: m.at, end: m.end })));
    return { name, board, card, sections: new Set(places.map((p) => p.section)).size, mentions: places.length, places };
  }).sort((a, b) => b.mentions - a.mentions);
  return { characters: rowsOf(lists.person), locations: rowsOf(lists.place) };
}

/** The next mention after where she is, on through the later Sections and round to the start. `order` is the Sections as she has them. */
export function nextMention(places: readonly StoryPlace[], order: readonly string[], here: { section: string; at: number }): StoryPlace | null {
  const from = order.indexOf(here.section);
  return places.find((p) => { const i = order.indexOf(p.section); return i > from || (i === from && p.at >= here.at); }) ?? places[0] ?? null;
}
