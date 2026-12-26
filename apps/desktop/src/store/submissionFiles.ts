// AS A SUBMISSION, THE TWO FILES (store/submission.ts arranges her words; this writes them). US Letter, one-inch margins, 12 pt, double spaced as Word sets each face,
// nothing between paragraphs, no rule against a lone line at a page's head or foot. The PDF is set by the prose setter (store/prosePdf.ts) and the Word file written with
// the prose writer's own paragraphs, notes, lists and pictures (store/proseDocx.ts). Loaded when she asks for it.
import { zipStore } from './zipStore';
import { HEAD, NOTE_KINDS, REL, TYPES, W, WORD, documentXml, figureXml, noteStyles, notesXml, numbering, onNewPage, para, rels, run, wordLists } from './proseDocx';
import { manuscriptPages, type Measure, type PdfPage, type ProsePdf } from './prosePdf';
import { CHAR_PT, measureText, missingGlyphs, writePdf, type PdfFont } from './pdfWriter';
import type { Block } from './proseDoc';
import type { Manuscript } from './submission';

// in points from the foot of the sheet: the first line's baseline, the running head's, a chapter's (a third down), and the right margin
const TOP = 711, HEAD_Y = 747, CHAPTER_Y = 528, RIGHT = 540;
/** The room above the title, in points, under her contact lines: the title stands about the middle of the sheet. The PDF and the Word file take the same number. */
const aboveTitle = (m: Manuscript): number => Math.max(24, 300 - 13.8 * (m.doc.blocks.find((b) => b.single)?.lines.length ?? 1));

/** The manuscript's pages, set: what the window draws and the PDF is written from. `fonts`: Courier Prime's eight, or the Times face's, in the prose PDF's order. */
export function submissionLayout(m: Manuscript, fonts: readonly PdfFont[]): PdfPage[] {
  const courier = m.face === 'courier';
  const pitch = courier ? 24 : 27.6;
  const measure: Measure | null = courier ? null : (text, size, from) => measureText(fonts, text, size, from);
  const width = (text: string): number => (measure ? measure(text, 12) : [...text].length * CHAR_PT);
  const room = (b: Block): number | undefined => (b.place === 'title' ? aboveTitle(m) : b.place === 'chapter' ? TOP - CHAPTER_Y : b.place === 'gap' ? pitch : undefined);
  const single = courier ? 15.3 : 13.8;   // Word's own single line in each face
  const blocks = m.doc.blocks.map((b) => ({ ...b, ...(b.single ? { step: single } : {}), ...(room(b) === undefined ? {} : { drop: room(b) }) }));
  const pages = manuscriptPages({ ...m.doc, blocks, pages: m.doc.pages.map((s) => ({ ...s, lineSpacing: pitch / 12 })) }, measure);
  const right = (page: number, text: string, y: number) => pages[page].runs.push({ x: RIGHT - width(text), y, text, fonts: [0, 1] });
  right(0, m.words, TOP);
  // the running head from page 2; a book's Title Page is not counted, so its first chapter is page 1
  pages.forEach((_, i) => { if (i) right(i, `${m.head}${m.book ? i : i + 1}`, HEAD_Y); });
  const family = courier ? {} : { family: "'Tinos', 'Times New Roman', serif" };
  return pages.map((p) => ({ ...p, ...family }));
}

/** The manuscript as a PDF. `missing`: the face lacks these characters, so there is no file. */
export function submissionPdf(m: Manuscript, fonts: PdfFont[]): ProsePdf {
  const pages = submissionLayout(m, fonts);
  const missing = missingGlyphs(fonts.slice(0, 2), pages.flatMap((p) => p.runs.map((r) => r.text)));
  if (missing.length) return { missing };
  return { bytes: writePdf(pages.map((p) => p.runs), fonts, pages.map((p) => p.rules), pages.map((p) => p.images ?? [])), pages };
}

