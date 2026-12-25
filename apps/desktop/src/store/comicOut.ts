// COMIC PAGES OUT (PRESETS-B; Fable, Dec 24, 8:06 pm): a Board's comic pages as a Comic Book File (.cbz) or a Webtoon Strip. Which Sheets go and in what order, and where the strip is cut.
// Pure: nothing is drawn and nothing is saved here. The drawing and the two files are reorg/boardComic.ts.
import type { Box, SheetShape } from '../types';
import { drawnOn, lyingOn, panelRects } from './animatic';
import { sheetsOfBoard } from './boardSheets';
import { SHEET_PX } from './inkSheet';

export interface ComicPage { sheet: Box; shape: SheetShape; /** her pictures and Cards that lie over it, lowest first */ over: Box[] }

/** Her page and spread Sheets, in the order the Board's other files use; a screen frame is no comic page, and a page with nothing drawn and nothing on it stays out. */
export function comicPages(boxes: Box[]): ComicPage[] {
  const sheets = sheetsOfBoard(boxes).sheets.filter((s) => s.shape !== 'frame');
  const { over } = lyingOn(boxes, sheets.map((s) => s.box));
  return sheets.map((s) => ({ sheet: s.box, shape: s.shape, over: over.get(s.box.id) ?? [] })).filter((p) => p.over.length || drawnOn(p.sheet));
}

export const pictureName = (i: number): string => `${String(i + 1).padStart(3, '0')}.jpg`;

export const STRIP = { w: 800, most: 1280, gap: 40 } as const;
export const stripHeight = (shape: SheetShape): number => Math.round((STRIP.w * SHEET_PX[shape].h) / SHEET_PX[shape].w);

/** What a cut must not cross on this page, from its top in the strip's pixels: her panels, her lettering and her Cards. A page with no panels is kept in one piece. */
export function keptTogether(page: ComicPage): [number, number][] {
  const panels = panelRects(page.sheet);
  if (!panels.length) return [[0, stripHeight(page.shape)]];
  const spans: [number, number][] = [
    ...panels.map((r): [number, number] => [r.y, r.y + r.h]),
    ...(page.sheet.strokes ?? []).flatMap((k): [number, number][] => (k.letter && !k.eraser ? [[Math.min(k.letter.a.y, k.letter.b.y), Math.max(k.letter.a.y, k.letter.b.y)]] : [])),
    ...page.over.map((b): [number, number] => [(b.y - page.sheet.y) / page.sheet.w, (b.y + b.h - page.sheet.y) / page.sheet.w]),
  ];
  return spans.map(([a, b]): [number, number] => [a * STRIP.w, b * STRIP.w]).sort((a, b) => a[0] - b[0]);
}

/** The strip's pieces, top to bottom: pages one under another with a gap, each piece `STRIP.most` tall at most and cut where nothing of `keep` is crossed; what is taller than a piece is cut through. */
export function cutStrip(heights: readonly number[], keep: readonly (readonly [number, number][])[], gap: number = STRIP.gap): [number, number][] {
  const spans: [number, number][] = [];
  let top = 0;
  heights.forEach((h, i) => { for (const [a, b] of keep[i] ?? []) spans.push([top + a, top + b]); top += h + gap; });
  const total = Math.max(0, top - gap);
  const cuts: [number, number][] = [];
  for (let from = 0; from < total;) {
    let to = Math.min(total, from + STRIP.most);
    if (to < total) {
      // move the cut up and out of whatever it would cross
      for (;;) {
        const hit = spans.find(([a, b]) => to > a && to < b);
        if (!hit) break;
        to = hit[0];
      }
      to = to > from ? Math.floor(to) : from + STRIP.most;
    }
    cuts.push([from, to]);
    from = to;
  }
  return cuts;
}
