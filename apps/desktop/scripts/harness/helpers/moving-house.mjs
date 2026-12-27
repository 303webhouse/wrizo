// EXPORT: MOVING HOUSE (Fable, Dec 26, 10:16 pm: "Take ten files as writers really have them"). The files are made here, in the harness, each the way its own program writes
// it, so nothing of anyone's work is in the repo and every trait a check asks for is known by where it was put. One small story of our own, "The Salt Road".
//   word       a novel in Word with heading styles          plain     one without them: chapters centered or in capitals
//   edited     one with an editor's comments and changes     gdocs     one saved from Google Docs (and its zipped web page, `gdocsWeb`)
//   scriv      a Scrivener project, zipped                  fdx       a Final Draft script
//   fountain   a Fountain script                             rtf       an old Rich Text file
//   txtBlank / txtIndent   plain text with a hard return at every line's end (blank lines between paragraphs, or indents and none)
//   notes      a folder of Markdown notes                    epub / epubOwn   an e-book of hers (another program's way, and this app's own)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sample as scrivSample, zipOf, uuid as scrivId } from './scriv-sample.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PNG = new Uint8Array(fs.readFileSync(path.join(HERE, '..', 'fixtures', 'import', 'harbor.png')));
const enc = (s) => new TextEncoder().encode(s);
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const zip = (entries) => zipOf(new Map(entries.map(([n, b]) => [n, typeof b === 'string' ? enc(b) : b])));

// ---- the story ------------------------------------------------------------------------------------------------------------------------------------------------------------
export const TITLE = 'The Salt Road';
export const AUTHOR = 'R. Alder';
export const CHAPTERS = ['The Tide Gate', 'Salt', 'The Lighthouse', 'Home'];
export const WORDS = {
  one: 'The road ran white between the marsh and the sea, and Inés walked it every morning before the gulls were up.',
  italic: ['She had once crewed on the ', 'Marigold', ', and she still said the name as if it were a ', 'person', '.'],
  note1: 'The Marigold was a coastal schooner, broken up in 1922.',
  note2: 'Local people call the causeway the salt road.',
  afterBreak: 'By noon the tide had taken the causeway, and nobody could cross until evening.',
  afterRoom: 'In the evening the lamp man came out, as he always did, with his long pole and his bad knee.',
  two: 'Salt got into everything: the bread, the sheets, the pages of the ledger she kept for the harbor.',
  dialogue: ['“You’ll ruin your eyes,” said Tom.', '“They’re ruined,” she said.', '“Then you’ll ruin them more.”'],
  three: 'The lighthouse had been dark since spring — the keeper gone to his daughter in the city.',
  four: 'When she came home the kettle was still warm, and the door was open, and she was not afraid.',
  poem: [['The tide comes in', 'and takes the road,', 'and gives it back'], ['as if it were', 'a borrowed thing.']],
};

// ---- Word ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const W_NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const t = (s) => `<w:t xml:space="preserve">${xml(s)}</w:t>`;
const r = (s, rPr = '') => `<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ''}${t(s)}</w:r>`;
const p = (inner, pPr = '') => `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${inner}</w:p>`;
const style = (name) => `<w:pStyle w:val="${name}"/>`;
const empty = (pPr = '') => p('', pPr);
const pageBreak = () => p('<w:r><w:br w:type="page"/></w:r>');
const noteRef = (id) => `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="${id}"/></w:r>`;
const drawing = (rid, name, descr) => `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="3048000" cy="2286000"/><wp:docPr id="1" name="${name}" descr="${xml(descr)}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="3048000" cy="2286000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const styleDef = (id, name, pPr = '', rPr = '', based = '') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/>${based ? `<w:basedOn w:val="${based}"/>` : ''}<w:pPr>${pPr}</w:pPr><w:rPr>${rPr}</w:rPr></w:style>`;
const STYLES = `<?xml version="1.0" encoding="UTF-8"?><w:styles ${W_NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman"/></w:rPr></w:rPrDefault></w:docDefaults>`
  + styleDef('Normal', 'Normal', '<w:spacing w:after="0" w:line="480" w:lineRule="auto"/><w:ind w:firstLine="720"/>')
  + styleDef('Title', 'Title', '<w:jc w:val="center"/>', '<w:sz w:val="56"/>') + styleDef('Subtitle', 'Subtitle', '<w:jc w:val="center"/>', '<w:i/>')
  + styleDef('Heading1', 'heading 1', '<w:keepNext/><w:pageBreakBefore/><w:jc w:val="center"/><w:ind w:firstLine="0"/><w:outlineLvl w:val="0"/>', '<w:b/>', 'Normal')
  + styleDef('NoSpacing', 'No Spacing', '<w:spacing w:after="0" w:line="240" w:lineRule="auto"/>')
  + `<w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style></w:styles>`;
