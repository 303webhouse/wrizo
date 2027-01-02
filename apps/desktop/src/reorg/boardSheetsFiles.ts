// HER STORYBOARD AS A FILE (EXPORT; Fable, next-wave-2-brief-dec24.md, section 2): her Sheets drawn in ink on white, whatever the theme, with what lies on them, and written as a PDF, a Word file or a web
// page. What goes out and where it stands on a page is store/boardSheets.ts; here the drawing and the three files. Loaded only when she opens the window.
import { drawFrame, loadPictures, printLooks, type Looks, type Pictures } from '../components/animatic/paint';
import { lyingOn } from '../store/animatic';
import { brushesFor, inkedAs, renderStroke, setLetterLook } from '../store/ink';
import { SHEET_PX } from '../store/inkSheet';
import { getJournalEntry } from '../store/persistence';
import { readScene, sceneOfCard } from '../store/sceneBoard';
import { scriptFormOf } from '../store/scriptMetrics';
import { sheetPages, sheetsOfBoard, SHEET_PAGE, SHEET_WORDS, type BoardSheet, type BoardSheets, type PerSheet, type Piece, type SheetPage } from '../store/boardSheets';
import { readLead } from '../store/markRuns';
import { inlineHtml } from './publishingHtml';
import { missingGlyphs, writePdf, type PdfImage, type PdfRule, type PdfRun } from '../store/pdfWriter';
import { prosePdfFonts } from '../store/prosePdfFonts';
import { zipStore } from '../store/zipStore';
import type { PdfPage } from '../store/prosePdf';
import type { Box, SheetShape } from '../types';

// the pen she draws with when she names no ink (styles/01-tokens.css --ink-stroke); a named ink keeps its own colour
const INK = '#1A1206';
const EDGE = '#777777';
// wide enough to print sharp at the size a page gives each shape
const PIXELS: Record<SheetShape, number> = { frame: 1200, page: 900, spread: 1200 };

export interface Drawn { jpeg: Uint8Array; pw: number; ph: number }
export type Drawings = ReadonlyMap<string, Drawn>;

/** The Cards whose words are her script's: a Board This Scene frame's heading, and a Card of its group that is still letter for letter a line of that scene. */
function scriptCards(boxes: Box[]): Set<string> {
  const out = new Set<string>();
  for (const head of boxes) {
    const at = head.kind === 'text' && head.sourceEntryId ? sceneOfCard(head, boxes) : null;
    const page = at ? getJournalEntry(at.sectionId) : undefined;
    const scene = at ? readScene(page?.script, at.sceneId, scriptFormOf(page)) : null;
    if (!scene) continue;
    if ((head.text ?? '').trim() === scene.heading) out.add(head.id);
    for (const c of boxes) if (c.kind === 'text' && !c.sourceEntryId && c.groupId && c.groupId === head.groupId && scene.lines.some((l) => l.text === (c.text ?? '').trim())) out.add(c.id);
  }
  return out;
}

/** This Board's Sheets as they go out, from its live Cards and Sheets: what lies on a Sheet is in its picture (as in a comic book file), and her script's words are known from her own. */
export function sheetsToPrint(live: Box[]): BoardSheets {
  const { over } = lyingOn(live, sheetsOfBoard(live).sheets.map((s) => s.box));
  const out = sheetsOfBoard(live, { inPicture: new Set([...over.values()].flat().map((b) => b.id)), script: scriptCards(live) });
  return { ...out, sheets: out.sheets.map((s) => (over.has(s.box.id) ? { ...s, over: over.get(s.box.id) } : s)) };
}

