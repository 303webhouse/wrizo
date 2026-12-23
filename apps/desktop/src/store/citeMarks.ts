// A CITE, DRAWN AS IT PRINTS (TRUST, Cite step 4; Fable, Dec 22, 8:34 pm). Her words keep [@cardId], [@cardId|p. 41] or [@cardId|p. 41|sentence]: the card says which source, the rest her page and
// whether the name stands in her sentence. Only what is DRAWN changes, as a note's mark does (noteMarks.ts): her characters take no width and the printed form stands before the last, which keeps the caret.
// The keys treat a cite as one thing through noteMarks.noteTokens. Pure: who prints is set by the open page (setCitePrinter, store/citePrinter.ts).

export const CITE = /\[@([\w-]+)((?:\|[^\]|"\n]*){0,2})\]/g;
export function citeParts(rest: string): { page: string; sentence: boolean } {
  const parts = rest.split('|').slice(1).map((p) => p.trim());
  return { page: (parts.find((p) => p && p !== 'sentence') ?? '').replace(/^pp?\.\s*/i, ''), sentence: parts.includes('sentence') };
}
/** The cites in a stretch of escaped-for-HTML plain text, wrapped. `escapedStart`: its first character followed a backslash, so it is only words. */
export const citeSpans = (html: string, escapedStart: boolean): string =>
  html.replace(CITE, (m: string, id: string, rest: string, at: number) => {
    if (escapedStart && at === 0) return m;
    const { page, sentence } = citeParts(rest);
    return `<span class="md-cite" data-cite="${id}" data-page="${page}" data-form="${sentence ? 'sentence' : ''}"><span class="md-mark md-mark-hidden">${m.slice(0, -1)}</span><span class="md-cite-t" data-t="…"><span class="md-fn-ch">]</span></span></span>`;
  });

export type CitePrinter = (id: string, page: string, sentence: boolean) => string;
let printer: CitePrinter | null = null;
export const setCitePrinter = (p: CitePrinter | null): void => { printer = p; };
/** Fills in what each cite under `root` prints as. */
export function printCites(root: HTMLElement): void {
  if (!printer) return;
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('.md-cite'))) {
    const t = el.querySelector<HTMLElement>('.md-cite-t');
    const out = printer(el.dataset.cite ?? '', el.dataset.page ?? '', el.dataset.form === 'sentence');
    if (t && t.dataset.t !== out) t.dataset.t = out;
  }
}
