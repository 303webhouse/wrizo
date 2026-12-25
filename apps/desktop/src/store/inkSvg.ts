// VISUAL 8.4 - A DRAWING THAT STAYS SHARP AT ANY SIZE (Fable, Dec 24, next wave three, part 3): Export's third kind, SVG. Each stroke a path with its color and see-through, lettering as letters, a line, box,
// circle or frame as that shape, an erase taking away what was drawn before it. It is painted by the SAME renderStroke she sees, onto a stand-in that writes down what it is told instead of painting it, so the file
// cannot drift from the screen. Pure: no DOM (the letters are measured by whoever calls).
import { renderStroke, setLetterLook, shapeOf, letterOf, strokeColor, strokeWidth, tipOf, alphaOf, TIP_ALPHA, RASTER_TIPS } from './ink';
import type { ExportBox } from './inkExport';
import type { Stroke } from '../types';

export interface SvgLook {
  paper: string | null;                                          // the ground under the drawing; null for none
  color: string;                                                 // the default ink
  dark: string | null;                                           // the default ink's color on a dark sheet
  letter: { paper: string; family: string };                     // what a balloon is filled with, and the face her words are set in
  measure: (text: string, font: string) => number;               // the width of her words in a font
  /** a textured brush's stroke as a picture (an <image>), made by whoever has a canvas */
  picture?: (stroke: Stroke) => string | null;
}

const num = (v: number) => String(Math.round(v * 100) / 100);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface State { stroke: string; fill: string; width: number; cap: string; join: string; alpha: number; op: string; font: string; align: string; dash: number[]; scale: number }
const START: State = { stroke: '#000000', fill: '#000000', width: 1, cap: 'butt', join: 'miter', alpha: 1, op: 'source-over', font: '10px serif', align: 'start', dash: [], scale: 1 };

