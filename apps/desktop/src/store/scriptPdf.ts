// SCRIPT #16: THE SCREENPLAY'S PDF. Its pages are the screen's pages: the same lineLedger, paginate and wrapToLines the editor draws from
// (nothing here decides a break), laid on the same grid: 6 lines and 10 characters to the inch, 1.5in on the left, 1in elsewhere.
// Reads the store and writes none of it.
import latinUrl from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff?url';
import latinExtUrl from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-normal.woff?url';
import type { JournalEntry, ScriptEl, ScriptElType } from '../types';
import { lineLedger, wrapToLines } from './scriptLedger';
import { paginate } from './scriptPaginate';
import { INDENT_CH, PAGE_LINES, RIGHT_ALIGN_TYPES, UPPERCASE_TYPES, WIDTH_CH, widthChFor } from './scriptMetrics';
import { contdCue, MORE_MARK } from './scriptSmartText';
import { parseTitlePage, type TitleSheetFields } from './titlePage';
import { CHAR_PT, missingGlyphs, readWoff, writePdf, type PdfFont, type PdfRun } from './pdfWriter';
import { exportPageFiles, safeFilenameBase, dateStampFallback } from './pageExport';
import { compareSections } from './place';
import { hasScriptWords, restOfScript, scriptElements, scriptSections } from './scriptWhole';
import { getBinderPages, getJournalEntry, getProject } from './persistence';

/** One printed line. Row 0 is the first line under the top margin (the page number sits above it, at row -3); column 0 is the left margin. */
export interface SheetLine { row: number; col: number; text: string }

const COLUMNS = WIDTH_CH.action;                 // 60 characters: the text's whole measure
const NUMBER_ROW = -3;                           // 0.5in under the paper's top edge
const TITLE_ROW = 18;                            // the title, about a third of the way down

// what the screen draws of a line, as one column per character: composed accents, invisible format marks dropped, any blank a plain space
const drawn = (line: string): string => line.normalize('NFC').replace(/\p{Cf}/gu, '').replace(/\s/g, ' ').replace(/ +$/, '');

// the wrapped lines of a text as type `t` draws them, from `row` down
function setLines(out: SheetLine[], lines: string[], t: ScriptElType, row: number): void {
  lines.forEach((raw, i) => {
    const text = drawn(UPPERCASE_TYPES.has(t) ? raw.toUpperCase() : raw);
    if (!text) return;
    const col = RIGHT_ALIGN_TYPES.has(t) ? COLUMNS - text.length : (INDENT_CH[t] ?? 0);
    out.push({ row: row + i, col, text });
  });
}

/** One screenplay Part as its sheets, each a list of lines: what ScriptEditor draws, without the screen. An empty script is one blank sheet. */
export function scriptSheets(elements: ScriptEl[]): SheetLine[][] {
  const byId = new Map(elements.map((e) => [e.id, e]));
  const pages = paginate(lineLedger(elements));
  if (!pages.length) return [[]];
  return pages.map((page) => {
    const out: SheetLine[] = [];
    let row = 0;
    for (const p of page.placed) {
      const el = byId.get(p.entry.id);
      if (!el) continue;
      row += p.spaceBefore;
      if (p.contd) {
        const cue = p.entry.speech === null ? '' : byId.get(p.entry.speech)?.text ?? '';
        setLines(out, wrapToLines(contdCue(cue), widthChFor('character')), 'character', row);
        row += p.entry.contdLines;
      }
      const all = wrapToLines(el.text, widthChFor(el.t));
      setLines(out, p.continues || p.continuedFrom ? all.slice(p.lineOffset, p.lineOffset + p.lines) : all, el.t, row);
      row += p.lines;
      if (p.more) { setLines(out, [MORE_MARK], 'character', row); row += 1; }
    }
    return out;
  });
}