const footnotesXml = (notes) => `<?xml version="1.0" encoding="UTF-8"?><w:footnotes ${W_NS}><w:footnote w:type="separator" w:id="-1">${p('<w:r><w:separator/></w:r>')}</w:footnote><w:footnote w:type="continuationSeparator" w:id="0">${p('<w:r><w:continuationSeparator/></w:r>')}</w:footnote>${notes.map((n, i) => `<w:footnote w:id="${i + 1}">${p(`<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteRef/></w:r>${r(` ${n}`)}`)}</w:footnote>`).join('')}</w:footnotes>`;

/** A Word package: the body, its notes, comments and pictures. */
function docx(body, { notes = [WORDS.note1, WORDS.note2], comments = [], styles = STYLES, extra = [] } = {}) {
  const rels = [`<Relationship Id="rId1" Type="${REL}/styles" Target="styles.xml"/>`, `<Relationship Id="rId2" Type="${REL}/footnotes" Target="footnotes.xml"/>`, `<Relationship Id="rId3" Type="${REL}/image" Target="media/image1.png"/>`, ...(comments.length ? [`<Relationship Id="rId4" Type="${REL}/comments" Target="comments.xml"/>`] : [])];
  return zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/></Types>'],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/document.xml', `<?xml version="1.0" encoding="UTF-8"?><w:document ${W_NS}><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/></w:sectPr></w:body></w:document>`],
    ['word/styles.xml', styles],
    ['word/footnotes.xml', footnotesXml(notes)],
    ['word/_rels/document.xml.rels', `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`],
    ['word/media/image1.png', PNG],
    ...(comments.length ? [['word/comments.xml', `<?xml version="1.0" encoding="UTF-8"?><w:comments ${W_NS}>${comments.map((c, i) => `<w:comment w:id="${i}" w:author="E. Ditor" w:date="2026-12-01T10:00:00Z">${p(r(c))}</w:comment>`).join('')}</w:comments>`]] : []),
    ...extra,
  ]);
}
const ITALIC = () => r(WORDS.italic[0]) + r(WORDS.italic[1], '<w:i/><w:iCs/>') + r(WORDS.italic[2]) + r(WORDS.italic[3], '<w:i/><w:iCs/>') + r(WORDS.italic[4]);
/** Her poem as Word writers set one: a line a paragraph, No Spacing, set in; a blank paragraph between stanzas. */
const POEM_WORD = () => WORDS.poem.map((st) => st.map((l) => p(r(l), `${style('NoSpacing')}<w:ind w:left="1440" w:firstLine="0"/>`)).join('')).join(empty(`${style('NoSpacing')}<w:ind w:left="1440" w:firstLine="0"/>`));

export function word() {
  const head = (s) => p(r(s), style('Heading1'));
  return docx([
    p(r(TITLE), style('Title')), p(r(`by ${AUTHOR}`), style('Subtitle')), pageBreak(),
    head(CHAPTERS[0]), p(r(WORDS.one) + noteRef(2)), p(ITALIC() + noteRef(1)), p(r('* * *'), '<w:jc w:val="center"/><w:ind w:firstLine="0"/>'), p(r(WORDS.afterBreak)), empty(), p(r(WORDS.afterRoom)),
    head(CHAPTERS[1]), p(r(WORDS.two)), ...WORDS.dialogue.map((d) => p(r(d))), p(drawing('rId3', 'Picture 1', 'The harbor at dusk'), '<w:jc w:val="center"/><w:ind w:firstLine="0"/>'), POEM_WORD(),
    head(CHAPTERS[2]), p(r(WORDS.three)),
    head(CHAPTERS[3]), p(r(WORDS.four)),
  ].join(''));
}

