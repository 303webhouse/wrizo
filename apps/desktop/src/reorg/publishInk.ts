// HER DRAWING GOES WITH THE FILE THAT CAN CARRY IT (Fable, Dec 25, 9:44 pm: by paragraph). Word, the PDF, the web page and the E-Book take it (store/inkPlace.ts measures and draws it; this file
// hands each writer a copy of her work with the marks on it); Markdown and Plain Text hold words only. Her own reading of her work is never changed.
import { getJournalEntry } from '../store/persistence';
import { putFigures, type OutFigure } from '../store/figureOut';
import { inlineHtml } from './publishingHtml';
import type { InkMark } from '../store/inkMarks';
import type { PubDoc } from './publishing';

const made = new Map<string, { at: string; marks: InkMark[] }>();   // while the app is open: a mark is drawn again only when her Page has changed
async function marksOf(id: string): Promise<InkMark[]> {
  const entry = getJournalEntry(id);
  if (!entry?.strokes?.some((s) => !s.eraser)) return [];
  const held = made.get(id);
  if (held?.at === entry.updatedAt) return held.marks;
  const { inkMarks } = await import('../store/inkPlace');
  const marks = await inkMarks(id);
  made.set(id, { at: entry.updatedAt, marks });
  return marks;
}

type Part = PubDoc['parts'][number] & { id: string; html: string; webHeld?: string; figures?: readonly OutFigure[]; ink?: readonly InkMark[] };

/** Her work with each drawn Section's marks on it, for the Sections chosen (`ids` null: every one). `web`: the web page and the E-Book take them as pictures in their markup. */
export async function withInk(doc: PubDoc, ids: readonly string[] | null, web = false): Promise<PubDoc> {
  const want = ids ? new Set(ids) : null;
  let drawn = false;
  const parts = await Promise.all((doc.parts as Part[]).map(async (p) => {
    const marks = !want || want.has(p.id) ? await marksOf(p.id) : [];
    if (!marks.length) return p;
    drawn = true;
    if (!web) return { ...p, ink: marks };
    const { inkInWeb } = await import('../store/inkWeb');
    const laid = inkInWeb(p.webHeld ?? p.html, p.figures ?? [], marks);
    return { ...p, webHeld: laid.html, figures: laid.figures, html: putFigures(laid.html, laid.figures, 'html', inlineHtml) };
  }));
  return drawn ? { ...doc, parts } : doc;
}