// what was drawn, and what was rubbed out after it: an erase takes away only what stood before it
function layers(box: ExportBox) {
  let drawn: string[] = [], rubs: string[] = [], masks: string[] = [];
  const settle = () => {
    if (!rubs.length) return;
    const id = `rub${masks.length + 1}`;
    masks.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="${num(box.x0)}" y="${num(box.y0)}" width="${num(box.w)}" height="${num(box.h)}"><rect x="${num(box.x0)}" y="${num(box.y0)}" width="${num(box.w)}" height="${num(box.h)}" fill="#ffffff"/>${rubs.join('')}</mask>`);
    if (drawn.length) drawn = [`<g mask="url(#${id})">${drawn.join('')}</g>`]; else masks.pop();
    rubs = [];
  };
  return {
    put: (element: string, rub: boolean) => { if (rub) rubs.push(element); else { settle(); drawn.push(element); } },
    end: () => { settle(); return { drawn: drawn.join(''), masks: masks.join('') }; },
  };
}

// the stand-in renderStroke paints on: the calls it and paintLetter and paintMapLine make, and no more
function recorder(out: ReturnType<typeof layers>, measure: SvgLook['measure']) {
  let s: State = { ...START };
  const stack: State[] = [];
  let path = '';
  const rub = () => s.op === 'destination-out';
  const common = () => `${s.alpha < 1 ? ` opacity="${num(s.alpha)}"` : ''}${s.op === 'multiply' ? ' style="mix-blend-mode:multiply"' : ''}${s.scale !== 1 ? ` transform="scale(${String(s.scale)})"` : ''}`;
  const words = (text: string, x: number, y: number, paint: string) => {
    const f = /^(?:(\d+)\s+)?([\d.]+)px\s+(.*)$/.exec(s.font);
    out.put(`<text x="${num(x)}" y="${num(y)}" text-anchor="${s.align === 'center' ? 'middle' : 'start'}" dominant-baseline="central" font-size="${num(Number(f?.[2] ?? 10))}" font-weight="${f?.[1] ?? '400'}" font-family="${esc(f?.[3] ?? 'serif')}" ${paint}${common()}>${esc(text)}</text>`, rub());
  };
  const line = () => `stroke="${rub() ? '#000000' : esc(s.stroke)}" stroke-width="${num(s.width)}" stroke-linecap="${s.cap}" stroke-linejoin="${s.join}"${s.dash.length ? ` stroke-dasharray="${s.dash.map(num).join(' ')}"` : ''}`;
  return {
    save() { stack.push({ ...s }); },
    restore() { s = stack.pop() ?? { ...START }; },
    scale(k: number) { s.scale *= k; },
    beginPath() { path = ''; },
    moveTo(x: number, y: number) { path += `M${num(x)} ${num(y)}`; },
    lineTo(x: number, y: number) { path += `L${num(x)} ${num(y)}`; },
    quadraticCurveTo(cx: number, cy: number, x: number, y: number) { path += `Q${num(cx)} ${num(cy)} ${num(x)} ${num(y)}`; },
    closePath() { path += 'Z'; },
    // every arc these painters draw is a whole circle
    arc(x: number, y: number, r: number) { path += `${path ? 'L' : 'M'}${num(x + r)} ${num(y)}A${num(r)} ${num(r)} 0 1 1 ${num(x - r)} ${num(y)}A${num(r)} ${num(r)} 0 1 1 ${num(x + r)} ${num(y)}`; },
    stroke() { if (path) out.put(`<path d="${path}" fill="none" ${line()}${common()}/>`, rub()); },
    fill() { if (path) out.put(`<path d="${path}" fill="${rub() ? '#000000' : esc(s.fill)}"${common()}/>`, rub()); },
    fillText(text: string, x: number, y: number) { words(text, x, y, `fill="${esc(s.fill)}"`); },
    strokeText(text: string, x: number, y: number) { words(text, x, y, `fill="none" ${line()}`); },
    measureText(text: string) { return { width: measure(text, s.font) }; },
    setLineDash(d: number[]) { s.dash = [...d]; },
    set strokeStyle(v: string) { s.stroke = v; }, set fillStyle(v: string) { s.fill = v; }, set lineWidth(v: number) { s.width = v; }, set lineCap(v: string) { s.cap = v; }, set lineJoin(v: string) { s.join = v; },
    set globalAlpha(v: number) { s.alpha = v; }, set globalCompositeOperation(v: string) { s.op = v; }, set font(v: string) { s.font = v; }, set textAlign(v: string) { s.align = v; }, set textBaseline(_: string) { /* always the middle */ },
  };
}

// a line, a box, a circle or a frame goes in as that shape, so a drawing program can take hold of it; an arrow, and anything the pencil drew (its grain), go in as their paths
function asShape(stroke: Stroke, sheetW: number, look: SvgLook): string | null {
  const shape = shapeOf(stroke);
  const tip = tipOf(stroke);
  if (!shape || shape.kind === 'arrow' || stroke.eraser || tip === 'pencil') return null;
  const ax = shape.a.x * sheetW, ay = shape.a.y * sheetW, bx = shape.b.x * sheetW, by = shape.b.y * sheetW;
  const alpha = TIP_ALPHA[tip] * alphaOf(stroke);
  const ink = `fill="none" stroke="${esc(strokeColor(stroke, look.color, look.dark))}" stroke-width="${num(strokeWidth(stroke))}" stroke-linecap="${tip === 'marker' ? 'square' : 'round'}" stroke-linejoin="${tip === 'marker' ? 'miter' : 'round'}"${alpha < 1 ? ` opacity="${num(alpha)}"` : ''}${tip === 'marker' ? ' style="mix-blend-mode:multiply"' : ''}`;
  if (shape.kind === 'line') return `<line x1="${num(ax)}" y1="${num(ay)}" x2="${num(bx)}" y2="${num(by)}" ${ink}/>`;
  if (shape.kind === 'circle') return `<ellipse cx="${num((ax + bx) / 2)}" cy="${num((ay + by) / 2)}" rx="${num(Math.abs(bx - ax) / 2)}" ry="${num(Math.abs(by - ay) / 2)}" ${ink}/>`;
  return `<rect x="${num(Math.min(ax, bx))}" y="${num(Math.min(ay, by))}" width="${num(Math.abs(bx - ax))}" height="${num(Math.abs(by - ay))}" ${ink}/>`;
}

/** Her strokes as an SVG file, the part in `box` (sheet px), on the paper asked for. */
export function svgOfDrawing(strokes: Stroke[], sheetW: number, box: ExportBox, look: SvgLook): string {
  const out = layers(box);
  const pen = recorder(out, look.measure) as unknown as CanvasRenderingContext2D;
  setLetterLook(pen, look.letter);
  for (const stroke of strokes) {
    if (look.picture && !stroke.eraser && !letterOf(stroke) && RASTER_TIPS.includes(tipOf(stroke))) { const image = look.picture(stroke); if (image) out.put(image, false); continue; }
    const shape = asShape(stroke, sheetW, look);
    if (shape) out.put(shape, false);
    else renderStroke(pen, stroke, sheetW, look.color, undefined, look.dark);
  }
  const { drawn, masks } = out.end();
  const ground = look.paper ? `<rect x="${num(box.x0)}" y="${num(box.y0)}" width="${num(box.w)}" height="${num(box.h)}" fill="${esc(look.paper)}"/>` : '';
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${num(box.w)}" height="${num(box.h)}" viewBox="${num(box.x0)} ${num(box.y0)} ${num(box.w)} ${num(box.h)}">${masks ? `<defs>${masks}</defs>` : ''}${ground}${drawn}</svg>\n`;
}
