// A FIGURE ON A PAGE (Figures tip 5; Fable, Dec 23, 11:19 pm): ONE THING, as tall as the Word file sets it (store/proseDocx.ts figureXml), whole on one page; one that does not fit starts the next. Revise and Publish
// count it by this one measure, so they end a page at the same word. A table taller than a page is left as its rows, so it breaks between them, as Word breaks it.
import { liftFigures, type OutFigure } from './figureOut';
import { readFigures, type Figure } from './figures';
import { guideOf } from './citePrinter';
import type { LineUnit } from './pageBreaks';
import { PT_PX, dressKey, type Dress, type Laid } from './pageMeasure';
import { letterRoom } from './pageGeometry';

/** A figure's block by its lines (first and last, both inside it) and the height it takes on the page, in the copy's px. */
export interface FigBlock { from: number; to: number; h: number }

type Guide = Parameters<typeof liftFigures>[1];
const GUIDES: Record<string, Guide> = { mla: 'MLA', apa: 'APA', chicago: 'Chicago', ap: 'AP' };
const FINE = 8;                        // measured large and read back divided, as the copy is (store/pageMeasure.ts)
const CELL_SIDE_PT = 5.4;              // Word's own margin at each side of a cell (108 twips)
const TALLEST_IMAGE_PT = 8 * 72;       // the file's cap on an image
const PART: Record<string, number> = { full: 1, 'two-thirds': 2 / 3, half: 0.5 };
const KEEP = 200;
const kept = new Map<string, number>();

const el = (tag: string, css = ''): HTMLElement => { const e = document.createElement(tag); if (css) e.style.cssText = css; return e; };
function words(tag: string, segs: ReadonlyArray<{ t: string; b?: boolean; i?: boolean }>, css = ''): HTMLElement {
  const e = el(tag, `white-space:pre-wrap;overflow-wrap:break-word;margin:0;${css}`);
  for (const s of segs) { const x = el('span', `${s.b ? 'font-weight:700;' : ''}${s.i ? 'font-style:italic;' : ''}`); x.textContent = s.t; e.appendChild(x); }
  return e;
}

/** One figure laid as the file lays it, in a host of the page's width, face, size and line: its height in the copy's px. */
function measure(f: Figure, out: OutFigure, dress: Dress): number {
  const host = el('div', `position:fixed;left:-30000px;top:0;visibility:hidden;pointer-events:none;width:${dress.widthPx * FINE}px;font-size:${dress.sizePx * FINE}px;line-height:${dress.lineHeight};font-kerning:none;font-variant-ligatures:none`);
  host.style.fontFamily = dress.family;
  host.className = 'wz-letter-measure';   // (her words, in every theme: Nomad's own letters stand wider, and a figure would be measured taller than its file sets it)
  host.setAttribute('aria-hidden', 'true');
  for (const line of out.above) host.appendChild(words('div', line));
  if (out.kind === 'table') {
    // the column widths Word is given: by the longest cell, brought inside the page where they would pass it
    const n = Math.max(out.head.length, ...out.rows.map((r) => r.length), 0);
    if (n) {
      const room = (dress.widthPx / PT_PX) * 20, long = (s: string) => [...s].length;
      const want = Array.from({ length: n }, (_, k) => Math.max(3, ...[out.head, ...out.rows].map((r) => long(r[k] ?? ''))) * letterRoom(dress.sizePx / PT_PX) + 240);
      const over = want.reduce((a, w) => a + w, 0);
      const cols = (over > room ? want.map((w) => Math.floor((w * room) / over)) : want).map((t) => (t / 20) * PT_PX * FINE);
      const table = el('table', `border-collapse:collapse;table-layout:fixed;width:${cols.reduce((a, w) => a + w, 0)}px;border-top:${PT_PX * FINE}px solid;border-bottom:${PT_PX * FINE}px solid`);
      const group = el('colgroup');
      for (const w of cols) group.appendChild(el('col', `width:${w}px`));
      table.appendChild(group);
      const body = el('tbody');
      const row = (cells: string[], bold: boolean) => {
        const tr = el('tr');
        for (let k = 0; k < n; k += 1) tr.appendChild(words('td', [{ t: cells[k] || ' ', b: bold }], `padding:0 ${CELL_SIDE_PT * PT_PX * FINE}px;vertical-align:top`));
        body.appendChild(tr);
      };
      if (out.head.length) row(out.head, true);
      for (const r of out.rows) row(r, false);
      table.appendChild(body);
      host.appendChild(table);
    }
  } else {
    // a chart is drawn 624 by 360 and takes the page's width; a picture takes the part of it she set, by its own shape
    const shape = out.kind === 'chart' ? 360 / 624 : (f.h ?? 3) / (f.w ?? 4);
    const wide = dress.widthPx * (out.kind === 'chart' ? 1 : PART[(f.attrs ?? []).find(([k]) => k === 'fit')?.[1] ?? 'full'] ?? 1);
    host.appendChild(el('div', `height:${(Math.min(wide * shape, TALLEST_IMAGE_PT * PT_PX) + 3 * PT_PX) * FINE}px`));   // (and the letters' room under it: a picture's line in the files)
  }
  for (const line of out.below) host.appendChild(words('div', line));
  document.body.appendChild(host);
  const h = host.getBoundingClientRect().height / FINE;
  host.remove();
  return h;
}

