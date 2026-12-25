// SCRIPT #16: THE SCREENPLAY'S PDF. Its pages are the screen's pages: the same lineLedger, paginate and wrapToLines the editor draws from
// (nothing here decides a break), laid on the same grid: 6 lines and 10 characters to the inch, 1.5in on the left, 1in elsewhere.
// With its storyboard (EXPORT, Dec 24), each scene's frames stand after it, three to a row, and the breaks move to make room for them.
// Reads the store and writes none of it.
import latinUrl from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff?url';
import latinExtUrl from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-normal.woff?url';
import type { JournalEntry, ScriptEl, ScriptElType } from '../types';
import { lineLedger, wrapToLines, type LedgerEntry } from './scriptLedger';
import { paginate } from './scriptPaginate';
import { INDENT_CH, PAGE_LINES, RIGHT_ALIGN_TYPES, UPPERCASE_TYPES, WIDTH_CH, widthChFor } from './scriptMetrics';
import { contdCue, MORE_MARK } from './scriptSmartText';
import { parseTitlePage, type TitleSheetFields } from './titlePage';
import { CHAR_PT, missingGlyphs, readWoff, writePdf, type PdfFont, type PdfImage, type PdfRun } from './pdfWriter';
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

// ---- with its storyboard ----
/** A frame set after its scene (reorg/scriptStoryboard.ts): its picture, and the line it was made from. */
export interface PdfFrame { jpeg: Uint8Array; pw: number; ph: number; line: string }
const ACROSS = 3, BETWEEN = 9, FRAME_W = (COLUMNS * CHAR_PT - (ACROSS - 1) * BETWEEN) / ACROSS;
const CAPTION = 9, CAPTION_LINE = 11, CAPTION_CH = Math.floor(FRAME_W / (CAPTION * 0.6)), CAPTION_MOST = 20;
/** Up to three frames side by side: one block the pages never split. `lines` is its height in the script's own lines. */
interface FrameRow { id: string; frames: { f: PdfFrame; caption: string[] }[]; h: number; lines: number }

// each scene's rows, by the element they stand after: the scene's last
function frameRows(sectionId: string, elements: ScriptEl[], frames: ReadonlyMap<string, PdfFrame[]> | undefined): Map<string, FrameRow[]> {
  const after = new Map<string, FrameRow[]>();
  if (!frames?.size) return after;
  let scene: string | null = null, last = '';
  const close = () => {
    const mine = scene === null ? undefined : frames.get(`${sectionId}/${scene}`);
    if (!mine?.length) return;
    const rows: FrameRow[] = [];
    for (let i = 0; i < mine.length; i += ACROSS) {
      const set = mine.slice(i, i + ACROSS).map((f) => {
        const all = f.line ? wrapToLines(f.line, CAPTION_CH).map(drawn) : [];
        return { f, caption: all.length > CAPTION_MOST ? [...all.slice(0, CAPTION_MOST - 1), `${all[CAPTION_MOST - 1]}…`] : all };
      });
      const h = Math.max(...set.map((s) => (FRAME_W * s.f.ph) / s.f.pw)), words = Math.max(...set.map((s) => s.caption.length));
      rows.push({ id: `frames:${scene}:${i}`, frames: set, h, lines: Math.ceil((h + 4 + words * CAPTION_LINE) / 12) });
    }
    after.set(last, rows);
  };
  for (const el of elements) { if (el.t === 'scene') { close(); scene = el.id; } last = el.id; }
  close();
  return after;
}

/** A sheet as it is laid: its lines, and the rows of frames with the line each row starts on. */
interface Sheet { lines: SheetLine[]; rows: { row: number; set: FrameRow }[] }

