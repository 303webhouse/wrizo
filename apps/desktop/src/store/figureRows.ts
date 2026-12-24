// THE FIGURES TAB'S LIST, THE PURE PART (INK, Dec 23; Fable's figures-build-brief-dec23.md, section 1: "then every figure in the piece, in order, with its page. A press goes there"). Given the Doc's Sections as words, every figure in them in order,
// each with its number worked out over the WHOLE piece (Figure 2 in the second Section is Figure 2 whatever Section she is in), its caption, its kind, and the Section and place a press goes to. Reads the words through the engine (store/figures.ts) and nothing else:
// the AI, Find, the count and a Page's name still go through their own doors. A Section's own page number is the caller's (it has the page list): `pageIn` takes the place in a Section's words and gives the Doc's page, or null.
import { readFigures, type ChartKind, type FigureKind } from './figures';

export interface FigureRow {
  /** the Section the figure stands in, and where its lines begin and end in that Section's words */
  section: string;
  start: number;
  end: number;
  kind: FigureKind;
  chart?: ChartKind;
  /** "Figure 1", "Table 2": worked out over the whole piece */
  label: string;
  caption: string;
  /** the Doc's page it stands on, when the caller knows */
  page: number | null;
}

/** Every figure of the piece, in order. Sections are read one after another as one run of words (a figure never spans two), and each number carries on from the Section above. */
export function figureRows(sections: readonly { id: string; text: string }[], pageIn?: (section: string, at: number) => number | null): FigureRow[] {
  const out: FigureRow[] = [];
  let pictures = 0, tables = 0;
  for (const s of sections) {
    for (const f of readFigures(s.text)) {
      const table = f.kind === 'table';
      const n = table ? (tables += 1) : (pictures += 1);
      out.push({ section: s.id, start: f.start, end: f.end, kind: f.kind, chart: f.chart, label: `${table ? 'Table' : 'Figure'} ${n}`, caption: f.caption, page: pageIn ? pageIn(s.id, f.start) : null });
    }
  }
  return out;
}
