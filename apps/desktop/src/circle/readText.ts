// READ'S OWN READING OF A PAGE'S WORDS (WEAVE, Jan 2): a comment is anchored in the words Read's server looks in, so they are read by Read's own file.
// Byte for byte Read's packages/page-view-standin/src/dialect.ts at 2ce99326d (sha256 d0c550de2e66a8436a287927d6f55b4806fa4be0e038cd4d7d1d480cc652b09a), but for its one import, written out here.
// The stand-in's reader of Write's text dialect, "wrizo-page/1" (Write's docs/contracts/export-v1-draft0.md section 2;
// the rules are the ones Write's one mark reader keeps). This file is written from those rules; it copies nothing from Write.
//
// It has no React in it, so the API can use it to cut a leaf's excerpt (the piece's own first lines, marks out) with the
// very reader the page uses.
//
// THE RULES
//  * The text is line-based and verbatim. Nothing is reflowed. A blank line is a blank line.
//  * A line's front is its structure: leading tabs (a first-line indent), the line directives (">< " centre, ">> " right,
//    ">| " block indent, "> " quote, "- " "-+ " "-= " bullets) in any order, and last a heading mark ("# " to "###### ").
//  * Inline marks: bold "**", italic "*", underline "__", strike "~~". An opening mark must be followed by a character that is
//    not a space; a closing mark must be preceded by one. A run of three stars is bold outside and italic inside. A run of four
//    marks (or six stars) is an empty pair. Any other length is text. Marks may nest or sit side by side; two that would cross
//    cannot both stand, and the one that opens later is text.
//  * A span "[words]{.font-slug .size-N}" carries one face and/or one size (N in points, whole or half).
//  * A link "[words](address)": only https, http and mailto stand as links; any other stays plain text.
//  * A backslash before one of  \ * _ ~ # - > [ ]  makes that character plain text; the backslash is not shown.
//
// The READING TEXT of a page is what a reader is shown with every mark taken out: the escapes' backslashes, the inline marks,
// the span and link markers (a link's address is not text), the heading and directive tokens. Leading tabs stay: they are the
// writer's indentation, and a verse line is verse. The renderer's text content equals this, line for line.
const ALLOWED_LINK_SCHEMES = ["https", "http", "mailto"] as const;   // Read's contracts/links.ts, in place of its import

export type MarkName = "bold" | "italic" | "underline" | "strike";

/** A stretch of a line's visible text and how it is dressed. */
export interface Span {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  /** A font span's face, as Write's slug ("eb-garamond"). */
  face?: string;
  /** A span's size in points. */
  points?: number;
  /** A link's address, only when its scheme is https, http or mailto. */
  href?: string;
}

export type Bullet = "round" | "circle" | "square";

export interface Line {
  /** Leading tabs: the first-line indent, one per level. */
  indent: number;
  align?: "center" | "right";
  /** Block-indent levels (">| "). */
  block: number;
  quote: boolean;
  bullet?: Bullet;
  /** 1 to 6 when the line is a heading. */
  heading?: 1 | 2 | 3 | 4 | 5 | 6;
  spans: Span[];
}

// ———————————————————————————————— a line's front

const DIRECTIVES: ReadonlyArray<{ text: string; apply: (line: Line) => void }> = [
  { text: ">< ", apply: (l) => void (l.align = "center") },
  { text: ">> ", apply: (l) => void (l.align = "right") },
  { text: ">| ", apply: (l) => void (l.block += 1) },
  { text: "> ", apply: (l) => void (l.quote = true) },
  // The longer ones first, so "-+ " is not read as "- ".
  { text: "-+ ", apply: (l) => void (l.bullet = "circle") },
  { text: "-= ", apply: (l) => void (l.bullet = "square") },
  { text: "- ", apply: (l) => void (l.bullet = "round") },
];

