import { CITE_FORM } from '../reorg/footnotes';

// A CITE, DRAWN AS IT PRINTS (TRUST, Cite step 4; Fable, Dec 22, 8:34 pm). Her words keep [@cardId], [@cardId|p. 41] or [@cardId|p. 41|sentence]: the card says which source, the rest her page and
// whether the name stands in her sentence. Only what is DRAWN changes, as a note's mark does (noteMarks.ts): her characters take no width and the printed form stands before the last, which keeps the caret.
// The keys treat a cite as one thing through noteMarks.noteTokens. Pure: who prints is set by the open page (setCitePrinter, store/citePrinter.ts).

// The three forms are read by one pattern, CITE_FORM (reorg/footnotes.ts); anything else stays plain words.
export interface Cite { id: string; page: string; sentence: boolean; start: number; end: number }
/** The cites in her words, in order. */
export function citesIn(text: string): Cite[] {
  if (!text.includes('[@')) return [];   // most pages have none: look before reading (names and counts ask on every key)
  return Array.from(text.matchAll(new RegExp(String.raw`(?<!\\)${CITE_FORM}`, 'g'))).map((m) => ({ id: m[1], page: pageOf(m[2]), sentence: !!(m[3] || m[4]), start: m.index ?? 0, end: (m.index ?? 0) + m[0].length }));
}
const pageOf = (p: string | undefined): string => (p ?? '').replace(/^pp?\.\s*/i, '').trim();
/** Her words with a cite of this card put at `caret`, a space kept either side of it where one is wanted; null on a note's own line. */
export function insertCiteAt(text: string, caret: number, id: string): { text: string; caret: number } | null {
  const line = text.lastIndexOf('\n', caret - 1) + 1;
  if (text.startsWith('[^', line)) return null;
  const lead = caret > line && !/[\s([\u201c"]/.test(text[caret - 1]) ? ' ' : '', tail = /[\p{L}\p{N}]/u.test(text[caret] ?? '') ? ' ' : '';
  const mark = `${lead}[@${id}]`;
  return { text: text.slice(0, caret) + mark + tail + text.slice(caret), caret: caret + mark.length };
}
/** Her words with the `n`th cite's page and place for the name set; the caret for right after it. A range of pages is kept as pp. */
export function setCiteAt(text: string, n: number, page: string, sentence: boolean): { text: string; caret: number } | null {
  const c = citesIn(text)[n];
  if (!c) return null;
  const p = page.replace(/[\]|"\n]/g, '').trim().replace(/^pp?\.\s*/i, '');
  const mark = `[@${c.id}${p ? `|${/[-\u2013,]/.test(p) ? 'pp.' : 'p.'} ${p}` : sentence ? '|' : ''}${sentence ? '|sentence' : ''}]`;
  return { text: text.slice(0, c.start) + mark + text.slice(c.end), caret: c.start + mark.length };
}
/** The cites in a stretch of escaped-for-HTML plain text, wrapped. `escapedStart`: its first character followed a backslash, so it is only words. */
export const citeSpans = (html: string, escapedStart: boolean): string =>
  html.replace(new RegExp(CITE_FORM, 'g'), (m: string, id: string, p: string | undefined, s1: string | undefined, s2: string | undefined, at: number) => {
    if (escapedStart && at === 0) return m;
    const page = pageOf(p), sentence = !!(s1 || s2);
    return `<span class="md-cite" data-cite="${id}" data-page="${page}" data-form="${sentence ? 'sentence' : ''}"><span class="md-mark md-mark-hidden">${m.slice(0, -1)}</span><span class="md-cite-t" data-t="…"><span class="md-fn-ch">]</span></span></span>`;
  });

/** What a cite prints as; null where its guide makes it a note (Chicago), so it stands as a raised number. */
export type CitePrinter = (id: string, page: string, sentence: boolean) => string | null;
let printer: CitePrinter | null = null, namer: (id: string) => string = () => '';
export const setCitePrinter = (p: CitePrinter | null, names: (id: string) => string = () => ''): void => { printer = p; namer = names; };
/** Fills in what each cite under `root` prints as. */
export function printCites(root: HTMLElement): void {
  if (!printer) return;
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('.md-cite'))) {
    const t = el.querySelector<HTMLElement>('.md-cite-t');
    const out = printer(el.dataset.cite ?? '', el.dataset.page ?? '', el.dataset.form === 'sentence');
    if (out === null) {
      el.dataset.kind = 'note';
      const name = el.dataset.form === 'sentence' ? namer(el.dataset.cite ?? '') : '';
      if (name) el.dataset.name = name; else delete el.dataset.name;
      continue;
    }
    delete el.dataset.name;   // its number is counted with her notes' (noteMarks.numberNotes)
    delete el.dataset.kind;
    if (t && t.dataset.t !== out) t.dataset.t = out;
  }
}

// WHAT LEAVES HER PAGE (Cite step 5; Fable, Dec 22: every reader of her words gets the printed form or nothing, never the token)
const WITH_GAP = () => new RegExp(String.raw`([ \t])?(?<!\\)${CITE_FORM}`, 'g');
const citeFrom = (m: string[], at: number): Cite => ({ id: m[2], page: pageOf(m[3]), sentence: !!(m[4] || m[5]), start: at, end: at + m[0].length });
/** The words with no cite in them at all: for a name, and for any reader that takes nothing. */
export const stripCites = (text: string): string => (text.includes('[@') ? text.replace(WITH_GAP(), '') : text);
// TWO SIDE BY SIDE ARE ONE (Fable, Dec 23, 10:32 am): cites with nothing but spaces between them, none with a name in her sentence, go out together.
function runsOf(text: string): Cite[][] {
  const runs: Cite[][] = [];
  for (const c of citesIn(text)) {
    const last = runs[runs.length - 1], prev = last?.[last.length - 1];
    if (prev && !prev.sentence && !c.sentence && /^[ \t]*$/.test(text.slice(prev.end, c.start))) last.push(c); else runs.push([c]);
  }
  return runs;
}
// `text` with each run replaced: the space before it goes with it where there is nothing to print
function replaceRuns(text: string, out: (run: Cite[], after: string) => { words: string; end: number }): string {
  let made = '', at = 0;
  for (const run of runsOf(text)) {
    let start = run[0].start;
    const gap = start > at && /[ \t]/.test(text[start - 1]) ? text[start - 1] : '';
    if (gap) start -= 1;
    const end = run[run.length - 1].end, got = out(run, text.slice(end));
    made += text.slice(at, start) + (got.words ? `${gap}${got.words}` : '');
    at = got.end;
  }
  return made + text.slice(at);
}
/** Each cite replaced by its words; one with nothing to print leaves no gap. `together`: the words of several side by side (absent: each stands by itself). */
export const citesAsWords = (text: string, words: (c: Cite) => string, together?: (run: Cite[]) => string): string => {
  if (!text.includes('[@')) return text;
  if (!together) return text.replace(WITH_GAP(), (...m: unknown[]) => { const got = m.slice(0, 6) as string[], out = words(citeFrom(got, m[m.length - 2] as number)); return out ? `${got[1] ?? ''}${out}` : ''; });
  return replaceRuns(text, (run) => ({ words: run.length === 1 ? words(run[0]) : together(run), end: run[run.length - 1].end }));
};
/** Each cite as a note of its own (Chicago): a mark where it stands, hard against the word, and its note line after hers. */
export function citesAsNotes(text: string, words: (c: Cite) => string, lead: (c: Cite) => string = () => ''): string {
  const lines: string[] = [];
  // the punctuation right after a cite comes before its number ("say.¹"), a dash after it; a name she put in her sentence stays there, then the number (Fable, Dec 23, 10:24 am). Side by side: one number, one
  // note, a semicolon between (10:32 am)
  const body = replaceRuns(text, (run, after) => {
    const punct = /^[,.:;!?"\u201d'\u2019)\]]*/.exec(after)?.[0] ?? '', label = `cite-${lines.length + 1}`;
    const parts = run.map(words);
    lines.push(`[^${label}]: ${parts.map((p, i) => (i < parts.length - 1 ? p.replace(/\.$/, '') : p)).join('; ')}`);
    const name = run.length === 1 ? lead(run[0]) : '';
    return { words: name ? `${name}${punct}[^${label}]` : `${punct}[^${label}]`, end: run[run.length - 1].end + punct.length };
  });
  if (!lines.length) return text;
  // every note line, hers and the cites', in the order their marks stand: that is the order they are numbered in, on every screen and in every file
  const rows = `${body}\n${lines.join('\n')}`.split('\n'), isNote = /^\[\^([\w-]+)\]:/;
  let from = rows.length;
  while (from > 0 && (isNote.test(rows[from - 1]) || !rows[from - 1].trim())) from -= 1;
  const above = rows.slice(0, from).join('\n'), at = (row: string): number => { const i = above.indexOf(`[^${isNote.exec(row)?.[1]}]`); return i < 0 ? above.length : i; };
  return `${above}\n\n${rows.slice(from).filter((r) => isNote.test(r)).sort((x, y) => at(x) - at(y)).join('\n')}`;
}
/** As the open page prints them (for Copy and the Tutor, which read only the open page); a note-form cite takes nothing. */
export const citePrinted = (text: string): string => citesAsWords(text, (c) => printer?.(c.id, c.page, c.sentence) ?? (c.sentence && printer ? namer(c.id) : ''));
/** Whether a find at `at` of `len` characters touches a cite's stored code. */
export const inCite = (text: string, at: number, len: number): boolean => citesIn(text).some((c) => at < c.end && at + len > c.start);
