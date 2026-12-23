import { styleGuideOf } from '../reorg/docSettings';
import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { citeOf } from './citeForms';
import type { CitePrinter } from './citeMarks';
import type { DeskTermId } from './lexicon/terms';
import { getJournalEntries } from './persistence';
import { layoutStyleFor } from './references';
import { SOURCE_KIND_ID, referenceOf } from './sourceKind';

/** What a page's cites print as: in its guide's form (None and AP take MLA's), from the Source Card each names. Sources are the whole Project's, so every Board's are read. */
export function citePrinterFor(pageId: string, say: (k: DeskTermId) => string): CitePrinter {
  const style = layoutStyleFor(styleGuideOf(pageId) ?? 'none') ?? 'mla';
  const cards = new Map<string, Box>();
  for (const e of getJournalEntries()) {
    if (e.pageType !== 'board') continue;
    for (const b of liveBoxes(e.boxes ?? [])) if (b.kind === 'text' && b.cardKind === SOURCE_KIND_ID && !cards.has(b.id)) cards.set(b.id, b);
  }
  return (id, page, sentence) => {
    const card = cards.get(id);
    if (!card) return say('citeMissing');
    const r = referenceOf(card.fields);
    if (!r.title && !r.authors.length && !r.editors.length) return say('citeNoDetails');   // nothing is guessed from the Card's words
    return citeOf(r, { style, page, form: sentence ? 'sentence' : 'brackets' }).replace(/\*/g, '');
  };
}
