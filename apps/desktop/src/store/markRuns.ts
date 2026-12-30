// WRITING-SURFACE S0 STEP 3 - THE ONE READER OF INLINE MARKS.
//
// Before this file the fact "which characters on a line are emphasis markers, and which pair with which" existed twice, and the
// two copies disagreed. The formatter (draftFormat.ts) paired ANY two single stars; the decorator (draftDecoration.ts) paired the
// leftmost marker of each kind and could not nest at all. So "2 * 3 * 4" showed literal stars on the page while the formatter
// treated them as a run - pressing Italic on the 3 deleted both stars the writer could see (undo restored them) - and
// `__*x*__`, which the formatter writes when Underline follows Italic, printed its underline markers as text. The PW desk fixed the
// same class of thing for the anchor reader in 163: one reader, every consumer.
//
// THE RULES (CommonMark's flanking rule, kept deliberately small - this is a plain-text convention, not a Markdown engine):
//  - An OPENING marker must be followed by a non-space character; a CLOSING marker must be preceded by one. So the stars in
//    "2 * 3 * 4" are text. A marker pair with nothing between it (`****`, the empty pair Bold inserts at a bare caret) is a run.
//  - Bold `**`, underline `__`, strike `~~` are exactly two characters; italic `*` is one. A star-run of three is BOTH: bold
//    outermost, italic inside (`***x***`), which is what lets Italic and Bold un-mark each other back out of it. A run of four is
//    an empty pair (`**` `**`). Any other length is text.
//  - SUPERSCRIPT AND SUBSCRIPT (reorg, Fable Nov 20): a lone `^` pair is a superscript and a lone `~` pair a subscript, under the SAME flanking rule - so "a ^ b ^ c" and "a ~ b ~ c" are text, `~~` stays strike, and a typed `\^` or `\~` is only the
//    character. An empty pair is `^^` (a sup run with nothing inside); an empty subscript is never stored (`~~` is strike), so the formatter holds its mark pending instead.
//  - Runs may nest and may sit side by side; two that would CROSS (`**a *b** c*`) cannot both stand, so the one that opens later
//    is dropped and its characters stay literal. Nothing is ever hidden that is not part of a run that renders.
export type MarkKind = 'bold' | 'italic' | 'underline' | 'strike' | 'sup' | 'sub';

export const MARK_OF: Record<MarkKind, string> = { bold: '**', italic: '*', underline: '__', strike: '~~', sup: '^', sub: '~' };

// a font or size on highlighted words is a run too, `[the words]{.font-<slug> .size-N}`; its two marks differ, so every reader of a closing mark reads closeMark(r); marks hold no whitespace, so no word counter counts one [markRuns §1]
export type RunKind = MarkKind | 'font';

export interface MarkRun {
  kind: RunKind;
  mark: string;
  /** index of the first character of the OPENING marker */
  open: number;
  /** index of the first character of the CLOSING marker */
  close: number;
  /** the CLOSING marker when it is not `mark` (a font span's `]{.font-<slug>}`); absent for emphasis, whose two marks are one string */
  cmark?: string;
  /** a font span's face, as its slug (store/fontRoster.ts faceForSlug turns it back into a face) */
  face?: string;
  // a span's size in points (a size span, or a face+size span) [markRuns §2]
  points?: number;
}

/** A run's closing marker: `mark` for emphasis, the `]{.font-<slug>}` for a font span. */
export const closeMark = (r: { mark: string; cmark?: string }): string => r.cmark ?? r.mark;

/** A font span's closing marker for a face slug. */
export const fontCloseMark = (slug: string): string => `]{.font-${slug}}`;
// a style span's closing marker: the face's class first, the size's second [markRuns §3]
export const spanCloseMark = (st: { face?: string | null; points?: number | null }): string =>
  `]{${[st.face ? `.font-${st.face}` : '', st.points != null ? `.size-${st.points}` : ''].filter(Boolean).join(' ')}}`;