/** A typed novel whose front, before CHAPTER ONE, is as given: [words, { center, style }] a line, [null] a page break. */
export function front(lines) {
  const hers = ([s, o = {}]) => (s === null ? pageBreak() : p(s ? r(s) : '', `${o.style ? style(o.style) : ''}${o.center ? '<w:jc w:val="center"/>' : ''}`));
  const head = (s) => p(r(s), '<w:jc w:val="center"/><w:ind w:firstLine="0"/>');
  return docx([...lines.map(hers), head('CHAPTER ONE'), p(r(WORDS.one)), pageBreak(), head('CHAPTER TWO'), p(r(WORDS.two))].join(''));
}

/** No heading styles at all: chapter heads centered or in capitals, some after a page break, one pushed there with Enter, one only a number. */
export function plain() {
  const centered = (s, rPr = '') => p(r(s, rPr), '<w:jc w:val="center"/><w:ind w:firstLine="0"/>');
  const body = (s) => p(r(s));
  return docx([
    empty(), empty(), empty(), centered(TITLE.toUpperCase(), '<w:b/>'), centered(`by ${AUTHOR}`), pageBreak(),
    centered('CHAPTER ONE', '<w:b/>'), empty(), body(WORDS.one) , p(ITALIC()), centered('#'), body(WORDS.afterBreak), empty(), body(WORDS.afterRoom),
    empty(), empty(), empty(), empty(), empty(), empty(), centered('CHAPTER TWO', '<w:b/>'), empty(), body(WORDS.two), ...WORDS.dialogue.map(body), POEM_WORD(),
    pageBreak(), centered('THE LIGHTHOUSE'), empty(), body(WORDS.three),
    pageBreak(), centered('4'), empty(), body(WORDS.four),
  ].join(''));
}

export const EDIT = { kept: 'She walked the salt road ', added: 'slowly, ', cut: 'quickly ', end: 'every morning.', comments: ['Is “slowly” right for her here?', 'Cut this whole line?'] };
/** An editor's copy: two comments, words added and taken out, a paragraph added, one removed, two joined. */
export function edited() {
  const ins = (s) => `<w:ins w:id="10" w:author="E. Ditor" w:date="2026-12-02T10:00:00Z">${r(s)}</w:ins>`;
  const del = (s) => `<w:del w:id="11" w:author="E. Ditor" w:date="2026-12-02T10:00:00Z"><w:r><w:delText xml:space="preserve">${xml(s)}</w:delText></w:r></w:del>`;
  const commented = (id, inner) => `<w:commentRangeStart w:id="${id}"/>${inner}<w:commentRangeEnd w:id="${id}"/><w:r><w:commentReference w:id="${id}"/></w:r>`;
  return docx([
    p(r(CHAPTERS[0]), style('Heading1')),
    p(r(EDIT.kept) + commented(0, ins(EDIT.added)) + del(EDIT.cut) + r(EDIT.end)),
    p(ins('A line the editor added.'), '<w:rPr><w:ins w:id="12" w:author="E. Ditor"/></w:rPr>'),
    p(del('A line the editor took out.'), '<w:rPr><w:del w:id="13" w:author="E. Ditor"/></w:rPr>'),
    p(r('Two halves of '), '<w:rPr><w:del w:id="14" w:author="E. Ditor"/></w:rPr>'), p(commented(1, r('one paragraph.'))),
  ].join(''), { notes: [], comments: EDIT.comments });
}

