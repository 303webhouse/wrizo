import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { citeName, citeOf, type CiteAsk } from './citeForms';
import { citesAsNotes, citesAsWords, type Cite, type CitePrinter } from './citeMarks';
import { deskTerm } from './deskLexicon';
import type { DeskTermId } from './lexicon/terms';
import { getJournalEntries, getJournalEntry, getProject, isAutoSet } from './persistence';
import { layoutStyleFor, sortKey } from './references';
import { SOURCE_KIND_ID, referenceOf } from './sourceKind';

// The Page's style guide: its Doc's own, else the Page's own. The same rule as reorg/docSettings.styleGuideOf, read here so that the export's words (store/pageExport.ts, which brings this in) do not
// bring the Doc settings' writers with them
export function guideOf(pageId: string): 'mla' | 'apa' | 'chicago' | 'ap' | null {
  const e = getJournalEntry(pageId);
  if (!e) return null;
  const set = e.projectId ? getProject(e.projectId) : null;
  const is = (v: unknown): v is 'mla' | 'apa' | 'chicago' | 'ap' => v === 'mla' || v === 'apa' || v === 'chicago' || v === 'ap';
  const doc = set && !isAutoSet(set) ? set.docSettings?.styleGuide : undefined;
  return is(doc) ? doc : is(e.pageSettings?.styleGuide) ? e.pageSettings.styleGuide : null;
}

/** What a page's cites print as: in its guide's form (None and AP take MLA's), from the Source Card each names. Sources are the whole Project's, so every Board's are read. */
export function citeNamerFor(say: (k: DeskTermId) => string): (id: string) => string {
  const cards = sourceCards();
  return (id) => nameOf(cards.get(id)?.box, say);
}
const nameOf = (card: Box | undefined, say: (k: DeskTermId) => string): string => { if (!card) return say('citeMissing'); const r = referenceOf(card.fields); return citeName(r) || say('citeNoDetails'); };

export function citePrinterFor(pageId: string, say: (k: DeskTermId) => string): CitePrinter {
  const style = layoutStyleFor(guideOf(pageId) ?? 'none') ?? 'mla';
  const cards = sourceCards();
  return (id, page, sentence) => (style === 'chicago' ? null : wordsOf(cards.get(id)?.box, say, { style, page, form: sentence ? 'sentence' : 'brackets' }));
}

/** The order several side by side stand in on the page: APA's by the alphabet, as they go out (citesOut); else hers. */
export function citeOrderFor(pageId: string): (ids: string[]) => number[] {
  const apa = layoutStyleFor(guideOf(pageId) ?? 'none') === 'apa', cards = sourceCards();
  return (ids) => (apa ? ids.map((_, i) => i).sort((a, b) => keyOf(cards.get(ids[a])?.box).localeCompare(keyOf(cards.get(ids[b])?.box))) : ids.map((_, i) => i));
}

/** A Chicago cite's note, as the Footnotes list shows it: in full the first time, `later` the short form. */
export const citeNoteWords = (cards: Map<string, SourceCard>, id: string, page: string, later: boolean, say: (k: DeskTermId) => string): string => wordsOf(cards.get(id)?.box, say, { style: 'chicago', page, later });

function wordsOf(card: Box | undefined, say: (k: DeskTermId) => string, ask: CiteAsk): string {
  if (!card) return say('citeMissing');
  const r = referenceOf(card.fields);
  if (!r.title && !r.authors.length && !r.editors.length) return say('citeNoDetails');   // nothing is guessed from the Card's words
  return citeOf(r, ask).replace(/\*/g, '');
}

const keyOf = (card: Box | undefined): string => (card ? sortKey(referenceOf(card.fields), 'apa') : '');   // (cites in one bracket are put in order in APA alone)

/** A Page's words as they leave: each cite as its guide prints it, or in Chicago as a note after hers. The stored words are not touched. */
export function citesOut(text: string, pageId: string): string {
  if (!text.includes('[@')) return text;
  const style = layoutStyleFor(guideOf(pageId) ?? 'none') ?? 'mla', cards = sourceCards(), seen = new Set<string>();
  if (style !== 'chicago') {
    const one = (c: Cite) => wordsOf(cards.get(c.id)?.box, deskTerm, { style, page: c.page, form: c.sentence ? 'sentence' : 'brackets' });
    // side by side: one pair of brackets, a semicolon between; APA in the alphabet's order, MLA in hers
    const inOrder = (run: Cite[]) => (style === 'apa' ? [...run].sort((a, b) => keyOf(cards.get(a.id)?.box).localeCompare(keyOf(cards.get(b.id)?.box))) : run);
    return citesAsWords(text, one, (run) => `(${inOrder(run).map((c) => one(c).replace(/^\(/, '').replace(/\)$/, '')).join('; ')})`);
  }
  return citesAsNotes(text, (c) => { const later = seen.has(c.id); seen.add(c.id); return citeNoteWords(cards, c.id, c.page, later, deskTerm); }, (c) => (c.sentence ? nameOf(cards.get(c.id)?.box, deskTerm) : ''));
}

/** Whether this Page's guide makes a cite a note (Chicago). */
export const citesAreNotes = (pageId: string): boolean => layoutStyleFor(guideOf(pageId) ?? 'none') === 'chicago';

export interface SourceCard { box: Box; boardId: string }
/** Every Source Card by its id, with the Board it is on. Sources are the whole Project's, so every Board's are read. */
export function sourceCards(): Map<string, SourceCard> {
  const cards = new Map<string, SourceCard>();
  for (const e of getJournalEntries()) {
    if (e.pageType !== 'board') continue;
    for (const b of liveBoxes(e.boxes ?? [])) if (b.kind === 'text' && b.cardKind === SOURCE_KIND_ID && !cards.has(b.id)) cards.set(b.id, { box: b, boardId: e.id });
  }
  return cards;
}