const SPAN_CLOSE = /^\]\{([^}\n]{1,80})\}/;
const FONT_CLASS = /^\.font-([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const SIZE_CLASS = /^\.size-(\d{1,3}(?:\.5)?)$/;
// a closing marker's classes: one face and/or one size, nothing else (anything else is a plain `]` and stays text)
function readSpanClose(s: string): { mark: string; face?: string; points?: number } | null {
  const m = SPAN_CLOSE.exec(s);
  if (!m) return null;
  let face: string | undefined; let points: number | undefined;
  for (const c of m[1].split(' ')) {
    const f = FONT_CLASS.exec(c);
    if (f) { if (face !== undefined) return null; face = f[1]; continue; }
    const z = SIZE_CLASS.exec(c);
    if (z) { if (points !== undefined) return null; points = Number(z[1]); if (!(points > 0)) return null; continue; }
    return null;
  }
  if (face === undefined && points === undefined) return null;
  return { mark: m[0], face, points };
}

// The font spans on one line. A `[` opens; `]{.font-<slug>}` closes the nearest open `[`. A PLAIN `]` closes the nearest `[` too, as a
// literal pair - so a writer's own `[sic]` inside a span keeps the brackets balanced and stays text. An unclosed `[`, and a closing
// mark with no `[` before it, are text.
function fontRuns(line: string): MarkRun[] {
  const out: MarkRun[] = [];
  const stack: number[] = [];
  // TYPED-LITERAL: a typed bracket is stored escaped (`\[`, `\]`) - text, so it neither opens a span nor closes one
  const escaped = new Set(readEscapes(line).map((e) => e + 1));
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (escaped.has(i)) continue;
    if (c === '[') { stack.push(i); continue; }
    if (c !== ']') continue;
    const o = stack.pop();
    const m = readSpanClose(line.slice(i, i + 96));   // a face and/or a size [markRuns §4]
    if (m && o !== undefined) {
      const run: MarkRun = { kind: 'font', mark: '[', open: o, close: i, cmark: m.mark };
      if (m.face !== undefined) run.face = m.face;
      if (m.points !== undefined) run.points = m.points;
      out.push(run);
      i += m.mark.length - 1;
    }
  }
  return out;
}

interface Tok { ch: string; pos: number; len: number; canOpen: boolean; canClose: boolean }

const isSpace = (c: string | undefined): boolean => c === undefined || /\s/.test(c);

// a typed formatting character is stored with Markdown's escape (a backslash before it), so it never becomes markup and a .md export shows it literally; the backslash is a hidden mark; older text holds no escapes [markRuns §5]
export const ESCAPABLE = new Set(['\\', '*', '_', '~', '^', '#', '-', '>', '[', ']']);

// A SCENE BREAK: a line that is only the mark writers type between scenes. The one reader of it (store/submission.ts prints it as a manuscript's #; the Export window's walk and web writer set it as she picked, centred).
const BREAK = /^(?:#|\*{1,3}|\*(?:[ \t]*\*){2,}|-(?:[ \t]*-){2,}|~{1,3}|§|⁂|✦|•(?:[ \t]*•){2,})$/;
/** Her line's own characters, a centring marker before them left out. */
export const breakMark = (line: string): string => line.replace(/^\s*(?:>< ?)?/, '').trim();
/** Is this line of hers a break? */
export const isBreakLine = (line: string): boolean => BREAK.test(breakMark(line));
/** Does a break of hers stand at the top or at the foot of these words (blank lines aside)? */
export const breakEnds = (text: string): { top: boolean; foot: boolean } => { const all = text.split('\n').filter((l) => l.trim()); return { top: !!all.length && isBreakLine(all[0]!), foot: !!all.length && isBreakLine(all[all.length - 1]!) }; };
/** How she may have the breaks printed, where not as she typed them (the Export window). */
export type SceneAs = 'stars' | 'hash' | 'space';

// A LINE WITH NONE OF THE MARKS' OWN CHARACTERS HOLDS NO MARK, and is told so at once (a book is thousands of such lines, and Publish and Export read every
// one): a run needs one of * _ ~ ^ [ and an escape needs a backslash. What each reader answers is what it answered before (fix-press-marks-unit.mjs).
const MAY_MARK = /[*_~^[]/;

/** The positions of the escape backslashes on one line (each escapes the character right after it). */
export function readEscapes(line: string): number[] {
  const out: number[] = [];
  if (line.indexOf('\\') < 0) return out;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '\\' && i + 1 < line.length && ESCAPABLE.has(line[i + 1])) { out.push(i); i++; }
  }
  return out;
}

// a footnote marker is `[^label]` (reorg/footnotes.ts): the caret after an unescaped `[` that starts one is part of the marker, never a superscript's mark, so `a[^1] b[^2]` does not hold the pair `^1] b[^`
const FOOTNOTE_MARKER_AT = /^\^[\w-]+\]/;

