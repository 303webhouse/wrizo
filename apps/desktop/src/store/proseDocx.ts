import { zipStore } from './zipStore';
import type { PubAttach, PubPlan } from '../reorg/publishingText';
import { proseDocWithNotes, type Block, type DocxPart, type PageSetup, type Seg } from './proseDoc';

// WORD (.docx) FOR PROSE (D7; Fable accepted the plan Dec 2, 3:00 am: no package - a .docx is a zip of a few XML files, written here by hand and escaped, zipped by store/zipStore.ts; US Letter, her margins, line spacing, page numbers, header and foot
// as her Page Setup says (Nick, Dec 19: the export honours them; a Section that differs from the one before starts a new page with its own), and nothing she did not write: no author, no comments, no tracked changes, no date). Her footnotes and endnotes are Word's own notes (Fable, Dec 3, 3:18 am). Pure: no store, no React. What goes in the file, and in what order, is
// store/proseDoc.ts (the PDF reads the same); this file only writes it as Word's XML.

export type { DocxPart, DocxAsset } from './proseDoc';

// ---- XML
// what XML forbids is dropped; half a surrogate pair (a broken paste) becomes the replacement character, so the file stays readable
const clean = (s: string): string => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '�');
const esc = (s: string): string => clean(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

// ---- runs and paragraphs
function run(s: Seg): string {
  if (s.note) { const kind = s.note.kind === 'endnote' ? 'endnote' : 'footnote'; return `<w:r><w:rPr><w:rStyle w:val="${kind === 'endnote' ? 'EndnoteReference' : 'FootnoteReference'}"/></w:rPr><w:${kind}Reference w:id="${s.note.id}"/></w:r>`; }
  const text = s.text;
  if (!text) return '';
  const p: string[] = [];
  if (s.font) p.push(`<w:rFonts w:ascii="${esc(s.font)}" w:hAnsi="${esc(s.font)}" w:cs="${esc(s.font)}"/>`);
  if (s.bold) p.push('<w:b/>');
  if (s.italic) p.push('<w:i/>');
  if (s.strike) p.push('<w:strike/>');
  if (s.points != null) p.push(`<w:sz w:val="${Math.round(s.points * 2)}"/><w:szCs w:val="${Math.round(s.points * 2)}"/>`);
  if (s.underline) p.push('<w:u w:val="single"/>');
  if (s.sup) p.push('<w:vertAlign w:val="superscript"/>');
  else if (s.sub) p.push('<w:vertAlign w:val="subscript"/>');
  const body = text.split(/(\t|\n)/).map((x) => (x === '\t' ? '<w:tab/>' : x === '\n' ? '<w:br/>' : x ? `<w:t xml:space="preserve">${esc(x)}</w:t>` : '')).join('');
  return `<w:r>${p.length ? `<w:rPr>${p.join('')}</w:rPr>` : ''}${body}</w:r>`;
}

function para(b: Block, line: number, sect = ''): string {
  const style = b.heading ? `Heading${b.heading}` : b.quote ? 'Quote' : b.bullet || b.list || b.num ? 'ListParagraph' : '';
  // N-2: a numbered line is its counted label, a tab, then the words, hung at its level (a literal label, not Word's own count: Start At, Carry On and the outline's 1.2.3. are the page's count and Word would count them its own way)
  const left = b.num ? (b.num.level + 1) * 720 + (b.block ? b.block * 720 : 0) : b.block ? b.block * 720 : b.depth ? b.depth * 360 : 0;
  const first = b.tabs && !b.num ? b.tabs * 720 : 0;
  const p: string[] = [];
  if (style) p.push(`<w:pStyle w:val="${style}"/>`);
  if (b.bullet) p.push(`<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${b.bullet}"/></w:numPr>`);
  if (line !== 240) p.push(`<w:spacing w:line="${line}" w:lineRule="auto"/>`);
  if (b.num) p.push(`<w:ind w:left="${left}" w:hanging="540"/>`);
  else if (left || first) p.push(`<w:ind${left ? ` w:left="${left}"` : ''}${first ? ` w:firstLine="${first}"` : ''}/>`);
  if (b.align) p.push(`<w:jc w:val="${b.align}"/>`);
  if (sect) p.push(sect);
  const face = b.lines[0]?.[0];
  const label = b.num ? run({ text: `${b.num.label}\t`, ...(face?.font ? { font: face.font } : {}), ...(face?.points != null ? { points: face.points } : {}) }) : '';
  const runs = label + b.lines.map((line, i) => (i ? run({ text: '\n' }) : '') + line.map(run).join('')).join('');
  return `<w:p>${p.length ? `<w:pPr>${p.join('')}</w:pPr>` : ''}${runs}</w:p>`;
}

// ---- the file
const LEVELS: Array<[number, number, boolean]> = [[1, 32, false], [2, 28, false], [3, 26, false], [4, 24, true], [5, 24, true], [6, 24, true]];
// Word's own two parts for notes. Each opens with the rule it draws above the notes and the rule it draws where a long note runs on; a file with no notes of a kind has neither the part nor its styles.
const NOTE_KINDS = { footnote: { Kind: 'Footnote', file: 'footnotes' }, endnote: { Kind: 'Endnote', file: 'endnotes' } } as const;
const notesXml = (kind: 'footnote' | 'endnote', notes: Seg[][]): string => {
  const rule = (type: string, id: number, mark: string) => `<w:${kind} w:type="${type}" w:id="${id}"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:${mark}/></w:r></w:p></w:${kind}>`;
  const { Kind, file } = NOTE_KINDS[kind];
  const body = notes.map((segs, i) => `<w:${kind} w:id="${i + 1}"><w:p><w:pPr><w:pStyle w:val="${Kind}Text"/></w:pPr><w:r><w:rPr><w:rStyle w:val="${Kind}Reference"/></w:rPr><w:${kind}Ref/></w:r>${run({ text: ' ' })}${segs.map(run).join('')}</w:p></w:${kind}>`).join('');
  return `${HEAD}<w:${file} ${W}>${rule('separator', -1, 'separator')}${rule('continuationSeparator', 0, 'continuationSeparator')}${body}</w:${file}>`;
};
const noteStyles = (kind: 'footnote' | 'endnote'): string => {
  const { Kind } = NOTE_KINDS[kind];
  return `<w:style w:type="paragraph" w:styleId="${Kind}Text"><w:name w:val="${kind} text"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0"/></w:pPr><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:style><w:style w:type="character" w:styleId="${Kind}Reference"><w:name w:val="${kind} reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style>`;
};

const styles = (): string => `${HEAD}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="240" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${
  LEVELS.map(([n, sz, it]) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/>${it ? '<w:i/>' : ''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr></w:style>`).join('')
}<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="720" w:right="720"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="0"/></w:pPr></w:style></w:styles>`;
// the three more bullets (N-2) are in the file only when a line uses one: a Page with none is written exactly as it always was
const numbering = (more: boolean): string => `${HEAD}<w:numbering ${W}>${['•', '○', '▪', '–', '→', '✓'].slice(0, more ? 6 : 3).map((c, i) => `<w:abstractNum w:abstractNumId="${i}"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${c}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>`).join('')}${[1, 2, 3, 4, 5, 6].slice(0, more ? 6 : 3).map((n) => `<w:num w:numId="${n}"><w:abstractNumId w:val="${n - 1}"/></w:num>`).join('')}</w:numbering>`;
// ---- her page setup: margins (the screen's own 0.684 and 1.526 inch), the head and the foot
const MARGIN: Record<PageSetup['margins'], number> = { normal: 1440, narrow: 985, wide: 2197 };
const FIELD = '<w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple>';
/** The head or the foot of one setup: her line (centred, small), then the page number where she put it. A foot with only a centred number is the file's first foot, written as it always was. Null: nothing stands there. */
function edge(kind: 'head' | 'foot', s: PageSetup): string | null {
  const text = (kind === 'head' ? s.headers : s.footers);
  const mine = s.pageNumbers.on && (kind === 'head') === (s.pageNumbers.placement === 'top-right');
  const ps: string[] = [];
  if (text.on && text.text) ps.push(`<w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t xml:space="preserve">${esc(text.text)}</w:t></w:r></w:p>`);
  if (mine) ps.push(`<w:p><w:pPr>${ps.length || kind === 'head' ? '<w:spacing w:after="0"/>' : ''}<w:jc w:val="${s.pageNumbers.placement === 'bottom-center' ? 'center' : 'right'}"/></w:pPr>${FIELD}</w:p>`);
  if (!ps.length) return null;
  const tag = kind === 'head' ? 'hdr' : 'ftr';
  return `${HEAD}<w:${tag} ${W}>${ps.join('')}</w:${tag}>`;
}
const sectPr = (s: PageSetup, refs: string, endnotes: boolean): string => `<w:sectPr>${refs}${endnotes ? '<w:endnotePr><w:numFmt w:val="lowerRoman"/></w:endnotePr>' : ''}<w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="${MARGIN[s.margins]}" w:right="${MARGIN[s.margins]}" w:bottom="${MARGIN[s.margins]}" w:left="${MARGIN[s.margins]}" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>`;
const document = (body: string, last: string): string => `${HEAD}<w:document ${W}><w:body>${body}${last}</w:body></w:document>`;
const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
const TYPES = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${WORD}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${WORD}.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${WORD}.numbering+xml"/></Types>`;
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const rels = (list: Array<[string, string]>): string => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([type, target], i) => `<Relationship Id="rId${i + 1}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`;

