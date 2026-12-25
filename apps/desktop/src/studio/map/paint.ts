// A DRAWING ON A CANVAS, KEPT (TUTOR-B; Fable, Dec 23: "kept as a picture so a pan costs nothing"). The only part of the map that touches the screen's tools; nothing on a screen asks for it yet.
import { hold, type Land } from '../land/land';
import { drawLand, type Drawing, type Look, type Pt } from './draw';
import { surveyOn } from './worlds/paint/survey';
import { sceneOf } from './worlds/scene';

function trace(ctx: CanvasRenderingContext2D, paths: Pt[][], closed: boolean): void {
  ctx.beginPath();
  for (const path of paths) { path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (closed) ctx.closePath(); }
}

export function paint(ctx: CanvasRenderingContext2D, drawing: Drawing): void {
  for (const layer of drawing.layers) {
    ctx.save();
    ctx.lineJoin = layer.name === 'coast' || layer.name === 'shores' ? 'round' : 'bevel';   // round corners cost, and only a heavy line shows them
    ctx.globalAlpha = layer.opacity ?? 1;
    ctx.fillStyle = layer.color; ctx.strokeStyle = layer.color; ctx.lineWidth = layer.width ?? 1;
    ctx.setLineDash(layer.dash ?? []);
    if (layer.what === 'text') {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const l of layer.labels ?? []) { ctx.font = `${l.size}px 'IBM Plex Mono', monospace`; ctx.fillText(l.text, l.x, l.y); }
    } else if (layer.what === 'fill') {
      // streams lie over one another where they join, so each is filled as it is; every other fill cuts its holes
      if (layer.name === 'streams') for (const one of layer.paths ?? []) { trace(ctx, [one], true); ctx.fill(); }
      else { trace(ctx, layer.paths ?? [], true); ctx.fill(layer.name === 'trees' ? 'nonzero' : 'evenodd'); }
    } else if (layer.what === 'own') {
      // a star chart or a town (MAPS): its own lines, all in the one colour where a look asks that (Arbor's first lines)
      const scene = sceneOf(layer.scene ?? '');
      if (scene) surveyOn(ctx, scene, drawing.w, drawing.h, !!layer.night, layer.color || undefined);
    } else { trace(ctx, layer.paths ?? [], false); ctx.stroke(); }
    ctx.restore();
  }
}

const pictures = new Map<string, HTMLCanvasElement>();
/** the picture of a land at this size and sharpness: drawn once, then handed back as it is */
export function pictureOf(land: Land, w: number, h: number, look: Look = {}, sharp = 1): HTMLCanvasElement {
  const key = `${w}x${h}@${sharp} ${look.name ?? ''} ${look.view ?? ''} ${look.night ? 'night' : ''} ${look.cover === undefined ? '' : `=${look.cover}`} ${hold(land)}`;
  const had = pictures.get(key);
  if (had) return had;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(sharp, sharp);
  paint(ctx, drawLand(land, w, h, look));
  if (pictures.size >= 14) pictures.delete(pictures.keys().next().value!);   // the sheet's, and two fives of small ones
  pictures.set(key, canvas);
  return canvas;
}