/** One Sheet: her lines in ink on a white ground (an erase takes her ink away, never the paper), what lies on it over them, a thin frame round it. */
export async function drawSheet(sheet: BoardSheet, lying?: { looks: Looks; pictures: Pictures }): Promise<Drawn> {
  const strokes = sheet.box.strokes ?? [];
  if (strokes.some((s) => s.letter) && document.fonts) await document.fonts.ready;   // her balloons wait for their face
  await brushesFor(strokes);   // and her brushes for the library
  const px = SHEET_PX[sheet.shape], k = PIXELS[sheet.shape] / px.w;
  const canvas = (): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = Math.round(px.w * k); c.height = Math.round(px.h * k); return c; };
  let paper: HTMLCanvasElement;
  if (lying && sheet.over?.length) paper = drawFrame({ shape: sheet.shape, sheet: sheet.box, over: sheet.over }, lying.looks, lying.pictures, Math.round(px.w * k));
  else {
    const ink = canvas(), pen = ink.getContext('2d')!;
    pen.scale(k, k);
    // her lettering in the face the Board shows it in, its balloons white (styles/14-ink-tab.css)
    setLetterLook(pen, { paper: '#ffffff', family: getComputedStyle(document.documentElement).getPropertyValue('--font-prose').trim() || 'serif' });
    for (const s of inkedAs(strokes)) renderStroke(pen, s, px.w, INK, undefined, null);   // (its inks as they are on white, whatever room she is in)
    paper = canvas();
    const ground = paper.getContext('2d')!;
    ground.fillStyle = '#ffffff';
    ground.fillRect(0, 0, paper.width, paper.height);
    ground.drawImage(ink, 0, 0);
  }
  const ctx = paper.getContext('2d')!;
  const line = Math.max(2, Math.round(1.5 * k));
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = line;
  ctx.strokeRect(line / 2, line / 2, paper.width - line, paper.height - line);
  const blob = await new Promise<Blob>((done, fail) => paper.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/jpeg', 0.9));
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), pw: paper.width, ph: paper.height };
}

export async function drawSheets(sheets: readonly BoardSheet[], wide?: number): Promise<Drawings> {
  const out = new Map<string, Drawn>();
  // what lies on them looks as it does in a comic book file: dark on white, each Card in its own face, her pictures had first
  const laid = sheets.flatMap((s) => (s.over?.length ? [{ shape: s.shape, sheet: s.box, over: s.over }] : []));
  const lying = laid.length ? { looks: printLooks(laid, wide), pictures: new Map() as Pictures } : undefined;
  if (lying) await Promise.all([loadPictures(laid, lying.pictures, () => undefined), document.fonts?.ready]);
  for (const s of sheets) out.set(s.box.id, await drawSheet(s, lying));
  return out;
}

// ---- the PDF: the manuscript face, the same her Pages print in ----
const PLAIN = [0, 1], BOLD = [2, 3];
// the four styles the face comes in, in the order store/prosePdfFonts.ts loads them
const faceOf = (p: Piece): number[] => (p.b && p.i ? [6, 7] : p.i ? [4, 5] : p.b ? BOLD : PLAIN);
const CHAR = 0.6;   // every letter of the face is this much of its size wide
const numberOf = (n: number, on?: true): string => (on ? `${n} …` : String(n));

/** The pages as the window shows them and the file holds them: runs of words and pictures, in points, from the page's foot. */
export function pdfPagesOf(pages: readonly SheetPage[], drawn: Drawings): PdfPage[] {
  return pages.map((page, p) => {
    const runs: PdfRun[] = [], images: PdfImage[] = [], rules: PdfRule[] = [];
    const at = (top: number, size: number): number => SHEET_PAGE.h - top - size * 0.8;
    if (page.head) runs.push({ x: SHEET_PAGE.margin, y: at(SHEET_PAGE.margin, SHEET_WORDS.head), text: page.head, size: SHEET_WORDS.head, fonts: BOLD });
    for (const c of page.cells) {
      runs.push({ x: c.x, y: at(c.y, SHEET_WORDS.size), text: numberOf(c.sheet.n, c.on), size: SHEET_WORDS.size, fonts: BOLD });
      const pic = drawn.get(c.sheet.box.id), top = c.y + SHEET_WORDS.number;
      if (pic && c.pic.h) images.push({ x: c.x, y: SHEET_PAGE.h - top - c.pic.h, w: c.pic.w, h: c.pic.h, ...pic });
      const words = top + c.pic.h + (c.pic.h ? 6 : 0);
      // her words, each stretch in its own style; an underline and a strike are lines under and through it
      const write = (lines: readonly Piece[][], left: number, from: number, apart?: number): void => lines.forEach((line, k) => {
        const base = at(from + k * SHEET_WORDS.line + (apart !== undefined && k >= apart ? 6 : 0), SHEET_WORDS.size);
        let x = left;
        for (const piece of line) {
          const size = piece.v ? SHEET_WORDS.size * 0.7 : SHEET_WORDS.size;
          const y = base + (piece.v === 'sup' ? SHEET_WORDS.size * 0.35 : piece.v === 'sub' ? -SHEET_WORDS.size * 0.15 : 0);
          const wide = [...piece.t].length * CHAR * size;
          runs.push({ x, y, text: piece.t, size, fonts: faceOf(piece) });
          if (piece.u) rules.push({ x1: x, x2: x + wide, y: y - 1.5 });
          if (piece.s) rules.push({ x1: x, x2: x + wide, y: y + size * 0.3 });
          x += wide;
        }
      });
      write(c.looks, c.x, words, c.rule);
      // the rule between her script's words and her own
      if (c.rule !== undefined) rules.push({ x1: c.x, x2: c.x + Math.max(c.pic.w, 120), y: SHEET_PAGE.h - (words + c.rule * SHEET_WORDS.line + 3) });
      if (c.side) write(c.side.looks, c.side.x, top);
    }
    const foot = String(p + 1);
    runs.push({ x: (SHEET_PAGE.w - foot.length * CHAR * SHEET_WORDS.size) / 2, y: SHEET_PAGE.margin - 18, text: foot, size: SHEET_WORDS.size, fonts: PLAIN });
    return { runs, rules, images };
  });
}

