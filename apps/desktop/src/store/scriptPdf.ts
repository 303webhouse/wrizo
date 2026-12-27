// SCRIPT #16: THE SCREENPLAY'S PDF. Its pages are the screen's pages: the same lineLedger, paginate and wrapToLines the editor draws from
// (nothing here decides a break), laid on the same grid: 6 lines and 10 characters to the inch, 1.5in on the left, 1in elsewhere.
// With its storyboard (EXPORT, Dec 24), each scene's frames stand after it, three to a row, and the breaks move to make room for them.
// Reads the store and writes none of it.
import latinUrl from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff?url';
import latinExtUrl from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-normal.woff?url';
import italicUrl from '@fontsource/courier-prime/files/courier-prime-latin-400-italic.woff?url';
import italicExtUrl from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-italic.woff?url';
import { stripLine } from './markRuns';
import { listsForPlain } from './listFile';
import { stripCites } from './citeMarks';
import type { JournalEntry, ScriptEl, ScriptElType } from '../types';
import { lineLedger, wrapToLines, type LedgerEntry } from './scriptLedger';
import { paginate } from './scriptPaginate';
import { PAGE_LINES, WIDTH_CH, widthChFor, indentChFor, alignFor, upperFor, italicFor, headLinesFor, sceneHead, roman, scriptFormOf, type ScriptForm } from './scriptMetrics';
import { contdCue, MORE_MARK } from './scriptSmartText';
import { parseTitlePage, type TitleSheetFields } from './titlePage';
import { numberScenes, type SceneSides } from './sceneNumbers';
import { CHAR_PT, missingGlyphs, readWoff, writePdf, type PdfFont, type PdfImage, type PdfRule, type PdfRun } from './pdfWriter';
import { exportPageFiles, safeFilenameBase, dateStampFallback } from './pageExport';
import { compareSections } from './place';
import { actLedger, actLines, actSaid, hasScriptWords, restOfScript, runsOn, saysActs, scriptElements, scriptSections, toLast } from './scriptWhole';
import { getBinderPages, getJournalEntry, getProject, isAutoSet } from './persistence';
import { docCalled } from './docName';

/** One printed line. Row 0 is the first line under the top margin (the page number sits above it, at row -3); column 0 is the left margin. */
export interface SheetLine { row: number; col: number; text: string; /** a play's scene head: its number */ scene?: number; /** a play's direction */ italic?: boolean; /** a television act's head and foot */ underline?: boolean }

const COLUMNS = WIDTH_CH.action;                 // 60 characters: the text's whole measure
const NUMBER_ROW = -3;                           // 0.5in under the paper's top edge
// a scene's number (Fable, Dec 26) stands beside its heading's first line: at the left 0.7in in from the paper's edge, at the right just past the words' measure
const NUMBER_LEFT = -8, NUMBER_RIGHT = COLUMNS + 2;
type Numbering = { numbers: ReadonlyMap<string, string>; sides: SceneSides };
const TITLE_ROW = 18;                            // the title, about a third of the way down

// what the screen draws of a line, as one column per character: composed accents, invisible format marks dropped, any blank a plain space
const drawn = (line: string): string => line.normalize('NFC').replace(/\p{Cf}/gu, '').replace(/\s/g, ' ').replace(/ +$/, '');