function tokenize(line: string): Tok[] {
  const toks: Tok[] = [];
  // TYPED-LITERAL: an escaped character is text - never a marker, and never part of a marker run beside it
  const escaped = new Set(readEscapes(line).map((e) => e + 1));
  const push = (ch: string, pos: number, len: number) => {
    toks.push({ ch, pos, len, canOpen: !isSpace(line[pos + len]), canClose: pos > 0 && !isSpace(line[pos - 1]) });
  };
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch !== '*' && ch !== '_' && ch !== '~' && ch !== '^') continue;
    if (escaped.has(i)) continue;
    if (ch === '^' && line[i - 1] === '[' && !escaped.has(i - 1) && FOOTNOTE_MARKER_AT.test(line.slice(i))) continue;
    let j = i;
    while (j < line.length && line[j] === ch && !escaped.has(j)) j++;
    const n = j - i;
    if (ch === '*') {
      if (n >= 1 && n <= 3) push(ch, i, n);
      else if (n === 4) { push(ch, i, 2); push(ch, i + 2, 2); }
      else if (n === 6) { push(ch, i, 3); push(ch, i + 3, 3); }   // an empty bold-italic pair: `***` `***`
    } else if (ch === '^') {
      if (n === 1) push(ch, i, 1);
      else if (n === 2) { push(ch, i, 1); push(ch, i + 1, 1); }   // an empty superscript pair
    } else if (n === 1 && ch === '~') push(ch, i, 1);   // a lone tilde: a subscript's mark
    else if (n === 2) push(ch, i, 2);
    else if (n === 4) { push(ch, i, 2); push(ch, i + 2, 2); }
    i = j - 1;
  }
  return toks;
}

/** Every run of every kind on one line, non-crossing, ordered by where it opens (outer before inner). */
export function readMarks(line: string): MarkRun[] {
  if (!MAY_MARK.test(line)) return [];
  const toks = tokenize(line);
  const found: MarkRun[] = [];

  const pairKind = (kind: MarkKind) => {
    const mark = MARK_OF[kind];
    // the tokens that can carry this kind, with the marker's own start for each ROLE (a three-star run splits differently
    // when it opens - bold first, italic inside - than when it closes - italic first, bold outside)
    const elig = toks.filter(t => (t.ch === (kind === 'underline' ? '_' : kind === 'strike' || kind === 'sub' ? '~' : kind === 'sup' ? '^' : '*'))
      && (kind === 'bold' ? t.len === 2 || t.len === 3 : kind === 'italic' ? t.len === 1 || t.len === 3 : kind === 'sup' || kind === 'sub' ? t.len === 1 : t.len === 2));
    const startAs = (t: Tok, role: 'open' | 'close'): number => {
      if (t.len !== 3) return t.pos;
      if (kind === 'bold') return role === 'open' ? t.pos : t.pos + 1;
      return role === 'open' ? t.pos + 2 : t.pos;
    };
    const stack: Tok[] = [];
    for (const t of elig) {
      if (t.canClose && stack.length > 0) {
        const o = stack.pop() as Tok;
        found.push({ kind, mark, open: startAs(o, 'open'), close: startAs(t, 'close') });
      } else if (t.canOpen) stack.push(t);
    }
  };
  pairKind('strike'); pairKind('underline'); pairKind('bold'); pairKind('italic'); pairKind('sup'); pairKind('sub');
  // FONT-SPAN: font spans join the same non-crossing rule - nested in, or apart from, every other run, or the later one is text
  found.push(...fontRuns(line));

  // outermost first; then accept a run only if it nests inside, or sits apart from, everything already accepted
  found.sort((a, b) => a.open - b.open || (b.close + closeMark(b).length) - (a.close + closeMark(a).length));
  const accepted: MarkRun[] = [];
  for (const r of found) {
    const rEnd = r.close + closeMark(r).length;
    const crosses = accepted.some(a => {
      const aEnd = a.close + closeMark(a).length;
      const apart = rEnd <= a.open || aEnd <= r.open;
      const nested = (a.open <= r.open && rEnd <= aEnd) || (r.open <= a.open && aEnd <= rEnd);
      return !apart && !nested;
    });
    if (!crosses) accepted.push(r);
  }
  return accepted;
}