export const DOCX_MIME = `${WORD}.document`;

/** The Word file for the Sections chosen (`ids` null: every one), in the Page's own order. Nothing chosen: no file (null). The arguments are Publish's own. */
export function proseDocx(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null): Uint8Array | null {
  const doc = proseDocWithNotes(title, parts, ids, plan, attach);
  if (!doc) return null;
  // each setup's foot and head, one part for each different one (two setups that print alike share it)
  const feet: string[] = [], heads: string[] = [];
  // Word gives a Section with no head or foot the one before's, so once any Section has one, every other says plainly that it has none
  const own = doc.pages.map((s) => ({ foot: edge('foot', s), head: edge('head', s) }));
  const none = (tag: 'hdr' | 'ftr'): string => `${HEAD}<w:${tag} ${W}><w:p><w:pPr><w:spacing w:after="0"/></w:pPr></w:p></w:${tag}>`;
  if (own.some((o) => o.foot)) own.forEach((o) => { o.foot ??= none('ftr'); });
  if (own.some((o) => o.head)) own.forEach((o) => { o.head ??= none('hdr'); });
  const slot = (list: string[], xml: string | null): number => (xml === null ? -1 : (list.includes(xml) ? list : (list.push(xml), list)).indexOf(xml));
  const where = own.map((o) => ({ foot: slot(feet, o.foot), head: slot(heads, o.head) }));
  const rid = (kind: 'foot' | 'head', i: number): string => `rId${3 + i + (kind === 'head' ? feet.length : 0)}`;
  const refs = doc.pages.map((_, k) => `${where[k].head >= 0 ? `<w:headerReference w:type="default" r:id="${rid('head', where[k].head)}"/>` : ''}${where[k].foot >= 0 ? `<w:footerReference w:type="default" r:id="${rid('foot', where[k].foot)}"/>` : ''}`);
  const sect = (k: number, last: boolean): string => sectPr(doc.pages[k], refs[k], last && doc.endnotes.length > 0);
  // a setup's last paragraph carries the break to the next (Word's own section break, on a new page); the document's last setup ends the body
  const lastOf = (k: number): number => { let at = -1; doc.blocks.forEach((b, i) => { if ((b.sec ?? 0) === k) at = i; }); return at; };
  const breaks = new Map<number, string>(doc.pages.slice(0, -1).map((_, k) => [lastOf(k), sect(k, false)]));
  const body = doc.blocks.map((b, i) => para(b, Math.round(doc.pages[b.sec ?? 0].lineSpacing * 240), breaks.get(i))).join('');
  const notes = (['footnote', 'endnote'] as const).map((kind) => ({ kind, list: kind === 'footnote' ? doc.footnotes : doc.endnotes, file: NOTE_KINDS[kind].file })).filter((n) => n.list.length > 0);
  const enc = new TextEncoder();
  const files: Array<[string, string]> = [
    ['[Content_Types].xml', TYPES.replace('</Types>', `${feet.map((_, i) => `<Override PartName="/word/footer${i + 1}.xml" ContentType="${WORD}.footer+xml"/>`).join('')}${heads.map((_, i) => `<Override PartName="/word/header${i + 1}.xml" ContentType="${WORD}.header+xml"/>`).join('')}${notes.map((n) => `<Override PartName="/word/${n.file}.xml" ContentType="${WORD}.${n.file}+xml"/>`).join('')}</Types>`)],
    ['_rels/.rels', rels([['officeDocument', 'word/document.xml']])],
    ['word/_rels/document.xml.rels', rels([['styles', 'styles.xml'], ['numbering', 'numbering.xml'], ...feet.map((_, i): [string, string] => ['footer', `footer${i + 1}.xml`]), ...heads.map((_, i): [string, string] => ['header', `header${i + 1}.xml`]), ...notes.map((n): [string, string] => [n.file, `${n.file}.xml`])])],
    ['word/document.xml', document(body, sect(doc.pages.length - 1, true))],
    ['word/styles.xml', styles().replace('</w:styles>', `${notes.map((n) => noteStyles(n.kind)).join('')}</w:styles>`)],
    ['word/numbering.xml', numbering(doc.blocks.some((b) => (b.bullet ?? 0) > 3))],
    ...feet.map((x, i): [string, string] => [`word/footer${i + 1}.xml`, x]),
    ...heads.map((x, i): [string, string] => [`word/header${i + 1}.xml`, x]),
    ...notes.map((n): [string, string] => [`word/${n.file}.xml`, notesXml(n.kind, n.list)]),
  ];
  return zipStore(files.map(([name, text]) => ({ name, data: enc.encode(text) })));
}
