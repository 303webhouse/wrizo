import { zipStore } from './zipStore';
import type { PubAttach, PubPlan } from '../reorg/publishingText';
import { proseDocWithNotes, type Block, type DocxPart, type Seg } from './proseDoc';

// WORD (.docx) FOR PROSE (D7; Fable accepted the plan Dec 2, 3:00 am: no package - a .docx is a zip of a few XML files, written here by hand and escaped, zipped by store/zipStore.ts; US Letter, one-inch
// margins, a page number in the foot, and nothing she did not write: no author, no comments, no tracked changes, no date). Her footnotes and endnotes are Word's own notes (Fable, Dec 3, 3:18 am). Pure: no store, no React. What goes in the file, and in what order, is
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

function para(b: Block): string {
  const style = b.heading ? `Heading${b.heading}` : b.quote ? 'Quote' : b.bullet || b.list ? 'ListParagraph' : '';
  const left = b.block ? b.block * 720 : b.depth ? b.depth * 360 : 0;
  const first = b.tabs ? b.tabs * 720 : 0;
  const p: string[] = [];
  if (style) p.push(`<w:pStyle w:val="${style}"/>`);
  if (b.bullet) p.push(`<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${b.bullet}"/></w:numPr>`);
  if (left || first) p.push(`<w:ind${left ? ` w:left="${left}"` : ''}${first ? ` w:firstLine="${first}"` : ''}/>`);
  if (b.align) p.push(`<w:jc w:val="${b.align}"/>`);
  const runs = b.lines.map((line, i) => (i ? run({ text: '\n' }) : '') + line.map(run).join('')).join('');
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
const numbering = (): string => `${HEAD}<w:numbering ${W}>${['•', '○', '▪'].map((c, i) => `<w:abstractNum w:abstractNumId="${i}"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${c}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>`).join('')}${[1, 2, 3].map((n) => `<w:num w:numId="${n}"><w:abstractNumId w:val="${n - 1}"/></w:num>`).join('')}</w:numbering>`;
const footer = (): string => `${HEAD}<w:ftr ${W}><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>`;
const document = (body: string, endnotes: boolean): string => `${HEAD}<w:document ${W}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/>${endnotes ? '<w:endnotePr><w:numFmt w:val="lowerRoman"/></w:endnotePr>' : ''}<w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
const TYPES = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${WORD}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${WORD}.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${WORD}.numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="${WORD}.footer+xml"/></Types>`;
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const rels = (list: Array<[string, string]>): string => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([type, target], i) => `<Relationship Id="rId${i + 1}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`;

export const DOCX_MIME = `${WORD}.document`;

/** The Word file for the Sections chosen (`ids` null: every one), in the Page's own order. Nothing chosen: no file (null). The arguments are Publish's own. */
export function proseDocx(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null): Uint8Array | null {
  const doc = proseDocWithNotes(title, parts, ids, plan, attach);
  if (!doc) return null;
  const notes = (['footnote', 'endnote'] as const).map((kind) => ({ kind, list: kind === 'footnote' ? doc.footnotes : doc.endnotes, file: NOTE_KINDS[kind].file })).filter((n) => n.list.length > 0);
  const enc = new TextEncoder();
  const files: Array<[string, string]> = [
    ['[Content_Types].xml', TYPES.replace('</Types>', `${notes.map((n) => `<Override PartName="/word/${n.file}.xml" ContentType="${WORD}.${n.file}+xml"/>`).join('')}</Types>`)],
    ['_rels/.rels', rels([['officeDocument', 'word/document.xml']])],
    ['word/_rels/document.xml.rels', rels([['styles', 'styles.xml'], ['numbering', 'numbering.xml'], ['footer', 'footer1.xml'], ...notes.map((n): [string, string] => [n.file, `${n.file}.xml`])])],
    ['word/document.xml', document(doc.blocks.map(para).join(''), doc.endnotes.length > 0)],
    ['word/styles.xml', styles().replace('</w:styles>', `${notes.map((n) => noteStyles(n.kind)).join('')}</w:styles>`)],
    ['word/numbering.xml', numbering()],
    ['word/footer1.xml', footer()],
    ...notes.map((n): [string, string] => [`word/${n.file}.xml`, notesXml(n.kind, n.list)]),
  ];
  return zipStore(files.map(([name, text]) => ({ name, data: enc.encode(text) })));
}
