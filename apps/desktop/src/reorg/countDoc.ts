// THE COUNT OF WHAT GOES OUT (page numbers S3, then Contents; Fable, Dec 23): the chosen Sections laid as the Word file sets them and walked into pages, one Section to a slice after her words are up. Publish
// draws its pages from it; a Contents takes each Section's page from it (Publish and the Word file; the PDF sets its own face and reads its own pages).
import { framed, framesOf, holds } from '../components/usePageBreaks';
import { pageAt, paginate, type PartPages, type RunPart } from '../store/pageBreaks';
import { LetterPage, STAND, chainKey, docRun, dressFor, dressKey, dressOf, familyOf, liveChain, type DocPart, type Laid } from '../store/pageMeasure';
import { WORD_FACE, WORD_MARGIN_TWIPS } from '../store/pageGeometry';
import { bookMargins, hersOf, isBook } from '../store/proseDoc';
import { ensureFaceLoaded } from '../store/fontRoster';
import { readFigures, type Figure } from '../store/figures';
import { figureBlocks } from '../store/pageFigures';
import { noteRule, sectionNotes, withEnds, type SectionNotes } from '../store/pageNotes';
import { buildsContents, contentsRows } from '../store/builtSources';
import { getJournalEntry } from '../store/persistence';

const SLICE_ROWS = 50;
const KEEP = 64;
const kept = new Map<string, Laid>();   // Sections as last laid, by chain, dress and words: a tick or a second opening lays nothing again

export interface DocCount { list: DocPart[]; texts: string[]; figures: Figure[][]; noted: (SectionNotes | null)[]; parts: RunPart[]; paged: { parts: PartPages[]; total: number } }

/** Count the Sections `ids` of `entryId`'s Doc, in that order. Null: no Section asked for, a Section that is gone, or `stale` said stop. With no writing surface up they are laid in its stand-in.
 *  A printed book (Fable, Dec 26): its inside edge goes by the count itself, so it is counted again while that asks for a wider one. */
export async function countDoc(entryId: string, ids: readonly string[], stale: () => boolean = () => false, /** as she set the whole document in the Export window (reorg/docFormat.ts) */ shape: (parts: DocPart[]) => DocPart[] = (x) => x, /** This Project (reorg/publishing.ts acrossDocs): the file's Sections out of their own Docs, already shaped, where no one Doc holds them all */ across?: { title: string | null; parts: DocPart[] }): Promise<DocCount | null> {
  const ed = document.querySelector<HTMLElement>('.forward-only-editor');
  const chain = (ed && liveChain(ed)) || STAND;
  if (!ids.length) return null;
  const sections = across ?? docRun(entryId);
  const asSet = across ? across.parts : shape(ids.map((id) => sections.parts.find((s) => s.id === id)).filter((s): s is DocPart => !!s));
  if (asSet.length !== ids.length) return null;
  const later = () => new Promise<void>((r) => { window.setTimeout(r, 0); });
  const key = chainKey(chain);
  await Promise.all([...new Set([WORD_FACE, ...asSet.map((p) => p.face)])].map((f) => ensureFaceLoaded(f).then(() => document.fonts.load(`16px ${familyOf(f)}`)).catch(() => undefined)));
  if (stale()) return null;
  const count = async (list: DocPart[]): Promise<DocCount | null> => {
  // a Contents lists what goes out after it, a line each
  const texts = list.map((p) => { const e = getJournalEntry(p.id); return e && buildsContents(e) ? contentsRows(p.id, list).map((r) => r.name).join('\n') : p.text; });
  const frames = framesOf(sections.title, list, texts);
  const laid: (Laid | null)[] = [];
  for (let i = 0; i < list.length; i += 1) {
    const p = list[i]!;
    if (!holds(p, texts[i]!)) { laid.push(null); continue; }
    const dress = dressFor(p), k = `${key}|${dressKey(dress)}\u0000${texts[i]}`;
    let got = kept.get(k);
    if (!got) {
      const page = new LetterPage(chain, key, dress);
      try {
        page.setLines(texts[i]!.split('\n'));
        while (!page.measureSome(SLICE_ROWS)) { await later(); if (stale()) return null; }
        got = page.laid() ?? { lines: [], units: [] };
      } finally { page.destroy(); }
      kept.set(k, got);
      if (kept.size > KEEP) kept.delete(kept.keys().next().value!);
    }
    laid.push(got);
    await later(); if (stale()) return null;
  }
  const figures = texts.map((t) => readFigures(t));
  const noted = list.map((p, i) => (holds(p, texts[i]!) ? sectionNotes(p.id, texts[i]!, p.setup, p.face, p.paper, p.points) : null));
  // a figure is as tall as the file sets it, and whole (store/pageFigures.ts), and a footnote takes its page's foot (store/pageNotes.ts): the same measures as Revise's
  const parts: RunPart[] = list.map((p, i) => {
    const its = laid[i], f = frames[i]!;
    return { units: its ? framed(its, f, figureBlocks(across ? p.id : entryId, texts[i]!, dressOf(p.setup, p.face, p.points)), noted[i]) : [], H: f.H, newPage: f.newPage, ...(f.picture ? { whole: true } : {}), ...(noted[i] ? { sep: noteRule(p.setup, p.face) } : {}) };
  });
  const all = withEnds(list, parts, noted, texts);
  return { list, texts, figures, noted, parts, paged: paginate(all) };
  };
  if (!isBook(asSet[0]?.setup.stock)) return count(asSet);
  for (let n = 1; ;) {
    const got = await count(asSet.map((p) => { const h = hersOf(p.setup); return { ...p, setup: { ...p.setup, book: bookMargins(h ? WORD_MARGIN_TWIPS[h] : null, n) } }; }));
    if (!got || bookMargins(null, got.paged.total).inside <= bookMargins(null, n).inside) return got;
    n = got.paged.total;
  }
}

/** The page each Section starts on, counting from the file's first page. */
export const startPages = (c: DocCount): Map<string, number> => new Map(c.list.map((p, i) => [p.id, c.paged.parts[i]!.before + pageAt(c.paged.parts[i]!.breaks, 0)]));
