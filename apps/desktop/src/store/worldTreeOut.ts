import type { JournalEntry } from '../types';
import type { PageSetup } from './proseDoc';
import { treeCast, type TreeCast } from './familyTree';
import type { FigureWords, OutFigure } from './figureOut';
import { WORD_MARGIN_TWIPS } from './pageGeometry';
import { pageSetupOf } from './proseDoc';
import { buildsOf, buildsWorld } from './worldSections';

// HER FAMILY TREE IN WHAT GOES OUT (EXPORT; Fable, Dec 24, 7:31 am: "the Family Tree goes out by the same road"): the drawing her Page shows (components/TreeBody.tsx, the same cast and geometry from
// store/familyTree.ts) as one picture under the Section's name: Publish, Word, PDF, the Web Page, Copy Formatted. Where words alone go (Markdown, plain text, Copy Text) nothing of it is written, its
// name either. With nobody in it, nothing goes out. Reads only; nothing is kept.

export const isTreeSection = (e: JournalEntry): boolean => buildsOf(e)?.kind === 'tree' && buildsWorld(e);

const PAD = 2;                 // TreeBody's own
const HEAD_ROOM_IN = 0.9;      // its Section's name stands over it on the page
// TreeBody's own: a name too long for its box breaks into two lines at the space nearest its middle
const linesOf = (name: string, width: number): string[] => {
  if (name.length * 8 <= width - 12 || !name.includes(' ')) return [name];
  const at = [...name.matchAll(/ /g)].map((m) => m.index!).sort((a, b) => Math.abs(a - name.length / 2) - Math.abs(b - name.length / 2))[0]!;
  return [name.slice(0, at), name.slice(at + 1)];
};
const xml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Its own size as it stands (turned, its width and height change places), in the drawing's units (a unit is a screen's pixel on the Page). */
export const treeSize = (t: Pick<TreeCast, 'width' | 'height' | 'turned'>): { w: number; h: number } => {
  const w = t.width + PAD * 2, h = t.height + PAD * 2;
  return t.turned ? { w: h, h: w } : { w, h };
};

/** How much of her words' width it takes: its own size, never larger, and never so tall that a page of these margins cannot hold it under its name. */
export function treeShare(size: { w: number; h: number }, margins: PageSetup['margins']): number {
  const margin = WORD_MARGIN_TWIPS[margins] / 1440, textW = 8.5 - 2 * margin, tall = 11 - 2 * margin - HEAD_ROOM_IN;
  return Math.min(1, size.w / (textW * 96), (tall * size.w) / (size.h * textW));
}

/** TreeBody's drawing as SVG, `width` wide: in the page's ink on a screen (`currentColor`), in the file's own on paper. */
export function treeSvg(tree: TreeCast, width: number, ink: string, attrs = ''): string {
  const { w, h } = treeSize(tree);
  const paths = tree.paths.map((p) => `<path d="${p.d}" fill="none" stroke="${ink}" stroke-width="1.2"/>`).join('');
  const seats = tree.seats.map((s) => `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="3" fill="none" stroke="${ink}" stroke-width="1"/>`
    + `<text text-anchor="middle" dominant-baseline="central" fill="${ink}" font-size="15">${linesOf(s.name, s.w).map((line, i, all) => `<tspan x="${s.x + s.w / 2}" y="${s.y + s.h / 2 + (i - (all.length - 1) / 2) * 17}">${xml(line)}</tspan>`).join('')}</text>`).join('');
  // turned, the whole goes round a quarter and reads from the bottom up, as on her Page
  const place = tree.turned ? `translate(${PAD} ${tree.width + PAD}) rotate(-90)` : `translate(${PAD} ${PAD})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${Math.round(width)}" height="${Math.round((width * h) / w)}" font-family="Georgia, 'Times New Roman', serif"${attrs}><g transform="${place}">${paths}${seats}</g></svg>`;
}

/** The Section as a figure of its own; null with nobody in it. Its width on the page is its own size, by her margins, centred as her Page centres it. */
export function treeFigure(e: JournalEntry, words: FigureWords): OutFigure | null {
  const tree = isTreeSection(e) ? treeCast(e) : null;
  if (!tree?.seats.length) return null;
  const margins = pageSetupOf(e.pageSettings).margins, textW = 8.5 - (2 * WORD_MARGIN_TWIPS[margins]) / 1440;
  const size = treeSize(tree), part = treeShare(size, margins);
  return { kind: 'tree', above: [], below: [], head: [], rows: [], right: [], part, alt: tree.seats.map((s) => s.name).join(', '), words,
    svg: treeSvg(tree, size.w * 1.5, '#222'),   // the image of it is drawn at twice this (store/figureArt.ts): three times its own size
    screen: { svg: treeSvg(tree, part * textW * 96, 'currentColor', ' style="display:block;margin:0 auto;max-width:100%;height:auto"'), w: part * textW * 96 } };
}

/** Its own size, for the page count (store/pageMeasure.ts): null with nobody in it. */
export function treeStands(e: JournalEntry): { w: number; h: number } | null {
  const tree = isTreeSection(e) ? treeCast(e) : null;
  return tree?.seats.length ? treeSize(tree) : null;
}