/** As Google Docs writes a .docx: its own style ids, every look said both ways, an empty run here and there, page breaks in runs of their own. */
export function gdocs() {
  const RTL = '<w:rtl w:val="0"/>';
  const g = (s, more = '') => r(s, `${more}${RTL}`);
  const gp = (inner, pPr = '') => p(inner, `${pPr}<w:rPr/>`);
  const styles = `<?xml version="1.0" encoding="UTF-8"?><w:styles ${W_NS}>` + styleDef('Normal', 'normal') + styleDef('Title', 'Title', '<w:keepNext w:val="1"/>', '<w:sz w:val="52"/>', 'Normal')
    + styleDef('Heading1', 'heading 1', '<w:keepNext w:val="1"/><w:spacing w:before="400" w:after="120"/>', '<w:sz w:val="40"/>', 'Normal') + '</w:styles>';
  const i = '<w:i w:val="1"/><w:iCs w:val="1"/>';
  const br = () => gp('<w:r><w:rPr><w:rtl w:val="0"/></w:rPr><w:br w:type="page"/></w:r>');
  const blank = () => gp('<w:r><w:rPr><w:rtl w:val="0"/></w:rPr></w:r>');
  const indent = '<w:spacing w:line="480" w:lineRule="auto"/><w:ind w:firstLine="720"/>';
  const b = (s) => gp(g(s, '<w:b w:val="0"/>'), indent);
  return docx([
    gp(g(TITLE), `${style('Title')}<w:jc w:val="center"/>`), br(),
    gp(g(CHAPTERS[0]), style('Heading1')), b(WORDS.one) , gp(g(WORDS.italic[0]) + g(WORDS.italic[1], i) + g(WORDS.italic[2]) + g(WORDS.italic[3], i) + g(WORDS.italic[4]) + noteRef(1), indent), blank(), b(WORDS.afterBreak), blank(), gp(g('* * *'), '<w:jc w:val="center"/>'), b(WORDS.afterRoom),
    br(), gp(g(CHAPTERS[1]), style('Heading1')), b(WORDS.two), ...WORDS.dialogue.map(b),
    blank(), ...WORDS.poem.flatMap((st, k) => [...(k ? [blank()] : []), ...st.map((l) => gp(g(l), '<w:ind w:left="1440" w:firstLine="0"/>'))]), blank(),
    b(WORDS.four),
  ].join(''), { notes: [WORDS.note1], styles });
}

/** Google Docs' "Web Page (.html, zipped)": one page and its pictures in a folder. */
export function gdocsWeb() {
  const html = `<html><head><meta content="text/html; charset=UTF-8" http-equiv="content-type"><style type="text/css">.c0{font-weight:400}.c1{font-style:italic}.title{font-size:26pt}</style></head><body class="doc-content">`
    + `<p class="title"><span>${TITLE}</span></p><h1 id="h.1"><span>${CHAPTERS[0]}</span></h1><p><span class="c0">${WORDS.one}</span></p><p><span>${WORDS.italic[0]}</span><span class="c1">${WORDS.italic[1]}</span><span>${WORDS.italic[2]}${WORDS.italic[3]}${WORDS.italic[4]}</span></p>`
    + `<p><span><img alt="The harbor" src="images/image1.png" style="width: 320px; height: 240px;"></span></p><h1><span>${CHAPTERS[1]}</span></h1><p><span>${WORDS.two}</span></p></body></html>`;
  return zip([['TheSaltRoad.html', html], ['images/image1.png', PNG]]);
}

// ---- Scrivener ------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The brief's own sample project (helpers/scriv-sample.mjs), zipped as her backups are, one document given italics and a typed scene mark. */
export function scriv() {
  const files = scrivSample(3);
  const more = `\\\n\\pard\\qc #\\\n\\pard She had {\\i never} heard the sea so loud.}`;
  for (const k of files.keys()) if (k.includes(scrivId('untitled')) && k.endsWith('content.rtf')) { const t = new TextDecoder().decode(files.get(k)); files.set(k, enc(`${t.slice(0, t.lastIndexOf('}'))}${more}`)); }
  return zipOf(files);
}

