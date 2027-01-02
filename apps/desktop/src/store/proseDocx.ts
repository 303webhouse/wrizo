import { zipStore } from './zipStore';
import { WORD_CAP, WORD_EDGE_TWIPS, WORD_FACE, WORD_MARGIN_TWIPS, WORD_POINTS, letterRoom, marginsOf, paperTwips, wordSingle, wordsTwips } from './pageGeometry';   // the page's rule: the screen's count reads the same numbers
import type { PubAttach, PubPlan, PaperGuide } from '../reorg/publishingText';
import { KIND_LEVELS, type NumberKind } from './markRuns';
import { placeInk } from './inkMarks';
import { HEADING_POINTS, bookMargins, hersOf, isBook, notesAt, shortForCap, smallFirst, splitCap, XE_CHARS, XE_SPLIT, xeNumber, proseDocWithNotes, type Block, type DocWithNotes, type DocxPart, type PageSetup, type Seg, type WordIndexPlan, type XeMark } from './proseDoc';

// WORD (.docx) FOR PROSE (D7; Fable accepted the plan Dec 2, 3:00 am: no package - a .docx is a zip of a few XML files, written here by hand and escaped, zipped by store/zipStore.ts; US Letter, her margins, line spacing, page numbers, header and foot
// as her Page Setup says (Nick, Dec 19: the export honours them; a Section that differs from the one before starts a new page with its own), and nothing she did not write: no author, no comments unless she ticked hers (store/commentAnchors.ts), no tracked changes unless she asked to show hers (store/trackedDoc.ts), no date). Her footnotes and endnotes are Word's own notes (Fable, Dec 3, 3:18 am). Pure: no store, no React. What goes in the file, and in what order, is
// store/proseDoc.ts (the PDF reads the same); this file only writes it as Word's XML.

export type { DocxPart, DocxAsset } from './proseDoc';

