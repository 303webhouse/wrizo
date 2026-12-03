import { readEscapes, readLead, readMarks, closeMark, type MarkRun } from './markRuns';
import { zipStore } from './zipStore';
import { chosenParts, type PubAsset, type PubAttach, type PubNote, type PubPart, type PubPlan } from '../reorg/publishingText';
import { faceForSlug } from './fontRoster';

// WORD (.docx) FOR PROSE (D7; Fable accepted the plan Dec 2, 3:00 am: no package - a .docx is a zip of a few XML files, written here by hand and escaped, zipped by store/zipStore.ts; US Letter, one-inch
// margins, a page number in the foot, and nothing she did not write: no author, no comments, no tracked changes, no date). Pure: no store, no React. It READS what Publish already reads (reorg/publishing.ts)
// and lays it out as the other formats do (reorg/publishingText.ts): title, the Plan if she ticked it, each ticked Section under the name she gave it, its footnotes at its end, the endnotes after the
// last, then what she attached. Her marks are read by the one reader of marks (store/markRuns.ts), the same one the page paints from, so what is not a mark on the page is not one here.

/** A Section as Word takes it: `plain` for a screenplay, a board or a template that is not prose (its characters go as they are); `face` and `size` are the page's own, when she chose them. */
export type DocxPart = PubPart & { plain?: boolean; face?: string; size?: number };
export type DocxAsset = PubAsset & { plain?: boolean };