/** The runs of one mark (`**`, `*`, `__`, `~~`) on a line - what the formatter toggles. */
export function runsOfMark(line: string, mark: string): Array<{ open: number; close: number }> {
  return readMarks(line).filter(r => r.kind !== 'font' && r.mark === mark).map(r => ({ open: r.open, close: r.close }));
}

// ---- THE LINE'S OWN STRUCTURE, read once (step 3) ------------------------------------------------------------------------
// A line's front is a run of structure tokens: leading tabs (the FIRST-LINE indent, one per level), the line directives
// (`>< ` centre, `>> ` right, `>| ` BLOCK indent - one per level, `> ` quote, `- ` bullet) in any order, and last of all a heading
// mark (`# `, `## `), after which the rest of the line is text. This used to be spelled four times (the formatter's two copies,
// the decorator's, and Copy My Words' regex chain); it is read here, with POSITIONS, and every consumer takes it from here.
export type LeadKind = 'tab' | 'align-center' | 'align-right' | 'block' | 'quote' | 'bullet' | 'bullet-circle' | 'bullet-square' | 'bullet-dash' | 'bullet-arrow' | 'bullet-tick' | 'number' | 'heading';
export interface LeadToken { kind: LeadKind; text: string; start: number; end: number; /** a `number` token's own words: its kind, where it starts, whether it carries on */ list?: NumberMark }

/** The block-indent token. `>| ` at the start of a line is the whole-paragraph indent: one token per level, the paragraph's lines all
 *  carry it, wrapped lines follow. Chosen because ordinary prose never starts a line with `>|` and a space - a quoted `>` is `> `,
 *  a shell redirect mid-line is not at the start - so no existing page parses as it. */
export const BLOCK_TOKEN = '>| ';

const DIRECTIVES: ReadonlyArray<{ kind: LeadKind; text: string }> = [
  { kind: 'align-center', text: '>< ' },
  { kind: 'align-right', text: '>> ' },
  { kind: 'block', text: BLOCK_TOKEN },
  { kind: 'quote', text: '> ' },
  // Longer than `- ` and listed first, so a hollow or square mark is not read as the round hyphen.
  { kind: 'bullet-circle', text: '-+ ' },
  { kind: 'bullet-square', text: '-= ' },
  { kind: 'bullet', text: '- ' },
];

/** NUMBERED LISTS (N-0; docs/plans/numbered-lists-dec22.md; Fable's 4:21 pm: "the marker names its own kind"). A numbered line leads with a MARKER, not a number, and the marker says which KIND of list it is (picture 10 of round 2: six kinds, three sets of levels, Start At, Carry On From Above):
 *    `#. ` 1.   `#) ` 1)   `#a. ` a.   `#A. ` A.   `#i. ` i.   `#I. ` I.   `#.. ` 1 / 1.1 / 1.1.1     then, if there is one, `=5` (start at 5) or `+` (carry on from the list above): `#a.=5 `, `#I.+ `
 *  EVERY line of a list carries its list's kind and start, and the FIRST line of the run is the one that is read, so deleting the first item changes nothing and two devices can never show "a. b. 3.". The NUMBER is never saved (listNumbers counts it); the kind and the start are.
 *  `#. ` is not a heading (`# `: the dot decides it). Read ONLY where a road asks (`lists: true`): until a road is moved to read it (N-1 the editor, N-2 the files), these are plain words there, as they are in an older tab.
 *  THREE MORE BULLETS the same way, by tokens nobody types (not "--", which is dialogue to some writers): `-_ ` dash, `-} ` arrow, `-% ` tick; read where a road asks, as the numbers are. */