// ---- XML
// what XML forbids is dropped; half a surrogate pair (a broken paste) becomes the replacement character, so the file stays readable
const clean = (s: string): string => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '�');
export const esc = (s: string): string => clean(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
export const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

// ---- her Index as Word's own (store/wordIndex.ts): an XE mark after each mention, and the INDEX field Word numbers as it lays its pages (two columns, a letter over each run)
let index: WordIndexPlan | null = null;   // set for the one file being written, and only then
const fieldChar = (type: 'begin' | 'separate' | 'end'): string => `<w:r><w:fldChar w:fldCharType="${type}"/></w:r>`;
const instr = (text: string, italic = false): string => `<w:r>${italic ? '<w:rPr><w:i/></w:rPr>' : ''}<w:instrText xml:space="preserve">${esc(text)}</w:instrText></w:r>`;
function xe(m: XeMark): string {
  const name = m.sub ? `${m.main}:${m.sub}` : m.main;
  const said = m.see ? instr(` XE "${name}" \\t "`) + instr(m.see.lead, true) + instr(` ${m.see.to}" `) : instr(m.none ? ` XE "${name}" \\t "" ` : ` XE "${name}" `);
  return fieldChar('begin') + said + fieldChar('end');
}
const indexLoose = (): string => (index ? index.loose.map(xe).join('') : '');
const indexOpen = (): string => fieldChar('begin') + instr(' INDEX \\h "A" \\c "2" ') + fieldChar('separate');

// ---- her changes (store/trackedDoc.ts): Word's own `ins` and `del`, with no author's name and no date, numbered apart from her Comments
let revision = 0;
const revised = (): string => `w:id="${10000 + revision++}" w:author=""`;
const tracked = (kind: 'ins' | 'del', xml: string): string => `<w:${kind} ${revised()}>${kind === 'del' ? xml.replace(/<w:t(?=[ >])/g, '<w:delText').replace(/<\/w:t>/g, '</w:delText>') : xml}</w:${kind}>`;
const markOf = (kind: 'ins' | 'del'): string => `<w:${kind} ${revised()}/>`;   // the mark on a paragraph's end or a table's row

// ---- runs and paragraphs
export function run(s: Seg): string {
  const xml = plainRun(s);
  return s.change && xml ? tracked(s.change, xml) : xml;
}
function plainRun(s: Seg): string {
  if (s.cm) return s.cm.end ? `<w:commentRangeEnd w:id="${s.cm.k}"/><w:r><w:rPr><w:rStyle w:val="CommentReference"/></w:rPr><w:commentReference w:id="${s.cm.k}"/></w:r>` : `<w:commentRangeStart w:id="${s.cm.k}"/>`;
  if (s.note) { const kind = s.note.kind === 'endnote' ? 'endnote' : 'footnote'; return `<w:r><w:rPr><w:rStyle w:val="${kind === 'endnote' ? 'EndnoteReference' : 'FootnoteReference'}"/></w:rPr><w:${kind}Reference w:id="${s.note.id}"/></w:r>`; }
  if (!s.text) return '';
  if (!index || !XE_SPLIT.test(s.text)) return textRun(s, s.text);
  // a mention's place in her words becomes its XE mark, between the two halves of the stretch (split on one group: the odd pieces are the places)
  return s.text.split(XE_SPLIT).map((bit, k) => { const m = k % 2 ? index!.xes[xeNumber(bit)] : undefined; return m ? xe(m) : bit ? textRun(s, bit) : ''; }).join('');
}
function textRun(s: Seg, text: string): string {
  const p: string[] = [];
  if (s.font) p.push(`<w:rFonts w:ascii="${esc(s.font)}" w:hAnsi="${esc(s.font)}" w:cs="${esc(s.font)}"/>`);
  if (s.bold) p.push('<w:b/>');
  else if (s.light) p.push('<w:b w:val="0"/>');
  if (s.italic) p.push('<w:i/>');
  if (s.caps) p.push('<w:caps/>');
  if (s.smallCaps) p.push('<w:smallCaps/>');
  if (s.strike) p.push('<w:strike/>');
  if (s.points != null) p.push(`<w:sz w:val="${Math.round(s.points * 2)}"/><w:szCs w:val="${Math.round(s.points * 2)}"/>`);
  if (s.underline) p.push('<w:u w:val="single"/>');
  if (s.sup) p.push('<w:vertAlign w:val="superscript"/>');
  else if (s.sub) p.push('<w:vertAlign w:val="subscript"/>');
  const body = text.split(/(\t|\n)/).map((x) => (x === '\t' ? '<w:tab/>' : x === '\n' ? '<w:br/>' : x ? `<w:t xml:space="preserve">${esc(x)}</w:t>` : '')).join('');
  return `<w:r>${p.length ? `<w:rPr>${p.join('')}</w:rPr>` : ''}${body}</w:r>`;
}

// HER CHAPTER OPENING (store/proseDoc.ts): her first words in small capitals, as Word draws its own; or Word's own drop cap, a framed paragraph of her letter before her paragraph. The frame is three of her lines, or two
// for a paragraph that fills only two; the letter's capitals stand from the first line's to the last one's foot. Word has no lines to count here, so it is reckoned by her letters; a single line is left as it is
function openedIn(b: Block, line: number, room: number, face = WORD_FACE, points = WORD_POINTS): { cap: string; rest: Block } {
  const { opening, ...plain } = b;
  if (opening === 'small') return { cap: '', rest: { ...plain, lines: [smallFirst(b.lines[0]!), ...b.lines.slice(1)] } };
  const split = splitCap(b.lines[0]!);
  const size = split?.like.points ?? points, name = split?.like.font ?? face;
  const about = room / 20 / (size * (name === 'Courier Prime' ? 0.6 : 0.46));   // her letters to a line, about
  const said = b.lines.map((l) => l.map((x) => x.text).join('')).join(' ');
  const deep = !split ? 0 : b.lines.length >= 3 || !shortForCap(said, about) ? 3 : b.lines.length === 2 || said.length > about ? 2 : 0;
  if (!split || !deep) return { cap: '', rest: plain };
  const pitch = (wordSingle(name) * size * line) / 240, tall = WORD_CAP[name] ?? WORD_CAP[WORD_FACE]!;
  // (the frame's one exact line sets its letter on a baseline four fifths down it: from there it is lowered, or raised, to her last line's beside it)
  const low = Math.round(((deep === 3 ? 0.4 : 0.6) * pitch - tall.ascent * size) * 2);
  const cap = textRun({ ...split.like, points: ((deep - 1) * pitch) / tall.cap + size, sup: undefined, sub: undefined }, split.cap).replace('<w:sz ', `<w:position w:val="${low}"/><w:sz `);
  return {
    cap: `<w:p><w:pPr><w:keepNext/><w:framePr w:dropCap="drop" w:hSpace="${Math.round(size * 5)}" w:lines="${deep}" w:wrap="around" w:vAnchor="text" w:hAnchor="text"/><w:spacing w:before="0" w:after="0" w:line="${Math.round(20 * deep * pitch)}" w:lineRule="exact"/><w:textAlignment w:val="baseline"/><w:rPr>${cap.match(/<w:rPr>(.*?)<\/w:rPr>/)![1]}</w:rPr></w:pPr>${cap}</w:p>`,
    rest: { ...plain, indent: undefined, tabs: undefined, lines: [split.rest, ...b.lines.slice(1)] },
  };
}

export function para(b: Block, line: number, sect = '', real: number | null = null, room = 9360, quiet = false, /** a head's room over and under it, in twips (`written` below) */ head?: [number, number]): string {
  const style = b.heading ? `Heading${b.heading}` : b.quote ? 'Quote' : b.bullet || b.list || b.num ? 'ListParagraph' : '';
  // N-2: a numbered line is its counted label, a tab, then the words, hung at its level (a literal label, not Word's own count: Start At, Carry On and the outline's 1.2.3. are the page's count and Word would count them its own way)
  const left = b.num ? (b.num.level + 1) * 720 + (b.block ? b.block * 720 : 0) : b.block ? b.block * 720 : b.depth ? b.depth * 360 : 0;
  const first = b.tabs && !b.num && !b.bullet ? b.tabs * 720 : 0;   // a bullet's tabs are its level (below), not a first line's push
  const p: string[] = [];
  if (style) p.push(`<w:pStyle w:val="${style}"/>`);
  if (b.lead === 'next' || b.keepNext) p.push('<w:keepNext/>');
  if (b.lead || b.whole) p.push('<w:keepLines/>');
  if (b.bullet) p.push(`<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${b.bullet}"/></w:numPr>`);
  if (b.num && real !== null) p.push(`<w:numPr><w:ilvl w:val="${b.num.level}"/><w:numId w:val="${real}"/></w:numPr>`);   // Word's own list: Word writes the number, at the level, in the face of the paragraph's mark
  if (quiet) p.push('<w:suppressLineNumbers/>');   // a heading, or a paragraph that is no line of a poem, takes no line number (store/verse.ts)
  if (b.rule) p.push(`<w:pBdr><w:bottom w:val="${b.rule}" w:sz="${b.rule === 'double' ? 12 : 6}" w:space="4" w:color="auto"/></w:pBdr>`);   // a Newspaper's rules
  // a row of her Contents, as a book sets it: the name, a line of dots, its page at the right edge; the rows stand close and the last keeps the paragraph's gap
  if (b.toc) p.push(`<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${room}"/></w:tabs>`);
  if (b.tabStop) p.push(`<w:tabs><w:tab w:val="right" w:pos="${b.tabStop}"/></w:tabs>`);
  // a manuscript's block brings Word's own spacing element (store/submissionFiles.ts)
  if (b.spacing) p.push(b.spacing);
  // A HEAD (Fable, Dec 27): its own room over and under, single, so her line spacing is never multiplied into the room under a name
  else if (head) p.push(`<w:spacing w:before="${head[0]}" w:after="${head[1]}" w:line="240" w:lineRule="auto"/>`);
  else if (b.more) p.push(`<w:spacing w:after="${b.more}"${line !== 240 ? ` w:line="${line}" w:lineRule="auto"` : ''}/>`);   // (a poem's white space, in twips by now: `written` below)
  else if (b.single) p.push(`<w:spacing${b.blank ? ' w:before="276"' : ''} w:after="0" w:line="240" w:lineRule="auto"/>`);
  else if (b.toc && !b.toc.last) p.push(`<w:spacing w:after="0"${line !== 240 ? ` w:line="${line}" w:lineRule="auto"` : ''}/>`);
  else if (b.before) p.push(`<w:spacing w:before="${b.before}"${b.close && !b.ends ? ' w:after="0"' : ''}${line !== 240 ? ` w:line="${line}" w:lineRule="auto"` : ''}/>`);
  else if ((b.close && !b.ends) || line !== 240) p.push(`<w:spacing${b.close && !b.ends ? ' w:after="0"' : ''}${line !== 240 ? ` w:line="${line}" w:lineRule="auto"` : ''}/>`);
  if (b.toc?.level) p.push(`<w:ind w:left="${b.toc.level * 360}"/>`);
  if (b.turn !== undefined) p.push(`<w:ind w:left="${(b.turn + 1) * 720}" w:hanging="720"/>`);
  if (b.num) p.push(`<w:ind w:left="${left}" w:hanging="540"/>`);
  else if (b.bullet && (b.tabs || b.block)) p.push(`<w:ind w:left="${(b.tabs ?? 0) * 720 + (b.block ?? 0) * 720 + 720}" w:hanging="360"/>`);   // a bullet half an inch (720) in for each level, its mark hung with it
  else if (b.hang && !left && !first) p.push('<w:ind w:left="720" w:hanging="720"/>');
  else if (left || first) p.push(`<w:ind${left ? ` w:left="${left}"` : ''}${first ? ` w:firstLine="${first}"` : ''}/>`);
  else if (b.indent) p.push('<w:ind w:firstLine="720"/>');
  if (b.align) p.push(`<w:jc w:val="${b.align}"/>`);
  else if (b.cols || b.justify) p.push('<w:jc w:val="both"/>');
  const face = b.lines[0]?.[0];
  // a real list's number is written by Word in the paragraph mark's face: her font and size go there (the mark's properties come after the justification and before a section's break, as the schema says)
  const numbered = b.num && real !== null && (face?.font || face?.points != null) ? plainRun({ text: 'x', ...(face?.font ? { font: face.font } : {}), ...(face?.points != null ? { points: face.points } : {}) }).match(/<w:rPr>(.*?)<\/w:rPr>/)?.[1] ?? '' : '';
  // her break as room alone: an empty paragraph, its one line as tall as her words there
  const room_ = b.scene === 'space' && (face?.font || face?.points != null) ? plainRun({ text: 'x', ...(face?.font ? { font: face.font } : {}), ...(face?.points != null ? { points: face.points } : {}) }).match(/<w:rPr>(.*?)<\/w:rPr>/)?.[1] ?? '' : '';
  const own = (b.change ? markOf(b.change) : '') + numbered + room_;
  if (own) p.push(`<w:rPr>${own}</w:rPr>`);
  if (sect) p.push(sect);
  const label = b.num && real === null ? run({ text: `${b.num.label}\t`, ...(face?.font ? { font: face.font } : {}), ...(face?.points != null ? { points: face.points } : {}), ...(b.change ? { change: b.change } : {}) }) : '';
  const page = b.toc?.page !== undefined ? `<w:r><w:tab/></w:r>${run({ ...(b.lines[0]?.[0] ?? {}), text: String(b.toc.page) })}` : '';
  const runs = b.scene === 'space' ? '' : label + b.lines.map((line, i) => (i ? run({ text: '\n' }) : '') + line.map(run).join('')).join('') + page;
  return `<w:p>${p.length ? `<w:pPr>${p.join('')}</w:pPr>` : ''}${b.loose === 'before' ? indexLoose() : ''}${index && b.fieldStart ? indexOpen() : ''}${runs}${index && b.fieldEnd ? fieldChar('end') : ''}${b.loose === 'after' ? indexLoose() : ''}</w:p>`;
}

/** One image in its own run: `k` its number among the file's images, its size in EMU, and the words a screen reader is told. */
const drawingOf = (k: number, cx: number, cy: number, alt: string): string => `<w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${k}" name="Picture ${k}" descr="${esc(alt)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${k}" name="image${k}.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdImg${k}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`;

// ---- HER DRAWING WHERE IT STANDS (store/inkMarks.ts): a mark by a paragraph is a picture behind the words, tied to that paragraph; one with no paragraph follows them in a paragraph of its own
const EMU = 12700;   // to a point
/** Word does not say how tall a paragraph will stand, so it is reckoned: a letter about 0.45 of its size wide, a line about 1.15 of its size. A mark by a paragraph needs no more. */
const DRAWING = 'Her drawing';
const tallOf = (b: Block, line: number, roomPt: number): number => {
  const size = b.lines[0]?.[0]?.points ?? 12, pitch = size * 1.15 * (line / 240);
  return b.lines.reduce((n, l) => n + Math.max(1, Math.ceil((l.reduce((k, s) => k + s.text.length, 0) * 0.45 * size) / roomPt)), 0) * pitch;
};
function inked(xml: string, b: Block, line: number, room: number, images: Uint8Array[]): string {
  const roomPt = room / 20, tall = tallOf(b, line, roomPt);
  let behind = '', after = '';
  for (const m of b.ink ?? []) {
    images.push(m.jpeg);
    const k = images.length;
    if (m.by && !m.room) {
      const p = placeInk(m, roomPt, tall), cx = Math.round(p.w * EMU), cy = Math.round(p.h * EMU);
      const anchor = drawingOf(k, cx, cy, DRAWING)
        .replace(/<wp:inline ([^>]*?)distT="0" distB="0" distL="0" distR="0">/, (_x, ns: string) => `<wp:anchor ${ns}distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="${k}" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:posOffset>${Math.round(p.x * EMU)}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>${Math.round(p.y * EMU)}</wp:posOffset></wp:positionV>`)
        .replace(/(<wp:extent [^>]*\/>)/, '$1<wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/>')
        .replace('</wp:inline>', '</wp:anchor>');
      behind += `<w:r>${anchor}</w:r>`;
    } else {
      const w = Math.min(m.w * roomPt, roomPt), cx = Math.round(w * EMU), cy = Math.round(((w * m.ph) / m.pw) * EMU), left = Math.round(Math.max(0, Math.min(m.x * roomPt, roomPt - w)) * 20);
      after += `<w:p><w:pPr><w:spacing w:before="120" w:after="0" w:line="240" w:lineRule="auto"/>${left ? `<w:ind w:left="${left}"/>` : ''}</w:pPr><w:r>${drawingOf(k, cx, cy, DRAWING)}</w:r></w:p>`;
    }
  }
  return xml.replace(/^<w:p>(<w:pPr>[\s\S]*?<\/w:pPr>)?/, (m) => m + behind) + after;
}

// ---- a figure (Figures tip 7a): its caption as paragraphs, a real table whose column names repeat over a page break, and its note
export function figureXml(f: NonNullable<Block['figure']>, line: number, room: number, images: Uint8Array[], change?: 'ins' | 'del', /** a printed book's text block, its height in twips */ high = 0, /** it stands after a table or a note under one, and keeps a paragraph's room above */ apart = false, /** the words' size */ points = WORD_POINTS): string {
  // a figure added or taken out: every paragraph's mark, every stretch, every picture and every row says so
  const mark = (): string => (change ? `<w:rPr>${markOf(change)}</w:rPr>` : '');
  const shown = (xml: string): string => (change ? tracked(change, xml) : xml);
  const rowPr = (rest: string): string => `<w:trPr><w:cantSplit/>${rest}${change ? markOf(change) : ''}</w:trPr>`;
  const p = (segs: Seg[], keep: boolean, right = false, top = false) => `<w:p><w:pPr>${keep ? '<w:keepNext/>' : ''}<w:spacing${top ? ' w:before="240"' : ''} w:after="0" w:line="${line}" w:lineRule="auto"/>${right ? '<w:jc w:val="right"/>' : ''}${mark()}</w:pPr>${segs.map((s) => run(change ? { ...s, change } : s)).join('')}</w:p>`;
  const n = Math.max(f.head.length, ...f.rows.map((r) => r.length), 0);
  const above = f.above.map((l, i) => p(l, true, false, apart && i === 0)).join(''), below = f.below.map((l) => p(l, false)).join('');
  if (f.beside) {
    // a person and their portrait: one row that does not split, the picture 0.75 x 1 inch in its own cell (empty where there is none), the words beside it, no lines round either
    const PIC = 1296;   // twips: the picture's cell, 0.9 inch
    let pic = '<w:p/>';
    if (f.art) { images.push(f.art.jpeg); pic = `<w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/>${mark()}</w:pPr>${shown(`<w:r>${drawingOf(images.length, 685800, 914400, f.art.alt)}</w:r>`)}</w:p>`; }
    const cell = (w: number, xml: string) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>${xml}</w:tc>`;
    return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="${PIC}"/><w:gridCol w:w="${room - PIC}"/></w:tblGrid><w:tr>${rowPr('')}${cell(PIC, pic)}${cell(room - PIC, f.beside.map((l) => p(l, false)).join('') || '<w:p/>')}</w:tr></w:tbl>`;
  }
  if (f.art && f.sheet) {
    // her Map turned: alone on its page (the break before it here, the break after it where the next block is written), on its side, as tall as the text block takes
    images.push(f.art.jpeg);
    const k = Math.min(1, room / (f.sheet.w * 1440), high ? high / (f.sheet.h * 1440) : 1);   // (worked out on Letter: A4's words are narrower, a printed book's page smaller)
    return `<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>${mark()}</w:pPr>${shown(`<w:r>${drawingOf(images.length, Math.round(f.sheet.w * k * 914400), Math.round(f.sheet.h * k * 914400), f.art.alt)}</w:r>`)}</w:p>`;
  }
  if (f.art) {
    // the image stands in its own paragraph, as wide as she set it, never taller than the page; its Description is what a screen reader is told
    let cx = Math.round(room * 635 * f.art.part), cy = Math.round((cx * f.art.ph) / f.art.pw);
    const tallest = Math.min(8 * 914400, high ? high * 635 : Infinity);
    if (cy > tallest) { cx = Math.round((cx * tallest) / cy); cy = tallest; }
    images.push(f.art.jpeg);
    const drawing = drawingOf(images.length, cx, cy, f.art.alt.replace(XE_CHARS, ''));
    return `${above}<w:p><w:pPr>${f.below.length ? '<w:keepNext/>' : ''}<w:spacing${apart && !above ? ' w:before="240"' : ''}${f.below.length ? ' w:after="0"' : ''} w:line="240" w:lineRule="auto"/>${f.art.center ? '<w:jc w:val="center"/>' : ''}${mark()}</w:pPr>${shown(`<w:r>${drawing}</w:r>`)}</w:p>${below}`;
  }
  if (!n) return above + below;
  const long = (segs?: Seg[]) => (segs ?? []).reduce((a, s) => a + [...s.text.replace(XE_CHARS, '')].length, 0);
  const want = Array.from({ length: n }, (_, k) => Math.max(3, ...[f.head, ...f.rows].map((r) => long(r[k]))) * letterRoom(points) + 240);
  const over = want.reduce((a, w) => a + w, 0);
  const cols = over > room ? want.map((w) => Math.floor((w * room) / over)) : want;
  const edge = (side: string) => `<w:${side} w:val="single" w:sz="8" w:space="0" w:color="auto"/>`;
  const short = f.rows.length <= 30;   // Word keeps a short table with itself; a long one breaks between rows
  const row = (cells: Seg[][], head: boolean, keep: boolean) => `<w:tr>${rowPr(head ? '<w:tblHeader/>' : '')}${cols.map((w, k) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${head ? `<w:tcBorders>${edge('bottom')}</w:tcBorders>` : ''}</w:tcPr>${p((cells[k] ?? []).map((s) => (head ? { ...s, bold: true } : s)), keep, f.right[k])}</w:tc>`).join('')}</w:tr>`;
  const rows = [...(f.head.length ? [row(f.head, true, f.rows.length > 0)] : []), ...f.rows.map((r, i) => row(r, false, short && i < f.rows.length - 1))];
  return `${above}<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${edge('top')}${edge('bottom')}</w:tblBorders></w:tblPr><w:tblGrid>${cols.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows.join('')}</w:tbl>${below}`;
}

/** A block's XML, its first paragraph starting a page (before any words of its own, as the schema orders the properties; a table gets an empty paragraph to carry the break). */
export function onNewPage(xml: string): string {
  if (xml.startsWith('<w:tbl>')) return `<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:after="0"/></w:pPr></w:p>${xml}`;
  if (xml.startsWith('<w:p><w:pPr>')) return xml.replace(/^<w:p><w:pPr>((?:<w:pStyle [^>]*\/>)?(?:<w:keepNext\/>)?(?:<w:keepLines\/>)?)(?!<w:pageBreakBefore\/>)/, '<w:p><w:pPr>$1<w:pageBreakBefore/>');
  return xml.replace(/^<w:p>/, '<w:p><w:pPr><w:pageBreakBefore/></w:pPr>');
}

// ---- the file
const LEVELS: Array<[number, number, boolean]> = [[1, 32, false], [2, 28, false], [3, 26, false], [4, 24, true], [5, 24, true], [6, 24, true]];
// Word's own two parts for notes. Each opens with the rule it draws above the notes and the rule it draws where a long note runs on; a file with no notes of a kind has neither the part nor its styles.
export const NOTE_KINDS = { footnote: { Kind: 'Footnote', file: 'footnotes' }, endnote: { Kind: 'Endnote', file: 'endnotes' } } as const;
export const notesXml = (kind: 'footnote' | 'endnote', notes: Seg[][], /** a paper guide begins each note half an inch in */ indent = false): string => {
  const rule = (type: string, id: number, mark: string) => `<w:${kind} w:type="${type}" w:id="${id}"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:${mark}/></w:r></w:p></w:${kind}>`;
  const { Kind, file } = NOTE_KINDS[kind];
  const body = notes.map((segs, i) => `<w:${kind} w:id="${i + 1}"><w:p><w:pPr><w:pStyle w:val="${Kind}Text"/>${indent ? '<w:ind w:firstLine="720"/>' : ''}</w:pPr><w:r><w:rPr><w:rStyle w:val="${Kind}Reference"/></w:rPr><w:${kind}Ref/></w:r>${run({ text: ' ' })}${segs.map(run).join('')}</w:p></w:${kind}>`).join('');
  return `${HEAD}<w:${file} ${W}>${rule('separator', -1, 'separator')}${rule('continuationSeparator', 0, 'continuationSeparator')}${body}</w:${file}>`;
};
export const noteStyles = (kind: 'footnote' | 'endnote', /** a paper guide's spacing */ paper?: PaperGuide): string => {
  const { Kind } = NOTE_KINDS[kind], ends = kind === 'endnote' && !!paper;
  // Chicago: one-spaced, a blank line between. MLA's and APA's endnotes are the paper's own: 12 pt, double-spaced
  const room = paper === 'chicago' ? `<w:spacing w:before="${ends ? 276 : 240}" w:after="0" w:line="240" w:lineRule="auto"/>` : ends ? '<w:spacing w:after="0" w:line="480" w:lineRule="auto"/>' : '<w:spacing w:after="0"/>';
  const size = ends ? 24 : 20;
  return `<w:style w:type="paragraph" w:styleId="${Kind}Text"><w:name w:val="${kind} text"/><w:basedOn w:val="Normal"/><w:pPr>${room}</w:pPr><w:rPr><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr></w:style><w:style w:type="character" w:styleId="${Kind}Reference"><w:name w:val="${kind} reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style>`;
};

