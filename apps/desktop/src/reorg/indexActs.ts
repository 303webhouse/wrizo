// HER INDEX AT THE STORE (SCRIPT; Fable, Dec 24: links-web-index-brief-dec24.md, section D). What the window and the Index Section read, and the one thing they write: the Project's docSettings.index
// (store/bookIndex.ts holds the rules). Her words are only read. No page, count or sentence is kept.
import { addEntry, droppedKeys, emptyIndex, indexLines, isIndexSection, live, mentionsOf, pageRanges, readIndex, termsOf, type BookIndex, type IndexEntry, type IndexLine, type IndexSection, type Mention } from '../store/bookIndex';
import { buildsItself } from '../store/builtSources';
import { kindsOn } from '../store/cardKinds';
import { nameKey, namedCards } from '../store/cardNames';
import { liveBoxes } from '../store/boxTombstones';
import { generateId, getJournalEntries, getJournalEntry, getProject, isAutoSet, saveProject } from '../store/persistence';
import type { markPages } from '../store/prosePdf';
import { worldBoardsOf } from '../store/worldRoomStore';
import { deskTerm } from '../store/deskLexicon';
import { wordCount } from '../store/wordCount';
import type { Project } from '../types';
import { partsOfDoc } from './parts';
import { readPublication, type PubViewPart } from './publishing';
import type { PubPlan } from './publishingText';
import { docCalled } from '../store/docName';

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
  if (!set) return;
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
  return { docId, title: set ? docCalled(set) : '', words: sections.reduce((n, s) => n + wordCount(s.text), 0), rows };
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
  const was = indexOf(docId), out = addEntry(was, word, new Date().toISOString(), generateId());
  if (out.index !== was) saveIndex(docId, out.index);
  return out.id;
}

/** Whether her Index already holds these words (in any capitals). */
export function inIndex(docId: string, term: string): boolean {
  return Object.values(indexOf(docId).entries).some((e) => !e.gone && nameKey(e.term) === nameKey(term));
}

/** Every change she presses in the window, stamped now. */
export function changeIndex(docId: string, change: (i: BookIndex, at: string) => BookIndex): void {
  const was = indexOf(docId), next = change(was, new Date().toISOString());
  if (next !== was) saveIndex(docId, next);   // a press that changed nothing writes nothing
}

// the PDF's own layout counts the pages: it comes in its own file (reorg/writers.ts), and until it is here no mention has a page (reorg/fileWriters.ts sets it; reorg/countFace.ts has what is on screen worked out again)
let pageCounter: typeof markPages | null = null;
export const countPagesWith = (count: typeof markPages): void => { pageCounter = count; };

/** The page each mention lands on, from the breaks the PDF is laid with (the same Page Setup, the same notes and figures). Undefined where a mention does not print, or before the counter is here. */
const MARK = 0xf0000;
// her picks for the whole file (the Export window, reorg/docFormat.ts), from the Sections going out onto a fresh reading of them
const PICKS = ['face', 'size', 'page', 'justify', 'firstLine', 'nameAt', 'ownPage', 'bare', 'picked', 'dress'] as const;
function asPicked(fresh: PubViewPart, out: PubViewPart | undefined): PubViewPart {
  if (!out) return fresh;
  const part: Record<string, unknown> = { ...fresh };
  for (const k of PICKS) { if (out[k] === undefined) delete part[k]; else part[k] = out[k]; }
  return part as unknown as PubViewPart;
}
export function pagesOfMentions(entryId: string, mentions: readonly Mention[], ids: readonly string[] | null = null, plan: PubPlan | null = null, as?: readonly PubViewPart[]): (number | undefined)[] {
  const count = pageCounter;
  if (!count) return mentions.map(() => undefined);
  const by = new Map<string, { at: number; n: number }[]>();
  mentions.forEach((m, n) => { const list = by.get(m.section) ?? []; list.push({ at: m.start, n }); by.set(m.section, list); });
  const doc = readPublication(entryId, undefined, (id, text) => [...(by.get(id) ?? [])].sort((a, b) => b.at - a.at || b.n - a.n)
    .reduce((s, m) => s.slice(0, m.at) + String.fromCodePoint(MARK + m.n) + s.slice(m.at), text));
  if (!doc) return mentions.map(() => undefined);
  const pages = count(doc.title, as ? doc.parts.map((p) => asPicked(p, as.find((q) => q.id === p.id))) : doc.parts, ids, plan);
  return mentions.map((_m, n) => pages.get(n));
}

export const nothingYet = (docId: string): boolean => live(indexOf(docId)).length === 0;
export { emptyIndex };

/** The Index as it reads: a letter over each run, what stands under an entry after it, the pages joined as Chicago writes them. `ids`: only the Sections going out. `numbers` off: no page is worked out
 *  (and only an entry with a "see" needs its mentions looked for, to say "See" or "See also"). */
export interface PrintRow { id: string; term: string; depth: 0 | 1; pages: string; see: string[]; seeOnly: boolean }
export interface PrintRun { letter: string; rows: PrintRow[] }
export function indexPrint(entryId: string, docId: string, opts: { ids?: readonly string[] | null; plan?: PubPlan | null; numbers?: boolean; /** how she formats the file going out: the pages are counted in it */ as?: readonly PubViewPart[] } = {}): PrintRun[] {
  const { ids = null, plan = null, numbers = true, as } = opts;
  const index = indexOf(docId), lines = indexLines(index);
  if (!lines.length) return [];
  const sections = indexedSections(docId).filter((s) => !ids || ids.includes(s.id)), cards = indexCards(docId);
  const seen = (id: string) => (index.entries[id].see ?? []).filter((o) => index.entries[o] && !index.entries[o].gone);
  const per = lines.map((l) => {
    if (!numbers && !seen(l.id).length) return [];
    const { all, dropped } = entryMentions(index.entries[l.id], sections, cards);
    return all.filter((m) => !dropped.has(m.key));
  });
  const pages = numbers && per.some((list) => list.length) ? pagesOfMentions(entryId, per.flat(), ids, plan, as) : [];
  const groups: PrintRun[] = [];
  let k = 0;
  lines.forEach((l, i) => {
    const mine = per[i].map(() => pages[k++]).filter((p): p is number => p !== undefined);
    const see = seen(l.id).map((id) => index.entries[id].term);
    const first = l.term.charAt(0).toLocaleUpperCase(), letter = /\p{L}/u.test(first) ? first.normalize('NFD').charAt(0) : '#';
    if (!groups.length || (l.depth === 0 && groups[groups.length - 1].letter !== letter)) groups.push({ letter, rows: [] });
    groups[groups.length - 1].rows.push({ id: l.id, term: l.term, depth: l.depth, pages: pageRanges(mine), see, seeOnly: !per[i].length && see.length > 0 });
  });
  return groups;
}

/** The Index as words, the way a file carries it and the way Edit It Yourself hands it to her: the letter in bold, one entry a line, what stands under it set in. */
export function indexWords(runs: readonly PrintRun[]): string {
  const clean = (s: string) => s.replace(/[\[\]]/g, '');   // never read as a note or a cite
  return runs.map((g) => [`**${g.letter}**`, ...g.rows.map((r) => `${r.depth ? '\u00a0\u00a0\u00a0\u00a0' : ''}${clean(r.term)}${r.pages ? `, ${r.pages}` : ''}${
    r.see.length ? `. *${deskTerm(r.seeOnly ? 'idxPrintSee' : 'idxPrintSeeAlso')}* ${r.see.map(clean).join('; ')}` : ''}`)].join('\n')).join('\n\n');
}