function laidSheets(elements: ScriptEl[], after: ReadonlyMap<string, FrameRow[]> = new Map()): Sheet[] {
  const byId = new Map(elements.map((e) => [e.id, e]));
  const rowOf = new Map([...after.values()].flat().map((r) => [r.id, r]));
  const block = (r: FrameRow): LedgerEntry => ({ id: r.id, t: 'general', lines: r.lines, spaceBefore: 1, mayBreak: false, speech: null, contdLines: 0, sentenceEnds: [] });
  const pages = paginate(lineLedger(elements).flatMap((e) => [e, ...(after.get(e.id) ?? []).map(block)]));
  if (!pages.length) return [{ lines: [], rows: [] }];
  return pages.map((page) => {
    const out: SheetLine[] = [], rows: Sheet['rows'] = [];
    let row = 0;
    for (const p of page.placed) {
      const set = rowOf.get(p.entry.id);
      if (set) { row += p.spaceBefore; rows.push({ row, set }); row += p.lines; continue; }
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
    return { lines: out, rows };
  });
}

/** One screenplay Part as its sheets, each a list of lines: what ScriptEditor draws, without the screen. An empty script is one blank sheet. */
export function scriptSheets(elements: ScriptEl[]): SheetLine[][] {
  return laidSheets(elements).map((s) => s.lines);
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
function numbered(title: SheetLine[], parts: { id: string; elements: ScriptEl[] }[], before: number, frames?: ReadonlyMap<string, PdfFrame[]>): Sheet[] {
  const body = parts.flatMap((p) => laidSheets(p.elements, frameRows(p.id, p.elements, frames))).map((sheet, i) => {
    if (before + i === 0) return sheet;
    const text = `${before + i + 1}.`;
    return { ...sheet, lines: [{ row: NUMBER_ROW, col: COLUMNS - text.length, text }, ...sheet.lines] };
  });
  return title.length ? [{ lines: title, rows: [] }, ...body] : body;
}

// 1.5in from the left, 12pt lines under a 1in top margin, the baseline 9pt down its line
const toRun = (l: SheetLine): PdfRun => ({ x: 108 + l.col * CHAR_PT, y: 792 - 72 - l.row * 12 - 9, text: l.text });
// a sheet as the file takes it: its words, then each frame with its line under it
function toPage(sheet: Sheet): { runs: PdfRun[]; images: PdfImage[] } {
  const runs = sheet.lines.map(toRun), images: PdfImage[] = [];
  for (const { row, set } of sheet.rows) {
    const top = 792 - 72 - row * 12;
    set.frames.forEach(({ f, caption }, i) => {
      const x = 108 + i * (FRAME_W + BETWEEN), h = (FRAME_W * f.ph) / f.pw;
      images.push({ x, y: top - h, w: FRAME_W, h, jpeg: f.jpeg, pw: f.pw, ph: f.ph });
      caption.forEach((text, j) => runs.push({ x, y: top - set.h - 4 - j * CAPTION_LINE - 7, text, size: CAPTION }));
    });
  }
  return { runs, images };
}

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
  | { filename: string; bytes: Uint8Array<ArrayBuffer>; titleUnread: boolean; pages: PdfRun[][]; images: PdfImage[][]; titled: boolean }
  | { missing: string[] };

/**
 * The PDF of this screenplay page ('page'), or of its Doc's screenplay Parts in the Parts' order ('script': each starts a new sheet, an empty
 * Part adds none, a prose Part is left out, and a Title Page Part leads). `frames`, by `${sectionId}/${sceneId}`: its storyboard, set after each scene. The caller flushes the open page's typing first.
 */
export async function scriptPdf(entryId: string, scope: 'page' | 'script', frames?: ReadonlyMap<string, PdfFrame[]>): Promise<ScriptPdf> {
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
  const sheets = numbered(title, parts.map((p) => ({ id: p.id, elements: scriptElements(p) })), scope === 'page' ? restOfScript(entryId).before : 0, frames);
  const loaded = await loadFonts();
  const laid = (sheets.length ? sheets : [{ lines: [], rows: [] }]).map(toPage);
  const missing = missingGlyphs(loaded, laid.flatMap((p) => p.runs.map((r) => r.text)));
  if (missing.length) return { missing };
  // the sheets as laid, for the Export window's preview (EXPORT, Dec 23): what the file holds, and nothing of it changes
  const pages = laid.map((p) => p.runs), images = laid.map((p) => p.images);
  return { filename: `${name}.pdf`, bytes: writePdf(pages, loaded, [], images), titleUnread, pages, images, titled: title.length > 0 };
}
