// ZOOMING OUT PAST THE BOARD: WHERE THE TILES STAND (MOBILE-B; Fable, Dec 24, zoom-out-build-brief-dec24.md). Pure: a count and a stage in, a place for each tile out.
// Rows, left to right, in the order given. Tiles get smaller until forty fit; past that they stay that size and the sheet scrolls. One alone is never more than 560 across.

export interface Cell { x: number; y: number; w: number; h: number }
export interface Laid { cells: Cell[]; scrolls: boolean; height: number; /** the height of a tile's art; the rest of the cell is its name */ art: number }

export const NAME_H = 34;
const MOST_ACROSS = 560, FORTY = 40, ART = 0.68;

const gapOf = (w: number) => Math.max(14, Math.round(w * 0.11));
const padOf = (stage: { w: number; h: number }) => Math.max(20, Math.round(Math.min(stage.w, stage.h) * 0.07));

function fit(n: number, stage: { w: number; h: number }, w: number): { cols: number; rows: number; h: number; total: number; gap: number } {
  const pad = padOf(stage), gap = gapOf(w), h = Math.round(w * ART) + NAME_H;
  const cols = Math.max(1, Math.floor((stage.w - pad * 2 + gap) / (w + gap))), rows = Math.ceil(n / cols);
  return { cols, rows, h, gap, total: rows * h + (rows - 1) * gap + pad * 2 };
}
/** The widest tile at which `n` stand on the stage with no scroll. */
function widest(n: number, stage: { w: number; h: number }): number {
  let w = Math.min(MOST_ACROSS, Math.floor(stage.w * 0.42));
  while (w > 40 && fit(n, stage, w).total > stage.h) w -= 2;
  return w;
}

export function layout(n: number, stage: { w: number; h: number }): Laid {
  if (n <= 0) return { cells: [], scrolls: false, height: stage.h, art: 0 };
  const w = widest(Math.min(n, FORTY), stage), f = fit(n, stage, w), pad = padOf(stage);
  const scrolls = f.total > stage.h + 0.5;
  const across = Math.min(n, f.cols), left = Math.round((stage.w - (across * w + (across - 1) * f.gap)) / 2), top = scrolls ? pad : Math.round((stage.h - (f.total - pad * 2)) / 2);
  const cells = Array.from({ length: n }, (_, i) => ({ x: left + (i % f.cols) * (w + f.gap), y: top + Math.floor(i / f.cols) * (f.h + f.gap), w, h: f.h }));
  return { cells, scrolls, height: scrolls ? f.total : stage.h, art: f.h - NAME_H };
}
