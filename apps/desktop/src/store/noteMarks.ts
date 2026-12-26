// A FOOTNOTE'S MARK, DRAWN AS A NUMBER (TRUST, Dec 22; Fable, 6:45 pm: the first half of Cite's page trial). Her words keep the real characters ([^1], [^e1]:); only what is drawn changes.
// The decorator (draftDecoration.ts) wraps a mark: every character hidden in place (no width), the number drawn before the last one (CSS), in a box of the number's own size that the caret stands beside.
// `numberNotes` fills the numbers in after a draw, counted as they will print (footnotes 1, 2; endnotes i, ii), across the Sections before this one. `noteTokens` is where a mark is one step for the keys.
import { CITE_FORM, isNoteLine } from '../reorg/footnotes';

export const isEndLabel = (label: string): boolean => /^e\d+$/.test(label);
/** How long the mark is that her words end with, or 0: Free Write's Backspace takes it whole. */
export const tipMark = (text: string): number => new RegExp(String.raw`(?<!\\)(?:\[\^[\w-]+\]|${CITE_FORM})$`).exec(text)?.[0].length ?? 0;
const roman = (n: number): string => {
  let out = '', left = n;
  for (const [v, r] of [[50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']] as const) while (left >= v) { out += r; left -= v; }
  return out;
};
/** What a mark shows before the count is known (a Card, a still view): its own label, an endnote's in roman. */
export const ownNumber = (label: string): string => (isEndLabel(label) ? roman(Number(label.slice(1))) : label);

const span = (label: string, chars: string, def: boolean): string =>
  `<span class="md-fn${def ? ' md-fn-def' : ''}" data-fn="${label}"><span class="md-mark md-mark-hidden">${chars.slice(0, -1)}</span><span class="md-fn-n" data-n="${ownNumber(label)}"><span class="md-fn-ch">${chars.slice(-1)}</span></span></span>`;
export const defSpan = (label: string, chars: string): string => span(label, chars, true);
/** The marks in a stretch of escaped-for-HTML plain text. `escapedStart`: its first character followed a backslash, so a mark there is only words. */
export const markSpans = (html: string, escapedStart: boolean): string =>
  html.replace(/\[\^([\w-]+)\]/g, (m, label: string, at: number) => (escapedStart && at === 0 ? m : span(label, m, false)));

export interface NoteBase { fn: number; en: number }
/** How many marks of each kind stand in the words of the Sections before this one (`markersOf`: a Section's marks that have a note, as they print). */
export function noteBase(texts: readonly string[], markersOf: (text: string) => readonly string[]): NoteBase {
  const base = { fn: 0, en: 0 };
  for (const t of texts) for (const l of new Set(markersOf(t))) base[isEndLabel(l) ? 'en' : 'fn'] += 1;
  return base;
}

/** Numbers every mark drawn under `root` (one Section), in the order the marks in the words stand; a note line takes its mark's number; a mark with no note line keeps its own label. Says the count so far, for the next Section. */
export function numberNotes(root: HTMLElement, base: NoteBase, elsewhere: readonly string[] = []): NoteBase {
  // a Chicago cite is a note too (citeMarks.ts): it takes the next number where it stands
  const marks = Array.from(root.querySelectorAll<HTMLElement>('.md-fn, .md-cite[data-kind="note"]'));
  if (!marks.length) return base;
  const number = new Map<string, string>();
  const noted = new Set<string | undefined>(marks.filter((m) => m.classList.contains('md-fn-def')).map((m) => m.dataset.fn).concat(elsewhere));   // `elsewhere`: notes held off the screen (Free Write)
  let fn = base.fn, en = base.en;
  for (const m of marks) {
    if (m.classList.contains('md-cite')) {
      const t = m.querySelector<HTMLElement>('.md-cite-t'), shows = m.dataset.with === 'next' ? '' : String(++fn);   // side by side: one number, on the last (citeMarks)
      if (t && t.dataset.t !== shows) t.dataset.t = shows;
      continue;
    }
    const label = m.dataset.fn ?? '';
    if (!m.classList.contains('md-fn-def') && noted.has(label) && !number.has(label)) number.set(label, isEndLabel(label) ? roman(++en) : String(++fn));
  }
  for (const m of marks) {
    const n = m.querySelector<HTMLElement>('.md-fn-n'), label = m.dataset.fn ?? '';
    const shows = number.get(label) ?? ownNumber(label);
    if (n && n.dataset.n !== shows) n.dataset.n = shows;
  }
  return { fn, en };
}

// ---- one step for the keys ----
export interface Token { s: number; e: number; def: boolean }
/** The marks on the line holding offset `p`: a note line's lead `[^1]: ` (one, the caret never stands before it), and every mark in the words. */
export function noteTokens(text: string, p: number): Token[] {
  const start = text.lastIndexOf('\n', Math.max(0, p - 1)) + 1;
  const nl = text.indexOf('\n', start);
  const line = text.slice(start, nl < 0 ? text.length : nl);
  const out: Token[] = [];
  let from = 0;
  const lead = isNoteLine(line) ? /^\[\^[\w-]+\]: ?/.exec(line) : null;
  if (lead) { out.push({ s: start, e: start + lead[0].length, def: true }); from = lead[0].length; }
  // a cite is one thing to the keys too (citeMarks.ts)
  for (const m of line.slice(from).matchAll(new RegExp(String.raw`(?<!\\)(?:\[\^[\w-]+\]|${CITE_FORM})`, 'g'))) out.push({ s: start + from + (m.index ?? 0), e: start + from + (m.index ?? 0) + m[0].length, def: false });
  return out;
}
/** Where a caret at `p` may stand: never inside a mark, and never before a note line's lead. */
export function offNote(text: string, p: number): number {
  for (const t of noteTokens(text, p)) {
    if (t.def && p >= t.s && p < t.e) return t.e;
    if (!t.def && p > t.s && p < t.e) return p - t.s < t.e - p ? t.s : t.e;
  }
  return p;
}

/** One arrow from `p`: over a whole mark, never into a note line's lead. `step` is the page's own step for everything else. */
export function stepNote(text: string, p: number, right: boolean, step: (text: string, p: number) => number): number {
  for (const t of noteTokens(text, p)) {
    if (right && t.s === p) return t.e;
    if (!right && t.e === p) return t.def ? Math.max(0, t.s - 1) : t.s;
  }
  const q = step(text, p);
  for (const t of noteTokens(text, q)) {
    if (t.def && q >= t.s && q < t.e) return right ? t.e : Math.max(0, t.s - 1);
    if (!t.def && q > t.s && q < t.e) return right ? t.e : t.s;
  }
  return q;
}
/** The mark a Backspace (`back`) or a Delete from `p` would cut into: taken whole (or, for a note line's lead, not at all). Closing style marks may stand between. */
export function noteAt(text: string, p: number, back: boolean): Token | null {
  for (const t of noteTokens(text, p)) {
    if (back && (t.e === p || (t.e < p && /^[*_~^]+$/.test(text.slice(t.e, p))))) return t;
    if (!back && !t.def && t.s === p) return t;
  }
  return null;
}
/** An edit that would cut into a mark takes it whole; one that only nibbles a note line's lead takes nothing (null). */
export function wholeNotes(text: string, s: number, e: number): { s: number; e: number } | null {
  let from = s, to = e;
  for (const t of [...noteTokens(text, s), ...noteTokens(text, e)]) {
    if (from >= t.e || to <= t.s) continue;
    if (t.def && from >= t.s && to <= t.e) return null;
    from = Math.min(from, t.s); to = Math.max(to, t.e);
  }
  return { s: from, e: to };
}
