import { styleGuideOf } from '../reorg/docSettings';
import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { citeOf, type CiteAsk } from './citeForms';
import type { CitePrinter } from './citeMarks';
import type { DeskTermId } from './lexicon/terms';
import { getJournalEntries } from './persistence';
import { layoutStyleFor } from './references';
import { SOURCE_KIND_ID, referenceOf } from './sourceKind';

/** What a page's cites print as: in its guide's form (None and AP take MLA's), from the Source Card each names. Sources are the whole Project's, so every Board's are read. */
export function citePrinterFor(pageId: string, say: (k: DeskTermId) => string): CitePrinter {
  const style = layoutStyleFor(styleGuideOf(pageId) ?? 'none') ?? 'mla';
  const cards = sourceCards();
  return (id, page, sentence) => (style === 'chicago' ? null : wordsOf(cards.get(id)?.box, say, { style, page, form: sentence ? 'sentence' : 'brackets' }));
}

/** A Chicago cite's note, as the Footnotes list shows it: in full the first time, `later` the short form. */
export const citeNoteWords = (cards: Map<string, SourceCard>, id: string, page: string, later: boolean, say: (k: DeskTermId) => string): string => wordsOf(cards.get(id)?.box, say, { style: 'chicago', page, later });

function wordsOf(card: Box | undefined, say: (k: DeskTermId) => string, ask: CiteAsk): string {
  if (!card) return say('citeMissing');
  const r = referenceOf(card.fields);
  if (!r.title && !r.authors.length && !r.editors.length) return say('citeNoDetails');   // nothing is guessed from the Card's words
  return citeOf(r, ask).replace(/\*/g, '');
}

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
