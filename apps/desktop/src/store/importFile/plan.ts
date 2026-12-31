// IMPORT A DRAFT OPENS A FILE · what will be made (EXPORT; Fable's import-file-brief-dec24.md). A reader's blocks become Sections of her own words, written as the Page writes them (store/markRuns.ts, the
// figures of store/figures.ts, the notes of reorg/footnotes.ts). Nothing is made here and nothing is stored: the plan screen shows this, and store/importFile/make.ts makes it.
//   - A Section begins at a Heading 1, at a line reading Chapter, Part, Prologue or Epilogue after a page break, or where the app's own marks say (a file Wrizo wrote).
//     In a file with no heading styles at all, a short line at the head of a page (or pushed there with Enter) that is centred, bold, in capitals or a number heads a chapter too.
//   - Her blank line between two paragraphs of prose is a break between scenes (where blank lines are not her paragraph spacing), and her lines of verse set in stay lines of one verse.
//   - "No word is lost and none is made": every line is checked back with the page's own reader, and a look it cannot write exactly is left plain rather than change a letter.
import { makePicture, makeTable } from '../figures';
import { KIND_LEVELS, numberToken, readEscapes, readMarks, isBreakLine, type MarkRun, type NumberKind } from '../markRuns';
import { writeNotes, type Note as PageNote } from '../../reorg/footnotes';
import { wordCount } from '../wordCount';
import { specialName } from '../../reorg/docKinds';
import { Refusal, type Behind, type Block, type Bullet, type Para, type Picture, type ReadFile, type Run, type Table } from './types';
import { titleAsName } from './titleName';
import { serializeTitlePage } from '../titlePage';

export interface PlanPicture { data: Uint8Array; type: string; w: number; h: number; caption: string; note: string; alt: string }
/** `text` holds a line `\u0001n\u0001` where `pictures[n]` goes (store/importFile/make.ts writes the picture's line there once the file is kept). */
export interface PlanSection { name: string | null; level: 0 | 1 | 2; text: string; words: number; pictures: PlanPicture[]; /** her Title Page, as the app's own file says */ titlePage?: true }
/** `words`: every word that comes in, Section names included; a Section's own `words` is what its Page will count. */
export interface ImportPlan { fileName: string; title: string | null; sections: PlanSection[]; words: number; tables: number; pictures: number; notes: number; behind: Behind; tracked: boolean; /** blank lines of hers that come in as `* * *` */ spaced: number }

const plain = (runs: readonly Run[]): string => runs.map((r) => r.t).join('').replace(/\s+/g, ' ').trim();
const isPara = (b: Block): b is Para => b.kind === 'p';

const NUMBER_WORD = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred';
const HEADS = `(?:(?:chapter|part)\\s+(?:\\d{1,4}|[ivxlc]+|(?:${NUMBER_WORD})(?:[- ](?:${NUMBER_WORD}))?)|prologue|epilogue)`;
/** A line that names a chapter: "Chapter One", "Part 2: The Sea", "Prologue". */
export const CHAPTER = new RegExp(`^${HEADS}\\b\\s*(?:[:.—–-]\\s*\\S.{0,60})?$`, 'i');
const BARE = new RegExp(`^${HEADS}\\s*\\.?$`, 'i');   // a chapter with no name of its own on its line
const SCENE = /^(?:[*#~•⁂-]\s*){1,5}$/;
const CAPTION = /^(?:table|figure|fig\.|illustration|image|plate)\s*(?:\d{1,4}|[ivxlc]+)(?:[.\-:]\d{1,4})?(?=[\s.:)–—-]|$)\s*[.:)–—-]?\s*/i;

// ---- her words with their looks, written as the page writes them ----------------------------------------------------------------------------------------------------
const LOOKS = ['u', 's', 'b', 'i', 'sup', 'sub'] as const;
type Look = (typeof LOOKS)[number];
const MARK: Record<Look, string> = { b: '**', i: '*', u: '__', s: '~~', sup: '^', sub: '~' };
const KIND: Record<Look, MarkRun['kind']> = { b: 'bold', i: 'italic', u: 'underline', s: 'strike', sup: 'sup', sub: 'sub' };
const looksOf = (r: Run): Look[] => LOOKS.filter((k) => r[k] && !(k === 'sub' && r.sup));

/** A code point Unicode gives to no character: a Scrivener project's comment ends ride in the words as these (store/importFile/scrivRtf.ts) and are taken out again before anything is kept. */
const unseen = (c: string): boolean => c >= '\uFDD0' && c <= '\uFDEF';
/** Her characters as they are: every mark character escaped, as the page escapes what she types (store/hiddenMarks.ts escapeTyped). */
const literal = (t: string, atStart: boolean): string => {
  let out = '', start = atStart;
  for (const c of t) {
    if ('\\*_~^[]'.includes(c) || (start && (c === '#' || c === '-' || c === '>'))) out += `\\${c}`; else out += c;
    if (c !== '\t' && !unseen(c)) start = false;
  }
  return out;
};

