import { darkSheetInk, inkColor, renderStroke } from '../../store/ink';
import type { Stroke } from '../../types';

// INK REACHES THE PAPER'S EDGE (Nick's Nov 30 review §12). The ink sheet is the text column: its canvas cannot show a point beside it (x < 0 or x > 1) or above it. This is a second canvas
// over the PAPER (.mode-page), made only for a page that HAS such ink, which paints the same strokes in the same frame and then clears the column from the sheet's top down (that part is the
// column canvas's, and ink there scrolls out of sight with her words). Nothing moves or resizes, and a stored point means what it always meant. A Board has no .mode-page and gets none.

export interface InkBounds { minX: number; maxX: number; minY: number }
type Outline = { x0: number; y0: number; x1: number; y1: number };
interface Layer { canvas: HTMLCanvasElement; paper: HTMLElement; strokes: Stroke[]; outline: Outline | null; off: () => void }
const layers = new WeakMap<HTMLElement, Layer>();

export const paperOf = (sheet: HTMLElement): HTMLElement | null => (sheet.dataset.inkPaint === 'layout' ? null : sheet.closest<HTMLElement>('.mode-page'));
const topPad = (sheet: HTMLElement): number => parseFloat(getComputedStyle(sheet).paddingTop) || 0;
const scaleOf = (el: HTMLElement, r: DOMRect): number => (el.offsetWidth > 0 ? r.width / el.offsetWidth : 1);

/** Does any point stand where the column's own canvas cannot show it: beside the column, or above the sheet's top? */
export function outsideColumn(sheet: HTMLElement, strokes: readonly Stroke[]): boolean {
  // the points first: this runs on the typing path (every Enter on a growing page, #101), so the sheet is measured only for a point above the text's start
  if (strokes.some((s) => s.points.some((p) => p.x < 0 || p.x > 1))) return true;
  if (!strokes.some((s) => s.points.some((p) => p.y < 0))) return false;
  const above = sheet.offsetWidth > 0 ? -topPad(sheet) / sheet.offsetWidth : 0;
  return strokes.some((s) => s.points.some((p) => p.y < above));
}

export function paintMargins(sheet: HTMLElement, strokes: Stroke[], outline: Outline | null = null): void {
  if (!outline && strokes.length === 0 && !layers.has(sheet)) return;   // nothing to show and nothing to clear
  const paper = paperOf(sheet);
  if (!paper) return;
  let layer = layers.get(sheet);
  const needed = outsideColumn(sheet, strokes) || (!!outline && (outline.x0 < 0 || outline.x1 > 1 || outline.y0 < 0));
  if (!layer) {
    if (!needed) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'wz-ink-margins';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3;';
    paper.appendChild(canvas);
    const scroller = sheet.closest<HTMLElement>('.mode-scroll');
    const again = () => { const l = layers.get(sheet); if (l) draw(sheet, l); };
    scroller?.addEventListener('scroll', again, { passive: true });
    layer = { canvas, paper, strokes, outline, off: () => scroller?.removeEventListener('scroll', again) };
    layers.set(sheet, layer);
  }
  layer.strokes = strokes;
  layer.outline = outline;
  layer.canvas.style.display = needed ? 'block' : 'none';
  if (needed) draw(sheet, layer);
}

function draw(sheet: HTMLElement, layer: Layer): void {
  const { canvas, paper } = layer;
  if (canvas.style.display === 'none') return;
  const pr = paper.getBoundingClientRect(), sr = sheet.getBoundingClientRect();
  const k = scaleOf(paper, pr);
  const left = pr.left + paper.clientLeft * k, top = pr.top + paper.clientTop * k;
  const w = paper.clientWidth * k, h = paper.clientHeight * k;
  const dpr = window.devicePixelRatio || 1;
  const bw = Math.max(1, Math.round(w * dpr)), bh = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const ox = sr.left - left, sheetTop = sr.top - top;
  const oy = sheetTop + topPad(sheet) * scaleOf(sheet, sr);
  const dark = darkSheetInk(sheet);
  ctx.save();
  ctx.translate(ox, oy);
  for (const s of layer.strokes) renderStroke(ctx, s, sr.width, inkColor(), undefined, dark);
  const o = layer.outline;
  if (o) {
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent-rest').trim() || '#96a05a';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(o.x0 * sr.width - 6, o.y0 * sr.width - 6, (o.x1 - o.x0) * sr.width + 12, (o.y1 - o.y0) * sr.width + 12);
  }
  ctx.restore();
  ctx.clearRect(ox, Math.max(0, sheetTop), sr.width, h);
}

export function detachMargins(sheet: HTMLElement): void {
  const layer = layers.get(sheet);
  if (!layer) return;
  layer.off();
  layer.canvas.remove();
  layers.delete(sheet);
}

/** A press on the PAPER outside the column: beside it anywhere, or above her words' first line. Never a control, never the page's scrollbar. */
export function inMargin(sheet: HTMLElement, e: MouseEvent): boolean {
  const t = e.target as Element | null;
  if (!t || sheet.contains(t) || t.closest('button, input, textarea, select, a, [role="button"], [role="menu"], [role="dialog"]')) return false;
  const sc = sheet.closest<HTMLElement>('.mode-scroll');
  if (sc && sc.offsetWidth > sc.clientWidth) {
    const r = sc.getBoundingClientRect(), bar = r.left + (sc.clientLeft + sc.clientWidth) * scaleOf(sc, r);
    if (e.clientX >= bar && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return false;
  }
  const sr = sheet.getBoundingClientRect();
  return e.clientX < sr.left || e.clientX > sr.right || e.clientY < sr.top;
}

/** The paper's edges in the stroke frame, for the move of an armed group; null on a Board (it keeps its own sheet's edges). */
export function paperBounds(sheet: HTMLElement): InkBounds | null {
  const paper = paperOf(sheet);
  if (!paper) return null;
  const pr = paper.getBoundingClientRect(), sr = sheet.getBoundingClientRect();
  if (!sr.width) return null;
  const sc = sheet.closest<HTMLElement>('.mode-scroll');
  const top = sc ? sc.getBoundingClientRect().top : sr.top;
  return { minX: (pr.left - sr.left) / sr.width, maxX: (pr.right - sr.left) / sr.width, minY: -(topPad(sheet) * scaleOf(sheet, sr) + (top - pr.top)) / sr.width };
}
