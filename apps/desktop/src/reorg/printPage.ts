// Ctrl + P on a Page (EXPORT; Fable, Dec 24, 5:32 pm: on the app itself it printed the screen). Her Page goes to the computer's print window as the Export window's printer sends it: the PDF's own pages, in a
// frame of their own (reorg/printPages.tsx). No window is opened. What goes is what the window would send as it opens: her ticks where the Publish sheet holds some, else what she saved; a screenplay by
// the way she last sent it out. False: no pages could be made, and the window, which says why, is the place to go. Lazy: none of this loads until she presses it.
import { deskTerm } from '../store/deskLexicon';
import { getJournalEntry, getProject, isAutoSet } from '../store/persistence';
import type { PdfPage } from '../store/prosePdf';
import { scriptPdf } from '../store/scriptPdf';
import { attachedOf, includePlanOf } from './docSettings';
import { authorOf } from './bookCover';
import { formatted, headName, withByline, withHeads } from './docFormat';
import { exportMemoryOf, keptOf } from './exportMemory';
import { printSheets } from './printPages';
import { attachedNow, closePick, includePlanNow, openPick, picking, pickOff } from './publishPick';
import { homeOf, publicationAttach, publicationPlan, publicationPrint, readPublication } from './publishing';

async function scriptPages(entryId: string): Promise<PdfPage[] | null> {
  const last = exportMemoryOf(entryId).last;
  const project = getProject(getJournalEntry(entryId)?.projectId ?? '');
  const made = !!project && !isAutoSet(project);
  // the window's own choice as it opens: the way she last sent it out, else the whole script of a made Doc; a file way that is no PDF prints that same default
  const r = await scriptPdf(entryId, last !== 'pdf-page' && made ? 'script' : 'page', undefined, keptOf(entryId).picks.sceneNumbers);
  return 'missing' in r ? null : r.pages.map((runs, i) => ({ runs, rules: [], images: r.images[i] }));
}

async function prosePages(entryId: string): Promise<PdfPage[] | null> {
  const read = readPublication(entryId);
  if (!read) return null;
  const mine = !picking(entryId);
  if (mine) openPick(entryId, includePlanOf(entryId), attachedOf(entryId), homeOf(entryId));
  try {
    const off = pickOff(entryId);
    // her Whole Document picks, kept with the Page, as the window lays them over it as it opens (To Read Aloud among them)
    const kept = keptOf(entryId), author = kept.author ?? authorOf(read.parts.filter((p) => !off.has(p.id)), '');
    const doc = formatted(read, withByline(withHeads(kept.picks, author, headName(read)), author));
    const ids = doc.parts.length > 1 ? doc.parts.filter((p) => !off.has(p.id)).map((p) => p.id) : null;
    const plan = includePlanNow(entryId) ? publicationPlan(entryId, deskTerm('reorgBackPlan'), deskTerm('reorgUntitled')) : null;
    const r = await publicationPrint(doc, ids, plan, publicationAttach(entryId, deskTerm('drawerLinks'), deskTerm('reorgUntitled'), attachedNow(entryId)));
    return r && 'pages' in r ? r.pages : null;
  } finally {
    if (mine) closePick(entryId);
  }
}

export async function printPage(entryId: string): Promise<boolean> {
  const pages = getJournalEntry(entryId)?.pageType === 'script' ? await scriptPages(entryId) : await prosePages(entryId);
  if (!pages?.length) return false;
  await printSheets(pages);
  return true;
}
