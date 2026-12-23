// A CITE, DRAWN AS IT PRINTS (TRUST, Cite step 4; Fable, Dec 22, 8:34 pm). Her words keep [@cardId], [@cardId|p. 41] or [@cardId|p. 41|sentence]: the card says which source, the rest her page and
// whether the name stands in her sentence. Only what is DRAWN changes, as a note's mark does (noteMarks.ts): her characters take no width and the printed form stands before the last, which keeps the caret.
// The keys treat a cite as one thing through noteMarks.noteTokens. Pure: who prints is set by the open page (setCitePrinter, store/citePrinter.ts).

// THE THREE FORMS, READ IN ONE PLACE (Fable, Dec 23, 5:02 am: so a fourth can't grow by accident): [@id], [@id|p. 41] and [@id|p. 41|sentence] (in her sentence with no page: [@id||sentence]).
// Every reader of a cite takes this pattern; anything else stays plain words.
export const CITE_FORM = String.raw`\[@([\w-]+)(?:\|(pp?\. ?[^\]|"\n]+)(\|sentence)?|\|(\|sentence))?\]`;
export interface Cite { id: string; page: string; sentence: boolean; start: number; end: number }
/** The cites in her words, in order. */
export function citesIn(text: string): Cite[] {
  return Array.from(text.matchAll(new RegExp(String.raw`(?<!\\)${CITE_FORM}`, 'g'))).map((m) => ({ id: m[1], page: pageOf(m[2]), sentence: !!(m[3] || m[4]), start: m.index ?? 0, end: (m.index ?? 0) + m[0].length }));
}
const pageOf = (p: string | undefined): string => (p ?? '').replace(/^pp?\.\s*/i, '').trim();
/** The cites in a stretch of escaped-for-HTML plain text, wrapped. `escapedStart`: its first character followed a backslash, so it is only words. */
export const citeSpans = (html: string, escapedStart: boolean): string =>
  html.replace(new RegExp(CITE_FORM, 'g'), (m: string, id: string, p: string | undefined, s1: string | undefined, s2: string | undefined, at: number) => {
    if (escapedStart && at === 0) return m;
    const page = pageOf(p), sentence = !!(s1 || s2);
    return `<span class="md-cite" data-cite="${id}" data-page="${page}" data-form="${sentence ? 'sentence' : ''}"><span class="md-mark md-mark-hidden">${m.slice(0, -1)}</span><span class="md-cite-t" data-t="…"><span class="md-fn-ch">]</span></span></span>`;
  });

/** What a cite prints as; null where its guide makes it a note (Chicago), so it stands as a raised number. */
export type CitePrinter = (id: string, page: string, sentence: boolean) => string | null;
let printer: CitePrinter | null = null;
export const setCitePrinter = (p: CitePrinter | null): void => { printer = p; };
/** Fills in what each cite under `root` prints as. */
export function printCites(root: HTMLElement): void {
  if (!printer) return;
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('.md-cite'))) {
    const t = el.querySelector<HTMLElement>('.md-cite-t');
    const out = printer(el.dataset.cite ?? '', el.dataset.page ?? '', el.dataset.form === 'sentence');
    if (out === null) { el.dataset.kind = 'note'; continue; }   // its number is counted with her notes' (noteMarks.numberNotes)
    delete el.dataset.kind;
    if (t && t.dataset.t !== out) t.dataset.t = out;
  }
}