/** Read a line's structure; return it with the index where its text begins. */
function readFront(raw: string): { line: Line; at: number } {
  const line: Line = { indent: 0, block: 0, quote: false, spans: [] };
  let i = 0;
  for (;;) {
    if (raw[i] === "\t") {
      line.indent += 1;
      i += 1;
      continue;
    }
    const d = DIRECTIVES.find((x) => raw.startsWith(x.text, i));
    if (d) {
      d.apply(line);
      i += d.text.length;
      continue;
    }
    const h = /^(#{1,6}) /.exec(raw.slice(i));
    if (h) {
      line.heading = h[1]!.length as 1 | 2 | 3 | 4 | 5 | 6;
      i += h[0].length;
    }
    break;
  }
  return { line, at: i };
}

// ———————————————————————————————— inline marks

const ESCAPABLE = new Set(["\\", "*", "_", "~", "#", "-", ">", "[", "]"]);

type RunKind = MarkName | "span" | "link";

interface Run {
  kind: RunKind;
  /** Index of the first character of the opening marker, and its length. */
  open: number;
  openLen: number;
  /** Index of the first character of the closing marker, and its length. */
  close: number;
  closeLen: number;
  face?: string;
  points?: number;
  href?: string;
}

const end = (r: Run): number => r.close + r.closeLen;

/** Positions of the backslashes that escape the character after them. */
function escapeBackslashes(s: string): number[] {
  const at: number[] = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\" && i + 1 < s.length && ESCAPABLE.has(s[i + 1]!)) {
      at.push(i);
      i += 1;
    }
  }
  return at;
}

const FONT_CLASS = /^\.font-([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const SIZE_CLASS = /^\.size-(\d{1,3}(?:\.5)?)$/;

/** "]{.font-x .size-N}" at the start of `s`: one face and/or one size, nothing else. */
function spanClose(s: string): { len: number; face?: string; points?: number } | null {
  const m = /^\]\{([^}\n]{1,80})\}/.exec(s);
  if (!m) return null;
  let face: string | undefined;
  let points: number | undefined;
  for (const c of m[1]!.split(" ")) {
    const f = FONT_CLASS.exec(c);
    if (f) {
      if (face !== undefined) return null;
      face = f[1];
      continue;
    }
    const z = SIZE_CLASS.exec(c);
    if (z) {
      if (points !== undefined) return null;
      points = Number(z[1]);
      if (!(points > 0)) return null;
      continue;
    }
    return null;
  }
  if (face === undefined && points === undefined) return null;
  return { len: m[0].length, ...(face !== undefined ? { face } : {}), ...(points !== undefined ? { points } : {}) };
}

/**
 * "](address)" or "](address "title")" at the start of `s`. Parentheses inside the address stay in it when they pair up
 * ("https://example.org/wiki/Salt_(food)"); a ")" with nothing to pair with closes the link. Read the same way as in
 * @wrizo/contracts (links.ts readLinkTarget), so what is checked on the way in is what is drawn here.
 */
function linkClose(s: string): { len: number; href: string } | null {
  if (!s.startsWith("](")) return null;
  let depth = 0;
  for (let i = 2; i < s.length; i++) {
    const c = s[i];
    if (c === "\n") return null;
    if (c === "(") depth++;
    else if (c === ")") {
      if (depth === 0) {
        const m = /^\s*(.*?)\s*(?:\s"[^"]*")?$/.exec(s.slice(2, i));
        return { len: i + 1, href: m?.[1] ?? "" };
      }
      depth--;
    }
  }
  return null;
}

function schemeOf(href: string): string | null {
  // eslint-disable-next-line no-control-regex
  const cleaned = href.replace(/[\u0000- ]/g, "");
  const m = /^([A-Za-z][A-Za-z0-9+.-]*):/.exec(cleaned);
  return m ? m[1]!.toLowerCase() : null;
}

/** True when an address may stand as a link: https, http or mailto. */
export function isAllowedHref(href: string): boolean {
  const scheme = schemeOf(href);
  return scheme !== null && (ALLOWED_LINK_SCHEMES as readonly string[]).includes(scheme);
}

/** Spans ("[words]{.font-x}") and links ("[words](https://...)"). A plain "]" closes the nearest "[" as text. */
function bracketRuns(s: string, escaped: ReadonlySet<number>): Run[] {
  const runs: Run[] = [];
  const open: number[] = [];
  for (let i = 0; i < s.length; i++) {
    if (escaped.has(i)) continue;
    const c = s[i];
    if (c === "[") {
      open.push(i);
      continue;
    }
    if (c !== "]") continue;
    const o = open.pop();
    if (o === undefined) continue;
    const rest = s.slice(i, i + 400);
    const span = spanClose(rest);
    if (span) {
      runs.push({ kind: "span", open: o, openLen: 1, close: i, closeLen: span.len, ...(span.face !== undefined ? { face: span.face } : {}), ...(span.points !== undefined ? { points: span.points } : {}) });
      i += span.len - 1;
      continue;
    }
    const link = linkClose(rest);
    if (link) {
      if (isAllowedHref(link.href)) runs.push({ kind: "link", open: o, openLen: 1, close: i, closeLen: link.len, href: link.href });
      // Whatever its scheme, the address is not scanned for marks: a link's address is not prose.
      i += link.len - 1;
    }
  }
  return runs;
}

