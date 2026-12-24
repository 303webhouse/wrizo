// HER INDEX AT THE STORE (SCRIPT; Fable, Dec 24: links-web-index-brief-dec24.md, section D). What the window and the Index Section read, and the one thing they write: the Project's docSettings.index
// (store/bookIndex.ts holds the rules). Her words are only read. No page, count or sentence is kept.
import { addEntry, droppedKeys, emptyIndex, indexLines, isIndexSection, live, mentionsOf, pageRanges, readIndex, termsOf, type BookIndex, type IndexEntry, type IndexLine, type IndexSection, type Mention } from '../store/bookIndex';
import { buildsItself } from '../store/builtSources';
import { kindsOn } from '../store/cardKinds';
import { nameKey, namedCards } from '../store/cardNames';
import { liveBoxes } from '../store/boxTombstones';
import { generateId, getJournalEntries, getJournalEntry, getProject, isAutoSet, saveProject } from '../store/persistence';
import { markPages } from '../store/prosePdf';
import { worldBoardsOf } from '../store/worldRoomStore';
import { wordCount } from '../store/wordCount';
import type { Project } from '../types';
import { partsOfDoc } from './parts';
import { readPublication } from './publishing';

/** The Doc a Section stands in; null for a page that is no Doc. */
export function indexDocOf(entryId: string): Project | null {
  const e = getJournalEntry(entryId);
  const set = e?.projectId ? getProject(e.projectId) : null;
  return set && !isAutoSet(set) ? set : null;
}

/** The Sections the Index reads, in the Doc's order: her prose. Not a Title Page, not her sources, not a Section that builds itself, not the Index. */
export interface ReadSection extends IndexSection { name: string }
export function indexedSections(docId: string): ReadSection[] {
  return partsOfDoc(docId).flatMap((p) => {
    const e = getJournalEntry(p.id);
    if (!e || e.pageType === 'board' || e.pageType === 'script' || e.pageSettings?.template === 'title' || e.pageSettings?.template === 'bibliography') return [];
    if (isIndexSection(e) || buildsItself(e)) return [];
    return [{ id: e.id, name: p.name, text: e.text ?? '' }];
  });
}

export const indexOf = (docId: string): BookIndex => readIndex(getProject(docId)?.docSettings);
export function saveIndex(docId: string, next: BookIndex): void {
  const set = getProject(docId);
  if (!set || next === indexOf(docId)) return;
  const held = (set.docSettings as { index?: { v?: unknown } } | undefined)?.index;
  if (held && held.v !== 1) return;   // a later shape is another version's: left as it is
  saveProject({ ...set, docSettings: { ...(set.docSettings ?? {}), index: next } });
}

/** Her Person, Place, House and Object Cards (an Object is a kind she named that), from the Project's Boards. */
export interface IndexCard { card: string; name: string; also: string[] }
const INDEXED_KINDS = new Set(['person', 'place', 'house', 'object']);
export function indexCards(docId: string): IndexCard[] {
  const set = getProject(docId);
  if (!set) return [];
  const boards = set.drawerId
    ? worldBoardsOf(set.drawerId, '')
    : getJournalEntries().filter((e) => e.projectId === docId && e.pageType === 'board' && !e.deletedAt).map((e) => ({ id: e.id, name: '', boxes: liveBoxes(e.boxes) }));
  return boards.flatMap((b) => {
    const kinds = new Map(kindsOn(liveBoxes(b.boxes)).map((k) => [k.id, nameKey(k.name)]));
    return namedCards([b]).filter((c) => { const id = c.card.cardKind; return !!id && !c.card.talk && (INDEXED_KINDS.has(id) || INDEXED_KINDS.has(kinds.get(id) ?? '')); })
      .map((c) => ({ card: c.card.id, name: c.name, also: c.also }));
  });
}

/** One entry's mentions: a word she typed in any capitals; a Card's names as the Card writes them. */
export function entryMentions(e: IndexEntry, sections: readonly IndexSection[], cards: readonly IndexCard[]): { all: Mention[]; dropped: Map<string, string> } {
  const card = e.card ? cards.find((c) => c.card === e.card) : undefined;
  const all = mentionsOf(termsOf(e, card ? [card.name, ...card.also] : []), sections, !e.card);
  return { all, dropped: droppedKeys(e, all, sections) };
}