// ---- XML
// what XML forbids is dropped; half a surrogate pair (a broken paste) becomes the replacement character, so the file stays readable
const clean = (s: string): string => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '�');
const esc = (s: string): string => clean(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';

// ---- runs and paragraphs
interface RunLook { kinds: ReadonlySet<string>; font?: string; points?: number }
const NONE: ReadonlySet<string> = new Set();

function run(text: string, look: RunLook): string {
  if (!text) return '';
  const p: string[] = [];
  if (look.font) p.push(`<w:rFonts w:ascii="${esc(look.font)}" w:hAnsi="${esc(look.font)}" w:cs="${esc(look.font)}"/>`);
  if (look.kinds.has('bold')) p.push('<w:b/>');
  if (look.kinds.has('italic')) p.push('<w:i/>');
  if (look.kinds.has('strike')) p.push('<w:strike/>');
  if (look.points != null) p.push(`<w:sz w:val="${Math.round(look.points * 2)}"/><w:szCs w:val="${Math.round(look.points * 2)}"/>`);
  if (look.kinds.has('underline')) p.push('<w:u w:val="single"/>');
  if (look.kinds.has('sup')) p.push('<w:vertAlign w:val="superscript"/>');
  else if (look.kinds.has('sub')) p.push('<w:vertAlign w:val="subscript"/>');
  const body = text.split(/(\t|\n)/).map((s) => (s === '\t' ? '<w:tab/>' : s === '\n' ? '<w:br/>' : s ? `<w:t xml:space="preserve">${esc(s)}</w:t>` : '')).join('');
  return `<w:r>${p.length ? `<w:rPr>${p.join('')}</w:rPr>` : ''}${body}</w:r>`;
}

interface ParaLook { style?: string; num?: number; jc?: string; left?: number; first?: number }
function para(runs: string, look: ParaLook = {}): string {
  const p: string[] = [];
  if (look.style) p.push(`<w:pStyle w:val="${look.style}"/>`);
  if (look.num) p.push(`<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${look.num}"/></w:numPr>`);
  if (look.left || look.first) p.push(`<w:ind${look.left ? ` w:left="${look.left}"` : ''}${look.first ? ` w:firstLine="${look.first}"` : ''}/>`);
  if (look.jc) p.push(`<w:jc w:val="${look.jc}"/>`);
  return `<w:p>${p.length ? `<w:pPr>${p.join('')}</w:pPr>` : ''}${runs}</w:p>`;
}

/** One line's words (its structure already taken off) as runs: the marks the reader accepts become the run's look, every marker and escape backslash is gone. A note's private marker becomes its raised number. */
function inline(rest: string, face: { font?: string; points?: number }, labels: ReadonlyMap<string, string>): string {
  const marks = readMarks(rest);
  const opens = new Map<number, MarkRun>(), closes = new Map<number, MarkRun>();
  for (const r of marks) { opens.set(r.open, r); closes.set(r.close, r); }
  const escapes = new Set(readEscapes(rest));
  const on: MarkRun[] = [];
  let out = '', text = '';
  const look = (extra?: string): RunLook => {
    const kinds = new Set<string>(extra ? [extra] : []);
    let font = face.font, points = face.points;
    for (const r of on) {
      if (r.kind !== 'font') kinds.add(r.kind);
      else { if (r.face) font = faceForSlug(r.face).name; if (r.points != null) points = r.points; }
    }
    return { kinds, font, points };
  };
  const flush = () => { out += run(text, look()); text = ''; };
  for (let i = 0; i < rest.length;) {
    const c = closes.get(i);
    if (c) { flush(); const at = on.indexOf(c); if (at >= 0) on.splice(at, 1); i += closeMark(c).length; continue; }
    const o = opens.get(i);
    if (o) { flush(); on.push(o); i += o.mark.length; continue; }
    if (rest[i] === '\u0001') {
      const end = rest.indexOf('\u0002', i);
      if (end > i) { flush(); const k = labels.get(rest.slice(i + 1, end)); if (k) out += run(k, look('sup')); i = end + 1; continue; }
    }
    if (!escapes.has(i)) text += rest[i];
    i += 1;
  }
  flush();
  return out;
}

// the page's text block by block, as the web export reads it (reorg/publishingHtml.ts): a blank line ends a paragraph, lines of one look are one paragraph
function prose(text: string, face: { font?: string; points?: number }, labels: ReadonlyMap<string, string>): string[] {
  const blocks: Array<{ key: string; look: ParaLook; lines: string[]; plainP: boolean }> = [];
  let gap = true;
  for (const line of text.split('\n')) {
    const lead = readLead(line);
    const rest = line.slice(lead.length).replace(/\r$/, '');
    if (!rest.trim() && lead.tokens.every((t) => t.kind === 'tab')) { gap = true; continue; }
    let tabs = 0, block = 0, jc = '', quote = false, level = 0, num = 0;
    for (const t of lead.tokens) {
      if (t.kind === 'tab') tabs += t.text.length;
      else if (t.kind === 'block') block += 1;
      else if (t.kind === 'align-center') jc = 'center';
      else if (t.kind === 'align-right') jc = 'right';
      else if (t.kind === 'quote') quote = true;
      else if (t.kind === 'heading') level = Math.max(1, Math.min(6, t.text.trim().length));
      else num = t.kind === 'bullet-circle' ? 2 : t.kind === 'bullet-square' ? 3 : 1;
    }
    const style = level ? `Heading${level}` : quote ? 'Quote' : num ? 'ListParagraph' : '';
    const look: ParaLook = { style: style || undefined, num: level ? undefined : num || undefined, jc: jc || undefined, left: block ? block * 720 : undefined, first: tabs ? tabs * 720 : undefined };
    const key = JSON.stringify(look);
    const prev = blocks[blocks.length - 1];
    const plainP = !level && !num;
    if (!gap && prev && prev.key === key && plainP && prev.plainP) prev.lines.push(rest);
    else blocks.push({ key, look, lines: [rest], plainP });
    gap = false;
  }
  return blocks.map((b) => para(b.lines.map((l, i) => (i ? run('\n', { kinds: NONE }) : '') + inline(l, b.look.style?.startsWith('Heading') ? { font: face.font } : face, labels)).join(''), b.look));
}

// text that is not prose: its characters exactly as they are, a blank line between paragraphs
function literal(text: string, face: { font?: string; points?: number }): string[] {
  const t = text.replace(/\r/g, '').replace(/\s+$/, '');
  return t ? t.split(/\n{2,}/).map((p) => para(run(p, { kinds: NONE, ...face }))) : [];
}

// footnotes 1, 2, 3 in the order they are cited across the chosen Sections, endnotes i, ii, iii (reorg/publishingText.ts layNotes' own rule)
const roman = (n: number): string => { const T: Array<[number, string]> = [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let r = ''; let k = n; for (const [v, s] of T) while (k >= v) { r += s; k -= v; } return r; };
function numbered(p: DocxPart, counters: { fn: number; en: number }): { labels: Map<string, string>; foot: Array<{ k: string; note: PubNote }>; end: Array<{ k: string; note: PubNote }> } {
  const notes = p.notes ?? [];
  const nums = new Map<string, { n: number; k: string; note: PubNote }>();
  const give = (note: PubNote) => {
    if (nums.has(note.label)) return;
    const n = note.endnote ? ++counters.en : ++counters.fn;
    nums.set(note.label, { n, k: note.endnote ? roman(n) : String(n), note });
  };
  for (const m of p.md.matchAll(/\u0001([\w-]+)\u0002/g)) { const note = notes.find((x) => x.label === m[1]); if (note) give(note); }
  for (const note of notes) give(note);
  const all = [...nums.values()].sort((a, b) => a.n - b.n);
  return { labels: new Map([...nums.entries()].map(([l, x]) => [l, x.k])), foot: all.filter((x) => !x.note.endnote), end: all.filter((x) => x.note.endnote) };
}

const noteLine = (k: string, note: PubNote, face: { font?: string; points?: number }): string => para(run(k, { kinds: new Set(['sup']), ...face }) + run(' ', { kinds: NONE, ...face }) + inline(note.md, face, new Map()));

// ---- the file
const LEVELS: Array<[number, number, boolean]> = [[1, 32, false], [2, 28, false], [3, 26, false], [4, 24, true], [5, 24, true], [6, 24, true]];
const styles = (): string => `${HEAD}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="240" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${
  LEVELS.map(([n, sz, it]) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/>${it ? '<w:i/>' : ''}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr></w:style>`).join('')
}<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="720" w:right="720"/></w:pPr></w:style><w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="0"/></w:pPr></w:style></w:styles>`;
const numbering = (): string => `${HEAD}<w:numbering ${W}>${['•', '○', '▪'].map((c, i) => `<w:abstractNum w:abstractNumId="${i}"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${c}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>`).join('')}${[1, 2, 3].map((n) => `<w:num w:numId="${n}"><w:abstractNumId w:val="${n - 1}"/></w:num>`).join('')}</w:numbering>`;
const footer = (): string => `${HEAD}<w:ftr ${W}><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>`;
const document = (body: string): string => `${HEAD}<w:document ${W}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
const TYPES = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${WORD}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${WORD}.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${WORD}.numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="${WORD}.footer+xml"/></Types>`;
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const rels = (list: Array<[string, string]>): string => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([type, target], i) => `<Relationship Id="rId${i + 1}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`;