// the wrapped lines of a text as type `t` draws them, from `row` down
function setLines(out: SheetLine[], lines: string[], t: ScriptElType, row: number, form?: ScriptForm): void {
  lines.forEach((raw, i) => {
    const text = drawn(upperFor(t, form) ? raw.toUpperCase() : raw);
    if (!text) return;
    const align = alignFor(t, form);
    const col = align === 'right' ? COLUMNS - text.length : align === 'center' ? Math.floor((COLUMNS - text.length) / 2) : indentChFor(t, form);
    out.push({ row: row + i, col, text, ...(italicFor(t, form) ? { italic: true } : {}) });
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

/** A sheet as it is laid: its lines, and the rows of frames with the line each row starts on. `at`: its place in the whole script, where only some of its sheets are laid. */
interface Sheet { lines: SheetLine[]; rows: { row: number; set: FrameRow }[]; at?: number }

/** A film's running script (store/scriptWhole.ts): its lines as the screen counts them, and, for one Section's file, which of them are hers. */
interface Run { ledger: LedgerEntry[]; mine?: ReadonlySet<string>; /** what an act's counted lines say */ said?: ReadonlyMap<string, string> }

/** The blank lines after her last words are the line she would write next, not the play: an act that ends on a blackout printed "SCENE 5" over nothing (NOMAD, Dec 26). A blank setting with a scene under it stays: "SCENE 2" alone is a scene. */
function toLastWords(elements: ScriptEl[]): ScriptEl[] { let n = elements.length; while (n > 0 && !elements[n - 1]!.text.trim()) n -= 1; return n === elements.length ? elements : elements.slice(0, n); }

function laidSheets(given: ScriptEl[], form?: ScriptForm, after: ReadonlyMap<string, FrameRow[]> = new Map(), numbering?: Numbering, running?: Run): Sheet[] {
  const elements = form ? toLastWords(given) : given;
  const byId = new Map(elements.map((e) => [e.id, e]));
  const sceneNo = new Map(elements.filter((e) => e.t === 'scene').map((e, i) => [e.id, i + 1]));
  const rowOf = new Map([...after.values()].flat().map((r) => [r.id, r]));
  const block = (r: FrameRow): LedgerEntry => ({ id: r.id, t: 'general', lines: r.lines, spaceBefore: 1, mayBreak: false, speech: null, contdLines: 0, sentenceEnds: [] });
  const pages = paginate((running?.ledger ?? lineLedger(elements, form)).flatMap((e) => [e, ...(after.get(e.id) ?? []).map(block)]));
  if (!pages.length) return [{ lines: [], rows: [] }];
  // one Section's file holds the sheets with a line of hers, and on them only hers, each line on its own row
  const mine = running?.mine;
  return pages.filter((page) => !mine || page.placed.some((p) => mine.has(p.entry.id))).map((page) => {
    const out: SheetLine[] = [], rows: Sheet['rows'] = [];
    let row = 0;
    for (const p of page.placed) {
      const set = rowOf.get(p.entry.id);
      if (set) { row += p.spaceBefore; rows.push({ row, set }); row += p.lines; continue; }
      const words = running?.said?.get(p.entry.id);
      if (words !== undefined) { row += p.spaceBefore; out.push({ row, col: Math.max(0, Math.floor((COLUMNS - words.length) / 2)), text: drawn(words), underline: true }); row += p.lines; continue; }
      const el = byId.get(p.entry.id);
      if (!el) continue;
      row += p.spaceBefore;
      if (mine && !mine.has(el.id)) { row += (p.contd ? p.entry.contdLines : 0) + headLinesFor(el.t, form) + p.lines + (p.more ? 1 : 0); continue; }
      if (p.contd) {
        const cue = p.entry.speech === null ? '' : byId.get(p.entry.speech)?.text ?? '';
        setLines(out, wrapToLines(contdCue(cue), widthChFor('character', form)), 'character', row, form);
        row += p.entry.contdLines;
      }
      // a play's "SCENE n" over her setting: the line the ledger counted with the head
      const head = headLinesFor(el.t, form);
      if (head) { const n = sceneNo.get(el.id) ?? 1; out.push({ row, col: 0, text: sceneHead(n), scene: n }); }
      const all = wrapToLines(el.text, widthChFor(el.t, form));
      setLines(out, p.continues || p.continuedFrom ? all.slice(p.lineOffset, p.lineOffset + p.lines) : all, el.t, row + head, form);
      const number = numbering?.numbers.get(el.id);
      if (numbering && number !== undefined && !p.continuedFrom) {
        out.push({ row: row + head, col: NUMBER_LEFT, text: number });
        if (numbering.sides === 'both') out.push({ row: row + head, col: NUMBER_RIGHT, text: number });
      }
      row += p.lines;
      if (p.more) { setLines(out, [MORE_MARK], 'character', row, form); row += 1; }
    }
    return { lines: out, rows, ...(mine ? { at: page.index } : {}) };
  });
}

/** One screenplay Part as its sheets, each a list of lines: what ScriptEditor draws, without the screen. An empty script is one blank sheet. */
export function scriptSheets(elements: ScriptEl[], form?: ScriptForm): SheetLine[][] {
  return laidSheets(elements, form).map((s) => s.lines);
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

/** A play's front matter: the prose Sections that stand before its first act (Characters, Setting), in order. The ones with words go into the whole play's PDF. */
export function playFront(projectId: string): JournalEntry[] {
  const all = getBinderPages(projectId).slice().sort(compareSections);
  const first = all.findIndex((e) => e.pageType === 'script');
  if (first < 0 || !all.some((e) => scriptFormOf(e) === 'stage')) return [];
  return all.slice(0, first).filter((e) => e.pageSettings?.template !== 'title');
}

// a front Section on its own sheets: its name centred, her lines under it as she wrote them
function frontSheets(name: string, text: string): SheetLine[][] {
  const lines = listsForPlain(text.replace(/\r\n?/g, '\n')).split('\n').map((l) => stripLine(stripCites(l).trimStart(), { lists: true }).trimEnd());
  while (lines.length && !lines[0]) lines.shift();
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  const sheets: SheetLine[][] = [[]];
  let row = 0;
  if (name) {
    const head = drawn(name.toUpperCase());
    sheets[0].push({ row, col: Math.max(0, Math.floor((COLUMNS - head.length) / 2)), text: head });
    row = 2;
  }
  for (const raw of lines.flatMap((l) => wrapToLines(l, COLUMNS))) {
    if (row >= PAGE_LINES) { sheets.push([]); row = 0; }
    const line = drawn(raw);
    if (line) sheets[sheets.length - 1].push({ row, col: 0, text: line });
    row += 1;
  }
  return sheets;
}

// the whole file's sheets: the title page and a play's front matter unnumbered, then the Parts' sheets, numbered as the screen numbers them: `before` counts the script's sheets ahead of the
// first of these, and page one alone prints no number
type Laid = { id: string; elements: ScriptEl[]; form?: ScriptForm; act: number; numbering?: Numbering; after?: Map<string, FrameRow[]>; running?: Run };
function numbered(title: SheetLine[], front: SheetLine[][], parts: Laid[], before: number, frames?: ReadonlyMap<string, PdfFrame[]>): Sheet[] {
  // a play's page reads act, scene, page (I-2-14), from its first; each act starts a new sheet, as each Section does
  const all = parts.flatMap((part) => {
    let scene = 1;
    return laidSheets(part.elements, part.form, part.after ?? frameRows(part.id, part.elements, frames), part.numbering, part.running).map((sheet) => {
      const heads = sheet.lines.filter((l) => l.scene !== undefined);
      const first = sheet.lines[0];
      // the scene the sheet opens in: frames at its top belong to the scene before the head under them
      const at = sheet.rows.length && (!first || sheet.rows[0].row <= first.row) ? scene : first?.scene ?? scene;
      scene = heads.length ? heads[heads.length - 1].scene! : scene;
      return { sheet, form: part.form, act: part.act, scene: at };
    });
  });
  const body = all.map(({ sheet, form, act, scene }, n): Sheet => {
    const i = sheet.at ?? n;
    if (!form && before + i === 0) return sheet;
    const text = form ? `${roman(act)}-${scene}-${before + i + 1}` : `${before + i + 1}.`;
    return { ...sheet, lines: [{ row: NUMBER_ROW, col: COLUMNS - text.length, text }, ...sheet.lines] };
  });
  return [...(title.length ? [title] : []), ...front].map((lines): Sheet => ({ lines, rows: [] })).concat(body);
}

// 1.5in from the left, 12pt lines under a 1in top margin, the baseline 9pt down its line. An italic line names the italic faces (two to a face, as the prose PDF's runs do)
const ITALIC = [4, 5] as const;
const toRun = (l: SheetLine): PdfRun => ({ x: 108 + l.col * CHAR_PT, y: 792 - 72 - l.row * 12 - 9, text: l.text, ...(l.italic ? { fonts: ITALIC } : {}) });
// a sheet as the file takes it: its words, then each frame with its line under it
function toPage(sheet: Sheet): { runs: PdfRun[]; images: PdfImage[]; rules: PdfRule[] } {
  const runs = sheet.lines.map(toRun), images: PdfImage[] = [];
  const rules = runs.flatMap((r, i): PdfRule[] => (sheet.lines[i]!.underline ? [{ x1: r.x, x2: r.x + r.text.length * CHAR_PT, y: r.y - 1.6 }] : []));
  for (const { row, set } of sheet.rows) {
    const top = 792 - 72 - row * 12;
    set.frames.forEach(({ f, caption }, i) => {
      const x = 108 + i * (FRAME_W + BETWEEN), h = (FRAME_W * f.ph) / f.pw;
      images.push({ x, y: top - h, w: FRAME_W, h, jpeg: f.jpeg, pw: f.pw, ph: f.ph });
      caption.forEach((text, j) => runs.push({ x, y: top - set.h - 4 - j * CAPTION_LINE - 7, text, size: CAPTION }));
    });
  }
  return { runs, images, rules };
}

const loaded = new Map<string, Promise<PdfFont>>();
function face(url: string): Promise<PdfFont> {
  let f = loaded.get(url);
  if (!f) {
    f = fetch(url).then(async (res) => { if (!res.ok) throw new Error(`font ${res.status}`); return readWoff(new Uint8Array(await res.arrayBuffer())); });
    loaded.set(url, f);
    f.catch(() => loaded.delete(url));
  }
  return f;
}
// a screenplay takes the two plain faces; a play adds the italic, at the places an italic run names (the bold places are never named, and an unused face is not written)
async function loadFonts(play: boolean): Promise<PdfFont[]> {
  const plain = await Promise.all([face(latinUrl), face(latinExtUrl)]);
  return play ? [...plain, ...plain, ...await Promise.all([face(italicUrl), face(italicExtUrl)])] : plain;
}

// A FILM'S SECTIONS AS ONE (Fable, Dec 27): laid together, with no new sheet at a Section. For one Section's file the others are laid too, so her sheets break and
// are numbered as they are on her Page, and only her lines are printed.
function asOne(going: Laid[], only: string | null, frames?: ReadonlyMap<string, PdfFrame[]>): Laid {
  const scenes = going[0];
  const sisters = only ? scriptSections(getJournalEntry(only)!.projectId!) : [];
  const list = only
    ? sisters.filter((p) => p.id === only || hasScriptWords(p)).map((p) => going.find((g) => g.id === p.id) ?? { id: p.id, elements: scriptElements(p), act: 1 } as Laid)
    : going;
  const cut = list.map((p, i) => ({ ...p, elements: i < list.length - 1 ? toLast(p.elements) : p.elements }));
  const numbers = cut.flatMap((p) => [...(p.numbering?.numbers ?? [])]);
  return {
    id: '', act: 1, elements: cut.flatMap((p) => p.elements),
    ...(scenes?.numbering ? { numbering: { numbers: new Map(numbers), sides: scenes.numbering.sides } } : {}),
    after: new Map(cut.flatMap((p) => (only && p.id !== only ? [] : [...frameRows(p.id, p.elements, frames)]))),
    running: { ledger: cut.flatMap((p) => lineLedger(p.elements)), ...(only ? { mine: new Set(cut.find((p) => p.id === only)?.elements.map((e) => e.id)) } : {}) },
  };
}

// a television act with its name at its head and END OF it at its foot (store/scriptWhole.ts), counted as the screen counts them
function withActs(part: Laid): Laid {
  const elements = toLast(part.elements), act = actLines(getJournalEntry(part.id)?.pageSettings?.name, elements);
  return act ? { ...part, elements, running: { ledger: actLedger(part.id, lineLedger(elements), act), said: actSaid(part.id, act) } } : part;
}

/** The file to save, or the characters that stop it (`missing`): one or the other. */
export type ScriptPdf =
  | { filename: string; bytes: Uint8Array<ArrayBuffer>; titleUnread: boolean; pages: PdfRun[][]; images: PdfImage[][]; rules: PdfRule[][]; titled: boolean; /** the sheets ahead of page one, each by its name (null: the Title Page) */ lead: (string | null)[] }
  | { missing: string[] };

/**
 * The PDF of this screenplay page ('page'), or of its Doc's screenplay Parts in the Parts' order ('script': each starts a new sheet, an empty
 * Part adds none, a prose Part is left out, and a Title Page Part leads). `frames`, by `${sectionId}/${sceneId}`: its storyboard, set after each scene. The caller flushes the open page's typing first.
 */
export async function scriptPdf(entryId: string, scope: 'page' | 'script', frames?: ReadonlyMap<string, PdfFrame[]>, sides?: SceneSides): Promise<ScriptPdf> {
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
    name = safeFilenameBase(docCalled(project), dateStampFallback());
  } else {
    name = exportPageFiles(entry).base;
  }
  const rest = scope === 'page' ? restOfScript(entryId) : null;
  const acts = scope === 'script' && project ? scriptSections(project.id).map((p) => p.id) : [];
  const front = scope === 'script' && project ? playFront(project.id).filter((e) => (e.text ?? '').trim())
    .flatMap((e) => frontSheets(e.pageSettings?.name?.trim() ?? '', e.text ?? '').map((lines) => ({ name: e.pageSettings?.name?.trim() ?? '', lines }))) : [];
  // her scene numbers, counted through the headings that go out (a stage play has its own)
  let scenes = 0;
  const going = parts.map((p) => {
    const base = { id: p.id, elements: scriptElements(p), form: scriptFormOf(p), act: rest ? rest.act : acts.indexOf(p.id) + 1 };
    if (!sides || base.form) return base;
    const n = numberScenes(base.elements, scenes);
    scenes = n.count;
    return { ...base, elements: n.elements, numbering: { numbers: n.numbers, sides } };
  });
  const film = project && !isAutoSet(project) && runsOn(scriptSections(project.id));
  const acted = !film && !!project && !isAutoSet(project) && saysActs(scriptSections(project.id));
  const sheets = numbered(title, front.map((f) => f.lines), film ? [asOne(going, scope === 'page' ? entryId : null, frames)] : acted ? going.map(withActs) : going, film ? 0 : rest?.before ?? 0, frames);
  const faces = await loadFonts(parts.some((x) => scriptFormOf(x) === 'stage'));
  const laid = (sheets.length ? sheets : [{ lines: [], rows: [] }]).map(toPage);
  const missing = missingGlyphs(faces, laid.flatMap((p) => p.runs.map((r) => r.text)));
  if (missing.length) return { missing };
  // the sheets as laid, for the Export window's preview (EXPORT, Dec 23): what the file holds, and nothing of it changes
  const pages = laid.map((p) => p.runs), images = laid.map((p) => p.images), rules = laid.map((p) => p.rules);
  return { filename: `${name}.pdf`, bytes: writePdf(pages, faces, rules, images), titleUnread, pages, images, rules, titled: title.length > 0, lead: [...(title.length ? [null] : []), ...front.map((f) => f.name)] };
}