export interface IndexRow extends IndexLine { n: number; see: { id: string; term: string }[] }
export interface IndexView { docId: string; title: string; words: number; rows: IndexRow[] }
export function indexView(docId: string): IndexView {
  const set = getProject(docId), index = indexOf(docId), sections = indexedSections(docId), cards = indexCards(docId);
  const rows = indexLines(index).map((line): IndexRow => {
    const e = index.entries[line.id];
    const { all, dropped } = entryMentions(e, sections, cards);
    return { ...line, n: all.length - dropped.size, see: (e.see ?? []).filter((id) => index.entries[id] && !index.entries[id].gone).map((id) => ({ id, term: index.entries[id].term })) };
  });
  return { docId, title: set?.title ?? '', words: sections.reduce((n, s) => n + wordCount(s.text), 0), rows };
}

/** NAMES FROM MY CARDS: an entry for each Card whose name stands in her words and has none yet. An entry she took out stays out. */
export function addFromCards(docId: string): number {
  const sections = indexedSections(docId), at = new Date().toISOString();
  let index = indexOf(docId), made = 0;
  for (const c of indexCards(docId)) {
    if (!mentionsOf([c.name, ...c.also], sections, false).length) continue;
    const had = Object.values(index.entries).some((e) => e.card === c.card || nameKey(e.term) === nameKey(c.name));
    if (had) continue;
    index = addEntry(index, c.name, at, generateId(), c.card).index;
    made += 1;
  }
  if (made) saveIndex(docId, index);
  return made;
}

/** ADD A WORD: the entry for what she typed (the one already there, if there is one). '' for nothing typed. */
export function addWord(docId: string, word: string): string {
  const out = addEntry(indexOf(docId), word, new Date().toISOString(), generateId());
  saveIndex(docId, out.index);
  return out.id;
}

/** Every change she presses in the window, stamped now. */
export function changeIndex(docId: string, change: (i: BookIndex, at: string) => BookIndex): void {
  saveIndex(docId, change(indexOf(docId), new Date().toISOString()));
}

/** The page each mention lands on, from the breaks the PDF is laid with (the same Page Setup, the same notes and figures). Undefined where a mention does not print. */
const MARK = 0xf0000;
export function pagesOfMentions(entryId: string, mentions: readonly Mention[]): (number | undefined)[] {
  const by = new Map<string, { at: number; n: number }[]>();
  mentions.forEach((m, n) => { const list = by.get(m.section) ?? []; list.push({ at: m.start, n }); by.set(m.section, list); });
  const doc = readPublication(entryId, undefined, (id, text) => [...(by.get(id) ?? [])].sort((a, b) => b.at - a.at || b.n - a.n)
    .reduce((s, m) => s.slice(0, m.at) + String.fromCodePoint(MARK + m.n) + s.slice(m.at), text));
  if (!doc) return mentions.map(() => undefined);
  const pages = markPages(doc.title, doc.parts);
  return mentions.map((_m, n) => pages.get(n));
}

export const nothingYet = (docId: string): boolean => live(indexOf(docId)).length === 0;
export { emptyIndex };

/** The Index as it reads: a letter over each run, what stands under an entry after it, the pages joined as Chicago writes them. */
export interface PrintRow { id: string; term: string; depth: 0 | 1; pages: string; see: string[]; seeOnly: boolean }
export function indexPrint(entryId: string, docId: string): { letter: string; rows: PrintRow[] }[] {
  const index = indexOf(docId), sections = indexedSections(docId), cards = indexCards(docId), lines = indexLines(index);
  const per = lines.map((l) => { const { all, dropped } = entryMentions(index.entries[l.id], sections, cards); return all.filter((m) => !dropped.has(m.key)); });
  const pages = per.some((list) => list.length) ? pagesOfMentions(entryId, per.flat()) : [];
  const groups: { letter: string; rows: PrintRow[] }[] = [];
  let k = 0;
  lines.forEach((l, i) => {
    const mine = per[i].map(() => pages[k++]).filter((p): p is number => p !== undefined);
    const see = (index.entries[l.id].see ?? []).filter((id) => index.entries[id] && !index.entries[id].gone).map((id) => index.entries[id].term);
    const first = l.term.charAt(0).toLocaleUpperCase(), letter = /\p{L}/u.test(first) ? first.normalize('NFD').charAt(0) : '#';
    if (!groups.length || (l.depth === 0 && groups[groups.length - 1].letter !== letter)) groups.push({ letter, rows: [] });
    groups[groups.length - 1].rows.push({ id: l.id, term: l.term, depth: l.depth, pages: pageRanges(mine), see, seeOnly: !mine.length && see.length > 0 });
  });
  return groups;
}