export const NUMBER_TOKEN = '#. ';
export type NumberKind = 'decimal-dot' | 'decimal-paren' | 'lower-alpha' | 'upper-alpha' | 'lower-roman' | 'upper-roman' | 'outline';
export interface NumberMark { kind: NumberKind; start: number | null; carry: boolean }
/** The marker's own letters, in the order they are tried (`..` before `.`). */
const KIND_CODES: ReadonlyArray<readonly [string, NumberKind]> = [['..', 'outline'], ['a.', 'lower-alpha'], ['A.', 'upper-alpha'], ['i.', 'lower-roman'], ['I.', 'upper-roman'], ['.', 'decimal-dot'], [')', 'decimal-paren']];
/** The marker for a kind, as it is written into her words (`start` and `carry` only when there is one; a carry wins over a start). */
export function numberToken(kind: NumberKind, opts: { start?: number | null; carry?: boolean } = {}): string {
  const code = KIND_CODES.find(([, k]) => k === kind)?.[0] ?? '.';
  const mod = opts.carry ? '+' : opts.start != null && opts.start !== 1 ? `=${Math.max(1, Math.floor(opts.start))}` : '';
  return `#${code}${mod} `;
}
/** Read a marker at the front of `text`: its length and what it says, or null (a heading, `#.x`, `1. ` and the rest are words). */
export function parseNumberToken(text: string, at = 0): { length: number; mark: NumberMark } | null {
  if (text[at] !== '#') return null;
  for (const [code, kind] of KIND_CODES) {
    if (!text.startsWith(code, at + 1)) continue;
    let k = at + 1 + code.length;
    let start: number | null = null, carry = false;
    const m = /^=(\d{1,6})/.exec(text.slice(k));
    if (m) { start = Math.max(1, parseInt(m[1], 10)); k += m[0].length; } else if (text[k] === '+') { carry = true; k += 1; }
    if (text[k] !== ' ') continue;
    return { length: k + 1 - at, mark: { kind, start, carry } };
  }
  return null;
}
/** The three bullets a Page may draw beyond the round, the hollow and the square. */
const MORE_BULLETS: ReadonlyArray<{ kind: LeadKind; text: string }> = [{ kind: 'bullet-dash', text: '-_ ' }, { kind: 'bullet-arrow', text: '-} ' }, { kind: 'bullet-tick', text: '-% ' }];