// the title page: title (in capitals, as its sheet shows it), "by" and the author centred; the contact block bottom left. The manuscript's
// word-count line has no place on a screenplay and is left off.
function titleSheet(f: TitleSheetFields): SheetLine[] {
  const out: SheetLine[] = [];
  let row = TITLE_ROW;
  const centred = (value: string) => {
    for (const raw of wrapToLines(value, COLUMNS)) {
      const text = drawn(raw).trim();
      if (text) out.push({ row: row++, col: Math.floor((COLUMNS - text.length) / 2), text });
    }
    row += 1;
  };
  if (f.title) centred(f.title.toUpperCase());
  if (f.author) { centred('by'); centred(f.author); }
  const contact = f.contact.flatMap((l) => wrapToLines(l, COLUMNS)).map(drawn);
  contact.forEach((text, i) => { if (text) out.push({ row: PAGE_LINES - contact.length + i, col: 0, text }); });
  return out;
}

// the whole file's sheets: the title page unnumbered, then the Parts' sheets, numbered as the screen numbers them: `before` counts the script's sheets ahead of the
// first of these, and page one alone prints no number
function numbered(title: SheetLine[], parts: ScriptEl[][], before: number): SheetLine[][] {
  const body = parts.flatMap(scriptSheets).map((lines, i) => {
    if (before + i === 0) return lines;
    const text = `${before + i + 1}.`;
    return [{ row: NUMBER_ROW, col: COLUMNS - text.length, text }, ...lines];
  });
  return title.length ? [title, ...body] : body;
}

// 1.5in from the left, 12pt lines under a 1in top margin, the baseline 9pt down its line
const toRun = (l: SheetLine): PdfRun => ({ x: 108 + l.col * CHAR_PT, y: 792 - 72 - l.row * 12 - 9, text: l.text });

let fonts: Promise<PdfFont[]> | null = null;
function loadFonts(): Promise<PdfFont[]> {
  fonts ??= Promise.all([latinUrl, latinExtUrl].map(async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`font ${res.status}`);
    return readWoff(new Uint8Array(await res.arrayBuffer()));
  })).catch((e) => { fonts = null; throw e; });
  return fonts;
}

/** The file to save, or the characters that stop it (`missing`): one or the other. */
export type ScriptPdf =
  | { filename: string; bytes: Uint8Array<ArrayBuffer>; titleUnread: boolean; pages: PdfRun[][]; titled: boolean }
  | { missing: string[] };

/**
 * The PDF of this screenplay page ('page'), or of its Doc's screenplay Parts in the Parts' order ('script': each starts a new sheet, an empty
 * Part adds none, a prose Part is left out, and a Title Page Part leads). The caller flushes the open page's typing first.
 */
export async function scriptPdf(entryId: string, scope: 'page' | 'script'): Promise<ScriptPdf> {
  const entry = getJournalEntry(entryId);
  const project = entry?.projectId ? getProject(entry.projectId) : null;
  if (!entry || (scope === 'script' && !project)) throw new Error('no script');
  let parts = [entry];
  let title: SheetLine[] = [];
  let titleUnread = false;
  let name = '';
  if (scope === 'script' && project) {
    const all = getBinderPages(project.id).slice().sort(compareSections);
    parts = scriptSections(project.id).filter(hasScriptWords);
    const titlePart = all.find((e) => e.pageType !== 'script' && e.pageSettings?.template === 'title');
    if (titlePart) {
      const fields = parseTitlePage(titlePart.text ?? '');
      if (fields) title = titleSheet(fields);
      else titleUnread = true;                   // hand-edited out of the Title Page's shape: left off, and said
    }
    name = safeFilenameBase(project.title, dateStampFallback());
  } else {
    name = exportPageFiles(entry).base;
  }
  const sheets = numbered(title, parts.map(scriptElements), scope === 'page' ? restOfScript(entryId).before : 0);
  const loaded = await loadFonts();
  const missing = missingGlyphs(loaded, sheets.flat().map((l) => l.text));
  if (missing.length) return { missing };
  // the sheets as laid, for the Export window's preview (EXPORT, Dec 23): what the file holds, and nothing of it changes
  const pages = (sheets.length ? sheets : [[]]).map((s) => s.map(toRun));
  return { filename: `${name}.pdf`, bytes: writePdf(pages, loaded), titleUnread, pages, titled: title.length > 0 };
}