interface Tok {
  ch: string;
  pos: number;
  len: number;
  canOpen: boolean;
  canClose: boolean;
}

const isSpace = (c: string | undefined): boolean => c === undefined || /\s/.test(c);

/** The marker characters of a line, grouped into runs of the same character. `dead` positions are never markers. */
function tokens(s: string, dead: ReadonlySet<number>): Tok[] {
  const out: Tok[] = [];
  const push = (ch: string, pos: number, len: number) =>
    out.push({ ch, pos, len, canOpen: !isSpace(s[pos + len]), canClose: pos > 0 && !isSpace(s[pos - 1]) });
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if ((ch !== "*" && ch !== "_" && ch !== "~") || dead.has(i)) continue;
    let j = i;
    while (j < s.length && s[j] === ch && !dead.has(j)) j++;
    const n = j - i;
    if (ch === "*") {
      if (n >= 1 && n <= 3) push(ch, i, n);
      else if (n === 4) {
        push(ch, i, 2);
        push(ch, i + 2, 2);
      } else if (n === 6) {
        push(ch, i, 3);
        push(ch, i + 3, 3);
      }
    } else if (n === 2) push(ch, i, 2);
    else if (n === 4) {
      push(ch, i, 2);
      push(ch, i + 2, 2);
    }
    i = j - 1;
  }
  return out;
}

const MARK_CHAR: Record<MarkName, string> = { bold: "*", italic: "*", underline: "_", strike: "~" };
const MARK_LEN: Record<MarkName, number> = { bold: 2, italic: 1, underline: 2, strike: 2 };

function emphasisRuns(toks: readonly Tok[]): Run[] {
  const found: Run[] = [];
  for (const kind of ["strike", "underline", "bold", "italic"] as const) {
    const eligible = toks.filter(
      (t) => t.ch === MARK_CHAR[kind] && (kind === "bold" ? t.len === 2 || t.len === 3 : kind === "italic" ? t.len === 1 || t.len === 3 : t.len === 2),
    );
    // Where a marker of this kind starts inside a token. A run of three stars opens bold-then-italic and closes italic-then-bold.
    const startAs = (t: Tok, role: "open" | "close"): number => {
      if (t.len !== 3) return t.pos;
      if (kind === "bold") return role === "open" ? t.pos : t.pos + 1;
      return role === "open" ? t.pos + 2 : t.pos;
    };
    const stack: Tok[] = [];
    for (const t of eligible) {
      if (t.canClose && stack.length > 0) {
        const o = stack.pop()!;
        found.push({ kind, open: startAs(o, "open"), openLen: MARK_LEN[kind], close: startAs(t, "close"), closeLen: MARK_LEN[kind] });
      } else if (t.canOpen) stack.push(t);
    }
  }
  return found;
}

/** Keep the runs that nest or sit apart; of two that cross, the one that opens later is text. */
function nonCrossing(all: Run[]): Run[] {
  const sorted = [...all].sort((a, b) => a.open - b.open || end(b) - end(a));
  const kept: Run[] = [];
  for (const r of sorted) {
    const crosses = kept.some((k) => {
      const apart = end(r) <= k.open || end(k) <= r.open;
      const nested = (k.open <= r.open && end(r) <= end(k)) || (r.open <= k.open && end(k) <= end(r));
      return !apart && !nested;
    });
    if (!crosses) kept.push(r);
  }
  return kept;
}