interface Bit { text: string; looks: Look[]; marker: boolean }
const written = (bits: readonly Bit[]): string => {
  let out = '', atStart = true;
  const open: Look[] = [];
  const close = (keep: number) => { while (open.length > keep) out += MARK[open.pop()!]; };
  for (const bit of bits) {
    if (!bit.marker && /^[\uFDD0-\uFDEF]+$/.test(bit.text)) { out += bit.text; continue; }
    const space = !bit.marker && /^\s+$/.test(bit.text);
    if (space) { close(0); out += bit.text; if (!/^\t+$/.test(bit.text)) atStart = false; continue; }
    let k = 0;
    while (k < open.length && bit.looks.includes(open[k])) k += 1;
    close(k);
    for (const l of bit.looks) if (!open.includes(l)) { open.push(l); out += MARK[l]; }
    out += bit.marker ? bit.text : literal(bit.text, atStart && !open.length);
    atStart = false;
  }
  close(0);
  return out;
};
/** What the page shows of a written line, letter by letter, with each letter's looks. */
function shown(line: string): Array<[string, string]> {
  const runs = readMarks(line);
  const cut = new Set<number>(readEscapes(line));
  for (const r of runs) { for (let k = 0; k < r.mark.length; k += 1) { cut.add(r.open + k); cut.add(r.close + k); } }
  const out: Array<[string, string]> = [];
  for (let i = 0; i < line.length; i += 1) {
    if (cut.has(i)) continue;
    const looks = runs.filter((r) => r.open + r.mark.length <= i && i < r.close).map((r) => r.kind);
    out.push([line[i], looks.sort().join(',')]);
  }
  return out;
}
/** One line of her runs as the page writes it. A look the page cannot write exactly is left off: her letters come first. */
export function markLine(runs: readonly Run[], label: (note: string) => string | null): string {
  const bits: Bit[] = [];
  for (const r of runs) {
    if (r.note !== undefined) { const l = label(r.note); if (l) bits.push({ text: `[^${l}]`, looks: bits.length ? bits[bits.length - 1].looks : [], marker: true }); continue; }
    const looks = looksOf(r);
    // the marks hold no space at their ends: the spaces around a styled stretch stand outside it
    for (const part of r.t.split(/(^\s+|\s+$)/)) {
      if (!part) continue;
      const space = /^\s+$/.test(part);
      const prev = bits[bits.length - 1];
      const same = prev && !prev.marker && !space && !/^\s+$/.test(prev.text) && prev.looks.join() === looks.join();
      if (same) prev.text += part; else bits.push({ text: part, looks: space ? [] : looks, marker: false });
    }
  }
  const line = written(bits);
  if (!bits.some((b) => b.looks.length)) return line;
  const want: Array<[string, string]> = [];
  for (const b of bits) for (const c of b.text) want.push([c, b.looks.map((l) => KIND[l]).sort().join(',')]);
  const got = shown(line);
  const right = got.length === want.length && want.every(([c, l], i) => got[i][0] === c && (/\s/.test(c) || got[i][1] === l));
  return right ? line : written(bits.map((b) => ({ ...b, looks: [] })));
}

/** A paragraph's runs, cut at its soft breaks. `sheet`: a Title Page's, where a blank line is one of her lines. */
function lines(runs: readonly Run[], sheet = false): Run[][] {
  const out: Run[][] = [[]];
  for (const r of runs) {
    if (r.note !== undefined) { out[out.length - 1].push(r); continue; }
    r.t.split('\n').forEach((t, k) => { if (k) out.push([]); if (t) out[out.length - 1].push({ ...r, t }); });
  }
  return sheet ? out : out.filter((l) => l.some((r) => r.note !== undefined || r.t.trim() !== ''));
}
/** The same runs with their soft breaks as spaces (a heading, a list line, a cell). */
const oneLine = (runs: readonly Run[]): Run[] => runs.map((r) => (r.t.includes('\n') ? { ...r, t: r.t.replace(/\s*\n\s*/g, ' ') } : r));
/** `n` letters taken off the front of her runs (a figure's number, which the page counts for itself). */
const cut = (runs: readonly Run[], n: number): Run[] => {
  const out: Run[] = [];
  for (const r of runs) { if (n >= r.t.length && r.note === undefined) { n -= r.t.length; continue; } out.push(n > 0 ? { ...r, t: r.t.slice(n) } : r); n = 0; }
  return out;
};

