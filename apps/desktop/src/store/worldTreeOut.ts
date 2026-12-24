import type { JournalEntry } from '../types';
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
const TALLEST_IN = 7.5;        // a page holds it under its heading
const xml = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Its own size in the drawing's units (a unit is a screen's pixel on the Page). */
export const treeSize = (t: Pick<TreeCast, 'width' | 'height'>): { w: number; h: number } => ({ w: t.width + PAD * 2, h: t.height + PAD * 2 });

/** How much of her words' width it takes: its own size, never larger, and never so tall that a page cannot hold it under its name. `textW`: her words' width in inches. */
export function treeShare(size: { w: number; h: number }, textW: number): number {
  const px = textW * 96;
  return Math.min(1, size.w / px, (TALLEST_IN * 96 * size.w) / (size.h * px));
}

/** TreeBody's drawing as SVG, `width` wide: in the page's ink on a screen (`currentColor`), in the file's own on paper. */
export function treeSvg(tree: TreeCast, width: number, ink: string, attrs = ''): string {
  const { w, h } = treeSize(tree);
  const paths = tree.paths.map((p) => `<path d="${p.d}" fill="none" stroke="${ink}" stroke-width="1.2"/>`).join('');
  const seats = tree.seats.map((s) => `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="3" fill="none" stroke="${ink}" stroke-width="1"/>`
    + `<text x="${s.x + s.w / 2}" y="${s.y + s.h / 2}" text-anchor="middle" dominant-baseline="central" fill="${ink}" font-size="15"${s.name.length * 8 > s.w - 12 ? ` textLength="${s.w - 12}" lengthAdjust="spacingAndGlyphs"` : ''}>${xml(s.name)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-PAD} ${-PAD} ${w} ${h}" width="${Math.round(width)}" height="${Math.round((width * h) / w)}" font-family="Georgia, 'Times New Roman', serif"${attrs}>${paths}${seats}</svg>`;
}

/** The Section as a figure of its own; null with nobody in it. Its width on the page is its own size, by her margins, centred as her Page centres it. */
export function treeFigure(e: JournalEntry, words: FigureWords): OutFigure | null {
  const tree = isTreeSection(e) ? treeCast(e) : null;
  if (!tree?.seats.length) return null;
  const textW = 8.5 - (2 * WORD_MARGIN_TWIPS[pageSetupOf(e.pageSettings).margins]) / 1440;
  const size = treeSize(tree), part = treeShare(size, textW);
  return { kind: 'tree', above: [], below: [], head: [], rows: [], right: [], part, alt: tree.seats.map((s) => s.name).join(', '), words,
    svg: treeSvg(tree, size.w * 1.5, '#222'),   // the image of it is drawn at twice this (store/figureArt.ts): three times its own size
    screen: { svg: treeSvg(tree, part * textW * 96, 'currentColor', ' style="display:block;margin:0 auto;max-width:100%;height:auto"'), w: part * textW * 96 } };
}

/** Its own size, for the page count (store/pageMeasure.ts): null with nobody in it. */
export function treeStands(e: JournalEntry): { w: number; h: number } | null {
  const tree = isTreeSection(e) ? treeCast(e) : null;
  return tree?.seats.length ? treeSize(tree) : null;
}
