// READ'S OWN ANCHORS (Fable, Jan 1, 4:57 am): the functions alone, letter for letter, without the schema lines; no new package.
// From Read's packages/contracts/src/anchors.ts at 2ce99326d, lines 16-17, 18-19, 30-34, 36-52, 54-59, 60-65, 67-77, 79-84, 86-109. sha256 of those lines, joined by one line break: 8b8e29e2495ed307cd0a8aa591e2a90339e0d5ccd8fc0e2666b1395adef93ec0

/** Read's `Anchor`, which it infers from its schema; said here in plain types. */
export interface Anchor { quote: string; before: string; after: string }

/** `before` and `after` are at most this many characters (R4-2). */
export const CONTEXT_MAX = 40;
/** A quote is at most this many characters (R4-6). */
export const QUOTE_MAX = 1000;
/** A span of the reading text: `start` up to but not including `end`, in UTF-16 units (what a DOM range counts). */
export interface Span {
  start: number;
  end: number;
}
/**
 * The anchor of `text[start, end)`. Leading and trailing spaces and line breaks of the selection are not part of the quote (a
 * drag that caught the space after a word still anchors the word). Returns null when nothing but spaces was selected. A selection
 * longer than QUOTE_MAX is cut at the limit.
 */
export function anchorOf(text: string, start: number, end: number): { anchor: Anchor; span: Span } | null {
  let s = Math.max(0, Math.min(start, end));
  let e = Math.min(text.length, Math.max(start, end));
  while (s < e && /\s/.test(text[s]!)) s += 1;
  while (e > s && /\s/.test(text[e - 1]!)) e -= 1;
  if (e - s > QUOTE_MAX) e = s + QUOTE_MAX;
  if (e <= s) return null;
  return {
    anchor: { quote: text.slice(s, e), before: text.slice(Math.max(0, s - CONTEXT_MAX), s), after: text.slice(e, e + CONTEXT_MAX) },
    span: { start: s, end: e },
  };
}
/** How many characters match, counting back from the end of `a` and `b` (the common suffix). */
function commonSuffix(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n += 1;
  return n;
}
/** How many characters match from the start of `a` and `b` (the common prefix). */
function commonPrefix(a: string, b: string): number {
  let n = 0;
  while (n < a.length && n < b.length && a[n] === b[n]) n += 1;
  return n;
}
/** Every place the quote begins in the text (overlapping places included), first to last. */
function occurrences(text: string, quote: string): number[] {
  const found: number[] = [];
  let from = 0;
  for (;;) {
    const at = text.indexOf(quote, from);
    if (at < 0) return found;
    found.push(at);
    from = at + 1;
  }
}
/** How well the surroundings of an occurrence match the anchor's: the matching run before plus the matching run after. */
function contextScore(text: string, at: number, anchor: Anchor): number {
  const before = text.slice(Math.max(0, at - CONTEXT_MAX), at);
  const after = text.slice(at + anchor.quote.length, at + anchor.quote.length + CONTEXT_MAX);
  return commonSuffix(anchor.before, before) + commonPrefix(anchor.after, after);
}
/**
 * Where the anchor's words are in `text`, or null when they are not there (the note then reads "on an earlier version").
 * One occurrence of the quote is the answer. Several: the one whose context matches best; if no occurrence matches in any
 * character of its context, nothing is chosen (null) rather than pinning the note to the wrong words; equal best scores take the
 * first. Pure and total.
 */
export function findAnchor(text: string, anchor: Anchor): Span | null {
  if (anchor.quote === "") return null;
  const places = occurrences(text, anchor.quote);
  if (places.length === 0) return null;
  let at = places[0]!;
  if (places.length > 1) {
    let best = -1;
    for (const p of places) {
      const score = contextScore(text, p, anchor);
      if (score > best) {
        best = score;
        at = p;
      }
    }
    if (best <= 0) return null;
  }
  return { start: at, end: at + anchor.quote.length };
}