/** The manuscript as a Word file. */
export function submissionDocx(m: Manuscript): Uint8Array {
  const courier = m.face === 'courier';
  const face = courier ? 'Courier Prime' : 'Times New Roman';
  // Word's own Double for Times; Courier Prime's Double is far looser than a typed page, so it is set at exactly 24 pt
  const line = courier ? 'w:line="480" w:lineRule="exact"' : 'w:line="480" w:lineRule="auto"';
  const single = '<w:spacing w:after="0" w:line="240" w:lineRule="auto"/>';
  // the room above a block, in twips: the title about the middle, a chapter a third down, one blank line
  const above = (b: Block): number => (b.place === 'title' ? Math.round(aboveTitle(m) * 20) : b.place === 'chapter' ? 3600 : b.place === 'gap' ? (courier ? 480 : 552) : 0);
  const size = '<w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>';
  const endPr = m.doc.endnotes.length ? '<w:endnotePr><w:numFmt w:val="lowerRoman"/></w:endnotePr>' : '';
  // rId3 is the running head, rId4 the empty one (document.xml.rels, below)
  const titleSect = `<w:sectPr><w:headerReference w:type="default" r:id="rId4"/>${size}</w:sectPr>`;
  const lastSect = m.book
    ? `<w:sectPr><w:headerReference w:type="default" r:id="rId3"/>${endPr}${size}<w:pgNumType w:start="1"/></w:sectPr>`
    : `<w:sectPr><w:headerReference w:type="default" r:id="rId3"/><w:headerReference w:type="first" r:id="rId4"/>${endPr}${size}<w:titlePg/></w:sectPr>`;
  const lastTitle = m.book ? m.doc.blocks.map((b) => b.sec ?? 0).lastIndexOf(0) : -1;
  const lists = wordLists(m.doc.blocks);
  const images: Uint8Array[] = [];
  let counted = false;
  const written = (b: Block, i: number): string => {
    const sect = i === lastTitle ? titleSect : '';
    if (b.figure) { const xml = figureXml(b.figure, 240, 9360, images); return sect ? `${xml}<w:p><w:pPr>${sect}</w:pPr></w:p>` : xml.endsWith('</w:tbl>') ? `${xml}<w:p/>` : xml; }
    let out: Block = { ...b, spacing: b.single ? single : `<w:spacing${above(b) ? ` w:before="${above(b)}"` : ''} w:after="${(b.more ?? 0) * (courier ? 480 : 552)}" ${line}/>` };   // (a poem's white space, a line of hers for each)
    // her first line of contact carries the word count at the right margin
    if (b.single && !counted) { counted = true; out = { ...out, tabStop: 9360, lines: [[...(b.lines[0] ?? []), { text: `\t${m.words}` }], ...b.lines.slice(1)] }; }
    return para(out, 480, sect, b.num ? lists.get(b.num.run)?.numId ?? null : null, 9360);
  };
  const body = m.doc.blocks.map((b, i) => {
    const xml = written(b, i), starts = i > 0 && (m.doc.blocks[i - 1].sec ?? 0) !== (b.sec ?? 0);
    return i && b.fresh && !starts ? onNewPage(xml) : xml;   // a new section starts its own page
  }).join('');
  const header = (xml: string, jc: string) => `${HEAD}<w:hdr ${W}><w:p><w:pPr>${single}${jc}</w:pPr>${xml}</w:p></w:hdr>`;
  const head = header(`${m.head ? run({ text: m.head }) : ''}<w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple>`, '<w:jc w:val="right"/>');
  const notes = (['footnote', 'endnote'] as const).map((kind) => ({ kind, list: kind === 'footnote' ? m.doc.footnotes : m.doc.endnotes, file: NOTE_KINDS[kind].file })).filter((n) => n.list.length > 0);
  const headings = [1, 2, 3, 4, 5, 6].map((n) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="${n - 1}"/></w:pPr></w:style>`).join('');
  const styles = `${HEAD}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${face}" w:hAnsi="${face}" w:cs="${face}"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:widowControl w:val="0"/><w:spacing w:after="0" ${line}/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${headings}<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="720" w:right="720"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/></w:style>${notes.map((n) => noteStyles(n.kind)).join('')}</w:styles>`;
  // a computer without Courier Prime uses Courier New, which every Word has
  const fontTable = courier ? `${HEAD}<w:fonts ${W}><w:font w:name="Courier Prime"><w:altName w:val="Courier New"/><w:family w:val="modern"/><w:pitch w:val="fixed"/></w:font></w:fonts>` : '';
  const parts: Array<[string, string]> = [['header1.xml', `${WORD}.header+xml`], ['header2.xml', `${WORD}.header+xml`], ...notes.map((n): [string, string] => [`${n.file}.xml`, `${WORD}.${n.file}+xml`]), ...(fontTable ? [['fontTable.xml', `${WORD}.fontTable+xml`] as [string, string]] : [])];
  const overrides = parts.map(([name, type]) => `<Override PartName="/word/${name}" ContentType="${type}"/>`).join('');
  const links = rels([['styles', 'styles.xml'], ['numbering', 'numbering.xml'], ['header', 'header1.xml'], ['header', 'header2.xml'], ...notes.map((n): [string, string] => [n.file, `${n.file}.xml`]), ...(fontTable ? [['fontTable', 'fontTable.xml'] as [string, string]] : [])]);
  const pictures = images.map((_, i) => `<Relationship Id="rIdImg${i + 1}" Type="${REL}/image" Target="media/image${i + 1}.jpeg"/>`).join('');
  const files: Array<[string, string]> = [
    ['[Content_Types].xml', TYPES.replace('</Types>', `${overrides}${images.length ? '<Default Extension="jpeg" ContentType="image/jpeg"/>' : ''}</Types>`)],
    ['_rels/.rels', rels([['officeDocument', 'word/document.xml']])],
    ['word/_rels/document.xml.rels', links.replace('</Relationships>', `${pictures}</Relationships>`)],
    ['word/document.xml', documentXml(body, lastSect)],
    ['word/styles.xml', styles],
    ['word/numbering.xml', numbering(m.doc.blocks.some((b) => (b.bullet ?? 0) > 3), [...lists.values()])],
    ['word/header1.xml', head],
    ['word/header2.xml', header('', '')],
    ...notes.map((n): [string, string] => [`word/${n.file}.xml`, notesXml(n.kind, n.list)]),
    ...(fontTable ? [['word/fontTable.xml', fontTable] as [string, string]] : []),
  ];
  const enc = new TextEncoder();
  return zipStore([...files.map(([name, text]) => ({ name, data: enc.encode(text) })), ...images.map((data, i) => ({ name: `word/media/image${i + 1}.jpeg`, data: new Uint8Array(data) }))]);
}