/** One line's text (its front already taken off) read into styled spans. */
function readInline(s: string): Span[] {
  if (s === "") return [];
  const backslashes = escapeBackslashes(s);
  const escapedChars = new Set(backslashes.map((b) => b + 1));
  const brackets = bracketRuns(s, escapedChars);
  const dead = new Set<number>(escapedChars);
  for (const r of brackets) if (r.kind === "link") for (let k = r.close; k < end(r); k++) dead.add(k);
  const runs = nonCrossing([...emphasisRuns(tokens(s, dead)), ...brackets]);

  const hidden = new Set<number>(backslashes);
  for (const r of runs) {
    for (let k = 0; k < r.openLen; k++) hidden.add(r.open + k);
    for (let k = 0; k < r.closeLen; k++) hidden.add(r.close + k);
  }

  const spans: Span[] = [];
  let current: Span | null = null;
  let currentKey = "";
  for (let i = 0; i < s.length; i++) {
    if (hidden.has(i)) continue;
    const covering = runs.filter((r) => r.open + r.openLen <= i && i < r.close);
    const style: Omit<Span, "text"> = {};
    for (const r of covering) {
      if (r.kind === "bold") style.bold = true;
      else if (r.kind === "italic") style.italic = true;
      else if (r.kind === "underline") style.underline = true;
      else if (r.kind === "strike") style.strike = true;
      else if (r.kind === "span") {
        if (r.face !== undefined) style.face = r.face;
        if (r.points !== undefined) style.points = r.points;
      } else if (r.kind === "link" && r.href !== undefined) style.href = r.href;
    }
    const key = JSON.stringify(style);
    if (current && key === currentKey) current.text += s[i];
    else {
      current = { text: s[i]!, ...style };
      currentKey = key;
      spans.push(current);
    }
  }
  return spans;
}

// ———————————————————————————————— lines and pages

/** The line break of a text: "\n", with the "\r" of a "\r\n" taken off the end of a line (it is a break, not a character). */
export function linesOf(text: string): string[] {
  return text.split("\n").map((l) => (l.endsWith("\r") ? l.slice(0, -1) : l));
}

export function readLine(raw: string): Line {
  const { line, at } = readFront(raw);
  line.spans = readInline(raw.slice(at));
  return line;
}

/** Every line of a page. A text that ends with a line break has a last empty line, so the page ends where the text does. */
export function readPage(text: string): Line[] {
  return linesOf(text).map(readLine);
}

export function lineReadingText(line: Line): string {
  return "\t".repeat(line.indent) + line.spans.map((s) => s.text).join("");
}

/**
 * What a reader is shown, with every mark taken out (see the top of this file). Pure and total: any text gives an answer.
 * The rendered page's text, line for line, is exactly this.
 */
export function readingText(text: string): string {
  return readPage(text).map(lineReadingText).join("\n");
}

/** True when the text begins with a heading that is the piece's own title (Write puts the title in the page's first line). */
export function beginsWithTitle(text: string, title: string): boolean {
  const first = readPage(text)[0];
  return !!first && first.heading !== undefined && first.spans.map((s) => s.text).join("").trim() === title.trim();
}

/**
 * The text a leaf opens: the reading text, without a first line that only repeats the piece's title, and without the blank
 * line after it. Everything else is the piece's own lines, as written.
 *
 * ASSUMPTION R3-9: Write puts the title in a page's first line as a heading, so an excerpt that began with it would print the
 * title twice (once as the title, once as the first lines). Only a first heading that equals the title (trimmed) is skipped,
 * along with the blank lines after it; the page itself still renders the whole text, verbatim.
 */
export function bodyReadingText(text: string, title: string): string {
  const lines = readPage(text);
  let from = 0;
  if (beginsWithTitle(text, title)) {
    from = 1;
    while (from < lines.length && lineReadingText(lines[from]!).trim() === "") from += 1;
  }
  return lines.slice(from).map(lineReadingText).join("\n");
}

/**
 * ASSUMPTION R3-7: a page is "verse" (its line breaks are kept on a leaf) when it has at least three lines of text after the
 * title and every one of them is short (at most 64 characters as read). Prose keeps one paragraph to a line and is long. Write's
 * export names no kind of "poem"; this is a plain test of the writer's own line lengths, and wrong only in a harmless way
 * (a leaf keeps or drops line breaks in its first lines).
 */
export const VERSE_LINE_LIMIT = 64;
export function looksLikeVerse(text: string, title: string): boolean {
  const lines = bodyReadingText(text, title)
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "");
  return lines.length >= 3 && lines.every((l) => l.length <= VERSE_LINE_LIMIT);
}
