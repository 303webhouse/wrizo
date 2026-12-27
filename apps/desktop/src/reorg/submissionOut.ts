// AS A SUBMISSION, FROM THE WINDOW (Fable, Dec 24, wave four; EXPORT): what this Page is offered, and the manuscript as the window draws it and saves it.
// The arrangement, the writers and the Times face load only when she turns the switch on. Reads the store, writes nothing: her name and address come from the window's
// own two lines (or her Title Page) and go into the file alone.
import { getJournalEntry, getProject } from '../store/persistence';
import { factsOf, frontOf, type Facts, type SubmissionFace } from '../store/submissionFacts';
import { triggerDownload } from '../store/download';
import type { Leaves } from './leftOut';
import { DOCX_MIME } from '../store/proseDocx';
import { prosePdfFonts, tinosPdfFonts } from '../store/prosePdfFonts';
import { rosterFace } from '../store/fontRoster';
import type { PdfPage, ProsePdf } from '../store/prosePdf';
import { chosenParts } from './publishingText';
import { menuTypeOf, styleGuideOf } from './docSettings';
import { fileBase, withArt, type PubDoc, type PubViewPart } from './publishing';

/** What she told the window for this file: the face, her name and how to reach her, and the name she typed for the file. */
export interface Ask { face: SubmissionFace; name: string; contact: string; typed: string }

export function submissionFacts(entryId: string, doc: PubDoc, ids: readonly string[] | null): Facts {
  const e = getJournalEntry(entryId);
  const set = doc.docId ? getProject(doc.docId) : null;
  return factsOf({ pageType: e?.pageType, menuType: menuTypeOf(entryId), style: styleGuideOf(entryId), set: set ? { kind: set.kind, title: set.title } : null, parts: doc.parts.map((p) => ({ ...p, goes: goesAsWords(p) })), ids });
}

// her Title Page is set by the manuscript itself; a Contents, an Index and a picture alone (her Map, her Family Tree) are not a manuscript's pages; a screenplay or a Board is not prose
// (a Section whose NAME stays hers is bare too, and its words go: the manuscript runs them on as scenes. Without this a Personal Essay went out empty. A novel's Front Matter still stays behind: the manuscript makes its own title page. Dec 27)
const goesAsWords = (p: PubViewPart): boolean => !p.plain && !p.titlePage && !p.contents && !p.index && (!p.bare || !!p.headline || (!!p.unsaid && !p.matter && !/^(front|back|end) matter$/i.test(p.name.trim()))) && !p.pictured;   // (her Headline's words are the manuscript's title)
/** What the manuscript leaves behind by its own rule, though it is hers and ticked: it makes its own title page, a book's front and back pages are the publisher's, and a list that builds itself, a picture
 *  or a script is no manuscript's page. Said quietly, never held (Fable, Dec 27, 5:43: "a Section left out by the manuscript's own rule is not `held`"). Anything else it left out is still the guard's. */
export const staysBehind = (p: PubViewPart): boolean => !goesAsWords(p) && (!!p.titlePage || !!p.matter || !!p.contents || !!p.index || !!p.pictured || !!p.plain || /^(front|back|end) matter$/i.test(p.name.trim()));
/** Front matter the manuscript's own title page stands for: the one reason there is to give by name. */
export const frontMatter = (p: PubViewPart): boolean => !!p.titlePage || /^front matter$/i.test(p.name.trim()) || (!!p.matter && p.matter !== 'about');
/** The Sections that would go as words, of those ticked. */
export const submissionParts = (doc: PubDoc, ids: readonly string[] | null): PubViewPart[] => (chosenParts(doc.parts, ids) as PubViewPart[]).filter(goesAsWords);

async function arrange(doc: PubDoc, ids: readonly string[] | null, facts: Facts, ask: Ask) {
  const parts = submissionParts(doc, ids);
  await withArt({ ...doc, parts }, null, null);
  const { manuscript } = await import('../store/submission');
  return manuscript(parts, null, frontOf(facts, ask));
}

const faces = (face: SubmissionFace) => (face === 'courier' ? prosePdfFonts() : tinosPdfFonts());

/** The manuscript's pages for the window's picture. Null: nothing of hers is ticked, or the face could not be read. */
export async function submissionSheets(doc: PubDoc, ids: readonly string[] | null, facts: Facts, ask: Ask): Promise<PdfPage[] | null> {
  try {
    const m = await arrange(doc, ids, facts, ask);
    if (!m) return null;
    const { submissionLayout } = await import('../store/submissionFiles');
    if (ask.face === 'times') void rosterFace('Times New Roman')?.load();
    return submissionLayout(m, await faces(ask.face));
  } catch {
    return null;
  }
}

/** The manuscript's PDF as the download makes it, for Print: its pages, or the letters the face lacks. */
export async function submissionPrint(doc: PubDoc, ids: readonly string[] | null, facts: Facts, ask: Ask): Promise<ProsePdf | null> {
  try {
    const m = await arrange(doc, ids, facts, ask);
    if (!m) return null;
    const files = await import('../store/submissionFiles');
    return files.submissionPdf(m, await faces(ask.face));
  } catch {
    return null;
  }
}

export async function downloadSubmission(doc: PubDoc, ids: readonly string[] | null, facts: Facts, ask: Ask, way: 'docx' | 'pdf', named?: string, leaves?: Leaves): Promise<'ok' | 'failed' | { missing: string[] }> {
  try {
    const m = await arrange(doc, ids, facts, ask);
    if (!m) return 'failed';
    const files = await import('../store/submissionFiles');
    const base = named ?? fileBase(doc, ids, chosenParts(doc.parts, ids).length);
    if (way === 'docx') {
      const bytes = files.submissionDocx(m);
      if (leaves && !leaves({ word: bytes })) return 'failed';
      return triggerDownload(`${base}.docx`, new Uint8Array(bytes), DOCX_MIME) ? 'ok' : 'failed';
    }
    const out = files.submissionPdf(m, await faces(ask.face));
    if ('missing' in out) return out;
    if (leaves && !leaves({ sheets: out.pages })) return 'failed';
    return triggerDownload(`${base}.pdf`, out.bytes, 'application/pdf') ? 'ok' : 'failed';
  } catch {
    return 'failed';
  }
}