// HER COMMENTS (EXPORT; Fable, Dec 23): Word's own, each at her words. She wrote no author's name on her Page, so the author is left empty, and no date is given.
const commentsXml = (list: Array<[number, string]>): string => `${HEAD}<w:comments ${W}>${list.map(([k, note]) => `<w:comment w:id="${k}" w:author="" w:initials="">${note.replace(/\r/g, '').split('\n').map((line, i) => `<w:p><w:pPr><w:pStyle w:val="CommentText"/></w:pPr>${i ? '' : '<w:r><w:rPr><w:rStyle w:val="CommentReference"/></w:rPr><w:annotationRef/></w:r>'}${run({ text: line })}</w:p>`).join('')}</w:comment>`).join('')}</w:comments>`;
const COMMENT_STYLES = '<w:style w:type="paragraph" w:styleId="CommentText"><w:name w:val="annotation text"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:style><w:style w:type="character" w:styleId="CommentReference"><w:name w:val="annotation reference"/><w:rPr><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr></w:style>';

const styles = (face = 'Times New Roman', size = 12): string => `${HEAD}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${esc(face)}" w:hAnsi="${esc(face)}" w:cs="${esc(face)}"/><w:sz w:val="${Math.round(size * 2)}"/><w:szCs w:val="${Math.round(size * 2)}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="240" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${
  LEVELS.map(([n, sz, it]) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/>${it ? '<w:i/>' : ''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr></w:style>`).join('')
}<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="720" w:right="720"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:contextualSpacing/></w:pPr></w:style></w:styles>`;
// the three more bullets (N-2) are in the file only when a line uses one: a Page with none is written exactly as it always was
// REAL WORD LISTS (Fable, Dec 23, 1:45 am: "real Word lists, half an inch a level"). A run of numbered lines is one Word list: one `w:num` for it (its own start, so a carry-on is the page's own count and a second list never runs on from the first), one abstract list for its kind with the
// levels' own formats (1 a i, I A 1, 1 1.1 1.1.1, the closing dot or paren), each level half an inch (720) in. The page's count is the truth: the planner counts the run the way Word will, from its first line, and compares every label with the page's; a run Word would write
// differently (a letter list past z, where Word repeats the letter; numerals past 3999; a list that starts or skips below its first level; a heading in it) keeps its counted labels as it did, so the file and the page can never disagree.
export interface WordList { numId: number; kind: NumberKind; level: number; start: number }
const WORD_KINDS: readonly NumberKind[] = ['decimal-dot', 'decimal-paren', 'lower-alpha', 'upper-alpha', 'lower-roman', 'upper-roman', 'outline'];
const WORD_FMT: Readonly<Record<string, string>> = { decimal: 'decimal', 'lower-alpha': 'lowerLetter', 'upper-alpha': 'upperLetter', 'lower-roman': 'lowerRoman', 'upper-roman': 'upperRoman' };
const WORD_LEVELS = 6, FIRST_LIST_ID = 7, KIND_BASE = 10;
const wordNo = (n: number, style: string): string | null => {
  if (style === 'lower-alpha' || style === 'upper-alpha') { const c = String.fromCharCode(97 + ((n - 1) % 26)).repeat(Math.floor((n - 1) / 26) + 1); return style === 'upper-alpha' ? c.toUpperCase() : c; }
  if (style === 'lower-roman' || style === 'upper-roman') {
    if (n >= 4000) return null;
    let r = n, out = '';
    for (const [v, t] of [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']] as const) while (r >= v) { out += t; r -= v; }
    return style === 'upper-roman' ? out.toUpperCase() : out;
  }
  return String(n);
};
/** The label Word writes for a level of a kind, given the counters of the levels above it (null: Word cannot say it as the page does). */
function wordLabel(kind: NumberKind, level: number, counters: readonly number[]): string | null {
  if (kind === 'outline') return counters.slice(0, level + 1).join('.');
  const styles = KIND_LEVELS[kind];
  const no = wordNo(counters[level], styles[level % styles.length]);
  return no === null ? null : no + (kind === 'decimal-paren' ? ')' : '.');
}
/** Which blocks are written as a real Word list: run id to its list. */
export function wordLists(blocks: readonly Block[]): Map<number, WordList> {
  const runs = new Map<number, Block[]>();
  for (const b of blocks) if (b.num) { const r = runs.get(b.num.run); if (r) r.push(b); else runs.set(b.num.run, [b]); }
  const out = new Map<number, WordList>();
  for (const [run, items] of runs) {
    const first = items[0].num!;
    if (first.level !== 0) continue;
    const counters: number[] = [];
    let prev = -1, ok = true;
    items.forEach((b, k) => {
      if (!ok) return;
      const n = b.num!;
      if (n.kind !== first.kind || n.level >= WORD_LEVELS || n.level > prev + 1) { ok = false; return; }
      counters.length = Math.min(counters.length, n.level + 1);
      counters[n.level] = k === 0 ? first.n : (counters[n.level] ?? 0) + 1;
      if (wordLabel(n.kind, n.level, counters) !== n.label) ok = false;
      prev = n.level;
    });
    if (ok) out.set(run, { numId: FIRST_LIST_ID + out.size, kind: first.kind, level: 0, start: first.n });
  }
  return out;
}
const levelText = (kind: NumberKind, l: number): string => (kind === 'outline' ? Array.from({ length: l + 1 }, (_, k) => `%${k + 1}`).join('.') : `%${l + 1}${kind === 'decimal-paren' ? ')' : '.'}`);
const listLevels = (kind: NumberKind): string => Array.from({ length: WORD_LEVELS }, (_, l) => { const styles = KIND_LEVELS[kind]; return `<w:lvl w:ilvl="${l}"><w:start w:val="1"/><w:numFmt w:val="${WORD_FMT[styles[l % styles.length]]}"/><w:lvlText w:val="${levelText(kind, l)}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${(l + 1) * 720}" w:hanging="540"/></w:pPr></w:lvl>`; }).join('');
export const numbering = (more: boolean, lists: readonly WordList[] = []): string => `${HEAD}<w:numbering ${W}>${['•', '○', '▪', '–', '→', '✓'].slice(0, more ? 6 : 3).map((c, i) => `<w:abstractNum w:abstractNumId="${i}"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${c}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>`).join('')}${WORD_KINDS.filter((k) => lists.some((l) => l.kind === k)).map((k) => `<w:abstractNum w:abstractNumId="${KIND_BASE + WORD_KINDS.indexOf(k)}"><w:multiLevelType w:val="multilevel"/>${listLevels(k)}</w:abstractNum>`).join('')}${[1, 2, 3, 4, 5, 6].slice(0, more ? 6 : 3).map((n) => `<w:num w:numId="${n}"><w:abstractNumId w:val="${n - 1}"/></w:num>`).join('')}${lists.map((l) => `<w:num w:numId="${l.numId}"><w:abstractNumId w:val="${KIND_BASE + WORD_KINDS.indexOf(l.kind)}"/><w:lvlOverride w:ilvl="${l.level}"><w:startOverride w:val="${l.start}"/></w:lvlOverride></w:num>`).join('')}</w:numbering>`;
// ---- her page setup: margins (the screen's own 0.684 and 1.526 inch), the head and the foot
const FIELD = '<w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple>';
// (To Read Aloud: her sheet's number at 24 points, the mark of its paragraph with it)
const LOUD = '<w:rPr><w:sz w:val="48"/><w:szCs w:val="48"/></w:rPr>', LOUD_FIELD = FIELD.replace('<w:r>', `<w:r>${LOUD}`);
/** The head or the foot of one setup: her line (centred, small), then the page number where she put it. A foot with only a centred number is the file's first foot, written as it always was. Null: nothing stands there.
 *  A printed book (Fable, Dec 26): a number at a corner stands at the outside one on both sides, in a frame of its own as Word's own page numbers are placed; `first`: a chapter's first page, which wears no running head. */
function edge(kind: 'head' | 'foot', s: PageSetup, first = false, /** a printed book's pair: this is the left-hand pages' head */ left = false): string | null {
  const text = (kind === 'head' ? s.headers : s.footers);
  const words = kind === 'head' && s.running ? (left ? s.running.left : s.running.right) : text.text;
  const mine = s.pageNumbers.on && (kind === 'head') === (s.pageNumbers.placement === 'top-right');
  const ps: string[] = [];
  const outer = mine && !!s.book && s.pageNumbers.placement !== 'bottom-center';
  const cornered = (words: string): string => `<w:p><w:pPr><w:framePr w:wrap="around" w:vAnchor="text" w:hAnchor="margin" w:xAlign="outside" w:y="1"/><w:spacing w:after="0"/></w:pPr>${words}</w:p>`;
  if (mine && s.lead && kind === 'head') ps.push(outer ? cornered(`<w:r><w:t xml:space="preserve">${esc(s.lead)} </w:t></w:r>${FIELD}`) : `<w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="right"/></w:pPr><w:r><w:t xml:space="preserve">${esc(s.lead)} </w:t></w:r>${FIELD}</w:p>`);
  else if (text.on && words && !first) ps.push(`<w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t xml:space="preserve">${esc(words)}</w:t></w:r></w:p>`);
  const number = s.loud ? LOUD_FIELD : FIELD;
  if (mine && !(s.lead && kind === 'head')) ps.push(outer ? cornered(number) : `<w:p><w:pPr>${ps.length || kind === 'head' ? '<w:spacing w:after="0"/>' : ''}<w:jc w:val="${s.pageNumbers.placement === 'bottom-center' ? 'center' : 'right'}"/>${s.loud ? LOUD : ''}</w:pPr>${number}</w:p>`);
  // the frame's own line: it stands beside this one. At the head a hair of room under it, or Word wraps her first line round the frame when the head runs past the top margin
  if (outer) ps.push(`<w:p>${kind === 'head' ? '<w:pPr><w:spacing w:after="60"/></w:pPr>' : ''}</w:p>`);
  if (!ps.length) return null;
  const tag = kind === 'head' ? 'hdr' : 'ftr';
  return `${HEAD}<w:${tag} ${W}>${ps.join('')}</w:${tag}>`;
}
const sectPr = (s: PageSetup, refs: string, endnotes: boolean, how: { flows?: boolean; lines?: boolean; cols?: number; arabic?: boolean; held?: boolean; /** its first page has a head of its own */ first?: boolean } = {}): string => { const m = marginsOf(s); return `<w:sectPr>${refs}${endnotes ? `<w:endnotePr><w:numFmt w:val="${how.arabic ? 'decimal' : 'lowerRoman'}"/></w:endnotePr>` : ''}${how.flows ? '<w:type w:val="continuous"/>' : ''}<w:pgSz w:w="${paperTwips(s).w}" w:h="${paperTwips(s).h}"/><w:pgMar w:top="${m.head}" w:right="${m.outside}" w:bottom="${m.foot}" w:left="${m.outside}" w:header="${WORD_EDGE_TWIPS}" w:footer="${WORD_EDGE_TWIPS}" w:gutter="${m.inside - m.outside}"/>${how.lines ? '<w:lnNumType w:countBy="5" w:distance="240" w:restart="newSection"/>' : ''}${how.cols ? `<w:cols w:num="${how.cols}" w:space="360" w:sep="1"/>` : ''}${s.foot ? '<w:vAlign w:val="bottom"/>' : ''}${how.held ? '<w:noEndnote/>' : ''}${how.first ? '<w:titlePg/>' : ''}</w:sectPr>`; };
export const documentXml = (body: string, last: string): string => `${HEAD}<w:document ${W}><w:body>${body}${last}</w:body></w:document>`;
export const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
export const TYPES = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${WORD}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${WORD}.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${WORD}.numbering+xml"/></Types>`;
export const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
export const rels = (list: Array<[string, string]>): string => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([type, target], i) => `<Relationship Id="rId${i + 1}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`;

