// THE FIGURES' NUMBERS ON THE PAGE (INK, Dec 23, Fable's 9:42 pm order; Figures tip 3): worked out, never saved, and now given as an ATTRIBUTE (`data-no`) on the caption of each figure, set by walking the few figures there are in the order they stand: after the page's words are set and after a row that holds
// a figure is drawn again. (A CSS counter did the work until the page's rows were given `contain:layout style`, which keeps a counter inside its row: every figure said "1". The containment stays: it holds the typing speed.) The Sections above this one start the count (`base`, from pages/PageEditor.tsx).
// Pictures and charts count together as "Figure n"; tables alone as "Table n": the same numbers the Figures tab lists (store/figureRows.ts).
export interface FigureBase { f: number; t: number }

/** the number of each figure, in the order they stand: `isTable[i]` says whether the i-th is a table */
export function numbersFor(isTable: readonly boolean[], base: FigureBase): number[] {
  let f = base.f, t = base.t;
  return isTable.map((table) => (table ? ++t : ++f));
}
/** Set each figure's caption number under `root`. A caption carries its word (`data-w`: "Figure" or "Table"); the picture's is the line under it, a table's or chart's is the first line of its drawing, a Free Write figure is one quiet line. A page with no figure costs one look. */
export function numberFigures(root: HTMLElement, base: FigureBase): void {
  const caps = root.querySelectorAll<HTMLElement>('.md-fig-pcap, .md-fig-cap, .md-fig-quiet');
  if (!caps.length) return;
  const numbers = numbersFor(Array.from(caps, (c) => c.dataset.w === 'Table'), base);
  caps.forEach((c, i) => { const shows = String(numbers[i]); if (c.dataset.no !== shows) c.dataset.no = shows; });
}
/** did a change bring or take a figure? (the only change that needs the numbers again) */
export const holdsFigure = (n: Node): boolean => n instanceof Element && (n.classList.contains('md-fig') || n.querySelector('.md-fig') !== null);