export function readLead(line: string, opts: { headings?: boolean; numbers?: boolean; lists?: boolean } = {}): { tokens: LeadToken[]; length: number } {
  const lists = opts.lists === true || opts.numbers === true;
  const headings = opts.headings !== false;
  const tokens: LeadToken[] = [];
  let i = 0;
  for (;;) {
    if (line[i] === '\t') { tokens.push({ kind: 'tab', text: '\t', start: i, end: i + 1 }); i++; continue; }
    if (lists) {
      const nm = line[i] === '#' ? parseNumberToken(line, i) : null;
      if (nm) { tokens.push({ kind: 'number', text: line.slice(i, i + nm.length), start: i, end: i + nm.length, list: nm.mark }); i += nm.length; continue; }
      const mb = MORE_BULLETS.find((x) => line.startsWith(x.text, i));
      if (mb) { tokens.push({ kind: mb.kind, text: mb.text, start: i, end: i + mb.text.length }); i += mb.text.length; continue; }
    }
    const d = DIRECTIVES.find(x => line.startsWith(x.text, i));
    if (d) { tokens.push({ kind: d.kind, text: d.text, start: i, end: i + d.text.length }); i += d.text.length; continue; }
    if (headings) {
      // six heading levels, `#` to `######` and a space, one-to-one with h1-h6; seven or more hashes are text [markRuns §6]
      const hm = /^(#{1,6}) /.exec(line.slice(i));
      const h = hm ? hm[0] : null;
      if (h) { tokens.push({ kind: 'heading', text: h, start: i, end: i + h.length }); i += h.length; }
    }
    break;
  }
  return { tokens, length: i };
}

/** A LIST'S MARKER IS NOT ONE OF HER WORDS (Fable, Dec 23, 3:16 am: "bullets, numbers and letters at the head of a line aren't counted, on the page and on the server in one tip, as Word and Google Docs do"). NOR IS A HEADING'S MARK (Fable, Dec 26: "Heading marks never count as words"): a Headline counted one word she never wrote. `text` with the bullets, the numbered markers, the headings' hashes, quotes' marks, alignment marks and blocks' marks at the head of its lines taken out. So are a quote's mark and a centered line's (Fable, Dec 26, 4:40 pm), a right-aligned line's and a block's (7:13 pm). The server states the same grammar (apps/server/src/wordCount.ts; marker-words-unit-dec23 holds the two equal). */
export function withoutListMarkers(text: string): string {
  if (!/(?:^|\n)[\t>#-]/.test(text)) return text;   // one look over the page: with no such line there is nothing to take out, and the page is not cut into lines on every key (Fable, Dec 23)
  return text.split('\n').map((line) => {
    if (!/^[\t>#-]/.test(line)) return line;   // no marker can stand in a line that does not begin with one of these: most lines of a page are this one and are never read
    let out = '', at = 0;
    for (const t of readLead(line, { lists: true }).tokens) {
      if (t.kind === 'number' || t.kind.startsWith('bullet')) { out += line.slice(at, t.start); at = t.end; }
      // nor is a heading's mark, a quote's, an alignment's or a block's (Fable, Dec 26): she sees none of them
      else if (t.kind === 'heading' || t.kind === 'quote' || t.kind === 'align-center' || t.kind === 'align-right' || t.kind === 'block') { out += line.slice(at, t.start); at = t.end; }
    }
    return at === 0 ? line : out + line.slice(at);
  }).join('\n');
}

// ---- THE COUNT OF A NUMBERED LIST (N-0) --------------------------------------------------------------------------------
// ONE pure function counts every numbered line, and the editor, Word, PDF, the web page, a plain-text export and the AI all call it, so they cannot disagree. Nothing is written: the number is worked out from the words each time it is wanted.
export type NumberStyle = 'decimal' | 'lower-alpha' | 'lower-roman' | 'upper-alpha' | 'upper-roman';
/** Each kind's levels (picture 10): 1. a. i. · I. A. 1. · 1 / 1.1 / 1.1.1; the others go round from their own first level. Mine to better: Fable's round 2 gave three sets, not six. */
export const KIND_LEVELS: Readonly<Record<NumberKind, readonly NumberStyle[]>> = {
  'decimal-dot': ['decimal', 'lower-alpha', 'lower-roman'], 'decimal-paren': ['decimal', 'lower-alpha', 'lower-roman'],
  'lower-alpha': ['lower-alpha', 'lower-roman', 'decimal'], 'upper-alpha': ['upper-alpha', 'decimal', 'lower-alpha'],
  'lower-roman': ['lower-roman', 'lower-alpha', 'decimal'], 'upper-roman': ['upper-roman', 'upper-alpha', 'decimal'], outline: ['decimal'],
};
export interface ListNumber { n: number; level: number; label: string; kind: NumberKind }

const alpha = (n: number): string => { let s = ''; for (let k = n; k > 0; k = Math.floor((k - 1) / 26)) s = String.fromCharCode(97 + ((k - 1) % 26)) + s; return s; };
const ROMAN: ReadonlyArray<readonly [number, string]> = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']];
const roman = (n: number): string => { let s = ''; let r = n; for (const [v, t] of ROMAN) while (r >= v) { s += t; r -= v; } return s; };
/** The label a counted number is written as: `3.`, `c.`, `iii.`, or `3)` (upper-case for the upper styles). A number past what a letter or a numeral can say (4000 and over for numerals) falls back to its figures. */
export function numberLabel(n: number, style: NumberStyle = 'decimal', close: '.' | ')' = '.'): string {
  if (style === 'lower-alpha') return alpha(n) + close;
  if (style === 'upper-alpha') return alpha(n).toUpperCase() + close;
  if (style === 'lower-roman' && n < 4000) return roman(n) + close;
  if (style === 'upper-roman' && n < 4000) return roman(n).toUpperCase() + close;
  return String(n) + close;
}

/** The count of every line of a text, one entry per line: null for a line that is not numbered. A run of consecutive numbered lines is one list, and its FIRST line says which kind, where it starts and whether it carries on from the list above; a blank line or any plain line ends the run and the next numbered line begins another. A deeper line (more tabs before its marker) counts apart under the line above it, and begins at 1 each time its parent moves on. */
export function listNumbers(lines: readonly string[]): (ListNumber | null)[] {
  const out: (ListNumber | null)[] = [];
  let counters: number[] = [];
  let list: NumberMark | null = null;
  let lastEnd = 0;                       // where the list above ended (its first level's last count), for a carry-on
  for (const line of lines) {
    // a numbered line always carries its marker's "#": a line without one is not read at all (a long Page with one list asks only the lines that could be in it)
    const lead = line.indexOf('#') < 0 ? null : readLead(line, { lists: true });
    const at = lead === null ? -1 : lead.tokens.findIndex((t) => t.kind === 'number');
    if (at < 0) { if (list) lastEnd = counters[0] ?? lastEnd; counters = []; list = null; out.push(null); continue; }
    const level = lead!.tokens.slice(0, at).filter((t) => t.kind === 'tab').length;
    const mine = lead!.tokens[at].list as NumberMark;
    const first = list === null;
    if (first) list = mine;              // the first line of the run is the one that is read
    const kind = (list as NumberMark).kind;
    counters.length = Math.min(counters.length, level + 1);
    if (first) counters[level] = ((list as NumberMark).carry ? lastEnd : (((list as NumberMark).start ?? 1) - 1)) + 1;
    else counters[level] = (counters[level] ?? 0) + 1;
    const n = counters[level];
    const close = kind === 'decimal-paren' ? ')' : '.';
    const styles = KIND_LEVELS[kind];
    const label = kind === 'outline' ? Array.from({ length: level + 1 }, (_, k) => counters[k] ?? 1).join('.') : numberLabel(n, styles[level % styles.length], close);
    out.push({ n, level, label, kind });
  }
  return out;
}

/** `text` with the markers of `runs` taken out (positions from readMarks on that same text): what the page SHOWS, as plain text. */
export function removeMarkers(text: string, runs: MarkRun[], escapes: number[] = []): string {
  if (runs.length === 0 && escapes.length === 0) return text;
  const cut = new Set<number>(escapes);
  for (const r of runs) {
    for (let k = 0; k < r.mark.length; k++) cut.add(r.open + k);
    const cm = closeMark(r);
    for (let k = 0; k < cm.length; k++) cut.add(r.close + k);
  }
  let out = '';
  for (let i = 0; i < text.length; i++) if (!cut.has(i)) out += text[i];
  return out;
}

/** One line with its dress off and its words as they are (Clear Formatting): no structure token, no mark; a backslash that keeps a typed character literal stays. */
export function plainLine(line: string): string {
  const rest = line.slice(readLead(line, { lists: true }).length);
  return removeMarkers(rest, readMarks(rest));
}

/** One line as plain reading text: its structure tokens gone, its emphasis markers gone, and ONLY those the reader accepts - so
 *  "2 * 3 * 4" exports exactly as it is shown. (Copy My Words uses this; the decorator paints from the same two readers.) */
export function stripLine(line: string, opts: { lists?: boolean } = {}): string {
  const rest = line.slice(readLead(line, opts.lists ? { lists: true } : {}).length);
  // TYPED-LITERAL: the escapes' backslashes go too - the reader sees the typed character itself
  return removeMarkers(rest, readMarks(rest), readEscapes(rest));
}

/** TYPED-LITERAL: the text with every escape's backslash taken out and EVERYTHING else kept (marks, structure) - the words a reader of the
 *  page's text is given (the Tutor's prompts, Consistency). */
export function unescapeTyped(text: string): string {
  if (!text.includes('\\')) return text;
  return text.split('\n').map((line) => {
    const esc = readEscapes(line);
    if (!esc.length) return line;
    const cut = new Set(esc);
    let out = '';
    for (let i = 0; i < line.length; i++) if (!cut.has(i)) out += line[i];
    return out;
  }).join('\n');
}

// the text with every style span's two marks taken out and everything else kept exactly: what prompts and readers of the words are given [markRuns §7]
export function withoutFontMarks(text: string): string {
  if (!text.includes('{.font-') && !text.includes('{.size-')) return text;   // a size span is a style span too [markRuns §8]
  return text.split('\n').map((line) => {
    const lead = readLead(line).length;
    const rest = line.slice(lead);
    const fonts = readMarks(rest).filter((r) => r.kind === 'font');
    return fonts.length ? line.slice(0, lead) + removeMarkers(rest, fonts) : line;
  }).join('\n');
}

/** One edit of a text: at `at`, `del` characters out, `ins` in. */
export interface TextEdit { at: number; del: number; ins: string }
const numberedLine = (line: string): boolean => line.includes('#') && readLead(line, { lists: true }).tokens.some((t) => t.kind === 'number');
/** KEEP THE COUNT (N-1, Fable's 9:10 pm 4). An edit that took the number off a line in the MIDDLE of a list (a Backspace in front of its words, a bullet put on that one line, Enter on an empty item) would start the rest again at 1: the next numbered line is made to Carry On, so Rope stays 2 where Salt, Bread, Rope had Bread taken out. `before` and `after` are the text either side of that ONE edit (same number of lines; anything else is left alone). The edits are the carry marks put in, so the caller can move its caret past them and record it all as the one step. */
export function healRuns(before: string, after: string): { text: string; edits: TextEdit[] } {
  if (!before.includes('#')) return { text: after, edits: [] };
  const b = before.split('\n'), a = after.split('\n');
  if (b.length !== a.length) return { text: after, edits: [] };
  const lost = a.map((l, i) => numberedLine(b[i]) && !numberedLine(l));
  if (!lost.some(Boolean)) return { text: after, edits: [] };
  const off: number[] = []; { let p = 0; for (const l of a) { off.push(p); p += l.length + 1; } }
  const edits: TextEdit[] = [];
  for (let i = 0; i < a.length; i++) {
    if (!lost[i] || (i > 0 && lost[i - 1])) continue;
    let j = i; while (j < a.length && lost[j]) j++;
    if (i === 0 || j >= a.length || !numberedLine(a[i - 1]) || !numberedLine(a[j])) continue;
    const tok = readLead(a[j], { lists: true }).tokens.find((t) => t.kind === 'number');
    const mark = tok?.list as NumberMark | undefined;
    if (!tok || !mark || mark.carry) continue;
    edits.push({ at: off[j] + tok.start, del: tok.end - tok.start, ins: numberToken(mark.kind, { start: mark.start, carry: true }) });
  }
  if (edits.length === 0) return { text: after, edits };
  let out = '', cur = 0;
  for (const x of edits) { out += after.slice(cur, x.at) + x.ins; cur = x.at + x.del; }
  return { text: out + after.slice(cur), edits };
}
/** Where a position of the text before `edits` stands after them. */
export const afterEdits = (p: number, edits: readonly TextEdit[]): number => edits.reduce((d, x) => (p > x.at ? d + x.ins.length - x.del : d), p);