export const DOCX_MIME = `${WORD}.document`;

// Word asks, as the file opens, to fill in its fields: that is how its own page numbers reach her Index. Both parts are in a file with an index and in no other
const INDEX_SETTINGS = `${HEAD}<w:settings ${W}><w:updateFields w:val="true"/></w:settings>`;
/** Word's settings: the fields to be worked out on opening (an Index), and endnotes printed at a section's end (a guide's "Notes" page). */
const settingsXml = (fields: boolean, ends: boolean, arabic: boolean, /** a printed book's facing pages */ mirror = false, /** and a head of their own for the left-hand ones */ evens = false): string => `${HEAD}<w:settings ${W}>${mirror ? '<w:mirrorMargins/>' : ''}${evens ? '<w:evenAndOddHeaders/>' : ''}${fields ? '<w:updateFields w:val="true"/>' : ''}${ends ? `<w:endnotePr><w:pos w:val="sectEnd"/>${arabic ? '<w:numFmt w:val="decimal"/>' : ''}<w:endnote w:id="-1"/><w:endnote w:id="0"/></w:endnotePr>` : ''}</w:settings>`;
const indexStyle = (id: string, name: string, pPr: string, bold = false): string => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:pPr>${pPr}</w:pPr>${bold ? '<w:rPr><w:b/></w:rPr>' : ''}</w:style>`;
const INDEX_STYLES = indexStyle('IndexHeading', 'index heading', '<w:keepNext/><w:spacing w:before="240" w:after="0"/>', true) + indexStyle('Index1', 'index 1', '<w:spacing w:after="0"/><w:ind w:left="240" w:hanging="240"/>') + indexStyle('Index2', 'index 2', '<w:spacing w:after="0"/><w:ind w:left="480" w:hanging="240"/>');

/** The Word file for the Sections chosen (`ids` null: every one), in the Page's own order. Nothing chosen: no file (null). The arguments are Publish's own. */
/** With Changes Shown (reorg/publishing.ts): her words as they were kept, and what makes one walk of the two (store/trackedDoc.ts). Handed in, so that this writer imports nothing for it. */
export type Shown = { parts: readonly DocxPart[]; merge: (was: DocWithNotes, now: DocWithNotes) => DocWithNotes };

export function proseDocx(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null, comments: readonly string[] = [], starts?: ReadonlyMap<string, number>, wordIndex: WordIndexPlan | null = null, /** her words as Track Changes kept them: her changes are then shown */ shown: Shown | null = null, /** a printed book's count of pages, for its inside edge */ bookPages = 0): Uint8Array | null {
  index = wordIndex;
  revision = 0;
  try { return docxOf(title, parts, ids, plan, attach, comments, starts, shown, bookPages); } finally { index = null; }
}

function docxOf(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, plan: PubPlan | null, attach: PubAttach | null, comments: readonly string[], starts: ReadonlyMap<string, number> | undefined, shown: Shown | null, bookPages = 0): Uint8Array | null {
  const stands = proseDocWithNotes(title, parts, ids, plan, attach, starts);
  if (!stands) return null;
  const kept = shown ? proseDocWithNotes(title, shown.parts, ids, plan, attach, starts) : null;
  const doc = shown && kept ? shown.merge(kept, stands) : stands;
  // UNDER A GUIDE HER ENDNOTES HAVE A PAGE OF THEIR OWN: "Notes", put in where it goes, and what follows it on the next page. Where something does follow (her list of sources, what she attached),
  // the Word section ends at "Notes" and Word is told to print endnotes at a section's end; else they follow the last paragraph, which is the head
  const page = notesAt(doc);
  if (page) {
    doc.blocks = [...doc.blocks.slice(0, page.at), page.head, ...doc.blocks.slice(page.at).map((b, i) => (i ? b : { ...b, fresh: true as const }))];
    if (doc.tail >= page.at) doc.tail += 1;
  }
  const cut = page && page.at + 1 < doc.blocks.length ? page.at : -1;
  // a last Section that stands alone (her list of sources): what she attached begins a page; and Word sets its own endnotes after the last paragraph, so with none attached an empty one begins that page
  if (doc.ended && doc.blocks.length > doc.tail) doc.blocks[doc.tail] = { ...doc.blocks[doc.tail]!, fresh: true };
  else if (doc.ended && doc.endnotes.length > 0 && !page) doc.blocks.push({ lines: [[]], fresh: true, ...(doc.pages.length > 1 ? { sec: doc.pages.length - 1 } : {}) });
  // A PRINTED BOOK (Fable, Dec 26): facing pages, the inside edge by the count of its pages; a chapter that begins a page is a Word section of its own, so its first page goes without her running head
  const book = isBook(doc.pages[0]?.stock);
  if (book) doc.pages = doc.pages.map((s) => { const h = hersOf(s); return { ...s, book: bookMargins(h ? WORD_MARGIN_TWIPS[h] : null, bookPages) }; });
  const chapter = (i: number): boolean => book && i > 0 && !!doc.blocks[i]?.section && !!doc.blocks[i]!.fresh;
  // each setup's foot and head, one part for each different one (two setups that print alike share it)
  const feet: string[] = [], heads: string[] = [];
  // Word gives a Section with no head or foot the one before's, so once any Section has one, every other says plainly that it has none
  const own = doc.pages.map((s) => ({ foot: edge('foot', s), head: edge('head', s) }));
  const none = (tag: 'hdr' | 'ftr'): string => `${HEAD}<w:${tag} ${W}><w:p><w:pPr><w:spacing w:after="0"/></w:pPr></w:p></w:${tag}>`;
  if (own.some((o) => o.foot)) own.forEach((o) => { o.foot ??= none('ftr'); });
  // (a printed book's pair: Word's odd and even pages; then every section says what each of the two has)
  const paired = doc.pages.some((s) => s.running);
  if (paired || own.some((o) => o.head)) own.forEach((o) => { o.head ??= none('hdr'); });
  const slot = (list: string[], xml: string | null): number => (xml === null ? -1 : (list.includes(xml) ? list : (list.push(xml), list)).indexOf(xml));
  const where = own.map((o) => ({ foot: slot(feet, o.foot), head: slot(heads, o.head) }));
  // (a chapter's first page: a head without her running line, and the same foot in a part of its own)
  const firsts = new Map<string, { head: number; foot: number }>();
  const opening = doc.pages.map((s, k) => {
    if (!(book && s.headers.on && (s.running ? s.running.left || s.running.right : s.headers.text))) return null;
    const head = edge('head', s, true) ?? none('hdr'), foot = where[k]!.foot, key = `${foot}\u0000${head}`;
    let at = firsts.get(key);
    if (!at) firsts.set(key, at = { head: heads.push(head) - 1, foot: foot < 0 ? -1 : feet.push(feet[foot]!) - 1 });
    return at;
  });
  // the left-hand pages: a head of their own and the foot again, each in a part of its own (Word's "even" pages)
  const evens = new Map<string, { head: number; foot: number }>();
  const facing = doc.pages.map((s, k) => {
    if (!paired) return null;
    const head = edge('head', s, false, true) ?? none('hdr'), foot = where[k]!.foot, key = `${foot}\u0000${head}`;
    let at = evens.get(key);
    if (!at) evens.set(key, at = { head: heads.push(head) - 1, foot: foot < 0 ? -1 : feet.push(feet[foot]!) - 1 });
    return at;
  });
  const rid = (kind: 'foot' | 'head', i: number): string => `rId${3 + i + (kind === 'head' ? feet.length : 0)}`;
  const ref = (kind: 'foot' | 'head', type: 'default' | 'even', i: number): string => (i < 0 ? '' : `<w:${kind === 'head' ? 'header' : 'footer'}Reference w:type="${type}" r:id="${rid(kind, i)}"/>`);
  const refs = doc.pages.map((_, k) => { const e = facing[k]; return `${ref('head', 'default', where[k].head)}${e ? ref('head', 'even', e.head) : ''}${ref('foot', 'default', where[k].foot)}${e ? ref('foot', 'even', e.foot) : ''}`; });
  const sect = (k: number, last: boolean, how: { flows?: boolean; lines?: boolean; cols?: number; held?: boolean; first?: boolean } = {}): string => {
    const o = how.first ? opening[k] : null;
    const its = o ? `${refs[k]}<w:headerReference w:type="first" r:id="${rid('head', o.head)}"/>${o.foot >= 0 ? `<w:footerReference w:type="first" r:id="${rid('foot', o.foot)}"/>` : ''}` : refs[k]!;
    return sectPr(doc.pages[k]!, its, (last || !!doc.arabic) && doc.endnotes.length > 0, { ...how, first: !!o, arabic: !!doc.arabic });
  };
  // a setup's last paragraph carries the break to the next (Word's own section break, on a new page); the document's last setup ends the body
  const lastOf = (k: number): number => { let at = -1; doc.blocks.forEach((b, i) => { if ((b.sec ?? 0) === k) at = i; }); return at; };
  // THE VERSE PAGE (store/verse.ts): Word's own line numbering, every fifth, restarting in each Word section, so with numbers on each poem is a section of its own, flowing on where the setup is the same
  const numberedLines = doc.blocks.some((b) => !!b.verse);
  const starts_ = [0];
  // a Newspaper's columns are a section of their own too, flowing on from its head
  const split = book || numberedLines || doc.blocks.some((b) => !!b.cols) || cut >= 0;
  if (split) doc.blocks.forEach((b, i) => { const p = doc.blocks[i - 1]; if (p && ((b.sec ?? 0) !== (p.sec ?? 0) || (b.cols ?? 0) !== (p.cols ?? 0) || (!!b.section && (!!b.verse || !!p.verse)) || (cut >= 0 && i === cut + 1) || chapter(i))) starts_.push(i); });
  const runs_ = starts_.map((from, n) => { const to = (starts_[n + 1] ?? doc.blocks.length) - 1; const flows = n > 0 && !chapter(from) && (doc.blocks[from]?.sec ?? 0) === (doc.blocks[from - 1]?.sec ?? 0); return { to, sec: doc.blocks[from]?.sec ?? 0, flows, first: book && !flows, lines: doc.blocks.slice(from, to + 1).some((b) => !!b.verse), cols: doc.blocks[from]?.cols, held: to < cut }; });   // (`held`: its endnotes wait for the section that ends at "Notes")
  const breaks = split ? new Map<number, string>(runs_.slice(0, -1).map((r) => [r.to, sect(r.sec, false, r)]))
    : new Map<number, string>(doc.pages.slice(0, -1).map((_, k) => [lastOf(k), sect(k, false)]));
  const lastRun = runs_[runs_.length - 1]!;
  // a head's room (Fable, Dec 27): one and a half times its size over it and half under, in twips; nothing over it at the head of a sheet, nor where it is a heading of hers straight under another head
  const flowing = new Set(split ? starts_.filter((_from, n) => runs_[n]!.flows) : []);
  const headTwips = (b: Block, i: number): [number, number] => {
    const points = b.lines[0]?.find((s) => !s.note && !s.cm)?.points ?? HEADING_POINTS[b.heading! - 1]!;
    const top = i === 0 || !!b.fresh || !!doc.blocks[i - 1]?.figure?.sheet || (breaks.has(i - 1) && !flowing.has(i));
    const under = !!doc.blocks[i - 1]?.headRoom && !b.mark?.startsWith('Name');
    return [top || under ? 0 : Math.round(points * 30), Math.round(points * 10)];
  };
  const lastSect = (): string => (split ? sect(lastRun.sec, true, lastRun) : sect(doc.pages.length - 1, true));
  const lists = wordLists(doc.blocks);
  const images: Uint8Array[] = [];
  // A STANZA (store/proseDoc.ts `steps`): Word hangs a paragraph, not a line, so each line of hers is a paragraph, close to the next and kept with it. Between them stands \u0000, where `body` below marks her next
  // line of the same stanza, so the app's own file comes back with it whole. A stanza taller than a page cannot be kept: it runs on from where it stands, two lines at least on either page, as the count has it
  const verseOf = (b: Block, steps: readonly number[], line: number, sect: string, room: number, quiet: boolean, s: PageSetup, images: Uint8Array[]): string => {
    const n = b.lines.length, m = marginsOf(s), tall = tallOf(b, line, room / 20) > (paperTwips(s).h - m.head - m.foot) / 20;
    return b.lines.map((l, k) => {
      const last = k === n - 1, one: Block = { ...b, lines: [l], steps: undefined, turn: steps[k] ?? 0, ...(last ? {} : { close: true as const, ends: undefined, more: undefined, before: k ? undefined : b.before }), ...(k ? { before: undefined } : {}), lead: last ? b.lead : tall && k !== 0 && k !== n - 2 ? 'self' : 'next' };
      const xml = para(one, line, last ? sect : '', null, room, quiet);
      return b.ink && !k ? inked(xml, b, line, room, images) : xml;
    }).join('\u0000');
  };
  const written = (b: Block, i: number): string => {
    const s = doc.pages[b.sec ?? 0], line = Math.round(s.lineSpacing * 240), sect = breaks.get(i);
    const quiet = numberedLines && (!b.verse || !!b.heading);
    const room = wordsTwips(s), high = s.book ? paperTwips(s).h - s.book.head - s.book.foot : 0;   // her words' width, in twips; a printed book's text block
    // a name a third down: the room above it to a third of her paper, less the top margin and the height of its own letters. The paragraph before it leaves no room after itself: Word takes that room
    // out of the name's when the name begins a page (seen in Word: 12 points high)
    // a paragraph set close (an Indented one) keeps the room under it before a block that stands apart (Fable, Dec 26, 7:54 am), as paginate in store/prosePdf.ts has it: never before a list or another close one,
    // nor between the lines of one run of hers (`Line`); a paper's guide has no such room
    const after = doc.blocks[i + 1], roomy = !doc.paper && !!b.close && !b.ends && !!after && !(after.bullet || after.list || after.num || after.close || after.mark === 'Line');
    const set = b.third ? { ...b, before: Math.max(0, Math.round(paperTwips(s).h / 3) - marginsOf(s).head - Math.round((b.size ?? 16) * 16)) } : b.sheetMid !== undefined ? { ...b, before: Math.max(0, Math.round(paperTwips(s).h * 0.4) - marginsOf(s).head - b.sheetMid * Math.round((doc.size ?? doc.normal ?? 12) * 23 * s.lineSpacing)) }   // her Title Page's title, 40% down the paper, less her lines above it
      : after?.third ? { ...b, close: true as const, ends: undefined } : roomy ? { ...b, ends: true as const } : b;
    // what stands after a table, or after the note or caption under one, keeps the room a paragraph leaves (Fable, Dec 26, 4:08 am); none where paragraphs stand close, or at the head of a page
    const prev = doc.blocks[i - 1]?.figure;
    const apart = !!prev && !prev.sheet && !(prev.art && !prev.below.length) && !b.close && !b.fresh && !b.third && !b.before && !chapter(i);
    const spaced = apart && !b.figure && !b.opening ? { ...set, before: 240 } : set;
    const laid = b.more ? { ...spaced, more: Math.round((doc.paper ? 0 : 240) + b.more * wordSingle(doc.face) * (doc.size ?? doc.normal ?? WORD_POINTS) * s.lineSpacing * 20) } : spaced;   // her blank lines, each as tall as a line of hers
    if (!b.figure) {
      if (b.steps) return verseOf(laid, b.steps, line, sect, room, quiet, s, images);
      const open = laid.opening ? openedIn(laid, line, room, doc.face, doc.size ?? doc.normal) : null;
      const xml = para(open?.rest ?? laid, line, sect, b.num ? lists.get(b.num.run)?.numId ?? null : null, room, quiet, b.headRoom ? headTwips(b, i) : undefined);
      return (open?.cap ?? '') + (b.ink ? inked(xml, b, line, room, images) : xml);
    }
    // a figure's own paragraphs are no lines of a poem
    const hush = (x: string): string => (numberedLines ? x.replace(/<w:pPr>((?:<w:pStyle [^>]*\/>)?(?:<w:keepNext\/>)?(?:<w:keepLines\/>)?(?:<w:pageBreakBefore\/>)?)/g, '<w:pPr>$1<w:suppressLineNumbers/>').replace(/<w:p>(?!<w:pPr>)/g, '<w:p><w:pPr><w:suppressLineNumbers/></w:pPr>') : x);
    const xml = hush(figureXml(b.figure, line, room, images, b.change, high, apart, doc.size ?? doc.normal)), next = doc.blocks[i + 1];
    // a section's break lives in a paragraph's properties; and Word wants a paragraph after a table that ends the document or stands against another table
    // (a page that stands alone carries the break itself: one more paragraph under it would be a page of its own)
    if (sect && b.figure.sheet) return xml.replace('</w:pPr>', () => `${sect}</w:pPr>`);
    if (sect) return `${xml}<w:p><w:pPr>${sect}</w:pPr></w:p>`;
    return xml.endsWith('</w:tbl>') && (!next || (next.figure && !next.figure.above.length)) ? `${xml}${b.change ? `<w:p><w:pPr><w:rPr>${markOf(b.change)}</w:rPr></w:pPr></w:p>` : '<w:p/>'}` : xml;
  };
  // what follows a page that stood alone starts the next one (a section's break does that itself)
  // her Sections are marked between the paragraphs with hidden bookmarks, so the app's own file comes back as the same Sections (store/importFile/docx.ts); nothing of them shows in Word
  let marked = 0;
  const mk = (name: string): string => { marked += 1; return `<w:bookmarkStart w:id="${9000 + marked}" w:name="_Wz${name}_${marked}"/><w:bookmarkEnd w:id="${9000 + marked}"/>`; };
  const body = doc.blocks.map((b, i) => {
    // (a Section whose last thing is a figure: the marks that follow her words follow it)
    const xml = written(b, i).replace(/\u0000/g, () => mk('Line')) + (b.figure && b.ink ? inked('', b, 240, wordsTwips(doc.pages[b.sec ?? 0]), images) : '');
    const out = i && !chapter(i) && (b.fresh || (doc.blocks[i - 1].figure?.sheet && !breaks.has(i - 1))) ? onNewPage(xml) : xml;   // (a chapter's own section begins its page)
    // a figure says how many paragraphs stand over and under its table or picture, so they go back into the figure
    const f = b.figure, whole = f && !f.beside && (f.art || f.head.length || f.rows.length);   // a cast row is a picture and words side by side, with no lines of its own to give back
    const fig = whole ? mk(`Fig${f.above.length}x${f.below.length}`) : '';
    // what is not printed over a Section (its name; over a Title Page, the file's title too) goes as more hidden bookmarks, in hex, a few letters to each (a bookmark's name is at most 40 of letters and digits)
    const hidden = (kind: 'Said' | 'SaidT', words: string): string => (Array.from(new TextEncoder().encode(words), (x) => x.toString(16).padStart(2, '0')).join('').match(/.{1,24}/g) ?? []).map((h) => mk(kind + h)).join('');
    return `${b.mark ? mk(b.mark) : ''}${b.said ? hidden('Said', b.said) : ''}${b.saidTitle ? hidden('SaidT', b.saidTitle) : ''}${fig}${out}`;
  }).join('');
  const notes = (['footnote', 'endnote'] as const).map((kind) => ({ kind, list: kind === 'footnote' ? doc.footnotes : doc.endnotes, file: NOTE_KINDS[kind].file })).filter((n) => n.list.length > 0);
  const enc = new TextEncoder();
  // her Comments that stand in what goes out: only those whose ends are in the words (a Section she left out takes its own with it)
  const said = comments.length === 0 ? [] : [...new Set(Array.from([body, ...notes.map((n) => notesXml(n.kind, n.list, !!doc.paper))].join('').matchAll(/<w:commentReference w:id="(\d+)"\/>/g), (m) => Number(m[1])))].sort((a, b) => a - b);
  const files: Array<[string, string]> = [
    ['[Content_Types].xml', TYPES.replace('</Types>', `${feet.map((_, i) => `<Override PartName="/word/footer${i + 1}.xml" ContentType="${WORD}.footer+xml"/>`).join('')}${heads.map((_, i) => `<Override PartName="/word/header${i + 1}.xml" ContentType="${WORD}.header+xml"/>`).join('')}${notes.map((n) => `<Override PartName="/word/${n.file}.xml" ContentType="${WORD}.${n.file}+xml"/>`).join('')}${said.length ? `<Override PartName="/word/comments.xml" ContentType="${WORD}.comments+xml"/>` : ''}${index || cut >= 0 || book ? `<Override PartName="/word/settings.xml" ContentType="${WORD}.settings+xml"/>` : ''}</Types>`)],
    ['_rels/.rels', rels([['officeDocument', 'word/document.xml']])],
    ['word/_rels/document.xml.rels', rels([['styles', 'styles.xml'], ['numbering', 'numbering.xml'], ...feet.map((_, i): [string, string] => ['footer', `footer${i + 1}.xml`]), ...heads.map((_, i): [string, string] => ['header', `header${i + 1}.xml`]), ...notes.map((n): [string, string] => [n.file, `${n.file}.xml`]), ...(said.length ? [['comments', 'comments.xml'] as [string, string]] : []), ...(index || cut >= 0 || book ? [['settings', 'settings.xml'] as [string, string]] : [])])],
    ['word/document.xml', documentXml(body, lastSect())],
    ['word/styles.xml', styles(doc.face, doc.size ?? doc.normal).replace('</w:styles>', `${notes.map((n) => noteStyles(n.kind, doc.paper)).join('')}${said.length ? COMMENT_STYLES : ''}${index ? INDEX_STYLES : ''}</w:styles>`)],
    ['word/numbering.xml', numbering(doc.blocks.some((b) => (b.bullet ?? 0) > 3), [...lists.values()])],
    ...feet.map((x, i): [string, string] => [`word/footer${i + 1}.xml`, x]),
    ...heads.map((x, i): [string, string] => [`word/header${i + 1}.xml`, x]),
    ...notes.map((n): [string, string] => [`word/${n.file}.xml`, notesXml(n.kind, n.list, !!doc.paper)]),
    ...(said.length ? [['word/comments.xml', commentsXml(said.map((k): [number, string] => [k, comments[k] ?? '']))] as [string, string]] : []),
    ...(index || cut >= 0 || book ? [['word/settings.xml', cut >= 0 || book ? settingsXml(!!index, cut >= 0, !!doc.arabic, book, paired) : INDEX_SETTINGS] as [string, string]] : []),
  ];
  const entries = files.map(([name, text]) => ({ name, data: enc.encode(text) }));
  if (images.length > 0) {
    // each image is a file of its own, named by the document and declared as a JPEG
    const link = images.map((_, i) => `<Relationship Id="rIdImg${i + 1}" Type="${REL}/image" Target="media/image${i + 1}.jpeg"/>`).join('');
    entries.forEach((e) => {
      if (e.name === '[Content_Types].xml') e.data = enc.encode(new TextDecoder().decode(e.data).replace('</Types>', '<Default Extension="jpeg" ContentType="image/jpeg"/></Types>'));
      if (e.name === 'word/_rels/document.xml.rels') e.data = enc.encode(new TextDecoder().decode(e.data).replace('</Relationships>', `${link}</Relationships>`));
    });
    images.forEach((data, i) => entries.push({ name: `word/media/image${i + 1}.jpeg`, data: new Uint8Array(data) }));
  }
  return zipStore(entries);
}