export const DOCX_MIME = `${WORD}.document`;

/** The Word file for the Sections chosen (`ids` null: every one), in the Page's own order. Nothing chosen: no file (null). The arguments are Publish's own. */
export function proseDocx(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null): Uint8Array | null {
  const chosen = chosenParts(parts, ids) as DocxPart[];
  if (chosen.length === 0) return null;
  const body: string[] = [];
  const base = title === null ? 1 : 2;
  const head = (name: string, level: number, font?: string) => para(run(name, { kinds: NONE, font }), { style: `Heading${Math.min(6, level)}` });
  if (title !== null) body.push(head(title, 1));
  if (plan && plan.rows.length > 0) {
    body.push(head(plan.label, base));
    for (const r of plan.rows) body.push(para(run(`${r.number} ${r.title}`, { kinds: NONE }), { style: 'ListParagraph', left: r.depth ? r.depth * 360 : undefined }));
  }
  const counters = { fn: 0, en: 0 };
  const ends: string[] = [];
  for (const p of chosen) {
    const face = { font: p.face, points: p.size };
    const n = numbered(p, counters);
    const words = p.plain ? literal(p.txt, face) : prose(p.md.replace(/\s+$/, ''), face, n.labels);
    const foot = n.foot.map((x) => noteLine(x.k, x.note, face));
    ends.push(...n.end.map((x) => noteLine(x.k, x.note, face)));
    const name = p.name.trim();
    if (words.length === 0 && !name && foot.length === 0) continue;
    if (name) body.push(head(name, base + Math.max(0, Math.min(2, p.level)), p.face));
    body.push(...words, ...foot);
  }
  body.push(...ends);
  if (attach && attach.items.length > 0) {
    body.push(head(attach.label, base));
    for (const a of attach.items as DocxAsset[]) {
      body.push(head(a.title, base + 1));
      body.push(...(a.plain ? literal(a.txt, {}) : prose(a.md.replace(/\s+$/, ''), {}, new Map())));
    }
  }
  const enc = new TextEncoder();
  const files: Array<[string, string]> = [
    ['[Content_Types].xml', TYPES],
    ['_rels/.rels', rels([['officeDocument', 'word/document.xml']])],
    ['word/_rels/document.xml.rels', rels([['styles', 'styles.xml'], ['numbering', 'numbering.xml'], ['footer', 'footer1.xml']])],
    ['word/document.xml', document(body.join(''))],
    ['word/styles.xml', styles()],
    ['word/numbering.xml', numbering()],
    ['word/footer1.xml', footer()],
  ];
  return zipStore(files.map(([name, text]) => ({ name, data: enc.encode(text) })));
}