export async function sheetsPdf(title: string, sheets: readonly BoardSheet[], drawn: Drawings, per: PerSheet = 6): Promise<Uint8Array<ArrayBuffer> | { missing: string[] }> {
  const out = await sheetsPrint(title, sheets, drawn, per);
  if ('missing' in out) return out;
  return writePdf(out.pages.map((p) => p.runs), await prosePdfFonts(), out.pages.map((p) => p.rules), out.pages.map((p) => p.images ?? []));
}
/** The pages of that PDF, for Print, or the letters the face lacks. */
export async function sheetsPrint(title: string, sheets: readonly BoardSheet[], drawn: Drawings, per: PerSheet = 6): Promise<{ pages: PdfPage[] } | { missing: string[] }> {
  const pages = pdfPagesOf(sheetPages(title, sheets, per), drawn);
  const missing = missingGlyphs(await prosePdfFonts(), pages.flatMap((p) => p.runs.map((r) => r.text)));
  return missing.length ? { missing } : { pages };
}

// ---- Word: each page a table of its own, the number, the picture and her words in each cell ----
const clean = (s: string): string => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '\uFFFD');
const xml = (s: string): string => clean(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
export const SHEETS_DOCX_MIME = `${WORD}.document`;
const twips = (pt: number): number => Math.round(pt * 20), emu = (pt: number): number => Math.round(pt * 12700);
const text = (s: string, bold = false): string => `<w:r>${bold ? '<w:rPr><w:b/><w:bCs/></w:rPr>' : ''}<w:t xml:space="preserve">${xml(s)}</w:t></w:r>`;
// a stretch of her words in its look, the properties in Word's own order
const piece = (p: Piece): string => {
  const look = `${p.b ? '<w:b/><w:bCs/>' : ''}${p.i ? '<w:i/><w:iCs/>' : ''}${p.s ? '<w:strike/>' : ''}${p.u ? '<w:u w:val="single"/>' : ''}${p.v ? `<w:vertAlign w:val="${p.v === 'sup' ? 'superscript' : 'subscript'}"/>` : ''}`;
  return `<w:r>${look ? `<w:rPr>${look}</w:rPr>` : ''}<w:t xml:space="preserve">${xml(p.t)}</w:t></w:r>`;
};
const drawing = (k: number, w: number, h: number, alt: string): string => `<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${emu(w)}" cy="${emu(h)}"/><wp:docPr id="${k}" name="Sheet ${k}" descr="${xml(alt)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${k}" name="image${k}.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdImg${k}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emu(w)}" cy="${emu(h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;

export function sheetsDocx(title: string, sheets: readonly BoardSheet[], drawn: Drawings): Uint8Array {
  const images: Uint8Array[] = [];
  const body: string[] = [`<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr>${text(title)}</w:p>`];
  const textW = SHEET_PAGE.w - 2 * SHEET_PAGE.margin;
  sheetPages(title, sheets).forEach((page, p) => {
    if (p) body.push('<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>');
    if (!page.cells.length) return;
    // the page's rows: cells that start at one height; every page holds one shape, so one count of columns
    const rows = [...new Set(page.cells.map((c) => c.y))].map((y) => page.cells.filter((c) => c.y === y));
    const shape = page.cells[0]!.sheet.shape, across = shape === 'frame' ? 2 : shape === 'page' ? 3 : 1;
    const column = (textW + SHEET_PAGE.gap) / across;   // the gap is each cell's margins, half a side
    const cell = (c: SheetPage['cells'][number] | undefined): string => {
      const ps: string[] = [];
      // a cell of one column stands as wide as its picture, in the middle (indented paragraphs hold in every Word mode)
      const inset = across === 1 && c ? Math.max(0, (column - SHEET_PAGE.gap - c.pic.w) / 2) : 0;
      const ind = inset ? `<w:ind w:left="${twips(inset)}" w:right="${twips(inset)}"/>` : '';
      if (c) {
        ps.push(`<w:p><w:pPr><w:keepNext/>${ind}</w:pPr>${text(numberOf(c.sheet.n, c.on), true)}</w:p>`);
        const pic = drawn.get(c.sheet.box.id);
        if (pic && c.pic.h) {
          images.push(pic.jpeg);
          // a picture's own line is as tall as the picture, not the words' line; a point narrower than its cell, or LibreOffice draws no right edge on it (Fable, Dec 24)
          const wide = c.pic.w - 1;
          ps.push(`<w:p><w:pPr><w:keepNext/><w:spacing w:after="${twips(6)}" w:line="240" w:lineRule="auto"/>${ind}</w:pPr>${drawing(images.length, wide, (c.pic.h * wide) / c.pic.w, `Sheet ${c.sheet.n}`)}</w:p>`);
        }
        for (const l of c.looks) ps.push(`<w:p>${ind ? `<w:pPr>${ind}</w:pPr>` : ''}${l.map(piece).join('')}</w:p>`);
      }
      return `<w:tc><w:tcPr><w:tcW w:w="${twips(column)}" w:type="dxa"/></w:tcPr>${ps.join('') || '<w:p/>'}</w:tc>`;
    };
    const grid = Array.from({ length: across }, () => `<w:gridCol w:w="${twips(column)}"/>`).join('');
    const mar = `<w:tblCellMar><w:left w:w="${twips(SHEET_PAGE.gap / 2)}" w:type="dxa"/><w:right w:w="${twips(SHEET_PAGE.gap / 2)}" w:type="dxa"/></w:tblCellMar>`;
    const spacer = `<w:tr><w:trPr><w:trHeight w:val="${twips(SHEET_PAGE.gap)}" w:hRule="exact"/></w:trPr>${Array.from({ length: across }, () => cell(undefined)).join('')}</w:tr>`;
    const trs = rows.map((row) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${Array.from({ length: across }, (_, i) => cell(row[i])).join('')}</w:tr>`);
    body.push(`<w:tbl><w:tblPr><w:tblW w:w="${twips(column * across)}" w:type="dxa"/><w:tblInd w:w="${-twips(SHEET_PAGE.gap / 2)}" w:type="dxa"/><w:tblLayout w:type="fixed"/>${mar}</w:tblPr><w:tblGrid>${grid}</w:tblGrid>${trs.join(spacer)}</w:tbl>`);
  });
  const margin = twips(SHEET_PAGE.margin);
  const sect = `<w:sectPr><w:footerReference w:type="default" r:id="rIdFoot"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${margin}" w:right="${margin}" w:bottom="${margin}" w:left="${margin}" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr>`;
  const styles = `${HEAD}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Courier Prime" w:hAnsi="Courier Prime" w:cs="Courier New"/><w:sz w:val="${SHEET_WORDS.size * 2}"/><w:szCs w:val="${SHEET_WORDS.size * 2}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="${SHEET_WORDS.line * 20}" w:lineRule="exact"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:after="${twips(SHEET_WORDS.headRoom - 18)}" w:line="${twips(18)}" w:lineRule="exact"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="${SHEET_WORDS.head * 2}"/><w:szCs w:val="${SHEET_WORDS.head * 2}"/></w:rPr></w:style></w:styles>`;
  const document = `${HEAD}<w:document ${NS}><w:body>${body.join('')}<w:p/>${sect}</w:body></w:document>`;
  // Word's own page rules (without them it opens the file in Compatibility Mode, and a table stands where Word 2010 put it)
  const settings = `${HEAD}<w:settings ${NS}><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`;
  const footer = `${HEAD}<w:ftr ${NS}><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;
  const types = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="${WORD}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${WORD}.styles+xml"/><Override PartName="/word/settings.xml" ContentType="${WORD}.settings+xml"/><Override PartName="/word/footer1.xml" ContentType="${WORD}.footer+xml"/></Types>`;
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const rel = (id: string, type: string, target: string): string => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`;
  const rels = (list: string): string => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list}</Relationships>`;
  const enc = (s: string): Uint8Array => new TextEncoder().encode(s);
  return zipStore([
    { name: '[Content_Types].xml', data: enc(types) },
    { name: '_rels/.rels', data: enc(rels(rel('rId1', 'officeDocument', 'word/document.xml'))) },
    { name: 'word/_rels/document.xml.rels', data: enc(rels(rel('rIdStyles', 'styles', 'styles.xml') + rel('rIdSettings', 'settings', 'settings.xml') + rel('rIdFoot', 'footer', 'footer1.xml') + images.map((_, i) => rel(`rIdImg${i + 1}`, 'image', `media/image${i + 1}.jpeg`)).join(''))) },
    { name: 'word/document.xml', data: enc(document) },
    { name: 'word/styles.xml', data: enc(styles) },
    { name: 'word/settings.xml', data: enc(settings) },
    { name: 'word/footer1.xml', data: enc(footer) },
    ...images.map((data, i) => ({ name: `word/media/image${i + 1}.jpeg`, data })),
  ]);
}