// ---- scripts ----------------------------------------------------------------------------------------------------------------------------------------------------------------
export function fdx() {
  const P = (type, text, extra = '', style = '') => `<Paragraph Type="${type}"${extra}>${Array.isArray(text) ? text.map(([s, st]) => `<Text${st ? ` Style="${st}"` : ''}>${xml(s)}</Text>`).join('') : `<Text${style ? ` Style="${style}"` : ''}>${xml(text)}</Text>`}</Paragraph>`;
  return enc(`<?xml version="1.0" encoding="UTF-8" standalone="no"?><FinalDraft DocumentType="Script" Template="No" Version="5"><Content>`
    + P('Scene Heading', 'INT. HARBOR OFFICE - NIGHT', ' Number="1"') + P('Action', [['Inés bends over the ledger. The '], ['Marigold', 'Italic'], [' is on every page.']])
    + P('Character', 'INÉS') + P('Parenthetical', '(not looking up)') + P('Dialogue', 'You’ll ruin your eyes.') + P('Character', 'TOM') + P('Dialogue', 'They’re ruined.')
    + `<Paragraph><DualDialogue>${P('Character', 'INÉS')}${P('Dialogue', 'Go home.')}${P('Character', 'TOM')}${P('Dialogue', 'You go home.')}</DualDialogue></Paragraph>`
    + P('Transition', 'CUT TO:') + P('Scene Heading', 'EXT. SALT ROAD - DAWN', ' Number="2"') + P('Action', 'The tide is out.') + P('General', 'THE END', ' Alignment="Center"')
    + `</Content><TitlePage><Content>${['THE SALT ROAD', 'by', 'R. Alder'].map((s) => `<Paragraph Alignment="Center"><Text>${s}</Text></Paragraph>`).join('')}</Content></TitlePage></FinalDraft>`);
}
export function fountain() {
  return enc(['Title: The Salt Road', 'Credit: Written by', 'Author: R. Alder', 'Draft date: 12/1/2026', '', '# Act One', '', '= Inés keeps the ledger.', '', 'INT. HARBOR OFFICE - NIGHT #1#', '',
    'Inés bends over the ledger. The *Marigold* is on every page. [[check the year]]', '', 'INÉS', '(not looking up)', 'You’ll ruin your eyes.', '', 'TOM', 'They’re ruined.', '', 'INÉS', 'Go home.', '', 'TOM ^', 'You go home.', '',
    '> CUT TO:', '', '# Act Two', '', 'EXT. SALT ROAD - DAWN #2#', '', 'The tide is out.', '', '~The tide comes in and takes the road', '', '/* cut for length */', '', '> THE END <', ''].join('\n'));
}

// ---- an old Rich Text file ------------------------------------------------------------------------------------------------------------------------------------------------
const rtfText = (s) => s.replace(/[\\{}]/g, (c) => `\\${c}`).replace(/[^\x00-\x7f]/g, (c) => {
  const map = { '“': "\\'93", '”': "\\'94", '’': "\\'92", '‘': "\\'91", '—': "\\'97", 'é': "\\'e9", '–': "\\'96", '…': "\\'85" };
  return map[c] ?? `\\u${c.charCodeAt(0)}?`;
});
export function rtf() {
  const para = (s, fmt = '') => `\\pard\\plain\\fi720\\sl480\\slmult1${fmt} ${s}\\par\r\n`;
  const centered = (s) => `\\pard\\plain\\qc ${s}\\par\r\n`;
  const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  const foot = (note) => `{\\super \\chftn}{\\footnote\\pard\\plain {\\super \\chftn} ${rtfText(note)}}`;
  const poem = WORDS.poem.map((st) => st.map((l) => `\\pard\\plain\\li1440 ${rtfText(l)}\\par\r\n`).join('')).join('\\pard\\plain\\li1440\\par\r\n');
  return enc(`{\\rtf1\\ansi\\ansicpg1252\\deff0\\deflang1033{\\fonttbl{\\f0\\froman\\fcharset0 Times New Roman;}{\\f1\\fswiss\\fcharset0 Arial;}}\r\n{\\stylesheet{\\s0 Normal;}}\r\n{\\*\\generator Msftedit 5.41.15.1500;}\\viewkind4\\uc1\r\n`
    + centered(`\\b\\fs32 ${rtfText(TITLE.toUpperCase())}\\b0`) + centered(rtfText(`by ${AUTHOR}`)) + '\\page\r\n'
    + centered('\\b Chapter One\\b0') + para(rtfText(WORDS.one) + foot(WORDS.note2)) + para(`${rtfText(WORDS.italic[0])}{\\i ${rtfText(WORDS.italic[1])}}${rtfText(WORDS.italic[2])}\\i ${rtfText(WORDS.italic[3])}\\i0 ${rtfText(WORDS.italic[4])}`)
    + centered('* * *') + para(rtfText(WORDS.afterBreak)) + '\\pard\\plain\\par\r\n' + para(rtfText(WORDS.afterRoom)) + '\\page\r\n'
    + centered('\\b Chapter Two\\b0') + para(rtfText(WORDS.two)) + WORDS.dialogue.map((d) => para(rtfText(d))).join('')
    + centered(`{\\pict\\pngblip\\picw320\\pich240\\picwgoal4800\\pichgoal3600 ${hex(PNG)}}`) + poem
    + centered('{\\pict\\wmetafile8\\picw5292\\pich3969\\picwgoal3000\\pichgoal2250 0100090000039e0000000000}') + para(`${rtfText(WORDS.four)}`) + '}');
}

