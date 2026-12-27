// Plain-text helpers for journal entries (J4). Entries store plain text (the
// sprint surface is a <textarea>, not a rich-text editor — there is no Tiptap in
// this codebase), so "extraction" is just line/whitespace work. Shared so J2 can
// reuse firstLine() for routed-scene/project titles. No dependency.
import { stripLine } from './markRuns';
import { stripCites } from './citeMarks';

// a picture's own line is not a word of hers: a Page that begins with one is named by her first words, never by its code (a note with a photograph made a Page; Fable, Dec 27)
const PICTURE_LINE = /^\s*!\[[^\n\]]*\]\(file:[^)\s]+\)(?:\{[^\n}]*\})?\s*$/;

// titles and excerpts are plain text: every derivation reads a line through the one reader (markRuns stripLine); a line that is only markup is skipped [entryText §1]
export function plainLines(text: string): string[] {
  return text.split('\n').filter(l => !PICTURE_LINE.test(l)).map(l => stripLine(l.trimStart(), { lists: true }).trim()).filter(Boolean);
}

// nor is a footnote's mark: "[^1]" stood in the top bar, the Sections list and Publish's heading of a Section with no name of its own (Fable, Dec 24). A note's own line keeps its lead
const NOTE_MARK = /\[\^[\w-]+\](?!:)/g;
/** The first line with anything to read, as plain text; undefined when there is none. */
export function firstPlainLine(text: string): string | undefined {
  // #85: the same answer as plainLines(text)[0], without reading every line of the page: the page's title is asked for on every keystroke, and reading all of a 50,000-word page's lines for its first one cost ~20 ms a key
  for (let from = 0; from <= text.length;) {
    const nl = text.indexOf('\n', from);
    // a cite is not a word of hers: a name drawn from her first line never shows its code (the Sections list, the page's foot)
    const raw = nl < 0 ? text.slice(from) : text.slice(from, nl);
    const line = PICTURE_LINE.test(raw) ? '' : stripLine(stripCites(raw).replace(NOTE_MARK, '').trimStart(), { lists: true }).trim();
    if (line) return line;
    if (nl < 0) break;
    from = nl + 1;
  }
  return undefined;
}

/** What stands for a name where she gave none: the first few words of her first line. */
export const firstWords = (text: string, n = 6): string => {
  const line = firstPlainLine(text);
  if (!line) return '';
  const w = [...line.matchAll(/\S+/g)];
  return w.length > n ? `${line.slice(0, (w[n - 1].index ?? 0) + w[n - 1][0].length)}...` : line;
};

/** Abbreviations whose stop ends no sentence: titles, initials and initialisms (J., U.S.), and a script's INT. and EXT. */
const SHORT = /^(?:(?:mr|mrs|ms|mx|messrs|dr|prof|st|mt|ft|jr|sr|rev|fr|sgt|capt|lt|col|gen|gov|sen|hon|vs|no|int|ext)\.|(?:\p{L}\.)+)$/iu;

