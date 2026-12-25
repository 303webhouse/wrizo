// LAYING A SCENE ON A CANVAS (MAPS): the lands' own window of the sheet (ground.ts, windowOf), and what a small picture needs: thicker lines and fewer small things.
import type { Ctx } from './brush';
import type { How } from './survey';

/** draw in sheet units on a picture `w` by `h`; the scale handed over is the canvas's own, its sharpness included */
export function onSheet(ctx: Ctx, w: number, h: number, draw: (how: How, scale: number) => void): void {
  const k = Math.max(w / 1600, h / 1000), x0 = (1600 - w / k) / 2, y0 = (1000 - h / k) / 2;
  ctx.save();
  ctx.translate(-x0 * k, -y0 * k); ctx.scale(k, k);
  ctx.setLineDash([]); ctx.globalAlpha = 1;
  const scale = ctx.getTransform().a;
  draw({ pen: scale < 0.55 ? Math.min(2.6, 0.55 / scale) : 1, fine: scale >= 0.35 }, scale);
  ctx.restore();
}