// ---- plain text with a hard return at every line's end --------------------------------------------------------------------------------------------------------------------
/** Her paragraph cut at 68 columns, as an old editor or a PDF copy leaves it. */
const wrap = (s, width = 68, first = '') => {
  const out = [];
  let line = first;
  for (const w of s.split(' ')) {
    if (line.trim() && line.length + 1 + w.length > width) { out.push(line); line = w; } else line = line.trim() ? `${line} ${w}` : `${line}${w}`;
  }
  if (line) out.push(line);
  return out;
};
export const LONG = {
  a: `${WORDS.one} ${WORDS.afterBreak} ${WORDS.two}`,
  b: `${WORDS.three} ${WORDS.four} She stood for a long while with her hand on the frame, listening for Tom, and hearing only the water.`,
  c: `It was the sort of evening that comes once in an autumn, when the marsh goes the color of old brass, the herons stand perfectly still, and a person could believe that nothing would ever again be asked of them.`,
};
const txtPoem = (pad) => WORDS.poem.flatMap((st, k) => [...(k ? [''] : []), ...st.map((l) => `${pad}${l}`)]);
export function txtBlank() {
  const lines = ['THE SALT ROAD', 'by R. Alder', '', '', 'CHAPTER 1', '', ...wrap(LONG.a), '', ...wrap(LONG.b), '', ...WORDS.dialogue.flatMap((d) => [d, '']), '* * *', '', ...wrap(LONG.c), '',
    'CHAPTER 2', '', ...wrap(LONG.b), '', ...txtPoem('        '), '', ...wrap(LONG.a), ''];
  return enc(lines.join('\r\n'));
}
export function txtIndent() {
  const para = (s) => wrap(s, 68, '     ');
  const lines = ['CHAPTER 1', '', ...para(LONG.a), ...para(LONG.b), ...WORDS.dialogue.map((d) => `     ${d}`), '', '                              #', '', ...para(LONG.c),
    '', 'CHAPTER 2', '', ...para(LONG.b), '', ...txtPoem('          '), '', ...para(LONG.a), ''];
  return enc(lines.join('\r\n'));
}

// ---- a folder of notes ------------------------------------------------------------------------------------------------------------------------------------------------------
export function notes() {
  return [
    { path: 'Characters/Inés.md', text: '---\naliases: [Ines]\ntags: [keeper]\nage: 34\n---\n# Inés\n\nKeeps the harbor ledger. Once crewed on the _Marigold_ with [[Tom Reed|Tom]].\n\n![[ines.png]]\n' },
    { path: 'Characters/Tom Reed.md', text: 'The lamp man. A **bad knee** and a *long* pole. See [[Inés]].\n' },
    { path: 'Places/The Salt Road.md', text: 'The causeway[^1].\n\n[^1]: Under water at high tide.\n' },
    { path: 'Drafts/The Tide Gate.md', text: `# The Tide Gate\n\n${WORDS.one}\n\n* * *\n\n${WORDS.afterBreak}\n\n> The tide comes in\n> and takes the road,\n` },
    { path: 'Attachments/ines.png', text: '' },
    { path: 'Ideas.md', text: '- [ ] a storm in chapter three\n- [x] the ledger\n\n==the best line==\n\n%%not for readers%%\n' },
  ];
}