/** The first `n` letters of her runs. */
const take = (runs: readonly Run[], n: number): Run[] => {
  const out: Run[] = [];
  for (const r of runs) { if (n <= 0) break; out.push(r.t.length > n ? { ...r, t: r.t.slice(0, n) } : r); n -= r.t.length; }
  return out;
};
/** The app's own Word file sets her caption as the guide does (a stop after it, her note behind it on the same line: store/figureCaptions.ts). The picture's description keeps her caption as she wrote
 *  it, so the two come apart again. Null where they cannot be told apart, and the line stays her caption as it stands. */
function uncaption(under: readonly Run[], alt: string): { caption: Run[]; note: Run[] } | null {
  const hers = alt.trim(), all = under.map((r) => r.t).join('');
  const from = all.length - all.trimStart().length;
  if (!hers || under.some((r) => r.note !== undefined) || !all.startsWith(hers, from)) return null;
  const end = from + hers.length, rest = all.slice(end), m = /^(\.?)(\s*)(?:source:\s*)?/i.exec(rest)!;
  const ownEnd = /[.!?…:]["'”’)\]]*$/.test(hers);   // her caption ends its own way, so the guide set no stop after it
  if (rest && (ownEnd ? !!m[1] || !m[2] : !m[1])) return null;
  return { caption: take(under, end), note: cut(under, end + m[0].length) };
}

// ---- a blank line that was a break between scenes, and verse ---------------------------------------------------------------------------------------------------------
/** A paragraph of prose as it stands: nothing that says it is something else. */
const isProse = (b: Block): b is Para => isPara(b) && !b.heading && !b.role && !b.item && !b.align && !b.quote && !b.block;
/** A line that ends as a sentence does: a title, a name or a line of verse mostly does not, so room after one is no break. */
const ENDS = /[.!?…—]["'”’»)\]]*$/;
/** A break of hers as the page reads one: dashes apart would be read as a list's mark, so three stars stand for them. */
const breakText = (t: string): string => (/^- /.test(t) ? '* * *' : t);
const VERSE = 64;
/** One line, not a whole stanza already set (a plain text's stanzas are each one paragraph of lines, and stay apart). */
const single = (b: Para): boolean => !b.runs.map((r) => r.t).join('').trim().includes('\n');
/** How many empty paragraphs make a break: one, where her paragraphs of prose are seen to stand mostly without one (`least` pairs of them to go by); else two. A `* * *` she did not mean is worse than one left out. */
const roomFor = (blocks: readonly Block[], least: number): number => {
  let pairs = 0, spaced = 0;
  blocks.forEach((b, k) => { if (k && isProse(b) && isProse(blocks[k - 1])) { pairs += 1; if (b.room) spaced += 1; } });
  return pairs >= least && spaced / pairs <= 0.4 ? 1 : 2;
};

// ---- where the Sections begin -----------------------------------------------------------------------------------------------------------------------------------------
interface Start { name: string | null; level: 0 | 1 | 2; titlePage?: true }
const CAPS = (t: string): boolean => /\p{Lu}/u.test(t) && !/\p{Ll}/u.test(t);
const NUMERAL = /^(?:\d{1,3}|[IVXL]{1,7})\.?$/;
/** The chapter heads of a file that used no heading style: a short line that is no sentence, standing at the head of a page or pushed there, and centred, bold, in capitals or only a number. A line that
 *  reads Chapter or Part needs less. A head that only looks like one counts where words of prose follow it and it is not alone (a title page, a dedication and THE END are no chapters). */
function unstyled(paras: ReadonlyArray<{ b: Para; k: number }>, first: number): Array<{ k: number; name: string }> {
  const found: Array<{ i: number; k: number; name: string; sure: boolean }> = [];
  paras.forEach(({ b, k }, i) => {
    const text = plain(b.runs);
    if (!text || b.item || b.quote || b.role || text.length > 60 || wordCount(text) > 8 || /[.!?,;:…]["'”’)\]]*$/.test(text) && !NUMERAL.test(text) || isBreakLine(text)) return;
    const looks = b.align === 'center' || CAPS(text) || b.runs.every((r) => r.b || !r.t.trim()), room = b.room ?? 0;
    if (CHAPTER.test(text)) { if (b.breakBefore || room >= 2 || looks) found.push({ i, k, name: text, sure: true }); }
    else if ((b.breakBefore || room >= 3 || i === first) && (looks || NUMERAL.test(text))) found.push({ i, k, name: text, sure: false });
  });
  const followed = (n: number): boolean => paras.slice(found[n].i + 1, found[n + 1]?.i ?? paras.length).some((x) => x.b.align !== 'center' && wordCount(plain(x.b.runs)) >= 4);
  return found.filter((f, n) => f.sure || (found.length > 1 && followed(n)));
}
function sectionsOf(read: ReadFile): { title: string | null; starts: Map<number, Start>; dropped: Set<number> } {
  const blocks = read.blocks;
  const starts = new Map<number, Start>(), dropped = new Set<number>();
  let title: string | null = null;
  const clamp = (n: number): 0 | 1 | 2 => (n <= 0 ? 0 : n >= 2 ? 2 : 1);
  if (blocks.some((b) => b.mark)) {   // a Word file Wrizo wrote: its marks say (a Heading 1 she added since begins a Section too)
    blocks.forEach((b, k) => {
      const m = b.mark;
      if (!m) { if (isPara(b) && b.heading === 1) { starts.set(k, { name: plain(b.runs), level: 0 }); dropped.add(k); } return; }
      if (m.at === 'keep' || m.at === 'line' || m.at === 'scene') return;   // a Heading 1 she wrote inside a Section; her next line; a break between scenes
      if (m.at === 'again' || m.at === 'notes' || m.at === 'between') { dropped.add(k); return; }   // a paper's title said once more; the head of its notes' page; the file's break between two Sections
      if (m.at === 'title' && isPara(b)) { title = plain(b.runs); dropped.add(k); }
      else if (m.at === 'name' && isPara(b)) { starts.set(k, { name: plain(b.runs), level: clamp(m.level) }); dropped.add(k); }
      else {
        if (m.saidTitle) title = m.saidTitle;   // the file's title, not printed over her Title Page
        starts.set(k, { name: m.said ?? null, level: clamp(m.level), ...(m.cover ? { titlePage: true as const } : {}) });
      }
    });
    return { title, starts, dropped };
  }
  const paras = blocks.map((b, k) => ({ b, k })).filter((x): x is { b: Para; k: number } => isPara(x.b));
  const first = paras.findIndex((x) => plain(x.b.runs) !== '');
  const head = (level: number) => paras.filter((x) => x.b.heading === level);
  const between = (from: number, to: number) => blocks.slice(from + 1, to).reduce((n, b) => n + (isPara(b) ? wordCount(plain(b.runs)) : 10), 0);
  // no Heading 1 at all: a Heading 2 that reads "Chapter One" begins a chapter just the same
  const noTop = !paras.some((x) => x.b.heading === 1);
  let level = 1, demoted = -1;
  if (first >= 0 && paras[first].b.heading === 1) {
    const h1 = head(1), h2 = head(2), top = paras[first].k;
    // a title over its chapters: one Heading 1 first, then the chapters in Heading 2
    if (h1.length === 1 && h2.length >= 2 && between(top, h2[0].k) < 30) { title = plain(paras[first].b.runs); dropped.add(top); level = 2; }
    // a title page set as a Heading 1 before the chapters: it stays a line of the first Section
    else if (h1.length >= 2 && between(top, h1[1].k) < 30 && !CHAPTER.test(plain(paras[first].b.runs)) && h1.slice(1).some((x) => CHAPTER.test(plain(x.b.runs)))) demoted = top;
  }
  for (const { b, k } of paras) {
    const text = plain(b.runs);
    if (k === demoted || dropped.has(k) || !text) continue;
    if (b.heading === level) { starts.set(k, { name: text, level: 0 }); dropped.add(k); }
    else if (!b.item && CHAPTER.test(text) && ((!b.heading && (b.breakBefore || read.chaptersAlone)) || (noTop && b.heading === 2))) { starts.set(k, { name: text, level: 0 }); dropped.add(k); }
  }
  // no heading styles at all (and pages of its own to break at): chapter heads are told by how they stand
  if (!read.chaptersAlone && !paras.some((x) => x.b.heading)) for (const { k, name } of unstyled(paras, first)) { starts.set(k, { name, level: 0 }); dropped.add(k); }
  // a chapter's own name on the line under it, centred and short, is part of its name
  for (const [k, s] of starts) {
    if (!s.name || !BARE.test(s.name)) continue;
    const next = paras.find((x) => x.k > k && plain(x.b.runs) !== '');
    if (!next || next.b.heading || next.b.item || next.b.align !== 'center' || starts.has(next.k)) continue;
    const t = plain(next.b.runs);
    if (wordCount(t) <= 8 && !/[.!?,;:"”’']$/.test(t) && !SCENE.test(t) && !CHAPTER.test(t)) { s.name = `${s.name.replace(/\.$/, '')}: ${t}`; dropped.add(next.k); }
  }
  return { title, starts, dropped };
}

// ---- her title page --------------------------------------------------------------------------------------------------------------------------------------------------
/** What stands before her first chapter, centered (or set as a title) and under forty words, is her title page (Fable, Dec 27, 12:16 am). */
const TITLE_WORDS = 40;
/** The title on her Title Page: the line set as a Title, else its first line of words that is not her name ("by ..."). */
const titleOn = (at: ReadonlyArray<{ b: Block }>): string | null => {
  const said = at.map((x) => x.b as Para).map((b) => ({ b, t: plain(b.runs).replace(/\s+/g, ' ').trim() })).filter((x) => x.t);
  return (said.find((x) => x.b.role === 'title') ?? said.find((x) => !/^by\b/i.test(x.t)))?.t ?? null;
};
const isTitlePage = (at: ReadonlyArray<{ b: Block }>): boolean => {
  if (!at.every((x) => isPara(x.b) && !x.b.item)) return false;
  const said = at.map((x) => x.b as Para).filter((b) => plain(b.runs) !== '');
  return said.length > 0 && said.every((b) => b.align === 'center' || b.role === 'title' || b.role === 'subtitle') && said.reduce((n, b) => n + wordCount(plain(b.runs)), 0) < TITLE_WORDS;
};

/** A title with "by" and her name under it is the app's own sheet (store/titlePage.ts): both stand in its places, where she can type (Fable, Dec 31). A title alone is read by that sheet as it is (no "by" is made for her); anything more stays the lines the file had. */
const asSheet = (text: string): string => {
  const rows = text.split('\n').filter((l) => l.trim());
  if (!rows.length || !rows.every((l) => l.startsWith('><'))) return text;
  const said = rows.map((l) => l.replace(/^><\s*/, '').replace(/^(\*\*|[*_])(.+)\1$/, '$2').trim());
  const by = said.length === 2 ? /^by:?\s+(.+)$/i.exec(said[1])?.[1] : said.length === 3 && /^by:?$/i.test(said[1]) ? said[2] : undefined;
  return by ? serializeTitlePage({ contact: [], words: '', title: said[0], author: by }) : text;
};

// ---- the figures of a file Wrizo wrote: its caption paragraphs go back into the figure ---------------------------------------------------------------------------------
const LABEL = /^(?:table|figure)\s+\d+\.?$/i;
const NOTE_WORD = /^(?:note\.|source:)\s*/i;
/** A line's words without the looks the whole line was given (a citation style sets a caption in italics or bold). */
const ownLooks = (runs: readonly Run[]): Run[] => {
  const all = LOOKS.filter((k) => runs.every((r) => r[k] || !r.t.trim()));
  return all.length ? runs.map((r) => { const out = { ...r }; for (const k of all) delete out[k]; return out; }) : [...runs];
};
function figuresOfOurs(blocks: readonly Block[]): { blocks: Block[]; taken: Set<number> } {
  const out = blocks.slice(), taken = new Set<number>();
  blocks.forEach((b, k) => {
    const f = b.figure;
    if (!f) return;
    const at = k + f.above, body = blocks[at];
    if (!body || (body.kind !== 'table' && body.kind !== 'picture')) return;   // the words stay words: nothing is dropped unless the figure is there to take it
    const caption: Run[] = [], note: Run[] = [];
    const give = (into: Run[], runs: Run[]) => { if (into.length) into.push({ t: ' ' }); into.push(...runs); };
    const read = (j: number, under: boolean) => {
      const p = blocks[j];
      if (!p || !isPara(p)) return;
      taken.add(j);
      const text = p.runs.map((r) => r.t).join('').trim();
      if (LABEL.test(text)) return;
      const lead = under ? NOTE_WORD.exec(text) : null, number = lead ? null : CAPTION.exec(text);
      const words = ownLooks(cut(p.runs, lead ? lead[0].length : number ? number[0].length : 0));
      give(lead || (under && body.kind === 'table') ? note : caption, words);
    };
    for (let j = k; j < at; j += 1) read(j, false);
    for (let j = at + 1; j <= at + f.below; j += 1) read(j, true);
    out[at] = { ...body, mark: body.mark ?? b.mark, caption, note };
  });
  return { blocks: out, taken };
}

// ---- a Section's text ---------------------------------------------------------------------------------------------------------------------------------------------------
const BULLET: Record<Bullet, string> = { bullet: '- ', 'bullet-circle': '-+ ', 'bullet-square': '-= ', 'bullet-dash': '-_ ', 'bullet-arrow': '-} ', 'bullet-tick': '-% ' };
/** A run that starts below the first level takes the kind whose marks at that depth look like the file's: "a." under a bullet stays "a.", not "i.". */
function kindAt(kind: NumberKind, level: number): NumberKind {
  if (!level || kind === 'outline') return kind;
  const want = KIND_LEVELS[kind][0];
  return (['decimal-dot', 'lower-alpha', 'upper-alpha', 'lower-roman', 'upper-roman'] as const).find((k) => KIND_LEVELS[k][level % KIND_LEVELS[k].length] === want) ?? kind;
}
interface Made { text: string; pictures: PlanPicture[]; tables: number; notes: number; spaced: number }
/** `room`: the empty paragraphs that make a break between scenes here (0: none do, as in the app's own files, which mark their breaks). */
function textOf(read: ReadFile, at: Array<{ b: Block; k: number }>, keepPictures: boolean, used: Set<number>, ours: boolean, room: number, sheet = false, typed = false): Made {   // (`typed`: a title page she typed)
  let spaced = 0, before: { b: Para; text: string } | null = null;   // (the paragraph written last, while nothing else has come between)
  // `open`: the lists of a run of list lines that are still open, the outermost first. A list nested under another, even one the file counts as another list (the app's Word writer makes one of each mark), is the same run of lines
  const chunks: Array<{ list: string | null; lines: string[]; open?: Array<{ list: string; depth: number }> }> = [];
  const pictures: PlanPicture[] = [], notes: PageNote[] = [], labels = new Map<string, string>();
  let tables = 0, feet = 0, ends = 0;
  const label = (key: string): string | null => {
    const had = labels.get(key);
    if (had) return had;
    const note = read.notes.get(key);
    if (!note) return null;
    const l = note.kind === 'endnote' ? `e${(ends += 1)}` : String((feet += 1));
    labels.set(key, l);
    notes.push({ label: l, endnote: note.kind === 'endnote', text: lines(oneLine(note.runs)).map((x) => markLine(x, () => null)).join(' ') });
    return l;
  };
  // the caption of a figure: the caption standing right before it, or right after
  const captionOf = (i: number, after: boolean): Run[] | null => {
    for (const j of after ? [i + 1, i - 1] : [i - 1, i + 1]) {
      const x = at[j];
      if (!x || used.has(x.k) || !isPara(x.b) || x.b.heading || x.b.item) continue;
      const text = x.b.runs.map((r) => r.t).join('');
      const m = CAPTION.exec(text.trimStart());
      if (x.b.role === 'caption' || m) { used.add(x.k); return cut(x.b.runs, m ? m[0].length + (text.length - text.trimStart().length) : 0); }
    }
    return null;
  };
  // the captions are found before the words are written, so a caption read before its figure is not written twice
  const captions = new Map<number, Run[]>();
  at.forEach((x, i) => {
    if ((x.b.kind === 'table' || x.b.kind === 'picture') && x.b.caption) captions.set(x.k, x.b.caption);
    else if (x.b.kind === 'table') { const c = captionOf(i, false); if (c) captions.set(x.k, c); }
    else if (x.b.kind === 'picture' && keepPictures && x.b.data) { const c = captionOf(i, true); if (c) captions.set(x.k, c); }
  });
  const said = (runs: readonly Run[]) => lines(oneLine(runs)).map((x) => markLine(x, label)).join(' ');
  // a numbered run as the page will count it (store/markRuns.ts listNumbers): where Word's number differs, a new run begins and says where it starts
  let counters: number[] = [], inRun = false, runKind: NumberKind = 'decimal-dot';
  const push = (list: string | null, line: string) => {
    const last = chunks[chunks.length - 1];
    if (list && last && last.list === list) last.lines.push(line); else chunks.push({ list, lines: [line] });
  };
  for (const x of at) {
    const b = x.b;
    if (used.has(x.k)) continue;
    const was = before;
    before = null;
    // a break between scenes the app's own Word file marked (store/proseDoc.ts): her mark as typed, three stars where it was one line's room
    if (b.kind === 'p' && b.mark?.at === 'scene') { inRun = false; const t = plain(b.runs); push(null, `>< ${isBreakLine(t) ? t : '* * *'}`); continue; }
    // her own break line (`* * *`, `#`): written as she typed it and not escaped, so the app knows it for a break between scenes; in the middle, as the app's own and every Export set it (Fable, Dec 31: it stood at the left)
    if (!sheet && b.kind === 'p' && !b.item && !b.heading && !b.role && !b.runs.some((r) => r.note !== undefined) && isBreakLine(plain(b.runs))) { inRun = false; push(null, `${b.align === 'right' ? '>> ' : '>< '}${breakText(plain(b.runs))}`); continue; }
    if (b.kind === 'table') {
      inRun = false;
      // a header row that is bold all through is the table's own look (the Page draws a header bold): it is not written as her marks
      const raw = (b as Table).rows, styled = !!raw[0]?.every((c) => c.every((r) => r.b || !r.t.trim()));
      const rows = raw.map((r, i) => r.map((c) => said(i === 0 && styled ? c.map(({ b: _bold, ...x }) => x) : c)));
      const note = said((b as Table).note ?? []);
      const made = rows.length ? makeTable(rows[0], rows.slice(1), said(captions.get(x.k) ?? []), note ? [['note', note]] : undefined) : null;
      if (made) { chunks.push({ list: null, lines: [made] }); tables += 1; }
      continue;
    }
    if (b.kind === 'picture') {
      inRun = false;
      const p = b as Picture;
      if (!keepPictures || !p.data) { if (p.caption?.length) push(null, said(p.caption)); if (p.note?.length) push(null, said(p.note)); continue; }
      chunks.push({ list: null, lines: [`\u0001${pictures.length}\u0001`] });
      // alt text that only says the caption over again is not kept twice (the app's own Word writer describes a picture by its caption)
      const set = captions.get(x.k) ?? [], parted = ours ? uncaption(set, p.alt) : null, under = parted?.caption ?? set;
      pictures.push({ data: p.data, type: p.type, w: p.w, h: p.h, alt: p.alt.trim() === plain(under) ? '' : p.alt.trim(), caption: said(under), note: said([...(parted?.note ?? []), ...(p.note ?? [])]) });
      continue;
    }
    if (b.item) {
      const it = b.item, tabs = '\t'.repeat(Math.min(5, it.level + (ours && it.bullet ? it.indented ?? 0 : 0)));
      const depth = tabs.length, open = chunks[chunks.length - 1]?.open ?? [], before = open[open.length - 1];
      while (open.length && open[open.length - 1].depth > depth) open.pop();
      const under = open[open.length - 1];
      // the line goes on with the one before when it is of the same list, stands under it, or comes back to a list still open at its depth
      // (a count that goes on after the lines nested under it is that list too: the app's Word writer starts a new Word list there)
      const together = !!before && (before.list === it.list || (!!under && (depth > under.depth || under.list === it.list
        || (!!it.num && before.depth > depth && it.num.n === (counters[it.level] ?? 0) + 1))));
      let token: string;
      if (it.num) {
        counters.length = Math.min(counters.length, it.level + 1);
        const goesOn = together && inRun && (counters[it.level] ?? 0) + 1 === it.num.n;
        if (!goesOn) { counters = []; runKind = kindAt(it.num.kind, it.level); }
        counters[it.level] = it.num.n;
        token = numberToken(runKind, goesOn ? {} : { start: it.num.n });
        // a count that starts again inside one list needs a blank line to end the count above
        if (!together || (!goesOn && inRun)) chunks.push({ list: it.list, lines: [] });
        inRun = true;
      } else {
        token = BULLET[it.bullet ?? 'bullet'];
        if (!together) chunks.push({ list: it.list, lines: [] });
        inRun = false;
      }
      const run = chunks[chunks.length - 1], still = (run.open ??= []);
      while (still.length && still[still.length - 1].depth >= depth) still.pop();
      still.push({ list: it.list, depth });
      run.lines.push(`${tabs}${token}${said(b.runs)}`);
      continue;
    }
    inRun = false;
    const hers = plain(b.runs);
    // her blank line between two paragraphs of prose
    if (room && !sheet && was && (b.room ?? 0) >= room && !b.breakBefore && isProse(b) && isProse(was.b) && ENDS.test(was.text)) { push(null, '>< * * *'); spaced += 1; }
    // her next line of a verse set in: the same setting, no room between, both lines short
    const verse = room > 0 && !sheet && !!was && !b.room && !b.breakBefore && !b.heading && !b.role && !was.b.heading && (!!b.block || !!b.quote) && !b.align   // (centred lines are a title page's as often as a poem's: left apart)
      && b.block === was.b.block && b.quote === was.b.quote && b.align === was.b.align && hers.length <= VERSE && was.text.length <= VERSE && single(b) && single(was.b);
    const set = b.align ?? (sheet && (b.role === 'title' || b.role === 'subtitle') ? 'center' : undefined);   // (Word's own Title stands at the left; on her Title Page a title is in the middle: at the left it was read as her address)
    const lead = `${set === 'center' ? '>< ' : set === 'right' ? '>> ' : ''}${'>| '.repeat(b.block ?? 0)}${b.quote ? '> ' : ''}`;
    const heading = typed ? '' : b.heading ? `${'#'.repeat(b.heading)} ` : b.role === 'title' ? '# ' : '';   // (a Title Page has no headings: its own lines are set large)
    const own = heading ? lines(oneLine(b.runs)) : lines(b.runs, sheet);
    if (!own.length) continue;
    if (typed) for (let n = 0; n < (b.room ?? 0); n += 1) push(null, '');   // (on a title page she typed, her empty lines are her places)
    // her next line of the same paragraph (a paper guide sets each line by itself)
    const made = own.map((x2) => `${lead}${heading}${markLine(x2, label)}`).join('\n'), last = chunks[chunks.length - 1];
    if ((b.mark?.at === 'line' || verse) && last && !last.list && last.lines.length) last.lines.push(made);
    else push(null, made);
    before = { b, text: hers };
  }
  const joined = chunks.filter((c) => c.lines.length).map((c) => c.lines.join('\n')).join(sheet ? '\n' : '\n\n');   // (a Title Page's paragraphs stand line on line)
  const body = typed ? joined.replace(/(?:\n(?:>[<>])? *)+$/, '') : joined;   // (the empty lines that pushed her to the next page are not places on this one)
  return { text: writeNotes(body, notes), pictures, tables, notes: notes.length, spaced };
}
/** One document's blocks as the page writes them, all of them one Section (a Scrivener project's: store/importFile/scriv.ts). */
export const pageText = (read: ReadFile, keepPictures: boolean): { text: string; pictures: PlanPicture[]; tables: number; notes: number; spaced: number } =>
  textOf(read, read.blocks.map((b, k) => ({ b, k })), keepPictures, new Set<number>(), false, roomFor(read.blocks, 1));
/** A kept picture's own line on the Page. */
export const figureLine = (id: string, p: PlanPicture): string => makePicture(id, p.w || 640, p.h || 480, p.caption, [['alt', p.alt], ['note', p.note]]) ?? '';
/** The words of a Section as the Page will count them (a picture's caption among them). */
const counted = (text: string, pictures: readonly PlanPicture[]): number =>
  wordCount(text.replace(/\u0001(\d+)\u0001/g, (_, n: string) => figureLine('0'.repeat(32), pictures[Number(n)])));

/** What the file will make. `keepPictures` false: she is signed out, so a picture cannot be kept (its caption stays, as words). */
export function planImport(file: ReadFile, fileName: string, opts: { keepPictures?: boolean } = {}): ImportPlan {
  const keep = opts.keepPictures !== false;
  const ours = figuresOfOurs(file.blocks);
  const mine = file.blocks.some((b) => b.mark);   // a Word file Wrizo wrote
  const read: ReadFile = { ...file, blocks: ours.blocks };
  const { title, starts, dropped } = sectionsOf(read);
  const groups: Array<Start & { at: Array<{ b: Block; k: number }> }> = [{ name: null, level: 0, at: [] }];
  read.blocks.forEach((b, k) => {
    const s = starts.get(k);
    if (s) groups.push({ ...s, at: [] });
    if (!dropped.has(k) && !ours.taken.has(k)) groups[groups.length - 1].at.push({ b, k });
    // a note cited in a chapter's heading stands at the head of its Section: no note is lost
    else if (s && isPara(b) && b.runs.some((r) => r.note !== undefined)) groups[groups.length - 1].at.push({ b: { kind: 'p', runs: b.runs.filter((r) => r.note !== undefined) }, k: -1 - k });
  });
  // her title page is named so and is one (reorg/docKinds.ts), her lines where she put them. Not in the app's own file (its marks say), nor where a title was lifted out of it to head the chapters
  const front = !mine && title === null && groups.length > 1 && isTitlePage(groups[0].at) ? groups[0] : null;
  if (front) Object.assign(front, { name: specialName('title', 'none'), titlePage: true });
  const sections: PlanSection[] = [];
  const used = new Set<number>();
  let tables = 0, pictures = 0, notes = 0, gone = 0, spaced = 0, named = 0;
  const room = mine ? 0 : roomFor(read.blocks, 4);
  for (const g of groups) {
    const made = textOf(read, g.at, keep, used, mine, room, !!g.titlePage, g === front);
    if (!keep) gone += g.at.filter((x) => x.b.kind === 'picture' && x.b.data).length;
    if (!g.name && !made.text.trim()) continue;
    if (g.name && g !== front) named += wordCount(g.name);   // (her own words only: "Title Page" is the app's)
    tables += made.tables; pictures += made.pictures.length; notes += made.notes; spaced += made.spaced;
    sections.push({ name: g.name, level: g.level, text: g === front ? asSheet(made.text) : made.text, words: counted(made.text, made.pictures), pictures: made.pictures, ...(g.titlePage ? { titlePage: true as const } : {}) });
  }
  const inPages = sections.reduce((n, s) => n + s.words, 0);
  if (!inPages && !pictures && !tables) throw new Refusal('importNoWords');
  // every word that comes in, the names among them: a chapter's heading is a Section's name now, and a title read from the file is the Doc's
  const words = inPages + named + (title !== null ? wordCount(title) : 0);
  const name = fileName.replace(/\.[A-Za-z0-9]{1,5}$/, '');
  // the new Page's name as it starts (Fable, Dec 27): the title on her Title Page, else the file's name (capitals as a title has them: titleName.ts)
  const head = front ? titleOn(front.at) : null;
  return { fileName, title: title ?? read.title ?? (head ? titleAsName(head, name) : name), sections, words, tables, pictures, notes, behind: { ...read.behind, pictures: read.behind.pictures + gone }, tracked: read.tracked, spaced };
}
