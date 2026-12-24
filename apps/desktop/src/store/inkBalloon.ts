// VISUAL 4.4 - A LINE OF HER SCRIPT, DRAGGED ONTO A PANEL, IS A BALLOON THERE (Nick's yes of Nov 23; Fable, Dec 24, next wave two, part 7). A copy: the script is not touched. Pure: no DOM,
// the sheet's size passed in (its own drawing units). The balloon is ordinary lettering (inkLetter.ts) in her pen's brush and ink; nothing new is kept.
import { nearestNib, nibWidth, shapeOf } from './ink';
import { letterStroke, newLetter, plainWords } from './inkLetter';
import type { InkPen } from '../components/InkStratum';
import type { Stroke } from '../types';

export interface ScriptPart { type: string; text: string }

const PX = 22;        // the size a balloon's words are written at (inkLetter.ts LETTER_PX)
const CHAR = 0.52;    // a letter's width in that size, near enough to choose a balloon by
const LEAD = 1.15;    // ink.ts letterLayout's line
const SHARE = 0.74;   // the part of a balloon its words stand in (ink.ts paintLetter)

/** What goes in the balloon: her dialogue where she took any, without the name and the direction over it; else the words as she took them. */
export function spokenWords(parts: ScriptPart[]): string {
  const said = parts.filter((p) => p.type === 'dialogue');
  return (said.length ? said : parts).map((p) => plainWords(p.text).trim()).filter(Boolean).join('\n');
}

// the stroke her pen would draw, as ink/inkCapture.ts begins one
function penStroke(pen: InkPen): Stroke {
  const out: Stroke = { points: [], tip: pen.tip, nib: pen.size != null ? nearestNib(pen.tip, pen.size) : pen.nib };
  if (pen.hex) out.hex = pen.hex; else out.ink = pen.ink;
  if (pen.size != null && pen.size !== nibWidth(pen.tip, out.nib!)) out.size = pen.size;
  if (pen.alpha != null && pen.alpha < 1) out.alpha = pen.alpha;
  return out;
}

const between = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const hold = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : between(v, lo, hi));

/** A speech balloon with her words, its middle at `at` (normalized by the sheet's width), held inside the panel she dropped it on, or inside the sheet. */
export function balloonStroke(words: string, at: { x: number; y: number }, sheet: { w: number; h: number }, pen: InkPen, strokes: Stroke[]): Stroke {
  const W = sheet.w;
  const panels = strokes.map(shapeOf)
    .filter((s) => s?.kind === 'frame' && at.x >= Math.min(s.a.x, s.b.x) && at.x <= Math.max(s.a.x, s.b.x) && at.y >= Math.min(s.a.y, s.b.y) && at.y <= Math.max(s.a.y, s.b.y))
    .map((s) => ({ x0: Math.min(s!.a.x, s!.b.x), y0: Math.min(s!.a.y, s!.b.y), x1: Math.max(s!.a.x, s!.b.x), y1: Math.max(s!.a.y, s!.b.y) }))
    .sort((a, b) => (a.x1 - a.x0) * (a.y1 - a.y0) - (b.x1 - b.x0) * (b.y1 - b.y0));
  const room = panels[0] ?? { x0: 0, y0: 0, x1: 1, y1: sheet.h / W };
  const roomW = (room.x1 - room.x0) * W, roomH = (room.y1 - room.y0) * W;
  // as wide as its words ask for, about two and a half to one, and as tall as they then stand
  const longest = Math.max(...words.split('\n').map((line) => line.length)) * PX * CHAR * 1.12;
  const textW = between(Math.max(Math.sqrt(words.length * PX * CHAR * PX * LEAD * 2.4), Math.min(longest, 180)), 60, Math.max(60, Math.min(roomW * 0.86, W * 0.62) * SHARE));
  const lines = words.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil((line.length * PX * CHAR * 1.12) / textW)), 0);
  const w = between(textW / SHARE + 10, Math.min(100, roomW * 0.94), roomW * 0.94);
  const h = between(lines * PX * LEAD / SHARE + 14, Math.min(64, roomH * 0.68), roomH * 0.68);
  // the tail hangs below it: room is kept for that
  const halfW = w / 2 / W, halfH = h / 2 / W, hang = (h * 0.4) / W;
  const cx = hold(at.x, room.x0 + halfW, room.x1 - halfW), cy = hold(at.y, room.y0 + halfH, room.y1 - halfH - hang);
  const letter = newLetter('speech', { x: cx - halfW, y: cy - halfH }, { x: cx + halfW, y: cy + halfH }, W, false);
  return letterStroke(penStroke(pen), { ...letter, text: words });
}