// ---- e-books ------------------------------------------------------------------------------------------------------------------------------------------------------------------
const XHTML = (title, body) => `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en"><head><title>${xml(title)}</title><link rel="stylesheet" type="text/css" href="../Styles/book.css"/></head><body>${body}</body></html>`;
/** An EPUB 3 as a compiling program writes one: folders, a stylesheet with italics in a class, a cover, a title page, a copyright page, a contents page, footnotes as asides. */
export function epub() {
  const chapters = [
    `<h1>${CHAPTERS[0]}</h1><p>${WORDS.one}<a epub:type="noteref" href="#fn1" id="ref1"><sup>1</sup></a></p><p>${WORDS.italic[0]}<em>${WORDS.italic[1]}</em>${WORDS.italic[2]}<span class="em">${WORDS.italic[3]}</span>${WORDS.italic[4]}</p><hr/><p>${WORDS.afterBreak}</p><aside epub:type="footnote" id="fn1"><p><a href="#ref1">1.</a> ${WORDS.note2}</p></aside>`,
    `<h1>${CHAPTERS[1]}</h1><p>${WORDS.two}</p>${WORDS.dialogue.map((d) => `<p>${xml(d)}</p>`).join('')}<div class="poem">${WORDS.poem.map((st) => `<p class="stanza">${st.join('<br/>')}</p>`).join('')}</div><figure><img src="../Images/harbor.png" alt="The harbor"/></figure>`,
    `<h1>${CHAPTERS[2]}</h1><p>${WORDS.three}</p>`,
    `<h1>${CHAPTERS[3]}</h1><p>${WORDS.four}</p>`,
  ];
  const files = [
    ['mimetype', 'application/epub+zip'],
    ['META-INF/container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'],
    ['OEBPS/content.opf', `<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:uuid:1</dc:identifier><dc:title>${TITLE}</dc:title><dc:creator>${AUTHOR}</dc:creator><dc:language>en</dc:language></metadata>`
      + `<manifest><item id="cover" href="Text/cover.xhtml" media-type="application/xhtml+xml"/><item id="title" href="Text/title.xhtml" media-type="application/xhtml+xml"/><item id="copy" href="Text/copyright.xhtml" media-type="application/xhtml+xml"/><item id="nav" href="Text/nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`
      + chapters.map((_, i) => `<item id="c${i}" href="Text/chapter%20${i + 1}.xhtml" media-type="application/xhtml+xml"/>`).join('')
      + `<item id="img" href="Images/harbor.png" media-type="image/png" properties="cover-image"/><item id="css" href="Styles/book.css" media-type="text/css"/></manifest><spine><itemref idref="cover"/><itemref idref="title"/><itemref idref="copy"/><itemref idref="nav"/>${chapters.map((_, i) => `<itemref idref="c${i}"/>`).join('')}</spine></package>`],
    ['OEBPS/Text/cover.xhtml', XHTML('Cover', '<div><img src="../Images/harbor.png" alt="cover"/></div>')],
    ['OEBPS/Text/title.xhtml', XHTML(TITLE, `<h1 class="title">${TITLE}</h1><p class="author">${AUTHOR}</p>`)],
    ['OEBPS/Text/copyright.xhtml', XHTML('Copyright', '<p class="small">Copyright © 2026 R. Alder. All rights reserved.</p>')],
    ['OEBPS/Text/nav.xhtml', XHTML('Contents', `<nav epub:type="toc"><h1>Contents</h1><ol>${chapters.map((_, i) => `<li><a href="chapter%20${i + 1}.xhtml">${CHAPTERS[i]}</a></li>`).join('')}</ol></nav>`)],
    ...chapters.map((c, i) => [`OEBPS/Text/chapter ${i + 1}.xhtml`, XHTML(CHAPTERS[i], c)]),
    ['OEBPS/Images/harbor.png', PNG],
    ['OEBPS/Styles/book.css', '.em{font-style:italic}.title{text-align:center}.author{text-align:center}'],
  ];
  return zip(files);
}

/** This app's own e-book, as its Export writes it (store/epubFile.ts and reorg/publishEpub.ts: the note's number in a `sup` that carries the id, the note in an `aside`): `make` is epubFile, handed in by the check. */
export function epubOwn(make) {
  const body = [
    `<h1>${CHAPTERS[0]}</h1>\n<p>${WORDS.one}<sup id="fnref-1"><a epub:type="noteref" href="#fn-1">1</a></sup></p>\n<p>${WORDS.italic[0]}<em>${WORDS.italic[1]}</em>${WORDS.italic[2]}<em>${WORDS.italic[3]}</em>${WORDS.italic[4]}</p>\n<p style="text-align:center">* * *</p>\n<p>${WORDS.afterBreak}</p>\n<aside epub:type="footnote" id="fn-1"><p><sup>1</sup> ${WORDS.note2} <a href="#fnref-1">↩</a></p></aside>`,
    `<h1>${CHAPTERS[1]}</h1>\n<p>${WORDS.two}</p>`,
  ];
  return make({ seed: 'moving-house', title: TITLE, author: AUTHOR, chapters: body.map((b, i) => ({ body: b, toc: CHAPTERS[i], level: 0 })), images: [] }, new Date('2026-12-26T00:00:00Z'));
}