/** The figures of one Section's words as blocks of lines, each with its height (none: []). */
export function figureBlocks(pageId: string | null, text: string, dress: Dress): FigBlock[] {
  const found = readFigures(text);
  if (!found.length) return [];
  const guide: Guide = (pageId ? GUIDES[guideOf(pageId) ?? ''] : undefined) ?? 'None';
  let line = 0, pos = 0;
  const lineOfOffset = (o: number) => { for (let i = text.indexOf('\n', pos); i >= 0 && i < o; i = text.indexOf('\n', i + 1)) { line += 1; pos = i + 1; } return line; };
  return found.map((f) => {
    const block = text.slice(f.start, f.end);
    const from = lineOfOffset(f.start), to = from + block.split('\n').length - 1;
    const key = `${dressKey(dress)}|${guide}|${block}`;
    let h = kept.get(key);
    if (h === undefined) {
      const out = liftFigures(block, guide, { figure: 0, table: 0 }, { picture: '', missing: '' }).figures[0];
      h = out ? measure(f, out, dress) : 0;
      kept.set(key, h);
      if (kept.size > KEEP) kept.delete(kept.keys().next().value!);
    }
    return { from, to, h };
  });
}

/** A laid Section with each figure that fits a page made one line as tall as the figure; `own` names those lines' offsets. */
export function withFigures(laid: Laid, blocks: readonly FigBlock[], H: number): { laid: Laid; own: ReadonlySet<number> } {
  const own = new Set<number>();
  if (!blocks.length) return { laid, own };
  const lines = laid.lines.slice(), units: LineUnit[] = laid.units.slice();
  for (const b of blocks) {
    if (!b.h || b.h > H || !units[b.from]) continue;
    lines[b.from] = '- figure';   // a paragraph of its own (store/pageBreaks.ts paragraphUnits), and never a heading: neither file keeps a figure with the paragraph after it
    units[b.from] = { ...units[b.from]!, h: b.h, n: 1, starts: [0] };
    own.add(units[b.from]!.base);
    for (let i = b.from + 1; i <= b.to && i < lines.length; i += 1) lines[i] = '';
  }
  return { laid: { ...laid, lines, units }, own };
}

/** Whether line `i` stands inside a figure's block, under its first line: no seam is drawn there. */
export const insideFigure = (blocks: readonly FigBlock[], i: number): boolean => blocks.some((b) => i > b.from && i <= b.to);
