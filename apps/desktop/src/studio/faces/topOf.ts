// HOW HIGH SOMEBODY STANDS (INK; Fable, Dec 26, 11:36 pm: each one's own top, hair or hat, a breath under the tile's edge). The drawing is asked, small: how far above the eye line its ink reaches, at k = 1.
import { draw, type Who } from '../../people/core';

const W = 160, H = 240, EYE = 150, SMALL = 0.25;
let canvas: CanvasRenderingContext2D | null = null;
const seen = new Map<string, number>();

export function topOf(who: Who): number {
  const key = JSON.stringify(who), had = seen.get(key);
  if (had !== undefined) return had;
  if (!canvas) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; canvas = cv.getContext('2d', { willReadFrequently: true }); }
  if (!canvas) return -150;
  canvas.clearRect(0, 0, W, H);
  draw(canvas, who, { x: W / 2, y: EYE, k: SMALL, light: 'day' });
  const d = canvas.getImageData(0, 0, W, H).data;
  let row = 0;
  look: for (; row < EYE; row++) for (let x = 0; x < W; x++) if (d[(row * W + x) * 4 + 3]! > 24) break look;
  const top = (row - EYE) / SMALL;
  seen.set(key, top);
  if (seen.size > 600) seen.delete(seen.keys().next().value as string);
  return top;
}