/** A file named by borrowing her first line ends at its first comma or stop, or at its fifth word (Fable, Dec 26: `Dear Ms. Okafor.docx`, not her whole first sentence). A name she gave is never cut. */
export function borrowedName(line: string): string {
  const words = [...line.matchAll(/\S+/g)].filter((w) => /[\p{L}\p{N}]/u.test(w[0])).slice(0, 5);   // (a dash standing alone is no word)
  let end = words.length ? words[words.length - 1].index! + words[words.length - 1][0].length : 0;
  for (const w of words) {
    const bare = w[0].replace(/["'”’)\]]+$/, ''), stop = /[,;!?.]+$/.exec(bare);
    if (!stop || (stop[0] === '.' && SHORT.test(bare))) continue;
    end = w.index! + stop.index;
    break;
  }
  let cut = line.slice(0, end).replace(/["“”]/g, '');   // (a file cannot hold a quotation mark, and a quotation cut in half is noise)
  if (cut.split('(').length !== cut.split(')').length) cut = cut.replace(/[()]/g, '');
  cut = cut.replace(/^[\s'‘.…–—-]+|[\s,;:.–—-]+$/g, '');
  return cut || line.trim();
}

/** The first few lines with anything to read, as plain text: a Card's face needs no more, and the Page behind it may be fifty thousand words. */
export function headLines(text: string, most: number): string[] {
  const out: string[] = [];
  for (let from = 0; out.length < most;) {
    const nl = text.indexOf('\n', from), line = stripLine((nl < 0 ? text.slice(from) : text.slice(from, nl)).trimStart(), { lists: true }).trim();
    if (line) out.push(line);
    if (nl < 0) break;
    from = nl + 1;
  }
  return out;
}

/** The same words, no longer than `most`: cut after a whole word, never in the middle of one, and "…" says there is more. */
export function cutAtWord(text: string, most: number): string {
  if (text.length <= most) return text;
  const at = text.lastIndexOf(' ', most);
  return `${text.slice(0, at > most / 2 ? at : most).replace(/[\s,;:.\u2013\u2014-]+$/, '')}\u2026`;
}

/** A POEM WITH NO NAME IS LISTED BY ITS FIRST LINE, as books of poems list one (NOMAD, Dec 26: twelve poems, seven of them begun by Ctrl + Enter with their titles typed on the page, and the Contents left all seven out). */
export const poemLine = (text: string): string => cutAtWord(headLines(text.replace(/\u0003\d+\u0004/g, ''), 1)[0] ?? '', 90);

// the opening non-empty line: entries have no titles, so this derives a label [entryText §2]
export function firstLine(text: string): string {
  return firstPlainLine(stripCites(text)) || 'Untitled';
}

// ITEM 133 — THE BOARD'S NAME, derived in ONE place.
//
// A board's `text` is not prose. `createBoardPage` sets it once, at birth, from
// the optional title it is given, and until this ticket NOTHING in the app ever
// wrote it again — which is why every board born through the untitled doors was
// called "Untitled board" for life. That is the founder's report: boards cannot
// be named.
//
// WHY A HELPER RATHER THAN A FOURTH COPY. The same name was being derived three
// different ways at three sites: BoardEditor took the WHOLE trimmed text with a
// fallback of "Untitled"; Cascade took `firstLine(...).slice(0, 60)` with a
// fallback of "Untitled board"; CascadePanels split on the newline itself with
// its own 60-cap. Three readings of one field, disagreeing about truncation AND
// about what an unnamed board is called — so a board could answer to two names
// on two surfaces. The rename this ticket adds would have made that visible
// immediately, since a writer renaming a board watches one label change. This
// is the single source; the full 30-site sweep belongs to its own ticket.
//
// THE FALLBACK IS THE CALLER'S, DELIBERATELY. The first cut of this helper
// returned 'Untitled board' everywhere, which quietly CHANGED what the board's
// own crumb displays: that surface has always said plain 'Untitled', and the
// headful sitting captured it doing so. Unifying the stand-in text is item
// 136's job — it retires these strings wholesale under the "first few words"
// rule — and changing one of them here would leave two half-rules on one tree,
// with a board saying 'Untitled board' in the cascade and 'Untitled' in its own
// crumb for exactly as long as it took someone to notice.
//
// So this single-sources the DERIVATION (which line, trimmed, capped) and
// nothing else. That was the drift worth closing: three sites disagreeing about
// which characters the name is. What each surface CALLS a nameless board stays
// exactly as it was until one rule replaces all of them at once.
export function boardName(text: string | undefined, fallback: string): string {
  const first = firstPlainLine(text ?? '');
  return first ? first.slice(0, 60) : fallback;
}

// #69 - the board's name AS STORED: the same line boardName cuts for display, whole. The rename box opens on THIS, and a rename is compared against it, so an
// 81-character name is edited whole (the 60-character cut is how a name is DRAWN, never what is kept).
export function fullBoardName(text: string | undefined, fallback: string): string {
  return firstPlainLine(text ?? '') || fallback;
}

// A single-line preview: collapse whitespace and truncate with an ellipsis.
export function snippet(text: string, max = 140): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max).trimEnd()}…` : flat;
}

// Lines worth reflecting back (J7) — skip empty / very-short fragments so the
// post-sprint echo never surfaces an awkward scrap.
export function substantialLines(text: string, minChars = 24): string[] {
  return plainLines(text).filter(l => l.length >= minChars);   // the echoed line is shown to the writer, so it is plain text [entryText §3]
}