// ---- the web page: one file, her pictures inside it ----
const base64 = (b: Uint8Array): string => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };

export function sheetsHtml(title: string, sheets: readonly BoardSheet[], drawn: Drawings): string {
  // runs of one shape, each a grid of its own, as the pages hold them
  const runs: BoardSheet[][] = [];
  for (const s of sheets) { const last = runs[runs.length - 1]; if (last && last[0]!.shape === s.shape) last.push(s); else runs.push([s]); }
  // her words as web markup: the runs as tags, a heading's line bold, every mark gone
  const marked = (words: string): string => words.split(/\r?\n/).map((line) => {
    const lead = readLead(line, { lists: true }), inner = inlineHtml(clean(line.slice(lead.length)));
    return lead.tokens.some((t) => t.kind === 'heading') ? `<strong>${inner}</strong>` : inner;
  }).join('\n');
  const figure = (s: BoardSheet): string => {
    const pic = drawn.get(s.box.id);
    const words = s.words.map((w) => `<p>${marked(w)}</p>`).join('');
    return `<figure><b>${s.n}</b>${pic ? `<img src="data:image/jpeg;base64,${base64(pic.jpeg)}" alt="Sheet ${s.n}" width="${pic.pw}" height="${pic.ph}">` : ''}${words}</figure>`;
  };
  const css = `body{margin:0;background:#fff;color:#111;font:14px/1.45 'Courier Prime','Courier New',monospace}main{max-width:760px;margin:0 auto;padding:40px 24px}h1{font-size:20px;margin:0 0 24px}`
    + `.wz-sheets{display:grid;gap:28px 24px;margin:0 0 28px;align-items:start}.wz-sheets-frame{grid-template-columns:repeat(2,1fr)}.wz-sheets-page{grid-template-columns:repeat(3,1fr)}.wz-sheets-spread{grid-template-columns:1fr}`
    + `figure{margin:0;break-inside:avoid;min-width:0}b{display:block;margin:0 0 4px}img{display:block;width:100%;height:auto}p{margin:6px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}`
    + `@media (max-width:520px){.wz-sheets-frame,.wz-sheets-page{grid-template-columns:1fr}}@media print{@page{size:letter;margin:.75in}main{max-width:none;padding:0}.wz-sheets-spread figure{width:55%;margin:0 auto}}`;
  return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${xml(title)}</title><style>${css}</style></head><body><main><h1>${xml(title)}</h1>`
    + runs.map((r) => `<div class="wz-sheets wz-sheets-${r[0]!.shape}">${r.map(figure).join('')}</div>`).join('')
    + `</main></body></html>\n`;
}
